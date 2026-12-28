# Helper functions of the PAOD web app. The screening itself is done by the
# package code in paod.R; this file only reads files, selects data and draws
# the exploration charts.

# ---- small JSON writer (no extra packages in the browser) --------------------
js_str <- function(x) {
  if (!length(x)) return(character(0))
  x <- enc2utf8(as.character(x))
  x <- gsub("\\", "\\\\", x, fixed = TRUE)
  x <- gsub("\"", "\\\"", x, fixed = TRUE)
  x <- gsub("\n", "\\n", x, fixed = TRUE)
  x <- gsub("\r", "\\r", x, fixed = TRUE)
  x <- gsub("\t", "\\t", x, fixed = TRUE)
  x <- gsub("[[:cntrl:]]", " ", x)
  paste0("\"", x, "\"")
}
to_json <- function(x) {
  if (is.null(x)) return("null")
  if (is.data.frame(x)) {
    cols <- vapply(x, function(v) to_json(I(v)), "")
    return(paste0("{\"names\":", to_json(I(names(x))), ",\"n\":", nrow(x),
                  ",\"cols\":[", paste(cols, collapse = ","), "]}"))
  }
  if (is.list(x)) {
    body <- vapply(x, to_json, "")
    if (is.null(names(x))) return(paste0("[", paste(body, collapse = ","), "]"))
    return(paste0("{", paste0(js_str(names(x)), ":", body, collapse = ","), "}"))
  }
  boxed <- inherits(x, "AsIs")
  if (boxed) class(x) <- setdiff(class(x), "AsIs")
  out <- if (is.logical(x)) {
    ifelse(x, "true", "false")
  } else if (is.numeric(x) && !inherits(x, c("Date", "POSIXt"))) {
    ifelse(is.finite(x), formatC(x, digits = 10, format = "g"), "null")
  } else {
    js_str(if (is.character(x) || is.factor(x)) as.character(x) else format(x, trim = TRUE))
  }
  out[is.na(x)] <- "null"
  if (!boxed && length(x) == 1L) out else paste0("[", paste(out, collapse = ","), "]")
}

POLLUTANTS <- c("PM2.5", "PM10", "SO2", "NO2", "CO", "O3")
SITE_COLOURS <- c("#1a50ae", "#c2571f", "#0f7f73", "#8a4fbf", "#b0305c", "#7a6a12",
                  "#2b8fc4", "#5c6b7a")
APP <- new.env()

quiet_warnings <- function(expr) {
  notes <- character()
  value <- withCallingHandlers(expr, warning = function(w) {
    notes <<- c(notes, conditionMessage(w))
    invokeRestart("muffleWarning")
  })
  list(value = value, notes = unique(notes))
}

# ---- reading -------------------------------------------------------------------
read_table_file <- function(path) {
  if (grepl("[.]rds$", path, ignore.case = TRUE)) {
    d <- readRDS(path)
    if (inherits(d, "paod")) d <- d$data
    if (!is.data.frame(d)) stop("The RDS file must hold a data frame.")
    return(d)
  }
  first <- readLines(path, n = 1L, warn = FALSE)
  first <- sub("^\ufeff", "", first)
  count <- function(ch) lengths(regmatches(first, gregexpr(ch, first, fixed = TRUE)))
  sep <- c(",", ";", "\t")[which.max(c(count(","), count(";"), count("\t")))]
  d <- utils::read.table(path, header = TRUE, sep = sep, quote = "\"", comment.char = "",
                         colClasses = "character", check.names = FALSE,
                         fill = TRUE, strip.white = TRUE, na.strings = c("", "NA"))
  names(d) <- sub("^\ufeff|^\u00ef\u00bb\u00bf", "", names(d))
  d
}

# Look at the first rows so the page can offer column choices.
app_peek <- function(paths) {
  d <- read_table_file(paths[1])
  sample_of <- function(v) utils::head(as.character(v[!is.na(v)]), 200)
  formats <- c("%Y-%m-%d", "%d-%m-%Y", "%d/%m/%Y", "%m/%d/%Y", "%Y/%m/%d")
  guess <- ""
  date_col <- names(d)[tolower(names(d)) == "date"][1]
  if (!is.na(date_col)) {
    s <- sample_of(d[[date_col]])
    share <- vapply(formats, function(f) mean(!is.na(as.Date(s, format = f)) &
                    format(as.Date(s, format = f), f) == s), 0)
    if (length(s) && max(share, na.rm = TRUE) > 0.9) guess <- formats[which.max(share)]
  }
  to_json(list(columns = I(names(d)), rows = nrow(d), date_format = guess,
               head = utils::head(as.data.frame(lapply(d, as.character),
                                                check.names = FALSE), 5)))
}

to_number <- function(v, what) {
  if (is.numeric(v)) return(v)
  v <- trimws(as.character(v))
  v[v %in% c("", "NA", "NaN", "-", "N/A")] <- NA
  n <- suppressWarnings(as.numeric(v))
  bad <- !is.na(v) & !is.finite(n)
  if (any(bad)) stop("Text found in ", what, ", for example \"", v[which(bad)[1]], "\".")
  n
}

convert_gases <- function(obs, temperature_c, pressure_pa) {
  if (any(obs$unit %in% c("ppb", "ppm"))) {
    obs <- paod_convert_units(obs, temperature_c, pressure_pa)
  }
  obs
}

# One wide CSV per station, read by the package importer.
app_load_wide <- function(files, stations, date, time, pollutants, tz, date_format,
                          midnight, gas_unit, co_unit, temperature_c, pressure_pa) {
  units <- c("PM2.5" = "ug/m3", PM10 = "ug/m3", SO2 = gas_unit, NO2 = gas_unit,
             CO = co_unit, O3 = gas_unit)[names(pollutants)]
  res <- quiet_warnings(paod_import(files, stations = stations[c("source_file", "station_id")],
    date = date, time = time, pollutants = pollutants, tz = tz,
    date_format = date_format, midnight = midnight, units = units))
  imported <- res$value
  obs <- convert_gases(imported$data, temperature_c, pressure_pa)
  APP$review <- imported$review[intersect(c("source_file", "source_line", date, time,
                                            "issue"), names(imported$review))]
  coords <- unique(stations[c("station_id", "longitude", "latitude")])
  app_finish(obs, coords, tz, res$notes)
}

# One long file: one row per station, hour and pollutant.
app_load_long <- function(path, map, stations, tz, gas_unit, co_unit,
                          temperature_c, pressure_pa) {
  d <- read_table_file(path)
  need <- unlist(map[c("station", "datetime", "pollutant", "value")])
  if (!all(need %in% names(d))) stop("Choose the four observation columns.")
  if (anyDuplicated(need)) stop("Choose a different column for each field.")
  when <- d[[map$datetime]]
  if (!inherits(when, "POSIXct")) {
    text <- trimws(as.character(when))
    utc_marked <- grepl("Z$", text)
    text <- sub("Z$", "", sub("T", " ", text))
    day_only <- grepl("^\\d{4}-\\d{2}-\\d{2}$", text)
    text[day_only] <- paste(text[day_only], "00:00:00")
    text <- sub("^(\\d{4}-\\d{2}-\\d{2} \\d{1,2}:\\d{2})$", "\\1:00", text)
    zone <- if (length(text) && all(utc_marked)) "UTC" else tz
    when <- as.POSIXct(text, format = "%Y-%m-%d %H:%M:%S", tz = zone)
    if (anyNA(when)) {
      stop("Date-time must look like 2024-01-31 13:00:00. Problem: \"",
           d[[map$datetime]][which(is.na(when))[1]], "\"")
    }
  }
  attr(when, "tzone") <- "UTC"
  off <- as.numeric(when) %% 3600 != 0
  if (any(off)) stop("Times must be whole hours in the chosen time zone.")

  pol <- trimws(as.character(d[[map$pollutant]]))
  pol[toupper(pol) %in% c("PM25", "PM2.5", "PM2_5")] <- "PM2.5"
  pol[toupper(pol) %in% c("PM10", "SO2", "NO2", "CO", "O3")] <-
    toupper(pol[toupper(pol) %in% c("PM10", "SO2", "NO2", "CO", "O3")])
  if (!all(pol %in% POLLUTANTS)) {
    stop("Unknown pollutant: ", paste(utils::head(setdiff(pol, POLLUTANTS), 3), collapse = ", "))
  }
  gas <- pol %in% c("SO2", "NO2", "O3")
  unit <- if ("unit" %in% names(d)) as.character(d$unit) else
    ifelse(gas, gas_unit, ifelse(pol == "CO", co_unit, "ug/m3"))
  obs <- data.frame(station_id = trimws(as.character(d[[map$station]])),
                    datetime = when, pollutant = pol,
                    concentration = to_number(d[[map$value]], map$value), unit = unit)
  if ("pm_max" %in% names(d)) obs$pm_max <- to_number(d$pm_max, "pm_max")

  coords <- NULL
  if (!is.null(stations)) {
    coords <- unique(stations[c("station_id", "longitude", "latitude")])
  } else if (all(c("longitude", "latitude") %in% names(d))) {
    coords <- unique(data.frame(station_id = obs$station_id,
      longitude = to_number(d$longitude, "longitude"),
      latitude = to_number(d$latitude, "latitude")))
    if (anyDuplicated(coords$station_id)) stop("A station has two different coordinates.")
  }

  # Same rule as paod_import: repeated station-hours are held, not guessed.
  key <- paste(obs$station_id, as.numeric(obs$datetime), obs$pollutant)
  dup <- duplicated(key) | duplicated(key, fromLast = TRUE)
  APP$review <- if (any(dup)) {
    data.frame(source_line = which(dup) + 1L, station_id = obs$station_id[dup],
               datetime_utc = format(obs$datetime[dup], tz = "UTC"),
               pollutant = obs$pollutant[dup], issue = "duplicate_hour")
  } else NULL
  notes <- if (any(dup)) paste(sum(dup), "rows share a station, hour and pollutant; held for review.")
  obs <- convert_gases(obs[!dup, ], temperature_c, pressure_pa)
  app_finish(obs, coords, tz, notes)
}

app_finish <- function(obs, coords, tz, notes) {
  if (!nrow(obs) || all(is.na(obs$concentration))) {
    stop("No usable readings. Check the date format, the time column and the pollutant columns.")
  }
  ids <- sort(unique(obs$station_id))
  if (!is.null(coords)) {
    coords$longitude <- suppressWarnings(as.numeric(coords$longitude))
    coords$latitude <- suppressWarnings(as.numeric(coords$latitude))
    coords <- coords[coords$station_id %in% ids, ]
    if (nrow(coords) != length(ids) || anyNA(coords$longitude) || anyNA(coords$latitude) ||
        any(abs(coords$longitude) > 180 | abs(coords$latitude) > 90)) {
      coords <- NULL
      notes <- c(notes, "Coordinates are missing or invalid, so the spatial (ST) and low-variation checks are off.")
    }
  } else {
    notes <- c(notes, "No coordinates given, so the spatial (ST) and low-variation checks are off.")
  }
  rownames(obs) <- NULL
  APP$obs <- obs
  APP$coords <- coords
  APP$tz <- tz
  APP$truth_active <- FALSE
  OBS <<- obs
  STATIONS <<- coords
  FIT <<- VIEW <<- NULL
  app_overview(notes)
}

# ---- data check ------------------------------------------------------------------
app_overview <- function(notes = NULL) {
  obs <- APP$obs
  g <- split(seq_len(nrow(obs)), list(obs$station_id, obs$pollutant), drop = TRUE)
  rows <- lapply(g, function(i) {
    v <- obs$concentration[i]
    t <- as.numeric(obs$datetime[i]) / 3600
    o <- order(t); v <- v[o]; t <- t[o]
    span <- diff(range(t)) + 1
    same <- !is.na(v) & c(FALSE, diff(v) == 0 & diff(t) == 1) %in% TRUE
    run <- rle(same)
    flat <- sum(run$lengths[run$values & run$lengths >= 5] + 1)
    seen <- v[!is.na(v)]
    data.frame(station = obs$station_id[i[1]], pollutant = obs$pollutant[i[1]],
      values = length(seen),
      missing_pct = round(100 * (1 - length(seen) / span), 1),
      median = if (length(seen)) signif(stats::median(seen), 4) else NA,
      max = if (length(seen)) signif(max(seen), 4) else NA,
      negative = sum(seen < 0), zero = sum(seen == 0),
      flat_6h_values = flat)
  })
  table <- do.call(rbind, rows)
  table <- table[order(table$station, match(table$pollutant, POLLUTANTS)), ]
  lp <- 0
  pm <- obs[obs$pollutant %in% c("PM10", "PM2.5"), ]
  if (nrow(pm)) {
    key <- paste(pm$station_id, as.numeric(pm$datetime))
    a <- pm$pollutant == "PM10"
    j <- match(key[a], key[!a])
    lp <- sum(pm$concentration[a] < pm$concentration[!a][j], na.rm = TRUE)
  }
  range_local <- format(range(obs$datetime), "%Y-%m-%d", tz = APP$tz)
  to_json(list(
    stations = I(sort(unique(obs$station_id))),
    pollutants = I(intersect(POLLUTANTS, unique(obs$pollutant))),
    rows = nrow(obs), from = range_local[1], to = range_local[2],
    pm10_below_pm25 = lp, has_coords = !is.null(APP$coords),
    notes = I(as.character(notes)), table = table,
    review_n = if (is.null(APP$review)) 0 else nrow(APP$review),
    review = if (is.null(APP$review)) NULL else utils::head(APP$review, 100),
    coords = APP$coords))
}

local_window <- function(obs, from, to, pad_days = 0) {
  lo <- as.POSIXct(paste(from, "00:00:00"), tz = APP$tz) - pad_days * 86400
  hi <- as.POSIXct(paste(to, "23:00:00"), tz = APP$tz) + pad_days * 86400
  attr(lo, "tzone") <- attr(hi, "tzone") <- "UTC"   # same zone as the data
  obs$datetime >= lo & obs$datetime <= hi
}

# ---- exploration charts ------------------------------------------------------------
new_plot_frame <- function(x, y, ylab, main, xaxt = "s") {
  plot(x, y, type = "n", xlab = "", ylab = ylab, main = main, xaxt = xaxt,
       bty = "n", las = 1)
  graphics::grid(nx = NA, ny = NULL, col = "#e3e9f0", lty = 1)
}

unit_of <- function(pol) if (pol == "CO") "mg/m3" else "ug/m3"

app_explore <- function(kind, pol, sites, from, to) {
  obs <- APP$obs
  obs <- obs[local_window(obs, from, to) & obs$station_id %in% sites, ]
  if (!any(!is.na(obs$concentration))) stop("No values for this selection.")
  all_sites <- sort(unique(APP$obs$station_id))
  colour <- stats::setNames(SITE_COLOURS[(seq_along(all_sites) - 1) %% 8 + 1], all_sites)
  graphics::par(mar = c(3.5, 4.5, 3.5, 1), mgp = c(3, 0.7, 0), family = "sans")

  if (kind == "correlation") {
    w <- obs[!is.na(obs$concentration), ]
    w$key <- paste(w$station_id, as.numeric(w$datetime))
    keys <- unique(w$key)
    pols <- intersect(POLLUTANTS, unique(w$pollutant))
    m <- sapply(pols, function(p) {
      x <- w[w$pollutant == p, ]
      x$concentration[match(keys, x$key)]
    })
    return(heat(stats::cor(m, use = "pairwise.complete.obs"),
                "Correlation between pollutants (selected stations, hourly)"))
  }
  d <- obs[obs$pollutant == pol & !is.na(obs$concentration), ]
  if (!nrow(d)) stop("No ", pol, " values for this selection.")
  present <- intersect(sites, unique(d$station_id))
  if (kind == "station_correlation") {
    if (length(present) < 2) stop("Choose at least two stations.")
    hours <- sort(unique(as.numeric(d$datetime)))
    m <- sapply(present, function(s) {
      x <- d[d$station_id == s, ]
      x$concentration[match(hours, as.numeric(x$datetime))]
    })
    return(heat(stats::cor(m, use = "pairwise.complete.obs"),
                paste(pol, "correlation between stations (hourly)")))
  }

  local <- as.POSIXlt(d$datetime, tz = APP$tz)
  ylab <- paste0(pol, " (", unit_of(pol), ")")
  if (kind %in% c("series", "daily", "monthly", "trend")) {
    step <- switch(kind, series = "hour", daily = "day", "month")
    bucket <- switch(step, hour = as.numeric(d$datetime),
                     day = as.numeric(as.Date(format(local, "%Y-%m-%d"))),
                     month = as.numeric(as.Date(format(local, "%Y-%m-01"))))
    agg <- stats::aggregate(list(y = d$concentration), list(site = d$station_id, x = bucket), mean)
    x_of <- function(v) if (step == "hour") as.POSIXct(v, origin = "1970-01-01", tz = APP$tz) else
      as.Date(v, origin = "1970-01-01")
    width <- c(hour = 3600, day = 1, month = 1)[[step]]
    title <- switch(kind, series = "Hourly values", daily = "Daily means",
                    monthly = "Monthly means", trend = "Monthly means and linear trend")
    new_plot_frame(x_of(range(agg$x)), range(agg$y), ylab, paste(title, "-", pol))
    for (s in present) {
      a <- agg[agg$site == s, ]
      grid_x <- if (step == "month") {
        as.numeric(seq(x_of(min(a$x)), x_of(max(a$x)), by = "month"))
      } else seq(min(a$x), max(a$x), by = width)
      y <- a$y[match(grid_x, a$x)]
      lines(x_of(grid_x), y, col = colour[s], lwd = if (step == "hour") 1 else 1.8)
      lone <- which(!is.na(y) & is.na(c(NA, y[-length(y)])) & is.na(c(y[-1], NA)))
      points(x_of(grid_x[lone]), y[lone], col = colour[s], pch = 16, cex = 0.5)
      if (kind == "trend" && nrow(a) >= 12) {
        fit <- stats::lm(y ~ x, data = a)
        lines(x_of(range(a$x)), stats::predict(fit, data.frame(x = range(a$x))),
              col = colour[s], lwd = 2, lty = 2)
      }
    }
  } else {
    key <- switch(kind, hourofday = local$hour, weekday = local$wday,
                  season = local$mon + 1L, yearly = local$year + 1900L)
    agg <- stats::aggregate(list(y = d$concentration), list(site = d$station_id, x = key), mean)
    title <- switch(kind, hourofday = "Mean by hour of day", weekday = "Mean by weekday",
                    season = "Mean by month of the year", yearly = "Mean by year")
    new_plot_frame(range(agg$x), c(0, max(agg$y) * 1.05), ylab, paste(title, "-", pol),
                   xaxt = "n")
    ticks <- sort(unique(agg$x))
    labels <- switch(kind, weekday = c("Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat")[ticks + 1],
                     season = month.abb[ticks], ticks)
    graphics::axis(1, at = ticks, labels = labels)
    for (s in present) {
      a <- agg[agg$site == s, ]
      lines(a$x, a$y, col = colour[s], lwd = 2, type = "o", pch = 16)
    }
  }
  graphics::legend("top", inset = c(0, -0.06), legend = present, col = colour[present],
                   lwd = 2, horiz = length(present) <= 5, bty = "n", xpd = TRUE, cex = 0.85)
  invisible()
}

heat <- function(m, title) {
  k <- ncol(m)
  graphics::par(mar = c(7, 8, 3.5, 1))
  plot(NA, xlim = c(0.5, k + 0.5), ylim = c(k + 0.5, 0.5), axes = FALSE, xlab = "",
       ylab = "", main = title, xaxs = "i", yaxs = "i")
  ramp <- grDevices::colorRamp(c("#b2521c", "#f2f2f2", "#1a50ae"))
  for (i in seq_len(k)) for (j in seq_len(k)) {
    r <- m[i, j]
    fill <- if (is.na(r)) "#ffffff" else grDevices::rgb(ramp((r + 1) / 2), maxColorValue = 255)
    graphics::rect(j - 0.49, i - 0.49, j + 0.49, i + 0.49, col = fill, border = NA)
    graphics::text(j, i, if (is.na(r)) "-" else sprintf("%.2f", r),
                   col = if (!is.na(r) && abs(r) > 0.55) "white" else "#132742")
  }
  graphics::axis(1, seq_len(k), colnames(m), tick = FALSE, las = 2)
  graphics::axis(2, seq_len(k), rownames(m), tick = FALSE, las = 1)
  invisible()
}

# Drawn with rectangles: raster images stay blank on the browser canvas.
app_availability <- function(pol) {
  d <- APP$obs[APP$obs$pollutant == pol, ]
  if (!nrow(d)) stop("No ", pol, " in this data.")
  month <- format(d$datetime, "%Y-%m-01", tz = APP$tz)
  sites <- sort(unique(d$station_id))
  months <- seq(as.Date(min(month)), as.Date(max(month)), by = "month")
  have <- table(factor(d$station_id[!is.na(d$concentration)], sites),
                factor(month[!is.na(d$concentration)], as.character(months)))
  days <- as.numeric(diff(c(months, seq(max(months), by = "month", length.out = 2)[2])))
  share <- pmin(sweep(unclass(have), 2, days * 24, "/"), 1)
  graphics::par(mar = c(3, 9, 3, 1), family = "sans")
  shade <- grDevices::colorRampPalette(c("#eef1f6", "#9bbcee", "#123a82"))(20)
  plot(NA, xlim = c(0.5, length(months) + 0.5), ylim = c(0.5, length(sites) + 0.5),
       axes = FALSE, xlab = "", ylab = "", xaxs = "i", yaxs = "i",
       main = paste(pol, "- share of hours with a value, by month (dark = complete)"))
  cell <- expand.grid(i = seq_along(sites), j = seq_along(months))
  graphics::rect(cell$j - 0.5, cell$i - 0.5, cell$j + 0.5, cell$i + 0.5, border = NA,
                 col = shade[1 + floor(19 * share[cbind(cell$i, cell$j)])])
  at <- which(format(months, "%m") == "01")
  if (!length(at)) at <- seq_along(months)
  graphics::axis(1, at, format(months[at], if (length(months) > 18) "%Y" else "%b %Y"), tick = FALSE)
  graphics::axis(2, seq_along(sites), sites, las = 1, tick = FALSE)
  graphics::abline(h = seq_along(sites) + 0.5, col = "white", lwd = 3)
  invisible()
}

# ---- screening ----------------------------------------------------------------------
app_screen <- function(sites, pols, from, to, st_threshold, dc_km, pm_max,
                       neighbours, min_coverage, max_gap, lv_min_hours, equation13) {
  obs <- APP$obs
  use_pols <- pols
  if (any(c("PM10", "PM2.5") %in% pols)) use_pols <- union(pols, c("PM10", "PM2.5"))
  spatial <- !is.null(APP$coords)
  use_sites <- if (neighbours && spatial) unique(obs$station_id) else sites
  # 60 extra days on each side give the 30-day windows their full context.
  keep <- obs$pollutant %in% use_pols & obs$station_id %in% use_sites &
    local_window(obs, from, to, pad_days = 60)
  d <- obs[keep, ]
  inside <- local_window(d, from, to) & d$station_id %in% sites & d$pollutant %in% pols
  if (!any(inside)) stop("No rows in this selection.")
  if (!"pm_max" %in% names(d)) d$pm_max <- pm_max
  control <- paod_control(st_threshold = st_threshold, dc_km = dc_km,
    lv_min_hours = lv_min_hours, equation13 = equation13,
    min_coverage = min_coverage, max_gap = if (max_gap <= 0) Inf else max_gap)
  details <- nrow(d) <= 450000
  spatial <- spatial && length(unique(d$station_id)) > 1
  coords <- if (spatial) APP$coords[APP$coords$station_id %in% d$station_id, ] else NULL
  FIT <<- VIEW <<- NULL
  gc()
  started <- Sys.time()
  res <- quiet_warnings(paod_detect(d, control, stations = coords, pm_max = d$pm_max,
                                    spatial = spatial, details = details))
  fit <- res$value
  view <- fit
  view$data <- fit$data[inside, ]
  FIT <<- fit
  VIEW <<- view
  APP$settings <- list(sites = sites, pols = pols, from = from, to = to,
    st_threshold = st_threshold, dc_km = dc_km, pm_max = pm_max, neighbours = neighbours,
    min_coverage = min_coverage, max_gap = max_gap, lv_min_hours = lv_min_hours,
    equation13 = equation13, spatial = spatial)
  app_results(res$notes, as.numeric(difftime(Sys.time(), started, units = "secs")))
}

app_results <- function(notes, seconds) {
  d <- VIEW$data
  names_of <- c(range = "Instrument range", large = "Large error", st = "Spatial and temporal (ST)",
                lv = "Low variation", periodic = "Periodic", lp = "PM10 below PM2.5")
  checks <- do.call(rbind, lapply(names(names_of), function(k) {
    v <- d[[paste0("outlier_", k)]]
    applies <- !d$missing_value & (k != "lp" | d$pollutant == "PM10")
    data.frame(check = names_of[[k]], applicable = sum(applies),
               judged = sum(!is.na(v) & applies), flagged = sum(v, na.rm = TRUE))
  }))
  checks$judged_pct <- round(100 * checks$judged / pmax(1, checks$applicable), 1)
  checks$flagged_pct_of_judged <- ifelse(checks$judged > 0,
    round(100 * checks$flagged / pmax(1, checks$judged), 2), NA)
  groups <- split(seq_len(nrow(d)), list(d$station_id, d$pollutant), drop = TRUE)
  by <- do.call(rbind, lapply(groups, function(i) {
    n <- function(k) sum(d[[paste0("outlier_", k)]][i], na.rm = TRUE)
    data.frame(station = d$station_id[i[1]], pollutant = d$pollutant[i[1]],
      observed = sum(!d$missing_value[i]), flagged = sum(d$outlier_any[i], na.rm = TRUE),
      range = n("range"), large = n("large"), st = n("st"), lv = n("lv"),
      periodic = n("periodic"), lp = n("lp"))
  }))
  by <- by[order(by$station, match(by$pollutant, POLLUTANTS)), ]
  episodes <- quiet_warnings(paod_episodes(VIEW, "any"))$value
  total <- NROW(episodes)
  if (total) {
    episodes <- episodes[order(-episodes$hours), ]
    episodes$start <- format(episodes$start, "%Y-%m-%d %H:%M", tz = APP$tz)
    episodes$end <- format(episodes$end, "%Y-%m-%d %H:%M", tz = APP$tz)
    episodes$check <- NULL
    episodes$minimum <- signif(episodes$minimum, 4)
    episodes$maximum <- signif(episodes$maximum, 4)
  }
  to_json(list(rows = nrow(d), observed = sum(!d$missing_value),
    flagged = sum(d$outlier_any, na.rm = TRUE),
    unresolved = sum(d$review_status == "unresolved"), seconds = round(seconds, 1),
    details = FIT$details, spatial = APP$settings$spatial, notes = I(as.character(notes)),
    checks = checks, by = by, episodes_total = total,
    episodes = if (total) utils::head(episodes, 100) else NULL,
    flagged_sites = I(as.character(unique(d$station_id[d$outlier_any %in% TRUE])))))
}

# First flag of a check, used to open each plot at an interesting place.
app_first_flag <- function(check, site, pol) {
  d <- VIEW$data
  d <- d[d$station_id == site & d$pollutant == pol, ]
  if (!nrow(d)) stop("This station and pollutant are not in the screened selection.")
  v <- if (check == "any") d$outlier_any else d[[paste0("outlier_", check)]]
  when <- if (any(v %in% TRUE)) min(d$datetime[v %in% TRUE]) else
    if (any(!is.na(v) & !d$missing_value)) min(d$datetime[!is.na(v) & !d$missing_value]) else
    if (any(!d$missing_value)) min(d$datetime[!d$missing_value]) else min(d$datetime)
  day <- as.Date(format(when, "%Y-%m-%d", tz = APP$tz))
  to_json(list(found = any(v %in% TRUE), from = as.character(day - 5),
               to = as.character(day + 5), at = format(when, "%Y-%m-%d %H:00", tz = APP$tz)))
}

app_plot <- function(type, site, pol, from, to, at, check) {
  if (is.null(FIT)) stop("Run the screening first.")
  tz <- APP$tz
  if (type %in% c("summary", "benchmark")) {
    paod_plot(VIEW, type, tz = tz)
  } else if (type == "rates") {
    paod_plot(VIEW, type, check = check, tz = tz)
  } else if (type %in% c("annual", "diurnal", "impact")) {
    paod_plot(VIEW, type, pollutant = pol, check = check, tz = tz)
  } else if (type == "map") {
    paod_plot(FIT, type, pollutant = pol, at = as.POSIXct(paste0(at, ":00"), tz = tz), tz = tz)
  } else {
    args <- list(FIT, type, station = site, from = from, to = to, tz = tz)
    if (type != "lp") args$pollutant <- pol
    if (type == "comparison") args$temporal_threshold <- 0.002
    if (type == "series") args$check <- check
    do.call(paod_plot, args)
  }
  invisible()
}

app_paper <- function() {
  b <- paod_plot_data(VIEW, "benchmark", tz = APP$tz)
  keep <- intersect(c("pollutant", "applicable", "assessed", "flagged", "pct_all",
                      "pct_assessed", "paper_pct", "difference_pp"), names(b))
  b <- as.data.frame(b)[keep]
  num <- vapply(b, is.double, NA)
  b[num] <- lapply(b[num], round, 2)
  to_json(b)
}

# ---- downloads --------------------------------------------------------------------
app_export <- function(what) {
  dir.create("/tmp/out", showWarnings = FALSE)
  path <- file.path("/tmp/out", paste0(what, if (what == "report") ".pdf" else ".csv"))
  if (what == "review") {
    utils::write.csv(if (is.null(APP$review)) data.frame() else APP$review, path, row.names = FALSE)
    return(path)
  }
  if (is.null(FIT)) stop("Run the screening first.")
  local <- function(d) {
    d$datetime_local <- format(d$datetime, "%Y-%m-%d %H:%M:%S", tz = APP$tz)
    d$datetime <- format(d$datetime, "%Y-%m-%d %H:%M:%S", tz = "UTC")
    d
  }
  if (what == "report") {
    quiet_warnings(paod_report(VIEW, path, tz = APP$tz, overwrite = TRUE,
      temporal_threshold = if (VIEW$details) 0.002 else NULL, benchmark = TRUE))
    return(path)
  }
  out <- switch(what,
    all_results = local(VIEW$data),
    flagged = local(VIEW$data[VIEW$data$outlier_any %in% TRUE, ]),
    cleaned = local(quiet_warnings(paod_clean(VIEW))$value),
    coverage = paod_coverage(VIEW),
    summary = paod_summary(VIEW, by = c("station", "pollutant"),
      check = c("any", "range", "large", "st", "lv", "periodic", "lp")))
  utils::write.csv(out, path, row.names = FALSE)
  path
}

q_vec <- function(x) paste0("c(", paste(js_str(x), collapse = ", "), ")")

# The same analysis as an R script for RStudio.
app_script <- function(files, wide, extra) {
  s <- APP$settings
  if (is.null(s)) stop("Run the screening first.")
  load_lines <- if (wide) c(
    paste0("files <- ", q_vec(files), "   # put the folder path in front if needed"),
    "stations <- read.csv(\"paod_stations.csv\")",
    sprintf("imported <- paod_import(files, stations = stations, date = %s, time = %s,",
            js_str(extra$date), js_str(extra$time)),
    paste0("  pollutants = c(", paste(sprintf("\"%s\" = \"%s\"", names(extra$pollutants),
                                             unlist(extra$pollutants)), collapse = ", "), "),"),
    sprintf("  tz = %s, date_format = %s, midnight = %s,", js_str(APP$tz),
            js_str(extra$date_format), js_str(extra$midnight)),
    paste0("  units = c(\"PM2.5\" = \"ug/m3\", PM10 = \"ug/m3\", SO2 = ", js_str(extra$gas_unit),
           ", NO2 = ", js_str(extra$gas_unit), ", CO = ", js_str(extra$co_unit), ", O3 = ",
           js_str(extra$gas_unit), ")[", q_vec(names(extra$pollutants)), "])"),
    "obs <- imported$data",
    if (extra$gas_unit %in% c("ppb", "ppm") || extra$co_unit %in% c("ppb", "ppm"))
      sprintf("obs <- paod_convert_units(obs, temperature_c = %s, pressure_pa = %s)",
              extra$temperature_c, extra$pressure_pa),
    "coords <- unique(stations[c(\"station_id\", \"longitude\", \"latitude\")])"
  ) else c(
    "# The app's \"Prepared observations\" download: UTC times, mass units.",
    "obs <- read.csv(\"paod_observations.csv\")",
    "obs$datetime <- as.POSIXct(obs$datetime, tz = \"UTC\")",
    "coords <- if (file.exists(\"paod_stations.csv\")) read.csv(\"paod_stations.csv\")"
  )
  paste(c(
    "# Generated by the PAOD web app. Run in RStudio with the PAOD package.",
    "library(PAOD)", "", load_lines, "",
    sprintf("tz <- %s", js_str(APP$tz)),
    sprintf("sites <- %s", q_vec(s$sites)),
    sprintf("pollutants <- %s", q_vec(s$pols)),
    sprintf("from <- as.POSIXct(\"%s 00:00:00\", tz = tz)", s$from),
    sprintf("to <- as.POSIXct(\"%s 23:00:00\", tz = tz)", s$to),
    "attr(from, \"tzone\") <- attr(to, \"tzone\") <- \"UTC\"",
    "# PM10 and PM2.5 are screened together; 60 extra days give full windows.",
    "use <- if (any(c(\"PM10\", \"PM2.5\") %in% pollutants)) union(pollutants, c(\"PM10\", \"PM2.5\")) else pollutants",
    if (s$neighbours && s$spatial) "keep_sites <- unique(obs$station_id)   # others act as neighbours"
    else "keep_sites <- sites",
    "d <- obs[obs$station_id %in% keep_sites & obs$pollutant %in% use &",
    "         obs$datetime >= from - 60 * 86400 & obs$datetime <= to + 60 * 86400, ]",
    sprintf("if (!\"pm_max\" %%in%% names(d)) d$pm_max <- %s", s$pm_max),
    sprintf("control <- paod_control(st_threshold = %s, dc_km = %s, lv_min_hours = %s,",
            s$st_threshold, s$dc_km, s$lv_min_hours),
    sprintf("  equation13 = %s, min_coverage = %s, max_gap = %s)", js_str(s$equation13),
            s$min_coverage, if (s$max_gap <= 0) "Inf" else s$max_gap),
    if (s$spatial) "fit <- paod_detect(d, control, stations = coords[coords$station_id %in% d$station_id, ], pm_max = d$pm_max)"
    else "fit <- paod_detect(d, control, spatial = FALSE, pm_max = d$pm_max)",
    "view <- fit",
    "view$data <- fit$data[fit$data$station_id %in% sites & fit$data$pollutant %in% pollutants &",
    "                      fit$data$datetime >= from & fit$data$datetime <= to, ]",
    "", "summary(view)", "paod_coverage(view)", "paod_plot(view, \"summary\", tz = tz)",
    "head(paod_episodes(view, \"any\"))"), collapse = "\n")
}

app_export_inputs <- function() {
  dir.create("/tmp/out", showWarnings = FALSE)
  o <- APP$obs
  o$datetime <- format(o$datetime, "%Y-%m-%d %H:%M:%S", tz = "UTC")
  utils::write.csv(o, "/tmp/out/paod_observations.csv", row.names = FALSE)
  "/tmp/out/paod_observations.csv"
}

# ---- function lab ---------------------------------------------------------------
# Helper for the lab: one station and pollutant on a regular hourly grid.
series <- function(site, pollutant) {
  d <- VIEW$data[VIEW$data$station_id == site & VIEW$data$pollutant == pollutant, ]
  if (!nrow(d)) stop("This station and pollutant are not in the screened selection.")
  hours <- seq(min(d$datetime), max(d$datetime), by = "hour")
  d$concentration[match(as.numeric(hours), as.numeric(d$datetime))]
}

# ---- synthetic sample with known errors ----------------------------------------
app_sample <- function(from, to, seed = 1) {
  set.seed(seed)
  dir.create("/tmp/sample", showWarnings = FALSE)
  sites <- data.frame(
    source_file = c("Dhaka_A.csv", "Dhaka_B.csv", "Dhaka_C.csv", "Gazipur.csv", "Narayanganj.csv"),
    station_id = c("Dhaka_A", "Dhaka_B", "Dhaka_C", "Gazipur", "Narayanganj"),
    longitude = c(90.390, 90.355, 90.420, 90.415, 90.500),
    latitude = c(23.760, 23.800, 23.730, 23.900, 23.660))
  hours <- seq(as.POSIXct(paste(from, "00:00:00"), tz = "UTC"),
               as.POSIXct(paste(to, "23:00:00"), tz = "UTC"), by = "hour")
  n <- length(hours)
  h <- as.POSIXlt(hours)$hour
  doy <- as.POSIXlt(hours)$yday
  ar <- function(sd, phi = 0.85) as.numeric(stats::filter(stats::rnorm(n, 0, sd * sqrt(1 - phi^2)),
                                                           phi, method = "recursive"))
  winter <- 1 + 0.55 * cos(2 * pi * (doy - 10) / 365)
  daily <- 1 + 0.25 * cos(2 * pi * (h - 22) / 24) + 0.12 * cos(4 * pi * (h - 9) / 24)
  region <- exp(ar(0.35, 0.93))
  base <- c("PM25" = 75, PM10 = 135, SO2 = 6, NO2 = 14, CO = 1.2, O3 = 10)
  truth <- list()
  planted <- list()                    # rows that the random gaps must not erase
  note <- function(site, pol, type, check, idx) {
    planted[[paste(site, sub("PM2.5", "PM25", pol, fixed = TRUE))]] <<- idx
    truth[[length(truth) + 1L]] <<- data.frame(station = site, pollutant = pol, error = type,
      check = check, start = format(hours[min(idx)], "%Y-%m-%d %H:00"), hours = length(idx),
      step = if (length(idx) > 1) idx[2] - idx[1] else 1)
  }
  # Positions as fractions of the period, so every length of sample has them all.
  at <- function(f, len = 1) { s <- max(1, min(n - len, round(f * n))); s:(s + len - 1) }
  for (k in seq_len(nrow(sites))) {
    site <- sites$station_id[k]
    w <- data.frame(Date = format(hours, "%Y-%m-%d"), Time = format(hours, "%H:00:00"))
    for (p in names(base)) {
      shape <- if (p == "O3") 1 + 0.9 * pmax(0, cos(2 * pi * (h - 14) / 24)) else daily
      w[[p]] <- base[[p]] * winter * shape * region * exp(ar(0.12, 0.6))
    }
    w$PM10 <- pmax(w$PM10, w$PM25 * 1.15)
    if (k == 1) {
      i <- at(0.30); w$PM25[i] <- 900; note(site, "PM2.5", "Sudden extreme spike", "large or st", i)
      i <- at(0.55, 36); w$PM25[i] <- 104; w$PM10[i] <- pmax(w$PM10[i], 130)
      note(site, "PM2.5", "Stuck monitor (same value)", "lv", i)
    }
    if (k == 2) {
      i <- at(0.40, 24); w$PM10[i] <- w$PM25[i] * 0.4; note(site, "PM10", "PM10 below PM2.5", "lp", i)
      i <- seq(at(0.65), by = 24, length.out = 8)
      w$NO2[i] <- w$NO2[i] * 3.5; note(site, "NO2", "Same-hour daily peak (zero check)", "periodic", i)
    }
    if (k == 3) {
      i <- at(0.45, 30); w$PM25[i] <- w$PM25[i] * 3.5; w$PM10[i] <- pmax(w$PM10[i] * 3.5, w$PM25[i] * 1.1)
      note(site, "PM2.5", "Local high period, neighbours normal", "st", i)
    }
    if (k == 4) {
      i <- at(0.20, 12); w$CO[i] <- -0.3; note(site, "CO", "Negative values", "range", i)
      i <- at(0.70, 6); w$PM10[i] <- 1200; note(site, "PM10", "Above instrument limit", "range", i)
    }
    if (k == 5) {
      i <- at(0.50, 48); w$O3[i] <- 0.5; note(site, "O3", "Near-zero flat signal", "lv", i)
    }
    for (p in names(base)) {          # short and long gaps
      miss <- sample(n, round(0.01 * n))
      start <- sample(max(1, n - 200), 1)
      if (p %in% c("SO2", "CO")) miss <- c(miss, start:min(n, start + 120))
      w[[p]][setdiff(miss, planted[[paste(site, p)]])] <- NA
    }
    w[names(base)] <- lapply(w[names(base)], round, 3)
    if (k == 2) w <- rbind(w[1:100, ], w[100, ], w[101:nrow(w), ])   # one repeated row
    utils::write.csv(w, file.path("/tmp/sample", sites$source_file[k]), row.names = FALSE)
  }
  utils::write.csv(sites, "/tmp/sample/stations.csv", row.names = FALSE)
  APP$truth <- do.call(rbind, truth)
  to_json(list(files = I(file.path("/tmp/sample", sites$source_file)), stations = sites))
}

# Which injected errors did PAOD find?
app_truth <- function() {
  t <- APP$truth
  if (is.null(t) || is.null(VIEW)) return("null")
  d <- VIEW$data
  out <- do.call(rbind, lapply(seq_len(nrow(t)), function(i) {
    first <- as.POSIXct(paste0(t$start[i], ":00"), tz = APP$tz)
    stamps <- as.numeric(first) + 3600 * t$step[i] * (seq_len(t$hours[i]) - 1)
    rows <- d$station_id == t$station[i] & d$pollutant == t$pollutant[i] &
      as.numeric(d$datetime) %in% stamps
    checks <- strsplit(t$check[i], " or ")[[1]]
    flags <- as.matrix(d[rows, paste0("outlier_", checks), drop = FALSE])
    found <- sum(rowSums(flags, na.rm = TRUE) > 0)
    judged <- sum(rowSums(!is.na(flags)) > 0)
    any_found <- sum(d$outlier_any[rows], na.rm = TRUE)
    status <- if (!sum(rows)) "outside selection" else if (found) "found" else
      if (any_found) "found by another check" else if (!judged) "not judged" else "missed"
    data.frame(station = t$station[i], pollutant = t$pollutant[i], error = t$error[i],
               expected_check = t$check[i], start = t$start[i], hours = t$hours[i],
               flagged_by_expected = found, flagged_by_any = any_found, result = status)
  }))
  to_json(out)
}
