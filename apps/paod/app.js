// PAOD web app. All statistics run in R (webR) inside the browser.
// To use another webR version, change WEBR_BASE.
const WEBR_BASE = window.PAOD_WEBR_BASE || "https://webr.r-wasm.org/v0.6.1/";
const XLSX_URL = window.PAOD_XLSX_URL || "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";
const DIR = "/tmp/paod";
const POLS = ["PM2.5", "PM10", "SO2", "NO2", "CO", "O3"];

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const el = (tag, props = {}, ...kids) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
};
const rs = (v) => JSON.stringify(String(v ?? ""));            // R string literal
const rvec = (a) => "c(" + a.map(rs).join(", ") + ")";
const rnum = (v, name) => {
  const n = Number(v);
  if (String(v).trim() === "" || !Number.isFinite(n)) throw new Error(name + " must be a number.");
  return String(n);
};
const clean = (e) => String(e.message || e).replace(/^Error[^:]*:\s*/, "");

let webR, shelter;
const state = { wide: null, long: null, wideStations: null, longStations: null, info: null };

// ---- R engine ---------------------------------------------------------------
async function start() {
  const { WebR, ChannelType } = await import(WEBR_BASE + "webr.mjs");
  webR = new WebR({ baseUrl: WEBR_BASE, channelType: ChannelType.PostMessage });
  await webR.init();
  shelter = await new webR.Shelter();
  await webR.FS.mkdir(DIR);
  await webR.FS.mkdir("/tmp/in");
  for (const f of ["paod.R", "app.R", "example_air_quality.rda", "example_stations.rda", "wu2018-table3.csv"]) {
    const res = await fetch("r/" + f);
    if (!res.ok) throw new Error("Could not load r/" + f);
    await webR.FS.writeFile(DIR + "/" + f, new Uint8Array(await res.arrayBuffer()));
  }
  await webR.evalRVoid(`PAOD_DIR <- ${rs(DIR)}; source(file.path(PAOD_DIR, "paod.R")); source(file.path(PAOD_DIR, "app.R"))`);
  $("#version").textContent = await webR.evalRString("PAOD_VERSION");
  $("#engine").classList.add("ready");
}
const ready = start().catch((e) => {
  $("#engine").textContent = "R could not start: " + e.message + " Check your internet connection and reload the page.";
  throw e;
});

// One R call at a time, so results never mix.
let queue = Promise.resolve();
function serial(task) {
  const next = queue.then(async () => { await ready; return task(); });
  queue = next.catch(() => {});
  return next;
}
const rJSON = (code) => serial(async () => JSON.parse(await webR.evalRString(code)));
const rText = (code) => serial(() => webR.evalRString(code));
const rRun = (code) => serial(() => webR.evalRVoid(code));

function capture(code, width = 1000, height = 560, autoprint = false) {
  return serial(async () => {
    try {
      const res = await shelter.captureR(code, {
        captureGraphics: { width, height, bg: "white" },
        captureStreams: true, captureConditions: false, withAutoprint: autoprint,
      });
      return { images: res.images, text: res.output.map((o) => o.data).join("\n") };
    } finally {
      await shelter.purge();
    }
  });
}

function showImages(box, images, name) {
  box.replaceChildren();
  images.forEach((img, i) => {
    const c = el("canvas", { width: img.width, height: img.height });
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0);
    const save = el("button", { className: "save", textContent: "Save this figure (PNG)" });
    save.onclick = () => c.toBlob((b) => download(b, `${name}${images.length > 1 ? "_" + (i + 1) : ""}.png`));
    box.append(c, save);
  });
}

async function busy(button, message, task) {
  const old = button.textContent;
  button.disabled = true;
  button.textContent = "Working…";
  if (message) message.hidden = true;
  try {
    await task();
  } catch (e) {
    console.error(e);
    if (message) { message.hidden = false; message.textContent = clean(e); }
    else alert(clean(e));
  } finally {
    button.disabled = false;
    button.textContent = old;
  }
}

function download(data, name) {
  const blob = data instanceof Blob ? data : new Blob([data]);
  const a = el("a", { href: URL.createObjectURL(blob), download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

// ---- files ------------------------------------------------------------------
function loadScript(src) {
  return new Promise((ok, no) => {
    const s = el("script", { src, onload: ok, onerror: () => no(new Error("Could not load the Excel reader.")) });
    document.head.append(s);
  });
}
const safeName = (n) => n.replace(/[^\p{L}\p{N}. _-]/gu, "_");

// Returns [{name, path}] written into R's file system; unpacks gz, zip and Excel.
async function stage(file, folder) {
  await ready;
  let name = safeName(file.name);
  let bytes = new Uint8Array(await file.arrayBuffer());
  if (/\.gz$/i.test(name)) {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
    bytes = new Uint8Array(await new Response(stream).arrayBuffer());
    name = name.replace(/\.gz$/i, "");
  }
  if (/\.xlsx?$/i.test(name)) {
    if (!window.XLSX) await loadScript(XLSX_URL);
    const book = XLSX.read(bytes, { cellDates: false, cellNF: true });
    const sheet = book.Sheets[book.SheetNames[0]];
    // Turn date and time cells into text in one fixed format.
    for (const key of Object.keys(sheet)) {
      const cell = sheet[key];
      if (key[0] === "!" || cell.t !== "n" || !cell.z || !XLSX.SSF.is_date(cell.z)) continue;
      const fmt = cell.v < 1 ? "hh:mm:ss" : Number.isInteger(cell.v) ? "yyyy-mm-dd" : "yyyy-mm-dd hh:mm:ss";
      Object.assign(cell, { t: "s", v: XLSX.SSF.format(fmt, cell.v), w: undefined, z: undefined });
    }
    bytes = new TextEncoder().encode(XLSX.utils.sheet_to_csv(sheet, { rawNumbers: true }));
    name = name.replace(/\.xlsx?$/i, ".csv");
  }
  await webR.FS.writeFile(`${folder}/${name}`, bytes);
  if (/\.zip$/i.test(name)) {
    const list = await rJSON(`{
      z <- ${rs(folder + "/" + name)}
      m <- grep("[.](csv|txt)$", utils::unzip(z, list = TRUE)$Name, value = TRUE, ignore.case = TRUE)
      m <- m[!grepl("__MACOSX", m)]
      p <- utils::unzip(z, files = m, exdir = ${rs(folder)}, junkpaths = TRUE)
      to_json(list(p = I(p)))
    }`);
    return list.p.map((path) => ({ name: path.split("/").pop(), path }));
  }
  return [{ name, path: `${folder}/${name}` }];
}
let folderCount = 0;
async function newFolder() {
  await ready;
  const f = `/tmp/in/${++folderCount}`;
  await webR.FS.mkdir(f);
  return f;
}

const toRows = (t) => Array.from({ length: t.n }, (_, i) =>
  Object.fromEntries(t.names.map((k, j) => [k, t.cols[j][i]])));

async function readStations(file) {
  const [s] = await stage(file, await newFolder());
  const t = await rJSON(`{ s <- read_table_file(${rs(s.path)}); names(s) <- tolower(names(s)); to_json(s) }`);
  const rows = toRows(t);
  const pick = (r, ...keys) => r[keys.find((k) => k in r)];
  if (!rows.length || !pick(rows[0], "station_id", "station", "name")) throw new Error("The stations file needs a station_id column.");
  return rows.map((r) => ({
    station_id: pick(r, "station_id", "station", "name"),
    longitude: pick(r, "longitude", "lon", "long") ?? "",
    latitude: pick(r, "latitude", "lat") ?? "",
    source_file: pick(r, "source_file", "file") ?? "",
  }));
}

function table(box, t, labels = {}, cellClass) {
  box.replaceChildren();
  if (!t || !t.n) { box.append(el("p", { className: "hint", textContent: "Nothing to show." })); return; }
  const head = el("tr", {}, ...t.names.map((n) => el("th", { textContent: labels[n] ?? n.replace(/_/g, " ") })));
  const body = toRows(t).map((r) => el("tr", {}, ...t.names.map((n) =>
    el("td", { textContent: r[n] ?? "–", className: cellClass ? cellClass(n, r[n]) : "" }))));
  box.append(el("table", {}, el("thead", {}, head), el("tbody", {}, ...body)));
}

function options(select, values, chosenValue) {
  select.replaceChildren(...values.map((v) => {
    const [value, label] = Array.isArray(v) ? v : [v, v];
    return el("option", { value, textContent: label });
  }));
  if (chosenValue !== undefined) select.value = chosenValue;
}
function chips(box, values, onChange) {
  box.replaceChildren(...values.map((v) => {
    const input = el("input", { type: "checkbox", checked: true, value: v });
    if (onChange) input.onchange = onChange;
    return el("label", {}, input, v);
  }));
}
const chosen = (box) => [...box.querySelectorAll("input:checked")].map((i) => i.value);
const stem = (n) => n.replace(/\.[^.]+$/, "");

// ---- step 1: data -----------------------------------------------------------
$$(".tabs button").forEach((b) => (b.onclick = () => {
  $$(".tabs button").forEach((x) => x.classList.toggle("on", x === b));
  $$(".tab").forEach((t) => (t.hidden = t.id !== "tab-" + b.dataset.tab));
  $("#dataMsg").hidden = true;
}));
$$(".drop").forEach((drop) => {
  const input = drop.querySelector("input");
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("over"); };
  drop.ondragleave = () => drop.classList.remove("over");
  drop.ondrop = (e) => {
    e.preventDefault();
    drop.classList.remove("over");
    input.files = e.dataTransfer.files;
    input.onchange();
  };
});

async function fail(task) {
  const msg = $("#dataMsg");
  msg.hidden = true;
  try { await task(); }
  catch (e) { console.error(e); msg.hidden = false; msg.textContent = clean(e); }
}

function columnSelect(box, id, label, columns, guesses, optional) {
  const lower = columns.map((c) => c.toLowerCase().replace(/[ _.]/g, ""));
  const hit = guesses.map((g) => lower.indexOf(g)).find((i) => i >= 0);
  const s = el("select", { id });
  options(s, optional ? [["", "— not in file —"], ...columns] : columns,
    hit !== undefined ? columns[hit] : optional ? "" : columns[0]);
  box.append(el("label", {}, label, s));
}

$("#wideFiles").onchange = () => fail(async () => {
  $("#wideSetup").hidden = true;
  const folder = await newFolder();
  const files = [];
  for (const f of $("#wideFiles").files) files.push(...await stage(f, folder));
  if (!files.length) return;
  if (new Set(files.map((f) => f.name)).size !== files.length) throw new Error("Two files have the same name.");
  const peek = await rJSON(`app_peek(${rvec(files.map((f) => f.path))})`);
  state.wide = { files, peek };
  const box = $("#wideColumns");
  box.replaceChildren();
  columnSelect(box, "cDate", "Date column", peek.columns, ["date"]);
  columnSelect(box, "cTime", "Time column", peek.columns, ["time", "hour"]);
  const guess = { "PM2.5": ["pm25"], PM10: ["pm10"], SO2: ["so2"], NO2: ["no2"], CO: ["co"], O3: ["o3", "ozone"] };
  POLS.forEach((p) => columnSelect(box, "c_" + p.replace(".", ""), p + " column", peek.columns, guess[p], true));
  if (peek.date_format) $("#wFmt").value = peek.date_format;
  drawStations();
  $("#wideSetup").hidden = false;
});

function drawStations() {
  const known = state.wideStations || [];
  const rows = state.wide.files.map((f) => {
    const s = known.find((k) => k.source_file && k.source_file.toLowerCase() === f.name.toLowerCase())
      || known.find((k) => k.station_id.toLowerCase() === stem(f.name).toLowerCase()) || {};
    return el("tr", {},
      el("td", { textContent: f.name }),
      el("td", {}, el("input", { className: "sid", value: s.station_id ?? stem(f.name), ariaLabel: "Station name" })),
      el("td", {}, el("input", { className: "lon", value: s.longitude ?? "", placeholder: "90.39", ariaLabel: "Longitude" })),
      el("td", {}, el("input", { className: "lat", value: s.latitude ?? "", placeholder: "23.76", ariaLabel: "Latitude" })));
  });
  $("#stationTable").replaceChildren(
    el("tr", {}, ...["File", "Station", "Longitude", "Latitude"].map((t) => el("th", { textContent: t }))), ...rows);
}
$("#stationsWide").onchange = (e) => fail(async () => {
  state.wideStations = await readStations(e.target.files[0]);
  if (state.wide) drawStations();
});
$("#stationsLong").onchange = (e) => fail(async () => {
  state.longStations = await readStations(e.target.files[0]);
  $("#stationsLongName").textContent = `${state.longStations.length} stations loaded`;
});

const coordFrame = (list) => `data.frame(${["source_file", "station_id", "longitude", "latitude"]
  .map((k) => `${k} = ${rvec(list.map((s) => s[k] ?? ""))}`).join(", ")})`;
const namedVec = (o) => `c(${Object.entries(o).map(([k, v]) => `${rs(k)} = ${rs(v)}`).join(", ")})`;

$("#loadWide").onclick = () => busy($("#loadWide"), $("#dataMsg"), async () => {
  const stations = state.wide.files.map((f, i) => {
    const tr = $("#stationTable").rows[i + 1];
    return { source_file: f.name, station_id: tr.querySelector(".sid").value.trim(),
             longitude: tr.querySelector(".lon").value.trim(), latitude: tr.querySelector(".lat").value.trim() };
  });
  if (stations.some((s) => !s.station_id)) throw new Error("Every file needs a station name.");
  const pollutants = {};
  POLS.forEach((p) => { const v = $("#c_" + p.replace(".", "")).value; if (v) pollutants[p] = v; });
  if (!Object.keys(pollutants).length) throw new Error("Choose at least one pollutant column.");
  const gas = $("#wGas").value, co = $("#wCo").value;
  if (["SO2", "NO2", "O3"].some((p) => p in pollutants) && !gas) throw new Error("Choose the unit of SO2, NO2 and O3. The app does not guess units.");
  if ("CO" in pollutants && !co) throw new Error("Choose the unit of CO. The app does not guess units.");
  const extra = { date: $("#cDate").value, time: $("#cTime").value, pollutants, date_format: $("#wFmt").value,
    midnight: $("#wMid").value, gas_unit: gas || "ug/m3", co_unit: co || "mg/m3",
    temperature_c: rnum($("#wT").value, "Temperature"), pressure_pa: rnum($("#wP").value, "Pressure") };
  const info = await rJSON(`app_load_wide(${rvec(state.wide.files.map((f) => f.path))}, ${coordFrame(stations)},
    ${rs(extra.date)}, ${rs(extra.time)}, ${namedVec(pollutants)}, ${rs($("#wTz").value)}, ${rs(extra.date_format)}, ${rs(extra.midnight)},
    ${rs(extra.gas_unit)}, ${rs(extra.co_unit)}, ${extra.temperature_c}, ${extra.pressure_pa})`);
  state.source = { wide: true, files: state.wide.files.map((f) => f.name), extra, stations };
  await loaded(info, false);
});

$("#longFile").onchange = () => fail(async () => {
  if (!$("#longFile").files.length) return;
  $("#longSetup").hidden = true;
  const [f] = await stage($("#longFile").files[0], await newFolder());
  const peek = await rJSON(`app_peek(${rs(f.path)})`);
  state.long = { file: f, peek };
  const box = $("#longColumns");
  box.replaceChildren();
  columnSelect(box, "lStation", "Station column", peek.columns, ["stationid", "station", "site"]);
  columnSelect(box, "lTime", "Date-time column", peek.columns, ["datetime", "timestamp", "time", "date"]);
  columnSelect(box, "lPol", "Pollutant column", peek.columns, ["pollutant", "parameter", "species"]);
  columnSelect(box, "lValue", "Value column", peek.columns, ["concentration", "value"]);
  $("#longSetup").hidden = false;
});

$("#loadLong").onclick = () => busy($("#loadLong"), $("#dataMsg"), async () => {
  const map = `list(station = ${rs($("#lStation").value)}, datetime = ${rs($("#lTime").value)}, pollutant = ${rs($("#lPol").value)}, value = ${rs($("#lValue").value)})`;
  const coords = state.longStations ? coordFrame(state.longStations) : "NULL";
  const info = await rJSON(`app_load_long(${rs(state.long.file.path)}, ${map}, ${coords}, ${rs($("#lTz").value)},
    ${rs($("#lGas").value)}, ${rs($("#lCo").value)}, ${rnum($("#lT").value, "Temperature")}, ${rnum($("#lP").value, "Pressure")})`);
  state.source = { wide: false };
  await loaded(info, false);
});

$("#loadSample").onclick = () => busy($("#loadSample"), $("#dataMsg"), async () => {
  const [from, to] = $("#sPeriod").value.split("|");
  const made = await rJSON(`app_sample(${rs(from)}, ${rs(to)})`);
  const stations = toRows(made.stations);
  const pollutants = { "PM2.5": "PM25", PM10: "PM10", SO2: "SO2", NO2: "NO2", CO: "CO", O3: "O3" };
  const extra = { date: "Date", time: "Time", pollutants, date_format: "%Y-%m-%d", midnight: "next",
    gas_unit: "ppb", co_unit: "ppm", temperature_c: "25", pressure_pa: "101325" };
  const info = await rJSON(`app_load_wide(${rvec(made.files)}, ${coordFrame(stations)}, "Date", "Time", ${namedVec(pollutants)},
    "Asia/Dhaka", "%Y-%m-%d", "next", "ppb", "ppm", 25, 101325)`);
  state.source = { wide: true, files: stations.map((s) => s.source_file), extra, stations };
  const links = $("#sampleLinks");
  links.replaceChildren(el("span", { className: "hint", textContent: "Download the sample files to see the format:" }));
  for (const path of [...made.files, "/tmp/sample/stations.csv"]) {
    const name = path.split("/").pop();
    const b = el("button", { className: "btn ghost", textContent: name });
    b.onclick = async () => { await ready; download(await webR.FS.readFile(path), name); };
    links.append(b);
  }
  await loaded(info, true);
});

// ---- steps ------------------------------------------------------------------
function go(step) {
  $$(".steps button").forEach((b) => b.classList.toggle("on", b.dataset.step === step));
  $$(".step").forEach((s) => (s.hidden = s.id !== "step-" + step));
}
$$(".steps button").forEach((b) => (b.onclick = () => go(b.dataset.step)));
$$("[data-go]").forEach((b) => (b.onclick = () => go(b.dataset.go)));
const enable = (steps, on) => steps.forEach((s) => ($(`.steps button[data-step=${s}]`).disabled = !on));

function cards(box, list) {
  box.replaceChildren(...list.map(([value, label]) =>
    el("div", { className: "card" }, el("b", { textContent: value }), el("span", { textContent: label }))));
}
const num = (v) => Number(v).toLocaleString("en-US");
const notes = (box, list) => box.replaceChildren(...list.map((n) => el("div", { className: "note", textContent: n })));

async function loaded(info, sample) {
  state.info = info;
  state.sample = sample;
  cards($("#overviewCards"), [
    [info.stations.length, "stations"], [info.pollutants.length, "pollutants"],
    [num(info.rows), "station-hour-pollutant rows"], [`${info.from.slice(0, 4)}–${info.to.slice(0, 4)}`, `${info.from} to ${info.to}`],
    [num(info.review_n), "rows held for review"], [num(info.pm10_below_pm25), "hours with PM10 below PM2.5"]]);
  notes($("#overviewNotes"), info.notes);
  table($("#overviewTable"), info.table, { missing_pct: "missing %", flat_6h_values: "values in flat runs of 6 h or more" });
  table($("#reviewTable"), info.review);
  $("#reviewBox").hidden = !info.review_n;
  options($("#availPol"), info.pollutants);
  options($("#exPol"), info.pollutants);
  chips($("#exSites"), info.stations);
  $("#exPlot").replaceChildren();
  // Screening opens on the latest year so the first run is quick.
  const year = new Date(info.to + "T00:00:00Z");
  year.setUTCFullYear(year.getUTCFullYear() - 1);
  year.setUTCDate(year.getUTCDate() + 1);
  const recent = year.toISOString().slice(0, 10) > info.from ? year.toISOString().slice(0, 10) : info.from;
  for (const [a, b, start] of [["#exFrom", "#exTo", info.from], ["#scFrom", "#scTo", recent]]) {
    $(a).value = start;
    $(b).value = info.to;
  }
  chips($("#scSites"), info.stations, sizeHint);
  chips($("#scPols"), info.pollutants, sizeHint);
  $("#results").hidden = true;
  $("#runMsg").hidden = true;
  sizeHint();
  enable(["check", "explore", "screen"], true);
  enable(["plots", "lab", "export"], false);
  go("check");
  await drawAvailability();
}

async function drawAvailability() {
  const res = await capture(`app_availability(${rs($("#availPol").value)})`, 1000, 320);
  showImages($("#availPlot"), res.images, "availability");
}
$("#availPol").onchange = drawAvailability;

$("#exDraw").onclick = () => busy($("#exDraw"), null, async () => {
  const sites = chosen($("#exSites"));
  if (!sites.length) throw new Error("Choose at least one station.");
  const res = await capture(`app_explore(${rs($("#exKind").value)}, ${rs($("#exPol").value)}, ${rvec(sites)},
    ${rs($("#exFrom").value)}, ${rs($("#exTo").value)})`, 1000, 560);
  showImages($("#exPlot"), res.images, $("#exKind").value);
});

// ---- step 4: screening ------------------------------------------------------
function estimate() {
  const sites = chosen($("#scSites")).length, all = state.info.stations.length;
  const pols = new Set(chosen($("#scPols")));
  if (pols.has("PM10") || pols.has("PM2.5")) { pols.add("PM10"); pols.add("PM2.5"); }
  const days = (new Date($("#scTo").value) - new Date($("#scFrom").value)) / 864e5 + 1 + 120;
  const span = (new Date(state.info.to) - new Date(state.info.from)) / 864e5 + 1;
  return ($("#scNb").checked && state.info.has_coords ? all : sites) * pols.size * Math.min(days, span) * 24;
}
function sizeHint() {
  if (!state.info) return;
  const n = estimate();
  $("#scSize").textContent = !(n > 0) ? "" :
    `About ${num(Math.round(n / 1000) * 1000)} rows will be processed. A large selection can take a few minutes.` +
    (n > 900000 ? " This is very large for a browser and may fail. Choose fewer years, or use the R script in RStudio." :
     n > 450000 ? " The comparison and profile plots are switched off at this size." : "");
}
["#scFrom", "#scTo", "#scNb"].forEach((s) => ($(s).onchange = sizeHint));

$("#run").onclick = () => busy($("#run"), $("#runMsg"), async () => {
  const sites = chosen($("#scSites")), pols = chosen($("#scPols"));
  if (!sites.length || !pols.length) throw new Error("Choose at least one station and one pollutant.");
  const from = $("#scFrom").value, to = $("#scTo").value;
  if (!from || !to || from > to) throw new Error("Check the From and To dates.");
  const [cover, gap] = $("#scPreset").value.split("|");
  let r;
  try {
    r = await rJSON(`app_screen(${rvec(sites)}, ${rvec(pols)}, ${rs(from)}, ${rs(to)}, ${rnum($("#scSt").value, "ST cutoff")},
      ${rnum($("#scDc").value, "dc")}, ${$("#scPm").value}, ${$("#scNb").checked ? "TRUE" : "FALSE"}, ${cover}, ${gap},
      ${rnum($("#scLv").value, "Minimum hours")}, ${rs($("#scEq").value)})`);
  } catch (e) {
    $("#results").hidden = true;
    enable(["plots", "lab", "export"], false);
    if (/memory|allocate/i.test(e.message)) throw new Error("The browser ran out of memory. Choose a shorter period or fewer pollutants, then reload the page.");
    throw e;
  }
  await showResults(r, sites, pols);
});

async function showResults(r, sites, pols) {
  cards($("#resultCards"), [
    [num(r.observed), "readings screened"], [num(r.flagged), "readings flagged"],
    [(100 * r.flagged / Math.max(1, r.observed)).toFixed(2) + "%", "of readings flagged"],
    [num(r.unresolved), "readings not fully judged"], [r.seconds + " s", "run time"]]);
  const extra = [...r.notes];
  if (!r.spatial) extra.push("The spatial (ST) and low-variation checks were off for this run.");
  notes($("#resultNotes"), extra);
  table($("#checkTable"), r.checks, { judged_pct: "judged %", flagged_pct_of_judged: "flagged % of judged" });
  table($("#byTable"), r.by, { st: "ST", lv: "low variation", lp: "PM10<PM2.5" });
  table($("#episodeTable"), r.episodes, { minimum: "lowest value", maximum: "highest value" });
  table($("#paperTable"), await rJSON("app_paper()"), { applicable: "rows", assessed: "judged", pct_all: "your flagged %",
    pct_assessed: "your % of judged", paper_pct: "paper %", difference_pp: "difference (points)" });
  if (state.sample) {
    table($("#truthTable"), await rJSON("app_truth()"), {}, (n, v) =>
      n !== "result" ? "" : v.startsWith("found") ? "good" : "bad");
  }
  $("#truthBox").hidden = !state.sample;
  $("#results").hidden = false;
  const flaggedSite = r.flagged_sites.find((s) => sites.includes(s)) ?? sites[0];
  for (const id of ["#plSite", "#fnSite"]) options($(id), sites, flaggedSite);
  for (const id of ["#plPol", "#fnPol"]) options($(id), pols);
  enable(["plots", "lab", "export"], true);
  $("#plPlot").replaceChildren();
  $("#fnPlot").replaceChildren();
  $("#script").hidden = true;
  await jump();
  showFunction();
}

// ---- step 5: package plots ----------------------------------------------------
const PLOTS = [
  ["series", "Time series with flags", "site pol check window", "Hourly readings. Red stars are flags."],
  ["st", "Station and neighbours (ST)", "site pol window", "The audited station in blue, nearby stations in grey."],
  ["lv", "Low variation", "site pol window", "Stuck or flat readings."],
  ["periodic", "Periodic pattern", "site pol window", "Flags that repeat at the same hour."],
  ["profile", "Same-hour profile", "site pol window", "The 11-day same-hour mean and 3-hour median behind the periodic check."],
  ["lp", "PM10 against PM2.5", "site window", "PM10 should not be below PM2.5."],
  ["comparison", "Time-only against joint decision", "site pol window", "What the neighbours change. Needs a smaller selection."],
  ["map", "Station map", "pol at", "All stations at one hour. A ring marks an ST flag."],
  ["summary", "Overview of all checks", "", "Flags and judged share for every check."],
  ["rates", "Flag rate by year", "check", "Percent flagged in each year."],
  ["annual", "Yearly means", "pol check", "Mean by year before and after removing flagged readings."],
  ["diurnal", "Hour-of-day means", "pol check", "Mean by hour before and after removing flagged readings."],
  ["impact", "Change of station means", "pol check", "How much removing flags changes each station mean."],
  ["benchmark", "Against the published rates", "", "Your flag rates beside Table 3 of Wu et al. (2018)."],
];
options($("#plType"), PLOTS.map((p) => [p[0], p[1]]));
function plotFields() {
  const p = PLOTS.find((x) => x[0] === $("#plType").value);
  const need = p[2].split(" ");
  for (const f of ["site", "pol", "check", "window", "at"]) $$(".f-" + f).forEach((e) => (e.hidden = !need.includes(f)));
  $("#plHelp").textContent = p[3];
}
plotFields();

async function jump() {
  const type = $("#plType").value;
  const check = { st: "st", comparison: "st", map: "st", lv: "lv", periodic: "periodic", profile: "periodic", lp: "lp" }[type] ?? $("#plCheck").value;
  const pols = [...$("#plPol").options].map((o) => o.value);
  const pol = type === "lp" ? "PM10" : $("#plPol").value;
  if (type === "lp" && !pols.includes("PM10")) return;
  const r = await rJSON(`app_first_flag(${rs(check)}, ${rs($("#plSite").value)}, ${rs(pol)})`);
  $("#plFrom").value = r.from;
  $("#plTo").value = r.to;
  $("#plAt").value = r.at;
}
async function drawPlot() {
  const type = $("#plType").value;
  const size = type === "impact" || type === "map" ? [1000, 680] : [1000, 560];
  const res = await capture(`app_plot(${rs(type)}, ${rs($("#plSite").value)}, ${rs($("#plPol").value)},
    ${rs($("#plFrom").value)}, ${rs($("#plTo").value)}, ${rs($("#plAt").value)}, ${rs($("#plCheck").value)})`, ...size);
  showImages($("#plPlot"), res.images, `paod_${type}`);
}
$("#plType").onchange = () => { plotFields(); $("#plPlot").replaceChildren(); jump(); };
$("#plSite").onchange = $("#plPol").onchange = jump;
$("#plJump").onclick = () => busy($("#plJump"), null, async () => { await jump(); await drawPlot(); });
$("#plDraw").onclick = () => busy($("#plDraw"), null, drawPlot);

// ---- step 6: function lab -----------------------------------------------------
// [name, group, what it does, input, output, code]. SITE and POL are set in R first.
const hourly = "x <- series(SITE, POL)\n";
const nb = `ids <- setdiff(unique(FIT$data$station_id), SITE)
x <- series(SITE, POL)
hours <- seq(min(VIEW$data$datetime), by = "hour", length.out = length(x))
grid <- function(s) {
  d <- FIT$data[FIT$data$station_id == s & FIT$data$pollutant == POL, ]
  d$concentration[match(as.numeric(hours), as.numeric(d$datetime))]
}
neighbours <- sapply(ids, grid)
pos <- STATIONS[match(c(SITE, ids), STATIONS$station_id), ]
km <- sqrt(((pos$longitude[-1] - pos$longitude[1]) * 101.8)^2 + ((pos$latitude[-1] - pos$latitude[1]) * 111.2)^2)
`;
const partial = "min_coverage = 0.75, max_gap = 12";
const monthlyCode = "m <- paod_monthly(paod_daily(paod_clean(VIEW), tz = APP$tz))\n";
const FUNCTIONS = [
  ["paod_control", "Settings", "Collects all analysis settings.", "Settings values", "A settings list", "str(paod_control(dc_km = 20))"],
  ["paod_thresholds", "Settings", "Lists the probability cutoffs.", "ST cutoff", "Named numbers", "paod_thresholds(FIT$control$st_threshold)"],
  ["paod_range_check", "Checks", "Marks values outside the instrument range.", "Values, pollutant, PM limit", "TRUE/FALSE per value", hourly + "table(paod_range_check(x, POL, pm_max = 1000)$outlier_range, useNA = 'ifany')"],
  ["paod_large", "Checks", "Finds very large errors.", "Hourly series", "Scores and flags", hourly + `r <- paod_large(x, ${partial})\nhead(r[which(r$outlier_large), ])\ntable(r$outlier_large, useNA = 'ifany')`],
  ["paod_filter", "Temporal", "Smooths the series with a low-pass filter.", "Hourly series", "Filtered series", hourly + `f <- paod_filter(x, ${partial})\nplot(head(x, 240), type = 'l', col = 'grey50', ylab = POL, xlab = 'hour')\nlines(head(f, 240), col = 'blue')`],
  ["paod_localization", "Spatial", "Turns distance into a weight.", "Distances (km), dc", "Weights from 1 to 0", "km <- 0:50\nplot(km, paod_localization(km, FIT$control$dc_km), type = 'l', ylab = 'weight')"],
  ["paod_agreement", "Spatial", "How well two stations agree over time.", "Two hourly series", "Correlation-based agreement", nb + `summary(paod_agreement(x, neighbours[, 1], ${partial}))`],
  ["paod_spatial", "Spatial", "Estimates the value from nearby stations.", "Target, neighbours, distances", "Spatial estimate per hour", nb + `sp <- paod_spatial(x, neighbours, km, FIT$control$dc_km, ${partial})\nhead(sp[!is.na(sp$spatial_estimate), ])`],
  ["paod_st", "Checks", "Joint spatial and temporal check.", "Series and spatial estimate", "ST scores and flags", nb + `sp <- paod_spatial(x, neighbours, km, FIT$control$dc_km, ${partial})\nst <- paod_st(x, sp$spatial_estimate, FIT$control)\ntable(st$outlier_st, useNA = 'ifany')`],
  ["paod_lv", "Checks", "Finds stuck or flat signals.", "Series, spatial residual and scale", "Low-variation flags", nb + `sp <- paod_spatial(x, neighbours, km, FIT$control$dc_km, ${partial})\nst <- paod_st(x, sp$spatial_estimate, FIT$control)\nlv <- paod_lv(x, st$spatial_residual, st$spatial_scale, FIT$control)\ntable(lv$outlier_lv, useNA = 'ifany')`],
  ["paod_periodic", "Checks", "Finds errors that repeat daily.", "Hourly series", "Periodic flags", hourly + "r <- paod_periodic(x, 0.75, 12)\ntable(r$outlier_periodic, useNA = 'ifany')"],
  ["paod_pm10_pm25", "Checks", "Marks PM10 below PM2.5.", "PM10 and PM2.5 series", "Flags", "r <- paod_pm10_pm25(series(SITE, 'PM10'), series(SITE, 'PM2.5'))\ntable(r$outlier_lp, useNA = 'ifany')"],
  ["paod_detect", "Full run", "Runs every check (here on one station).", "Long table, settings, stations", "A paod object", "d <- FIT$data[FIT$data$station_id == SITE, c('station_id', 'datetime', 'pollutant', 'concentration', 'unit', 'pm_max')]\nfit <- paod_detect(d, FIT$control, spatial = FALSE, pm_max = d$pm_max)\nfit"],
  ["paod_summary", "Results", "Counts flags and coverage by group.", "A paod object", "Table", "paod_summary(VIEW, by = 'pollutant', check = c('any', 'st', 'lv', 'periodic', 'lp'))"],
  ["paod_coverage", "Results", "What could and could not be judged.", "A paod object", "Table per station and pollutant", "paod_coverage(VIEW)"],
  ["paod_episodes", "Results", "Groups flagged hours into periods.", "A paod object, a check", "Table of periods", "head(paod_episodes(VIEW, 'any'), 20)"],
  ["paod_sensitivity", "Results", "ST flags at other cutoffs.", "A paod object with details", "Table", "paod_sensitivity(VIEW)"],
  ["paod_plot_data", "Plots", "The numbers behind a plot.", "A paod object, plot type", "Data frame", "head(paod_plot_data(VIEW, 'series', station = SITE, pollutant = POL), 20)"],
  ["paod_plot", "Plots", "Draws one of the plot types.", "A paod object, plot type", "A figure", "paod_plot(VIEW, 'diurnal', pollutant = POL, tz = APP$tz)"],
  ["paod_panels", "Plots", "Several plots on one page.", "A list of plot settings", "A figure", "paod_panels(FIT, list(\n  list(type = 'series', station = SITE, pollutant = POL, tz = APP$tz),\n  list(type = 'diurnal', pollutant = POL, tz = APP$tz)), ncol = 1)"],
  ["paod_save", "Plots", "Writes a figure to a file.", "A paod object, file name", "PNG, PDF or SVG file", "paod_save(VIEW, '/tmp/summary.pdf', 'summary', overwrite = TRUE)\nfile.size('/tmp/summary.pdf')"],
  ["paod_report", "Plots", "Writes a multi-page report.", "A paod object, PDF name", "PDF file (see Download)", "paod_report(VIEW, '/tmp/report.pdf', tz = APP$tz, overwrite = TRUE)\nfile.size('/tmp/report.pdf')"],
  ["paod_clean", "Cleaning", "Adds a column with flagged values blanked.", "A paod object", "Data with value_clean", "cl <- paod_clean(VIEW)\ntable(cl$clean_status)"],
  ["paod_daily", "Pooling", "Daily means with coverage rules.", "Cleaned data", "Daily table", "daily <- paod_daily(paod_clean(VIEW), tz = APP$tz)\nhead(daily[daily$eligible, ], 10)"],
  ["paod_monthly", "Pooling", "Monthly means from daily means.", "Daily table", "Monthly table", monthlyCode + "head(m, 12)"],
  ["paod_network", "Pooling", "Mean across stations.", "Monthly table", "Network table", monthlyCode + "head(paod_network(m, min_stations = 3), 12)"],
  ["paod_pool", "Pooling", "Daily, monthly and network in one step.", "Cleaned data", "List of tables", "p <- paod_pool(paod_clean(VIEW), tz = APP$tz)\np$exclusions"],
  ["paod_import", "Input", "Reads one wide CSV per station.", "Files, stations, columns, units", "Long data and review queue", "d <- data.frame(Date = '2024-01-01', Time = c('01:00:00', '02:00:00'), PM25 = c(80, 75))\nwrite.csv(d, '/tmp/Demo.csv', row.names = FALSE)\npaod_import('/tmp/Demo.csv', pollutants = c('PM2.5' = 'PM25'), units = c('PM2.5' = 'ug/m3'))$data"],
  ["paod_convert_units", "Input", "Converts ppb or ppm to mass units.", "Long data, temperature, pressure", "Converted data", "paod_convert_units(data.frame(pollutant = c('SO2', 'CO'), concentration = c(5, 1), unit = c('ppb', 'ppm')), 25, 101325)"],
  ["paod_read_pilot", "Input", "Reads a prepared CSV with UTC times.", "CSV file with a pm_max column", "A paod object", "d <- head(VIEW$data[VIEW$data$station_id == SITE & VIEW$data$pollutant == POL, c('station_id', 'datetime', 'pollutant', 'concentration')], 800)\nd$datetime <- format(d$datetime, '%Y-%m-%d %H:%M:%S', tz = 'UTC')\nd$pm_max <- 1000\nwrite.csv(d, '/tmp/pilot.csv', row.names = FALSE)\npaod_read_pilot('/tmp/pilot.csv')"],
  ["paod_example", "Input", "The built-in synthetic example.", "Nothing", "A paod object", "demo <- paod_example()\ndemo\nhead(demo$data[, 1:5])"],
];
const select = $("#fnSelect");
for (const group of [...new Set(FUNCTIONS.map((f) => f[1]))]) {
  select.append(el("optgroup", { label: group }, ...FUNCTIONS.filter((f) => f[1] === group)
    .map((f) => el("option", { value: f[0], textContent: f[0] + "()" }))));
}
function showFunction() {
  const f = FUNCTIONS.find((x) => x[0] === select.value);
  $("#fnInfo").replaceChildren(...[["Does", f[2]], ["Input", f[3]], ["Output", f[4]]]
    .flatMap(([k, v]) => [el("dt", { textContent: k }), el("dd", { textContent: v })]));
  $("#fnCode").value = f[5];
  $("#fnOut").hidden = true;
  $("#fnPlot").replaceChildren();
}
select.onchange = showFunction;
showFunction();
$("#fnRun").onclick = () => busy($("#fnRun"), null, async () => {
  const out = $("#fnOut");
  out.hidden = true;
  $("#fnPlot").replaceChildren();
  try {
    await rRun(`SITE <- ${rs($("#fnSite").value)}; POL <- ${rs($("#fnPol").value)}`);
    const res = await capture($("#fnCode").value, 1000, 520, true);
    out.textContent = res.text || "(no printed output)";
    showImages($("#fnPlot"), res.images, select.value);
  } catch (e) {
    out.textContent = "Error: " + clean(e);
  }
  out.hidden = false;
});
$("#fnCopy").onclick = () => navigator.clipboard.writeText($("#fnCode").value);

// ---- step 7: downloads ------------------------------------------------------
$$("[data-export]").forEach((b) => (b.onclick = () => busy(b, $("#exportMsg"), async () => {
  const path = await rText(`app_export(${rs(b.dataset.export)})`);
  download(await webR.FS.readFile(path), "paod_" + path.split("/").pop());
})));
$("#inputsCsv").onclick = () => busy($("#inputsCsv"), $("#exportMsg"), async () => {
  const path = await rText("app_export_inputs()");
  download(await webR.FS.readFile(path), "paod_observations.csv");
});
$("#stationsCsv").onclick = () => busy($("#stationsCsv"), $("#exportMsg"), async () => {
  const text = await rText(`{ s <- APP$coords
    if (is.null(s)) stop("No coordinates were given.")
    ${state.source?.wide ? `s <- ${coordFrame(state.source.stations)}` : ""}
    paste(utils::capture.output(utils::write.csv(s, row.names = FALSE)), collapse = "\\n") }`);
  download(text, "paod_stations.csv");
});
$("#makeScript").onclick = () => busy($("#makeScript"), $("#exportMsg"), async () => {
  const src = state.source;
  let extra = "list()";
  if (src.wide) {
    const e = src.extra;
    extra = `list(date = ${rs(e.date)}, time = ${rs(e.time)}, pollutants = list(${Object.entries(e.pollutants)
      .map(([k, v]) => `${rs(k)} = ${rs(v)}`).join(", ")}), date_format = ${rs(e.date_format)}, midnight = ${rs(e.midnight)},
      gas_unit = ${rs(e.gas_unit)}, co_unit = ${rs(e.co_unit)}, temperature_c = ${e.temperature_c}, pressure_pa = ${e.pressure_pa})`;
  }
  const code = await rText(`app_script(${src.wide ? rvec(src.files) : "NULL"}, ${src.wide ? "TRUE" : "FALSE"}, ${extra})`);
  $("#script").textContent = code;
  $("#script").hidden = false;
  download(code, "paod_analysis.R");
});
