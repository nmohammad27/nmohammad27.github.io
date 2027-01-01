// Layout and interactions. All updateable lists live in data/content.js.
"use strict";
const $ = (selector, base = document) => base.querySelector(selector);
const $$ = (selector, base = document) => Array.from(base.querySelectorAll(selector));
const page = document.body.dataset.page;
const siteRoot = document.body.dataset.root || "";
const shapes = {
  spark: '<path d="M10 4Q10 12 2 13Q10 14 10 22Q11 14 19 13Q11 12 10 4ZM19 2v6m-3-3h6"/>',
  play: '<path d="M6 4l13 8-13 8z"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/>',
  shuffle: '<path d="M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3c2 0 3-2 4-3M14 9q2-3 4-3h3m-3-3 3 3-3 3"/>',
  palette: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18Z" fill="currentColor"/>',
  codeforces: '<path fill="currentColor" stroke="none" d="M2 9h5v12H2zM9 3h6v18H9zM17 12h5v9h-5z"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  upRight: '<path d="M6 18 18 6M6 6h12v12"/>',
  up: '<path d="M12 20V4m-7 7 7-7 7 7"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  menu: '<path d="M3 5h18M3 12h18M3 19h18"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  moon: '<path d="M20.7 14.2a9 9 0 0 1-11-11A9 9 0 1 0 20.7 14.2Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
  search: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  email: '<rect x="2" y="4.5" width="20" height="15" rx="2.6"/><path d="m3 6 9 7 9-7"/>',
  scholar:
    '<path d="m1 9 11-6 11 6-11 6Z" fill="currentColor" stroke="none"/><path d="m5 13v4l7 4 7-4v-4l-7 4Z" fill="currentColor" stroke="none"/><path d="M22 10v6"/>',
  orcid:
    '<circle fill="currentColor" stroke="none" cx="12" cy="12" r="11"/><path stroke="var(--bg)" d="M7 10v7m4-9h2a4.5 4.5 0 0 1 0 9h-2zM7 7v.05"/>',
  github:
    '<path fill="currentColor" stroke="none" d="M12 .8a11.5 11.5 0 0 0-3.64 22.4c.6.1.8-.25.8-.56v-2.2c-3.17.7-3.85-1.32-3.85-1.32-.5-1.34-1.26-1.7-1.26-1.7-1.04-.72.08-.71.08-.71 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.41-1.26.74-1.54-2.54-.29-5.2-1.27-5.2-5.7 0-1.25.45-2.3 1.18-3.09-.12-.29-.51-1.45.11-3.05 0 0 .96-.31 3.16 1.18a11 11 0 0 1 5.76 0C17.1 5.17 18.07 5.5 18.07 5.5c.62 1.58.24 2.76.12 3.04a4.5 4.5 0 0 1 1.18 3.1c0 4.42-2.69 5.4-5.24 5.68.41.35.78 1.07.78 2.14v3.18c0 .32.2.66.8.56A11.5 11.5 0 0 0 12 .8Z"/>',
  linkedin:
    '<rect x="1" y="1" width="22" height="22" fill="currentColor" stroke="none" rx="3"/><path d="M6.5 10v8m0-12v.15M11 10v8m0-4.4c0-4.8 6.6-5.1 6.6-.2V18" stroke="var(--bg)" stroke-width="2.6"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  link: '<path d="m10 13 4-4M8 10l-3 3a4.25 4.25 0 0 0 6 6l3-3m2-2 3-3a4.25 4.25 0 0 0-6-6l-3 3"/>',
};
function icon(name) {
  const wrap = document.createElement("span");
  wrap.className = "icon";
  wrap.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    shapes[name] +
    "</svg>";
  return wrap;
}
function make(tag, text = "", cls = "") {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text) el.textContent = text;
  return el;
}
function link(label, url, symbol) {
  const a = make("a", label);
  a.href = url;
  if (symbol) a.append(icon(symbol));
  return a;
}
$$("[data-icon]").forEach((el) => el.replaceWith(icon(el.dataset.icon)));
// Open the web CV from the navigation bar and the About page's Full CV link.
// Only links marked data-cv-pdf on the CV page should open the download.
$$('a[data-cv], a.text-link[href="cv/nur-mohammad-cv.pdf"]').forEach((el) => {
  el.href = siteRoot + "cv.html";
  if (el.hasAttribute("data-cv")) el.setAttribute("aria-label", "CV – Curriculum vitae");
});
$$("a[data-cv-pdf]").forEach((el) => {
  if (profile.cv) el.href = siteRoot + profile.cv;
});
$$("a[data-profile-link]").forEach((el) => {
  const url = profile[el.dataset.profileLink];
  if (url) el.href = url;
  else el.hidden = true;
});
$$("[data-email]").forEach((el) => {
  el.textContent = profile.email;
  el.href = "mailto:" + profile.email;
});
$$("[data-scholar]").forEach((el) => (el.href = profile.scholar));
const mode = $(".mode"),
  menu = $(".menu"),
  bar = $(".bar");
const paletteMenu = make("div", "", "palette-menu");
paletteMenu.hidden = true;
paletteMenu.id = "palette-menu";
mode.after(paletteMenu);
mode.setAttribute("aria-controls", paletteMenu.id);
mode.setAttribute("aria-expanded", "false");
function paletteOpen(show) {
  paletteMenu.hidden = !show;
  mode.setAttribute("aria-expanded", String(show));
}
function applyPalette(name) {
  const root = document.documentElement;
  root.dataset.theme = name === "light" ? "light" : "dark";
  root.dataset.palette = name;
  mode.replaceChildren(icon(name === "light" ? "sun" : name === "dusk" ? "palette" : "moon"));
  mode.title = "Choose color theme";
  mode.setAttribute("aria-label", mode.title);
  for (const btn of paletteMenu.children) btn.setAttribute("aria-pressed",btn.dataset.choice === name);
}
for (const [id, label] of [["dark","Midnight"],["light","Paper"],["dusk","Dusk"]]) {
  const btn = make("button",label);
  btn.dataset.choice = id;
  btn.onclick = () => {
    applyPalette(id);
    try { localStorage.setItem("nm-theme", id); } catch {}
    paletteOpen(false);
    mode.focus();
  };
  paletteMenu.append(btn);
}
applyPalette(document.documentElement.dataset.palette || document.documentElement.dataset.theme || "dark");
mode.onclick = () => { menuState(false); paletteOpen(paletteMenu.hidden); };
document.addEventListener("click", e => { if (!mode.contains(e.target) && !paletteMenu.contains(e.target)) paletteOpen(false); });
document.addEventListener("keydown", e => {
  if(e.key === "Escape" && !paletteMenu.hidden) { paletteOpen(false); mode.focus(); }
});
function menuState(open) {
  bar.classList.toggle("menu-open", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.replaceChildren(icon(open ? "close" : "menu"));
}
menu.onclick = () => menuState(!bar.classList.contains("menu-open"));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && bar.classList.contains("menu-open")) {
    menuState(false);
    menu.focus();
  }
});
document.addEventListener("click", (e) => {
  if (!e.composedPath().includes(bar) && bar.classList.contains("menu-open")) menuState(false);
});

// Use the same official links in Teaching and News. Teaching has its own PDF button.
function eventDocuments(item, deck, showSlides) {
  const group = make("div", "", showSlides ? "actions" : "mini-links");
  group.style.marginTop = "9px";
  const add = (label, url) => {
    if (!url || !label) return;
    const a = link(label, url, "upRight");
    if (deck) a.setAttribute("aria-label", label + " — " + deck.title);
    group.append(a);
  };
  if (showSlides && deck) add(item.slidesLabel || "Presentation (PDF)", deck.url);
  if (!item.after) add(item.link, item.url);
  add("Event report", item.reportUrl);
  return group;
}

// Profile and news
if ($("#profiles")) {
  for (const [key, label] of Object.entries({
    github: "GitHub", codeforces: "Codeforces", scholar: "Google Scholar",
    linkedin: "LinkedIn", orcid: "ORCID", email: "Email",
  })) {
    if (!profile[key]) continue;
    const a = link(label, key === "email" ? "mailto:" + profile.email : profile[key]);
    a.setAttribute("aria-label",label);
    a.title=label;
    a.replaceChildren(icon(key));
    $("#profiles").append(a);
  }
  const fmt = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  for (const item of news) {
    const row = make("li"),
      time = make("time", fmt.format(new Date(item.date + "T00:00:00Z"))),
      p = make("p", item.text);
    time.dateTime = item.date;
    if (item.url && (!item.slidesId || item.after)) p.append(" ", link(item.link, item.url));
    if (item.after) p.append((/^[.,]/.test(item.after) ? "" : " ") + item.after);
    row.append(time);
    if (item.slidesId) {
      const deck = materials.find((entry) => entry.id === item.slidesId);
      const body = make("div");
      const docs = eventDocuments(item, deck, true);
      body.append(p);
      if (docs.childElementCount) body.append(docs);
      row.append(body);
    } else {
      row.append(p);
    }
    $("#news-list").append(row);
  }
  const toggle = $("#news-toggle");
  function newsState(open) {
    $$("#news-list li").forEach((li, i) => (li.hidden = i >= 4 && !open));
    toggle.hidden = news.length <= 4;
    toggle.replaceChildren(open ? "Show less" : "All news", icon(open ? "minus" : "plus"));
    toggle.setAttribute("aria-expanded", String(open));
  }
  toggle.onclick = () => newsState(toggle.getAttribute("aria-expanded") !== "true");
  newsState(false);
}

// Accessible citation panels, downloadable references and copy fallback.
async function copyText(text, btn) {
  const prev = Array.from(btn.childNodes);
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const temp = make("textarea");
    temp.value = text;
    document.body.append(temp);
    temp.select();
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch {}
    temp.remove();
    if (!copied) {
      window.prompt("Copy this text", text);
      return;
    }
  }
  btn.textContent = "Copied";
  btn.disabled = true;
  setTimeout(() => {
    btn.replaceChildren(...prev);
    btn.disabled = false;
  }, 1600);
}
function panel(actions, parent, id, title, content) {
  const btn = make("button", title),
    box = make("div", "", "panel");
  box.id = id;
  box.hidden = true;
  box.append(content);
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-controls", id);
  btn.onclick = () => {
    box.hidden = !box.hidden;
    btn.setAttribute("aria-expanded", String(!box.hidden));
  };
  actions.append(btn);
  parent.append(box);
  return box;
}
function paper(p) {
  const row = make("article", "", "paper entry");
  row.id = p.id;
  const side = make("div", p.kind, "side");
  side.append(make("span", String(p.year)));
  const body = make("div"),
    title = make("h3"),
    by = make("p", "", "authors"),
    where = make("p", "", "where");
  if (p.links?.length) title.append(link(p.title, p.links[0][1]));
  else title.textContent = p.title;
  p.authors.forEach((a, i) => {
    if (i) by.append(i === p.authors.length - 1 ? " and " : ", ");
    by.append(a === profile.name ? make("strong", a) : a);
  });
  where.append(make("em", p.venue), p.detail ? " · " + p.detail : "");
  const actions = make("div", "", "actions");
  body.append(title, by, where, actions);
  if (p.summary) panel(actions, body, p.id + "-summary", "Summary", make("p", p.summary));
  for (const [name, url] of p.links || [])
    actions.append(link(name, url, url.startsWith("https:") ? "upRight" : "arrow"));
  if (p.bib) {
    const box = panel(actions, body, p.id + "-bib", "BibTeX", make("pre", p.bib));
    const copy = make("button", "Copy BibTeX", "plain");
    copy.onclick = () => copyText(p.bib, copy);
    const save = link(
      "Download .bib",
      "data:text/plain;charset=utf-8," + encodeURIComponent(p.bib + "\n"),
      "download",
    );
    save.download = p.id + ".bib";
    const controls = make("div", "", "mini-links");
    controls.append(copy, save);
    box.append(controls);
  }
  row.append(side, body);
  return row;
}
function resource(m) {
  const row = make("article", "", "material");
  row.id = m.id;
  const info = make("div");
  if (m.context) info.append(make("div", m.context, "eyebrow"));
  info.append(make("h3", m.title), make("p", m.description));
  const event = news.find((item) => item.slidesId && item.slidesId === m.id);
  if (event) {
    const docs = eventDocuments(event, m, false);
    if (docs.childElementCount) info.append(docs);
  }
  const a = link(m.action, m.url, m.download ? "download" : "upRight");
  a.className = "text-link";
  a.setAttribute("aria-label", m.action + " — " + m.title);
  if (m.download) a.download = "";
  const side = make("span", m.type, "side");
  if (m.slideDate) side.append(make("span", m.slideDate));
  row.append(side, info, a);
  return row;
}
function note(n) {
  const detail = make("details", "", "note");
  detail.id = n.id;
  const s = make("summary");
  s.append(make("span", n.topic, "side"), make("strong", n.title), icon("plus"));
  const body = make("div", "", "note-body");
  for (const p of n.paragraphs) body.append(make("p", p));
  const links = make("div", "", "mini-links");
  if (n.related) links.append(link(n.related[0], n.related[1], "arrow"));
  const copy = make("button", "Copy link", "plain");
  copy.append(icon("link"));
  copy.onclick = () =>
    copyText(
      (location.protocol === "file:"
        ? "https://nmohammad27.github.io/notes.html"
        : location.href.split("#")[0]) +
        "#" +
        n.id,
      copy,
    );
  links.append(copy);
  body.append(links);
  detail.append(s, body);
  return detail;
}
function listing(id, items, render, key, categoryOrder) {
  const container = $(id);
  if (!container) return;
  const rows = items.map(render);
  container.append(...rows);
  const filters = $("#filters"),
    q = $("#search");
  if (!filters || !q) return;
  let active = "All";
  const types = categoryOrder || [...new Set(items.map((item) => item[key]))];
  const emptyMessage = $("#empty-message");
  function apply() {
    const term = q.value.toLowerCase().trim();
    let shown = 0;
    rows.forEach((el, i) => {
      el.hidden =
        !(active === "All" || items[i][key] === active) ||
        !el.textContent.toLowerCase().includes(term);
      if (!el.hidden) shown++;
    });
    $$("#filters button").forEach((b) =>
      b.setAttribute("aria-pressed", String(b.textContent === active)),
    );
    const empty = $(".empty");
    empty.hidden = shown !== 0;
    if (emptyMessage && shown === 0) {
      const categoryExists = active === "All" || items.some((item) => item[key] === active);
      emptyMessage.textContent = !categoryExists
        ? `There are no ${active.toLowerCase()} entries yet. New resources added to this category will appear here.`
        : term
          ? "No matches found. Try another keyword or show all entries."
          : "No entries are available yet.";
    }
    $("#results").textContent = shown + (shown === 1 ? " result" : " results");
  }
  for (const type of ["All", ...types]) {
    const b = make("button", type);
    b.type = "button";
    b.onclick = () => {
      active = type;
      apply();
    };
    filters.append(b);
  }
  q.oninput = apply;
  $("#reset").onclick = () => {
    q.value = "";
    active = "All";
    apply();
    q.focus();
  };
  apply();
}
listing(
  "#papers",
  page === "index" ? publications.filter((p) => p.selected) : publications,
  paper,
  "kind",
);
listing("#articles", notes, note, "topic", [
  "Statistical inference",
  "Sampling and estimation",
  "Statistical reasoning",
  "Descriptive statistics",
  "Problems",
]);
if (page === "teaching") listing("#resources", materials, resource, "type", [
  "Seminar & Conference Talks",
  "Statistical Concept",
  "Advanced Statistical Concept",
  "Puzzle Problem",
  "ML Concept",
  "Worksheet",
  "Programming",
]);

// Interactive Mouse in a Maze demonstration.
const mazeNext = $("#maze-next");
if (mazeNext) {
  const mazePaths = ["maze-path-1", "maze-path-2", "maze-path-3"].map((id) => $("#" + id));
  const mazeTime = $("#maze-time");
  const mazeMoves = $("#maze-moves");
  const mazeJourney = $("#maze-journey");
  const mazeMessage = $("#maze-message");
  const mazeStatus = $("#maze-status");
  const choices = [
    { door: "Door 1", minutes: 3, path: "maze-path-1", escaped: true },
    { door: "Door 2", minutes: 5, path: "maze-path-2", escaped: false },
    { door: "Door 3", minutes: 7, path: "maze-path-3", escaped: false },
  ];
  let elapsed = 0;
  let moves = 0;
  let escaped = false;

  function resetMaze() {
    elapsed = 0;
    moves = 0;
    escaped = false;
    mazePaths.forEach((path) => path.classList.remove("is-active"));
    mazeTime.textContent = "0 min";
    mazeMoves.textContent = "0";
    mazeJourney.textContent = "Not started";
    mazeStatus.textContent = "Waiting for the first move";
    mazeMessage.textContent = "The mouse is waiting. Press “Let the mouse choose” to begin.";
    mazeNext.disabled = false;
    mazeNext.innerHTML = 'Let the mouse choose <span aria-hidden="true">→</span>';
  }

  mazeNext.onclick = () => {
    if (escaped) return;
    const choice = choices[Math.floor(Math.random() * choices.length)];
    elapsed += choice.minutes;
    moves += 1;
    mazePaths.forEach((path) => path.classList.toggle("is-active", path.id === choice.path));
    mazeTime.textContent = elapsed + " min";
    mazeMoves.textContent = String(moves);

    if (choice.escaped) {
      escaped = true;
      mazeJourney.textContent = "Escaped!";
      mazeStatus.textContent = "The mouse is outside";
      mazeMessage.textContent =
        `The mouse chose ${choice.door.toLowerCase()} and escaped. This journey took ${elapsed} minutes in ${moves} choice${moves === 1 ? "" : "s"}. Try another journey to see how much the result can vary.`;
      mazeNext.disabled = true;
      mazeNext.textContent = "Mouse escaped";
    } else {
      mazeJourney.textContent = "Back in the room";
      mazeStatus.textContent = "A loop — choose again";
      mazeMessage.textContent =
        `${choice.door} took ${choice.minutes} minutes and led back to the same room. The clock keeps running: ${elapsed} minutes so far. The mouse must choose again.`;
    }
  };

  $("#maze-reset").onclick = resetMaze;
  resetMaze();
}

// Simulate many independent mouse journeys and compare their average duration.
const mazeRuns = $("#maze-runs");
if (mazeRuns) {
  const runsValue = $("#maze-runs-value");
  const averageOutput = $("#maze-sim-average");
  const theoryOutput = $("#maze-sim-theory");
  const simNote = $("#maze-sim-note");
  const simulateButton = $("#maze-simulate");

  function updateRunCount() {
    runsValue.textContent = Number(mazeRuns.value).toLocaleString("en-US");
  }
  mazeRuns.oninput = updateRunCount;
  updateRunCount();

  function simulateOneMouse() {
    let totalMinutes = 0;
    // The probability of escape on each choice is 1/3, so this loop terminates
    // quickly on average. The guard prevents an exceptional runaway loop.
    let choicesMade = 0;
    while (choicesMade < 10000) {
      choicesMade += 1;
      const door = Math.floor(Math.random() * 3);
      if (door === 0) {
        totalMinutes += 3;
        return totalMinutes;
      }
      totalMinutes += door === 1 ? 5 : 7;
    }
    return totalMinutes;
  }

  simulateButton.onclick = () => {
    const count = Number(mazeRuns.value);
    let total = 0;
    for (let i = 0; i < count; i += 1) total += simulateOneMouse();
    const average = total / count;
    averageOutput.textContent = average.toFixed(2) + " min";
    theoryOutput.textContent = "15 min";
    simNote.textContent =
      `Across ${count.toLocaleString("en-US")} simulated journeys, the average was ${average.toFixed(2)} minutes. It will not be exactly 15 every time; with more journeys, the average generally settles closer to the theoretical expectation.`;
  };
}

// Preserve bookmarks from the original one-page site.
function visitHash() {
  const key = location.hash.slice(1);
  if (!key) return;
  if (page === "index") {
    const redirect = {
      research: "research",
      notes: "notes",
      teaching: "teaching",
      projects: "projects",
      publications: "publications",
      demo: "teaching",
      "mouse-maze": "teaching",
    };
    for (const item of materials) redirect[item.id] = "teaching";
    for (const item of notes) redirect[item.id] = "notes";
    if (Object.hasOwn(redirect, key)) {
      const dest = redirect[key];
      location.replace(dest + ".html" + (dest === key ? "" : "#" + key));
      return;
    }
  }
  const target = document.getElementById(key);
  if (!target) return;
  if (target.hidden && $("#reset") && target.matches("article,details")) $("#reset").click();
  if (target.matches("details")) target.open = true;
  requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
}
window.addEventListener("hashchange", visitHash);
if (location.hash) document.fonts.ready.then(visitHash);

if ($("#releases")) {
  for (const r of releases) {
    const row = make("article", "", "entry release");
    row.id = r.id;
    const meta = make("div", r.kind, "side");
    meta.append(make("span",r.version));
    const main = make("div"), tags = make("div","","tech"), actions = make("div","","actions");
    for (const name of r.stack) tags.append(make("span",name));
    for (const [label,url] of r.links) {
      const external = url.startsWith("https://");
      actions.append(link(label,external ? url : siteRoot + url,external ? "upRight" : "arrow"));
    }
    main.append(make("h2",r.title),make("p",r.text),tags,actions);
    row.append(meta,main);
    $("#releases").append(row);
  }
  visitHash();
}
