PAOD_VERSION <- "0.2.0.9000"
paod_table3 <- function(...) file.path(PAOD_DIR, "wu2018-table3.csv")
load_example <- function(names, envir) {
  for (n in names) load(file.path(PAOD_DIR, paste0(n, '.rda')), envir = envir)
}
##### clean.R
# Screening never changes an observation. Mask a separate analysis column
# only when a researcher explicitly requests this step.
paod_clean <- function(x, checks = NULL, require_clear = FALSE,
                       value = "concentration", pollutant = "pollutant") {
  check_switch(require_clear, "require_clear")
  if (inherits(x, "paod")) {
    data <- x$data
    value <- x$columns$value
    pollutant <- x$columns$pollutant
    if (is.null(checks)) checks <- x$selected
    if (is.null(checks)) checks <- flag_columns
    if (is.null(data[["unit"]])) data$unit <- mass_unit(data[[pollutant]])
  } else {
    data <- x
    if (is.null(checks)) checks <- intersect(flag_columns, names(data))
  }
  require_columns(data, c(value, pollutant), "observations")
  raw <- data[[value]]
  if (is.logical(raw) && all(is.na(raw))) raw <- as.numeric(raw)
  check_series(raw, value)
  if (!is.character(checks) || !length(checks) || anyNA(checks)) {
    stop("Specify logical flag columns to review.")
  }
  # Custom logical columns are interpreted as applicable to every row.
  # In a fitted object, short names always denote PAOD flags. A raw
  # instrument column named "range" must not override outlier_range.
  short <- checks %in% sub("^outlier_", "", flag_columns)
  mapped <- paste0("outlier_", checks)
  use <- !checks %in% names(data) | (short & mapped %in% names(data))
  checks[use] <- mapped[use]
  require_columns(data, checks, "flagged data")
  if (!all(vapply(data[checks], is.logical, logical(1)))) stop("Flags must be logical.")
  added <- c("value_clean", "original_missing", "masked", "unresolved",
             "mask_reason", "clean_status", "clean_checks")
  if (any(added %in% names(data))) stop("Cleaning columns already exist.")

  test <- decision(data, as.character(data[[pollutant]]), checks)
  missing <- is.na(data[[value]])
  unresolved <- !missing & is.na(test$hit)
  reject <- !missing & test$hit %in% TRUE
  reason <- rep("", nrow(data))
  for (field in checks) {
    hit <- which(data[[field]] & !missing)
    if (length(hit)) {
      prefix <- ifelse(nzchar(reason[hit]), paste0(reason[hit], "|"), "")
      reason[hit] <- paste0(prefix, field)
    }
  }
  if (require_clear) {
    reject <- reject | unresolved
    reason[unresolved] <- "clearance_unavailable"
  } else if (any(unresolved)) {
    warning(sum(unresolved), " unresolved numeric readings retained. Inspect clean_status.",
            call. = FALSE)
  }

  data$clean_status <- "clear_selected"
  data$clean_status[unresolved] <- "unresolved"
  data$clean_status[reject] <- "masked"
  data$clean_status[missing] <- "original_missing"
  data$original_missing <- missing
  data$unresolved <- unresolved
  data$masked <- reject
  data$mask_reason <- reason
  data$clean_checks <- paste(checks, collapse = "|")
  data$value_clean <- replace(raw, reject, NA_real_)
  if (!any(is.finite(data$value_clean))) warning("No usable measurements remain.")
  data
}

# Provide a compact assessment of spatial support for flat periods.
paod_coverage <- function(x) {
  if (!inherits(x, "paod")) stop("Supply a fitted paod object.")
  d <- x$data
  groups <- split_readings(d, unlist(x$columns[c("station", "pollutant")]))
  rows <- lapply(groups, function(i) {
    is_candidate <- d$lv_candidate[i] %in% TRUE
    scored <- !is.na(d$outlier_lv[i])
    observed <- sum(!d$missing_value[i])
    stamps <- as.numeric(d[[x$columns$datetime]][i])
    data.frame(
      station = as.character(d[[x$columns$station]][i[1L]]),
      pollutant = as.character(d[[x$columns$pollutant]][i[1L]]),
      rows = length(i), observed = observed, missing = length(i) - observed,
      absent_within_span = 1 + diff(range(stamps)) / 3600 - length(i),
      range_masked = sum(d$outlier_range[i], na.rm = TRUE),
      large_masked = sum(d$outlier_large[i], na.rm = TRUE),
      with_neighbor = sum(d$spatial_n[i] > 0),
      st_assessed = sum(!is.na(d$outlier_st[i])),
      lv_candidates = sum(is_candidate),
      lv_scored = sum(is_candidate & scored),
      lv_unresolved = sum(is_candidate & !scored),
      full_complete = sum(d$assessment_complete[i]),
      selected_complete = sum(d$selected_complete[i]),
      selected_unresolved = sum(d$review_status[i] == "unresolved")
    )
  })
  sort_report(rows, c("station", "pollutant"))
}

paod_sensitivity <- function(x, thresholds = c(1e-6, 1e-5, 1e-4)) {
  if (!inherits(x, "paod") || is.null(x$data[["st_score"]])) {
    stop("Supply a fit with details = TRUE.")
  }
  check_series(thresholds, "thresholds")
  if (anyNA(thresholds) || any(thresholds <= 0)) stop("Use positive cutoffs.")
  score <- x$data$st_score
  n <- sum(is.finite(score))
  hits <- vapply(thresholds, function(t) sum(score < t, na.rm = TRUE), numeric(1))
  data.frame(threshold = thresholds, assessed = n, flagged = hits,
             pct_assessed = if (n > 0) 100 * hits / n else NA_real_)
}

# Summarize consecutive positive hours. Never merge runs across a gap.
paod_episodes <- function(x, check = "any", min_hours = 1L) {
  if (!inherits(x, "paod")) stop("Supply a fitted paod object.")
  positive_number(min_hours, "min_hours")
  if (min_hours != floor(min_hours)) stop("Use an integer duration.")
  if (length(check) != 1L) stop("Choose one check.")
  field <- if (identical(check, "lv_candidate")) check else {
    paste0("outlier_", check_names(check))
  }
  d <- x$data
  hit <- which(d[[field]])
  series <- data.frame(station = as.character(d[[x$columns$station]][hit]),
                       pollutant = as.character(d[[x$columns$pollutant]][hit]),
                       time = d[[x$columns$datetime]][hit],
                       value = d[[x$columns$value]][hit])
  index <- order(series$station, series$pollutant, series$time)
  series <- series[index, , drop = FALSE]
  empty <- data.frame(station = character(), pollutant = character(), check = character(),
                      start = series$time[0], end = series$time[0], hours = integer(),
                      minimum = numeric(), maximum = numeric())
  if (!length(hit)) return(empty)
  start <- c(TRUE, series$station[-1] != series$station[-length(hit)] |
               series$pollutant[-1] != series$pollutant[-length(hit)] |
               diff(as.numeric(series$time)) != 3600)
  runs <- split(seq_along(hit), cumsum(start))
  runs <- runs[lengths(runs) >= min_hours]
  if (!length(runs)) return(empty)
  rows <- lapply(runs, function(i) {
    data.frame(station = series$station[i[1L]], pollutant = series$pollutant[i[1L]],
               check = field, start = min(series$time[i]), end = max(series$time[i]),
               hours = length(i), minimum = min(series$value[i]), maximum = max(series$value[i]))
  })
  sort_report(rows, c("station", "pollutant", "start"))
}
##### comparison.R
# Figure 2. These are decision bands, not confidence or prediction intervals.
# Vary a hypothetical concentration y while HOLDING both estimates, both
# scales and the correlation at their fitted values. The estimator itself
# depends on the measured y, so recomputing the fit would be a different task.
comparison_bands <- function(x, rows, threshold) {
  if (is.null(threshold)) {
    stop("Supply temporal_threshold for the temporal-only comparison.",
         call. = FALSE)
  }
  positive_number(threshold, "temporal_threshold")
  if (threshold > stats::dnorm(0)) {
    stop("Temporal density cutoff exceeds the maximum density.",
         call. = FALSE)
  }

  d <- x$data[rows, , drop = FALSE]
  ft <- d$temporal_estimate
  fs <- d$spatial_estimate
  a <- d$temporal_scale
  b <- d$spatial_scale
  r <- d$st_rho
  # Temporal density passes when |z| <= this value.
  cut <- sqrt(max(0, -2 * (log(threshold) + log(2 * pi) / 2)))
  radius <- a * cut
  radius[is.na(d$temporal_z)] <- NA_real_

  bands <- data.frame(
    temporal_lower = ft - radius, temporal_upper = ft + radius,
    temporal_flag = stats::dnorm(d$temporal_z) < threshold,
    joint_lower = NA_real_, joint_upper = NA_real_,
    joint_status = "unavailable"
  )
  ok <- which(!is.na(d$outlier_st))
  if (x$control$equation13 == "printed") {
    # A literal score has no bivariate normal density interpretation.
    bands$joint_status[ok] <- "printed"
    return(bands)
  }

  # Complete the square in D^2(y). The form below keeps the denominator
  # positive even for correlations very close to one.
  denom <- (a - b)^2 + 2 * a * b * (1 - r)
  centre <- (b * (b - r * a) * ft + a * (a - r * b) * fs) / denom
  minimum <- (ft - fs)^2 / denom
  variance <- (1 - r) * (1 + r)
  level <- -2 * (log(x$thresholds[["st"]]) + log(2 * pi) + log(variance) / 2)

  # When even the best possible y fails, the decision set is empty.
  bands$joint_status[ok] <- "empty"
  inside <- ok[which(level[ok] >= minimum[ok])]
  width <- a * b * sqrt(pmax(0, level - minimum) * variance / denom)
  bands$joint_status[inside] <- "bounded"
  bands$joint_lower[inside] <- centre[inside] - width[inside]
  bands$joint_upper[inside] <- centre[inside] + width[inside]
  bands
}
##### control.R
# Keep published cutoffs separate from implementation choices.
# These are density cutoffs. Comparisons use strict inequality.
published_limits <- c(large = 1e-15, lv = 1e-6, periodic = 1e-4)

paod_thresholds <- function(st_threshold) {
  positive_number(st_threshold, "st_threshold")
  c(published_limits["large"], st = unname(st_threshold),
    published_limits[c("lv", "periodic")])
}

# Unspecified settings follow the Bangladesh exercise. They are tunable
# starting values, not estimates of an optimal operating point.
paod_control <- function(st_threshold = 1e-5, dc_km = 30, lv_min_hours = 6L,
                         lv_slope = 0, lv_curvature = 0, equation13 = "bivariate",
                         month_width = 721L, scale_width = month_width,
                         correlation_width = month_width, min_coverage = 1,
                         max_gap = Inf, normalize_filter = FALSE) {
  check_support(min_coverage, max_gap)
  check_switch(normalize_filter, "normalize_filter")
  positive_number(st_threshold, "st_threshold")
  positive_number(dc_km, "dc_km")
  check_count(lv_min_hours, "lv_min_hours")
  positive_number(lv_slope, "lv_slope", allow_zero = TRUE)
  positive_number(lv_curvature, "lv_curvature", allow_zero = TRUE)

  if (!is.character(equation13) || length(equation13) != 1L ||
      !equation13 %in% c("bivariate", "printed")) {
    stop("Choose equation13 = 'bivariate' or 'printed'.", call. = FALSE)
  }

  check_count(month_width, "month_width", odd = TRUE)
  check_count(scale_width, "scale_width", odd = TRUE)
  check_count(correlation_width, "correlation_width", odd = TRUE)

  list(
    st_threshold = st_threshold,
    dc_km = dc_km,
    lv_min_hours = lv_min_hours,
    lv_slope = lv_slope,
    lv_curvature = lv_curvature,
    equation13 = equation13,
    month_width = month_width,
    scale_width = scale_width,
    correlation_width = correlation_width,
    min_coverage = min_coverage,
    max_gap = max_gap,
    normalize_filter = normalize_filter
  )
}

validate_control <- function(control) {
  # Recheck values even when a saved list was edited after creation.
  expected <- names(formals(paod_control))
  # Accept complete settings saved by the earlier strict implementation.
  if (is.list(control) && identical(sort(names(control)), sort(expected[1:9]))) {
    return(do.call(paod_control, control))
  }
  if (!is.list(control) || !identical(sort(names(control)), sort(expected))) {
    stop("Use paod_control() to specify all settings.", call. = FALSE)
  }
  do.call(paod_control, control)
}

positive_number <- function(x, name, allow_zero = FALSE) {
  if (!is.numeric(x) || length(x) != 1L || !is.finite(x) ||
      x < 0 || (!allow_zero && x == 0)) {
    rule <- if (allow_zero) "nonnegative" else "positive"
    stop(name, " must be one finite ", rule, " number.", call. = FALSE)
  }
}

check_count <- function(x, name, odd = FALSE) {
  positive_number(x, name)
  if (x < 3 || x > .Machine$integer.max || x != floor(x) ||
      (odd && x %% 2 == 0)) {
    kind <- if (odd) "an odd integer" else "an integer"
    stop(name, " must be ", kind, " of at least 3.", call. = FALSE)
  }
}

check_series <- function(x, name, n = length(x)) {
  if (!is.numeric(x) || !is.null(dim(x)) || length(x) == 0L ||
      length(x) != n || any(is.infinite(x))) {
    stop(name, " must be a nonempty numeric vector of length ", n,
         " with finite values or NA.", call. = FALSE)
  }
}

check_support <- function(min_coverage, max_gap) {
  positive_number(min_coverage, "min_coverage")
  if (min_coverage > 1) stop("min_coverage must be at most one.")
  if (!is.numeric(max_gap) || length(max_gap) != 1L || is.na(max_gap) ||
      max_gap < 0 || max_gap != floor(max_gap)) {
    stop("max_gap must be a nonnegative integer or Inf.")
  }
}

check_switch <- function(x, name) {
  if (!is.logical(x) || length(x) != 1L || is.na(x)) {
    stop(name, " must be TRUE or FALSE.", call. = FALSE)
  }
}
##### examples.R
# Deliberately separate demonstration choices from a user's study settings.
paod_example <- function() {
  example <- new.env(parent = baseenv())
  load_example(c("example_air_quality", "example_stations"),
              envir = example)
  settings <- paod_control(
    st_threshold = 1e-5, dc_km = 20, lv_min_hours = 6,
    lv_slope = 0, lv_curvature = 0, equation13 = "bivariate"
  )
  fit <- paod_detect(example$example_air_quality, settings,
                     stations = example$example_stations, pm_max = 1000)
  fit$synthetic <- TRUE
  fit
}

# The city preparation script writes a UTC timestamp and a Beijing display
# timestamp. Parse UTC exactly once, then use tz in plots for civil time.
paod_read_pilot <- function(file, control = paod_control(), stations = NULL) {
  read_table <- function(path) {
    utils::read.csv(path, colClasses = c(station_id = "character"),
                    stringsAsFactors = FALSE, check.names = FALSE)
  }
  d <- read_table(file)
  needed <- c("station_id", "datetime", "pollutant", "concentration")
  if (!all(needed %in% names(d))) {
    stop("Use a prepared city-pilot CSV with the four observation columns.",
         call. = FALSE)
  }
  if (is.logical(d$concentration) && all(is.na(d$concentration))) {
    d$concentration <- as.numeric(d$concentration)
  }
  fmt <- "%Y-%m-%d %H:%M:%S"
  # write.csv can omit the time at midnight.
  midnight <- which(grepl("^[0-9]{4}-[0-9]{2}-[0-9]{2}$", d$datetime))
  if (length(midnight)) d$datetime[midnight] <- paste(d$datetime[midnight], "00:00:00")
  utc <- as.POSIXct(d$datetime, format = fmt, tz = "UTC")
  if (anyNA(utc) || any(format(utc, fmt, tz = "UTC") != d$datetime)) {
    stop("The datetime column must contain full UTC timestamps.", call. = FALSE)
  }
  if ("datetime_beijing" %in% names(d)) {
    beijing <- format(utc, fmt, tz = "Asia/Shanghai")
    if (anyNA(d$datetime_beijing) || any(beijing != d$datetime_beijing)) {
      stop("UTC and Beijing timestamps disagree.", call. = FALSE)
    }
  }
  d$datetime <- utc

  if (is.character(stations)) stations <- read_table(stations)
  if (!is.null(stations)) {
    stations <- stations[stations$station_id %in% d$station_id, , drop = FALSE]
  }
  paod_detect(d, control, stations = stations, pm_max = d[["pm_max"]])
}
##### import.R
# Wide files are read as text. Keep the source fields separate from corrections.
station_files <- function(files) {
  if (!is.character(files) || !length(files) || any(!file.exists(files))) {
    stop("Supply existing CSV files or one ZIP archive.")
  }
  zipped <- grepl("[.]zip$", files, ignore.case = TRUE)
  if (any(zipped)) {
    if (length(files) != 1L) stop("Read one ZIP at a time.")
    members <- utils::unzip(files, list = TRUE)$Name
    paths <- grep("[.]csv$", members, value = TRUE, ignore.case = TRUE)
  } else {
    paths <- files
  }
  if (!length(paths) || anyDuplicated(basename(paths))) {
    stop("Use distinct CSV file names for the station lookup.")
  }

  lapply(paths, function(path) {
    if (any(zipped)) {
      con <- unz(files, path, open = "rb")
      on.exit(close(con))
      # An unz stream is not seekable, whereas read.csv may push back input.
      lines <- readLines(con, warn = FALSE)
      d <- utils::read.csv(text = lines, colClasses = "character", na.strings = NULL,
                           check.names = FALSE, blank.lines.skip = FALSE)
    } else {
      d <- utils::read.csv(path, colClasses = "character", na.strings = NULL,
                           check.names = FALSE, blank.lines.skip = FALSE)
    }
    if (!nrow(d) || anyDuplicated(names(d))) stop("Check file or header in ", path)
    reserved <- c("source_file", "source_line", "revised", "datetime", "local_time",
                  "station_id", "issue", "ambiguous_midnight", "duplicate_written", "duplicate")
    clash <- intersect(reserved, names(d))
    if (length(clash)) stop("Rename reserved columns: ", paste(clash, collapse = ", "))
    d$source_file <- basename(path)
    d$source_line <- seq_len(nrow(d)) + 1L
    d
  })
}

parse_hour <- function(day, clock, tz, date_format, midnight) {
  date <- as.Date(day, format = date_format)
  valid <- !is.na(date) & format(date, date_format) == day &
    grepl("^([01]?[0-9]|2[0-4]):00(:00)?$", clock)
  hour <- suppressWarnings(as.integer(sub(":.*", "", clock)))
  hour[!valid] <- NA_integer_
  date[!valid] <- NA
  end <- hour %in% 24L
  if (midnight == "next") date[end] <- date[end] + 1L
  hour[end] <- 0L
  stamp <- sprintf("%s %02d:00:00", date, hour)
  fmt <- "%Y-%m-%d %H:%M:%S"
  instant <- as.POSIXct(stamp, format = fmt, tz = tz)
  invalid <- is.na(instant) | format(instant, fmt, tz = tz) != stamp
  # A naive clock string cannot distinguish the two fall-back hours.
  repeated <- !invalid & (format(instant - 3600, fmt, tz = tz) == stamp |
                          format(instant + 3600, fmt, tz = tz) == stamp)
  instant[invalid | repeated] <- NA
  attr(instant, "tzone") <- "UTC"
  list(instant = instant, end = end)
}

duplicate_type <- function(d, fields) {
  if (nrow(unique(d[fields])) == 1L) return("identical")
  conflict <- vapply(d[fields], function(x) length(unique(x[!is.na(x)])) > 1L,
                     logical(1))
  if (any(conflict)) "conflicting" else "complementary"
}

paod_import <- function(files, stations = NULL, date = "Date", time = "Time",
                        pollutants = c("PM2.5" = "PM25", PM10 = "PM10",
                                       SO2 = "SO2", NO2 = "NO2", CO = "CO", O3 = "O3"),
                        tz = "Asia/Dhaka", date_format = "%Y-%m-%d",
                        midnight = c("next", "same"), units = NULL,
                        na.strings = c("", "NA"), corrections = NULL) {
  midnight <- match.arg(midnight)
  if (length(tz) != 1L || !tz %in% OlsonNames()) stop("Invalid time zone.")
  species <- names(pollutants)
  if (!is.character(pollutants) || !length(species) || anyDuplicated(species) || !all(species %in% pollutant_names)) {
    stop("Use canonical pollutant names as names of the column mapping.")
  }
  if (is.null(units)) units <- stats::setNames(rep(NA_character_, length(species)), species)
  if (!is.character(units) || !all(species %in% names(units)) || anyDuplicated(names(units))) {
    stop("Supply one named unit for each pollutant.")
  }

  parts <- station_files(files)
  fields <- unname(pollutants)
  for (part in parts) require_columns(part, c(date, time, fields), "station file")
  all_fields <- unique(unlist(lapply(parts, names)))
  parts <- lapply(parts, function(x) {
    for (key in setdiff(all_fields, names(x))) x[[key]] <- NA_character_
    x
  })
  raw <- do.call(rbind, parts)
  if (is.null(stations)) {
    names_in <- unique(raw$source_file)
    stations <- data.frame(source_file = names_in,
                           station_id = sub("[.][^.]+$", "", names_in))
  }
  require_columns(stations, c("source_file", "station_id"), "stations")
  sites <- station_ids(stations$station_id)
  unmatched <- setdiff(unique(raw$source_file), stations$source_file)
  if (length(unmatched)) stop("Unmatched files: ", paste(unmatched, collapse = ", "))

  day <- trimws(raw[[date]])
  clock <- trimws(raw[[time]])
  raw$revised <- FALSE
  excluded <- rep(FALSE, nrow(raw))
  if (!is.null(corrections)) {
    require_columns(corrections, c("source_file", "source_line", "action", "reason"),
                    "corrections")
    key <- function(x) paste(x$source_file, x$source_line, sep = "/")
    i <- match(key(corrections), key(raw))
    if (anyNA(i) || anyDuplicated(i) || anyNA(corrections$reason) ||
        any(!nzchar(trimws(corrections$reason))) ||
        !all(corrections$action %in% c("exclude", "retime", "confirm"))) {
      stop("Each correction needs one matching source row, action and reason.")
    }
    raw$revised[i] <- TRUE
    excluded[i[corrections$action == "exclude"]] <- TRUE
    change <- corrections$action == "retime"
    if (any(change)) {
      require_columns(corrections, c("new_date", "new_time"), "corrections")
      day[i[change]] <- as.character(corrections$new_date[change])
      clock[i[change]] <- as.character(corrections$new_time[change])
    }
  }

  parsed <- parse_hour(day, clock, tz, date_format, midnight)
  instant <- parsed$instant
  raw$datetime <- instant
  raw$local_time <- format(instant, tz = tz, format = "%Y-%m-%d %H:%M:%S")
  site <- rep(NA_character_, nrow(raw))
  local_date <- as.Date(instant, tz = tz)
  # Give a moved instrument a distinct station_id for each location.
  for (j in seq_len(nrow(stations))) {
    use <- raw$source_file == stations$source_file[j]
    for (key in intersect(c("valid_from", "valid_to"), names(stations))) {
      bound <- stations[[key]][j]
      if (!is.na(bound)) {
        ok <- if (key == "valid_from") local_date >= as.Date(bound) else {
          local_date <= as.Date(bound)
        }
        use <- use & !is.na(ok) & ok
      }
    }
    if (any(!is.na(site[use]))) stop("Overlapping station records for ", stations$source_file[j])
    site[use] <- sites[j]
  }
  raw$station_id <- site
  raw$issue <- NA_character_
  raw$issue[is.na(site)] <- "unmatched_station_interval"
  raw$issue[is.na(instant)] <- "invalid_or_ambiguous_time"

  # Some source files advance the calendar date before printing 24:00.
  # Flag an hour bracketed by 23:00 and 01:00 around an earlier midnight.
  suspect <- rep(FALSE, nrow(raw))
  if (midnight == "next" && nrow(raw) >= 3L) {
    k <- which(parsed$end & !raw$revised)
    k <- k[k > 1L & k < nrow(raw)]
    seconds <- as.numeric(instant)
    possible <- seconds[k] - 86400
    around <- raw$source_file[k - 1L] == raw$source_file[k + 1L] &
      seconds[k - 1L] == possible - 3600 & seconds[k + 1L] == possible + 3600
    suspect[k[which(around)]] <- TRUE
  }
  raw$ambiguous_midnight <- suspect
  raw$issue[suspect] <- "midnight_sequence"
  raw$issue[excluded] <- "excluded_by_review"

  values <- raw[fields]
  for (key in fields) {
    text <- trimws(values[[key]])
    text[text %in% na.strings] <- NA_character_
    values[[key]] <- suppressWarnings(as.numeric(text))
    bad <- !is.na(text) & !is.finite(values[[key]])
    if (any(bad)) stop("Unrecognized value in ", key, " at ", raw$source_file[which(bad)[1L]],
                       " line ", raw$source_line[which(bad)[1L]], ". Review na.strings.")
  }

  repeat_key <- function(key) duplicated(key) | duplicated(key, fromLast = TRUE)
  raw$duplicate_written <- repeat_key(data.frame(site, raw[[date]], raw[[time]]))
  good <- which(!is.na(site) & !is.na(instant) & !excluded)
  keys <- paste(site[good], as.numeric(instant[good]))
  dup <- repeat_key(keys)
  raw$duplicate <- NA_character_
  for (idx in split(good[dup], keys[dup])) {
    raw$duplicate[idx] <- duplicate_type(values[idx, , drop = FALSE], fields)
    raw$issue[idx] <- "duplicate_hour"
  }

  keep <- which(is.na(raw$issue))
  long <- lapply(species, function(p) {
    x <- raw[keep, c("station_id", "datetime", "source_file", "source_line")]
    x$pollutant <- rep(p, length(keep))
    x$concentration <- values[[pollutants[[p]]]][keep]
    x$unit <- rep(unname(units[[p]]), length(keep))
    x
  })
  long <- do.call(rbind, long)
  rownames(long) <- NULL
  counts <- lapply(split(seq_len(nrow(raw)), raw$source_file), function(i) {
    data.frame(source_file = raw$source_file[i[1L]], rows = length(i),
               midnight_24 = sum(parsed$end[i]), suspect = sum(suspect[i]),
               duplicate_rows = sum(!is.na(raw$duplicate[i])),
               held = sum(!is.na(raw$issue[i]) & !excluded[i]),
               excluded = sum(excluded[i]), missing_cells = sum(is.na(values[i, ])))
  })
  held <- raw[!is.na(raw$issue) & !excluded, , drop = FALSE]
  if (nrow(held)) warning(nrow(held), " station rows held for review. Inspect $review.")
  list(data = long, station_hours = raw, stations = stations, review = held,
       summary = do.call(rbind, counts), corrections = corrections,
       tz = tz, midnight = midnight, units = units)
}

# Convert only explicitly identified mixing ratios. Retain the input and
# thermodynamic assumptions so the result can be audited or recomputed.
paod_convert_units <- function(data, temperature_c, pressure_pa) {
  require_columns(data, c("pollutant", "concentration", "unit"), "data")
  check_series(data$concentration, "concentration")
  positive_number(pressure_pa, "pressure_pa")
  if (!is.numeric(temperature_c) || length(temperature_c) != 1L ||
      !is.finite(temperature_c) || temperature_c <= -273.15) {
    stop("Specify the reference temperature in degrees Celsius.")
  }
  if (any(c("source_value", "source_unit", "temperature_c", "pressure_pa") %in% names(data))) {
    stop("Source or conversion columns already exist.")
  }
  mass <- c(SO2 = 64.066, NO2 = 46.0055, CO = 28.01, O3 = 47.9982)
  p <- as.character(data$pollutant)
  u <- as.character(data$unit)
  gas <- u %in% c("ppb", "ppm")
  if (any(!p[gas] %in% names(mass))) stop("No mixing-ratio conversion for particles.")
  verify_units(u[!gas], p[!gas])
  data$source_value <- data$concentration
  data$source_unit <- u
  # Mole fraction times mol/m3 times g/mol, then convert to output mass units.
  density <- pressure_pa / (8.314462618 * (temperature_c + 273.15))
  factor <- ifelse(u == "ppm", 1e-6, 1e-9) * ifelse(p == "CO", 1e3, 1e6)
  data$concentration[gas] <- data$concentration[gas] * factor[gas] * density * mass[p[gas]]
  data$unit <- mass_unit(p)
  data$temperature_c <- temperature_c
  data$pressure_pa <- pressure_pa
  data
}
##### input.R
# Validate column mappings before indexing. Keep the original table untouched.
require_columns <- function(data, columns, label) {
  if (!is.data.frame(data) || nrow(data) == 0L || anyDuplicated(names(data))) {
    stop(label, " must be a nonempty data frame with unique column names.",
         call. = FALSE)
  }
  valid <- vapply(columns, function(x) {
    is.character(x) && length(x) == 1L && !is.na(x) && nzchar(x)
  }, logical(1))

  if (!all(valid) || anyDuplicated(unlist(columns))) {
    stop("Supply distinct column names for ", label, ".", call. = FALSE)
  }
  absent <- setdiff(unlist(columns), names(data))
  if (length(absent)) {
    stop("Missing columns in ", label, ": ", paste(absent, collapse = ", "),
         call. = FALSE)
  }
}

station_ids <- function(x) {
  if (!is.atomic(x) || !is.null(dim(x)) || anyNA(x) ||
      any(!nzchar(trimws(as.character(x))))) {
    stop("Station IDs must be present and nonempty.", call. = FALSE)
  }
  as.character(x)
}

station_locations <- function(data, stations, columns, ids) {
  inline <- is.null(stations)
  if (inline) {
    stations <- data
  }
  location_columns <- columns[c("station", "longitude", "latitude")]
  require_columns(stations, location_columns, "station metadata")

  site <- station_ids(stations[[columns$station]])
  lon <- stations[[columns$longitude]]
  lat <- stations[[columns$latitude]]
  check_series(lon, "longitude", length(site))
  check_series(lat, "latitude", length(site))
  if (anyNA(lon) || anyNA(lat) || any(abs(lon) > 180 | abs(lat) > 90)) {
    stop("Coordinates must be finite longitude/latitude in degrees.",
         call. = FALSE)
  }

  locations <- data.frame(site = site, longitude = lon, latitude = lat)
  if (inline) {
    locations <- unique(locations)
  }
  if (anyDuplicated(locations$site) || !all(ids %in% locations$site)) {
    stop("Each station needs exactly one location.", call. = FALSE)
  }
  locations[order(locations$site), , drop = FALSE]
}

prepare_input <- function(data, stations, columns, spatial) {
  required <- columns[c("station", "datetime", "pollutant", "value")]
  if (is.null(stations) && spatial) {
    required <- columns
  }
  require_columns(data, required, "data")
  site <- station_ids(data[[columns$station]])
  time <- data[[columns$datetime]]
  pollutant <- as.character(data[[columns$pollutant]])
  value <- data[[columns$value]]
  # R reads columns containing only NA as logical in many CSV files.
  if (is.logical(value) && all(is.na(value))) value <- as.numeric(value)
  check_series(value, "value", nrow(data))

  if (!inherits(time, "POSIXct") || any(!is.finite(time)) ||
      any(as.numeric(time) %% 3600 != 0)) {
    stop("Use POSIXct times aligned to whole UTC hours.", call. = FALSE)
  }

  hour <- as.numeric(time) / 3600
  keys <- data.frame(site, hour, pollutant)
  if (anyDuplicated(keys)) {
    stop("Duplicate station, hour and pollutant. Resolve duplicates first.",
         call. = FALSE)
  }
  if (spatial) {
    locations <- station_locations(data, stations, columns, site)
  } else {
    # Unknown locations cannot contribute weights. No coordinates are guessed.
    locations <- data.frame(site = unique(site), longitude = NA_real_,
                            latitude = NA_real_)
  }
  list(site = site, hour = hour, pollutant = pollutant,
       value = value, locations = locations)
}

mass_unit <- function(pollutant) {
  ifelse(pollutant == "CO", "mg/m3", "ug/m3")
}

verify_units <- function(unit, pollutant) {
  if (is.null(unit)) return(invisible(NULL))
  clean <- gsub("[\u00b5\u03bc]", "u", as.character(unit))
  clean <- gsub("\u00b3", "3", clean)
  clean <- gsub("[ ^]", "", clean)
  if (anyNA(clean) || any(clean != mass_unit(pollutant))) {
    stop("Verify mass units before detection. Use mg/m3 for CO, ug/m3 for all others.")
  }
}
##### lp_outliers.R
# Section 2.7. Arguments are aligned, same-hour, same-site measurements.
# Wu et al. assign the inconsistency to PM10 in their monitoring network.
paod_pm10_pm25 <- function(pm10, pm25) {
  check_series(pm10, "pm10")
  check_series(pm25, "pm25", length(pm10))

  data.frame(
    lp_difference = pm10 - pm25,
    outlier_lp = pm10 < pm25
  )
}

match_particles <- function(station, hour, pollutant, value) {
  n <- length(value)
  difference <- rep(NA_real_, n)
  flag <- rep(NA, n)

  coarse <- which(pollutant == "PM10")
  fine <- which(pollutant == "PM2.5")
  if (length(coarse) > 0L) {
    key <- paste(station, hour, sep = "/")
    pair <- fine[match(key[coarse], key[fine])]
    comparisons <- paod_pm10_pm25(value[coarse], value[pair])
    difference[coarse] <- comparisons$lp_difference
    flag[coarse] <- comparisons$outlier_lp
  }
  data.frame(lp_difference = difference, outlier_lp = flag)
}
##### lv_outliers.R
# Section 2.5 leaves the derivative test unspecified. This convention uses
# forward differences in concentration units per hour and per hour squared.
# A candidate grows until the first violation. That hour starts the next run.
lv_runs <- function(value, control) {
  n <- length(value)
  slope <- diff(value)
  curvature <- diff(slope)
  start <- 1L
  group <- integer(n)

  for (i in seq_len(n)) {
    if (is.na(value[i])) {
      start <- i + 1L
      next
    }
    if (i > start && abs(slope[i - 1L]) > control$lv_slope) {
      start <- i
    }
    if (i >= start + 2L && abs(curvature[i - 2L]) > control$lv_curvature) {
      start <- i
    }
    group[i] <- start
  }

  runs <- rle(group)
  end <- cumsum(runs$lengths)
  take <- runs$values > 0 & runs$lengths >= control$lv_min_hours
  data.frame(first = runs$values[take], last = end[take])
}

paod_lv <- function(value, spatial_residual, spatial_scale, control = paod_control()) {
  check_series(value, "value")
  n <- length(value)
  check_series(spatial_residual, "spatial_residual", n)
  check_series(spatial_scale, "spatial_scale", n)
  control <- validate_control(control)
  if (any(spatial_scale < 0, na.rm = TRUE)) {
    stop("Spatial scales cannot be negative.", call. = FALSE)
  }

  # A short fragment surrounded by gaps cannot rule out a long flat event.
  length_ok <- rle(!is.na(value))
  assessable <- length_ok$values & length_ok$lengths >= control$lv_min_hours
  candidate <- rep(NA, n)
  candidate[rep(assessable, length_ok$lengths)] <- FALSE
  duration <- rep(NA_integer_, n)
  residual <- scale <- rep(NA_real_, n)
  runs <- lv_runs(value, control)

  for (j in seq_len(nrow(runs))) {
    index <- runs$first[j]:runs$last[j]
    candidate[index] <- TRUE
    duration[index] <- length(index)

    # Eqs. (15)-(16). No na.rm: a missing hour invalidates this period.
    residual[index] <- mean(spatial_residual[index])
    scale[index] <- mean(spatial_scale[index]) / sqrt(length(index))
  }

  score <- normal_score(residual, scale, published_limits[["lv"]])
  data.frame(
    lv_candidate = candidate,
    lv_hours = duration,
    lv_residual = residual,
    lv_scale = scale,
    lv_z = score$z,
    lv_density = score$density,
    lv_log_density = score$log_density,
    outlier_lv = candidate & score$flag
  )
}
##### methods.R
as.data.frame.paod <- function(x, row.names = NULL, optional = FALSE, ...) {
  result <- x$data
  if (!is.null(row.names)) {
    rownames(result) <- row.names
  }
  result
}

summary.paod <- function(object, ...) {
  checks <- c(flag_columns, "outlier_any", "outlier_selected")
  tab <- paod_summary(object, by = character(), check = checks)
  tab$check <- checks
  tab$fraction_all_flagged <- tab$pct_all / 100
  tab$fraction_assessed_flagged <- tab$pct_assessed / 100
  tab
}

print.paod <- function(x, ...) {
  cat("PAOD development build", x$version, "\n")
  cat(nrow(x$data), "rows,", sum(x$data$missing_value), "missing readings,",
      sum(x$data$assessment_complete), "complete assessments\n")
  cat("Selected checks:", paste(sub("^outlier_", "", x$selected), collapse = ", "), "\n")
  cat("ST cutoff (analyst setting):", x$control$st_threshold, "\n")
  cat("Equation (13) convention:", x$control$equation13, "\n")
  print(summary(x), row.names = FALSE)
  invisible(x)
}

plot_readings <- function(x, station = NULL, pollutant = NULL,
                      check = "outlier_any", ...) {
  if (length(check) != 1L || !check %in% c(flag_columns, "outlier_any", "outlier_selected")) {
    stop("Choose a flag column for check.", call. = FALSE)
  }

  data <- x$data
  ids <- as.character(data[[x$columns$station]])
  species <- as.character(data[[x$columns$pollutant]])
  if (is.null(station)) {
    station <- ids[1L]
  }
  if (length(station) != 1L || !station %in% ids) {
    stop("Unknown station.", call. = FALSE)
  }
  if (is.null(pollutant)) {
    pollutant <- species[which(ids == station)[1L]]
  }
  if (length(pollutant) != 1L || !pollutant %in% species[ids == station]) {
    stop("No such pollutant for this station.", call. = FALSE)
  }

  rows <- which(ids == station & species == pollutant)
  rows <- rows[order(data[[x$columns$datetime]][rows])]
  time <- data[[x$columns$datetime]][rows]
  value <- data[[x$columns$value]][rows]
  flag <- data[[check]][rows]
  if (all(is.na(value))) {
    stop("No observed values to plot.", call. = FALSE)
  }

  # Points avoid drawing lines across unobserved hours.
  palette <- c("#849095", "#186474", "#B63318")
  group <- ifelse(is.na(flag), 1L, ifelse(flag, 3L, 2L))
  unit <- if (pollutant == "CO") "mg/m^3" else "ug/m^3"
  # Reserve space above the largest reading so the key cannot hide a spike.
  limits <- range(value, na.rm = TRUE)
  span <- max(diff(limits), 0.05 * abs(limits[2]), 1e-6)
  limits <- limits + c(-0.02, 0.17) * span
  args <- list(x = time, y = value, col = palette[group], pch = 16, cex = 0.65,
               ylim = limits, xlab = "Time", ylab = paste(pollutant, unit),
               main = paste(station, pollutant, check, sep = " / "))
  dots <- list(...)
  args[names(dots)] <- dots
  do.call(graphics::plot, args)
  hit <- which(flag)
  graphics::points(time[hit], value[hit], pch = 1, col = palette[3], cex = 1.2)
  graphics::legend("topleft", c("Unavailable / N.A.", "Clear", "Flagged"),
                   col = palette, pch = 16, bg = grDevices::adjustcolor(
                     "white", alpha.f = 0.92), cex = 0.8, horiz = TRUE)
  invisible(x)
}
##### paod_detect.R
# Start here. One input row is one reading. Each station is temporarily
# expanded to a regular hourly grid, then results are returned in input order.
paod_detect <- function(data, control = paod_control(), station = "station_id",
                        datetime = "datetime", pollutant = "pollutant",
                        value = "concentration", longitude = "longitude",
                        latitude = "latitude", stations = NULL,
                        pm_max = NULL, spatial = NULL,
                        checks = NULL, details = TRUE) {
  if (missing(control)) {
    message("Using PAOD study defaults. Inspect $control before interpreting results.")
  }
  control <- validate_control(control)
  check_switch(details, "details")
  columns <- list(station = station, datetime = datetime, pollutant = pollutant,
                  value = value, longitude = longitude, latitude = latitude)
  require_columns(data, columns["station"], "data")
  if (is.null(spatial)) spatial <- length(unique(data[[station]])) > 1L
  check_switch(spatial, "spatial")
  input <- prepare_input(data, stations, columns, spatial)
  verify_units(data[["unit"]], input$pollutant)

  # An explicit argument takes precedence, with notice of any conflict.
  supplied <- data[["pm_max"]]
  if (is.null(pm_max)) {
    pm_max <- supplied
  } else if (!is.null(supplied)) {
    pm <- input$pollutant %in% c("PM10", "PM2.5")
    if (any(pm & !is.na(supplied) & supplied != rep_len(pm_max, nrow(data)), na.rm = TRUE)) {
      warning("pm_max argument overrides different limits in the pm_max column.")
    }
  }
  limits <- paod_range_check(input$value, input$pollutant, pm_max)
  enabled <- flag_columns
  if (!spatial) enabled <- setdiff(enabled, c("outlier_st", "outlier_lv"))
  selected <- enabled
  if (!is.null(checks)) {
    selected <- paste0("outlier_", check_names(checks))
    if (!all(selected %in% enabled)) stop("Select individual enabled checks.")
  }

  # 1. Screen impossible instrument values. Never overwrite the raw column.
  usable <- input$value
  usable[which(limits$outlier_range)] <- NA_real_

  # 2. Finish screening every station before borrowing neighbor values.
  # 3. Apply ST, LV and periodic tests independently, using the same inputs.
  by_pollutant <- split(seq_len(nrow(data)), input$pollutant)
  pieces <- list()
  for (rows in by_pollutant) {
    by_station <- split(rows, input$site[rows])
    series <- lapply(by_station, screen_station, input = input,
                     usable = usable, control = control)

    for (site in names(series)) {
      current <- series[[site]]
      usable[current$rows] <- current$value[current$position]
      result <- analyze_station(site, series, input$locations, control, details)
      pieces[[length(pieces) + 1L]] <- result
    }
  }

  # 4. Restore row order before matching particle fractions across pollutants.
  combined <- do.call(rbind, pieces)
  rm(pieces)
  diagnostics <- combined[order(combined$input_row), , drop = FALSE]
  rm(combined)
  if (!spatial) diagnostics$outlier_lv <- NA
  diagnostics$input_row <- NULL
  particles <- match_particles(input$site, input$hour, input$pollutant, usable)

  extra <- data.frame(
    missing_value = is.na(input$value),
    limits, diagnostics, particles,
    row.names = NULL
  )
  extra <- combine_flags(extra, input$pollutant, selected)
  overlap <- intersect(names(data), names(extra))
  if (length(overlap)) {
    stop("Input already contains output columns: ",
         paste(overlap, collapse = ", "), call. = FALSE)
  }

  # 5. Bind only after all computations. No reading is deleted or replaced.
  output <- as.data.frame(data)
  output[names(extra)] <- extra
  structure(
    list(
      data = output,
      control = control,
      thresholds = paod_thresholds(control$st_threshold),
      columns = columns,
      stations = input$locations,
      spatial = spatial,
      enabled = enabled,
      selected = selected,
      skipped = setdiff(flag_columns, enabled),
      details = details,
      version = PAOD_VERSION
    ),
    class = "paod"
  )
}

screen_station <- function(rows, input, usable, control) {
  times <- input$hour[rows]
  if (diff(range(times)) > 1e6) {
    stop("Station series spans over one million hours. Check dates.",
         call. = FALSE)
  }
  hours <- seq(min(times), max(times), by = 1)
  position <- match(times, hours)
  value <- rep(NA_real_, length(hours))
  value[position] <- usable[rows]

  large <- paod_large(value, control$month_width,
                      control$min_coverage, control$max_gap)
  # Unknown preliminary scores do not erase valid observations. They stay
  # visible as NA in the corresponding flag and in the coverage diagnostics.
  value[which(large$outlier_large)] <- NA_real_
  list(rows = rows, position = position, hours = hours, value = value,
       large = large)
}

analyze_station <- function(site, series, locations, control, details) {
  target <- series[[site]]
  coords <- locations[match(names(series), locations$site), , drop = FALSE]
  at <- match(site, coords$site)
  distance <- distances_from(coords$longitude[at], coords$latitude[at],
                             coords$longitude, coords$latitude)

  # Exclude the target by ID. Two distinct instruments can share coordinates.
  nearby <- which(coords$site != site & distance < 2 * control$dc_km)
  neighbors <- matrix(NA_real_, length(target$hours), length(nearby))
  for (j in seq_along(nearby)) {
    other <- series[[nearby[j]]]
    aligned <- match(target$hours, other$hours)
    neighbors[, j] <- other$value[aligned]
  }

  spatial <- paod_spatial(target$value, neighbors, distance[nearby],
                          control$dc_km, control$month_width,
                          control$min_coverage, control$max_gap)
  st <- paod_st(target$value, spatial$spatial_estimate, control)
  lv <- paod_lv(target$value, st$spatial_residual, st$spatial_scale, control)
  periodic <- paod_periodic(target$value, control$min_coverage, control$max_gap)

  results <- data.frame(target$large, spatial, st, lv, periodic)
  if (!details) {
    results <- results[c("outlier_large", "spatial_n", "outlier_st",
                         "lv_candidate", "lv_hours", "outlier_lv",
                         "periodic_support", "outlier_periodic")]
  }
  data.frame(input_row = target$rows, results[target$position, , drop = FALSE],
             row.names = NULL)
}

flag_columns <- c("outlier_range", "outlier_large", "outlier_st",
                  "outlier_lv", "outlier_periodic", "outlier_lp")

# TRUE needs one positive. FALSE needs at least one applicable test and
# every applicable test to be negative. All other decisions are unknown.
decision <- function(data, pollutant, checks) {
  flags <- as.matrix(data[checks])
  expected <- length(checks) -
    as.integer("outlier_lp" %in% checks & pollutant != "PM10")
  assessed <- rowSums(!is.na(flags))
  complete <- expected > 0 & assessed == expected
  hit <- rowSums(flags, na.rm = TRUE) > 0
  hit[!hit & !complete] <- NA
  list(hit = hit, assessed = assessed, expected = expected, complete = complete)
}

combine_flags <- function(data, pollutant, selected) {
  full <- decision(data, pollutant, flag_columns)
  scope <- if (identical(selected, flag_columns)) full else {
    decision(data, pollutant, selected)
  }
  data$checks_assessed <- full$assessed
  data$checks_expected <- full$expected
  data$assessment_complete <- full$complete
  data$outlier_any <- full$hit
  data$selected_assessed <- scope$assessed
  data$selected_expected <- scope$expected
  data$selected_complete <- scope$complete
  data$outlier_selected <- scope$hit
  status <- rep("unresolved", nrow(data))
  status[scope$expected == 0] <- "not_applicable"
  status[which(!scope$hit)] <- "clear_selected"
  status[which(scope$hit)] <- "flagged"
  status[data$missing_value] <- "missing"
  data$review_status <- status
  data
}
##### periodic_outliers.R
# Eqs. (17)-(19). Use only the eleven selected hours for each profile mean.
# Intervening missing hours do not enter that mean through a zero weight.
paod_periodic <- function(value, min_coverage = 1, max_gap = Inf) {
  check_support(min_coverage, max_gap)
  check_series(value, "value")
  n <- length(value)
  profile <- rep(NA_real_, n)
  support <- rep(NA_integer_, n)
  if (n >= 241L) {
    centres <- 121L:(n - 120L)
    total <- numeric(length(centres))
    count <- integer(length(centres))
    for (day in -5:5) {
      sample <- value[centres + 24L * day]
      ok <- is.finite(sample)
      total[ok] <- total[ok] + sample[ok]
      count <- count + ok
    }
    support[centres] <- count
    use <- count >= max(2L, ceiling(11 * min_coverage)) & is.finite(value[centres])
    if (is.finite(max_gap) && min_coverage < 1) {
      use <- use & gap_allowed(is.finite(value), 241L, max_gap)
    }
    profile[centres[use]] <- total[use] / count[use]
  }

  baseline <- window_stat(profile, 3L, stats::median)
  residual <- profile - baseline

  # For 145 complete observations the type-7 93.75% quantile is rank 136.
  # Eq. (19) applies it to signed residuals, without taking absolute values.
  percentile <- function(x) {
    if (length(x) == 145L) return(sort(x, partial = 136L)[136L])
    stats::quantile(x, 0.9375, type = 7, names = FALSE)
  }
  scale <- window_stat(residual, 145L, percentile, min_coverage, max_gap)
  score <- normal_score(residual, scale, published_limits[["periodic"]])

  data.frame(
    periodic_support = support,
    periodic_profile = profile,
    periodic_estimate = baseline,
    periodic_residual = residual,
    periodic_scale = scale,
    periodic_z = score$z,
    periodic_density = score$density,
    periodic_log_density = score$log_density,
    outlier_periodic = score$flag
  )
}
##### plot_data.R
plot_types <- c("series", "st", "lv", "periodic", "profile", "lp",
                "comparison", "map", "rates", "annual", "diurnal",
                "impact", "summary", "benchmark")

# A data frame is the common interface between computations and drawing.
# Plot metadata and optional companion traces remain available as attributes.
paod_plot_data <- function(x, type = "series", station = NULL, pollutant = NULL,
                           from = NULL, to = NULL, tz = "UTC", year = NULL,
                           check = NULL, neighbors = NULL, at = NULL,
                           temporal_threshold = NULL, qa = "exclude_flagged",
                           min_year_fraction = 0) {
  if (!inherits(x, "paod")) stop("Supply a fitted paod object.")
  positive_number(min_year_fraction, "min_year_fraction", allow_zero = TRUE)
  if (min_year_fraction > 1) stop("min_year_fraction must not exceed one.")
  if (identical(x$details, FALSE) && type %in% c("comparison", "profile")) {
    stop("Refit with details = TRUE to plot a profile or comparison.")
  }
  if (length(type) != 1L || !type %in% plot_types) {
    stop("Choose a plot type from ?paod_plot.", call. = FALSE)
  }
  if (length(qa) != 1L || !qa %in% c("exclude_flagged", "clear")) {
    stop("Use qa = 'exclude_flagged' or 'clear'.", call. = FALSE)
  }
  if (!is.null(at) && type != "map") {
    stop("Use at only for a snapshot map.", call. = FALSE)
  }

  fixed <- switch(type, st = "st", comparison = "st", lv = "lv",
                  periodic = "periodic", profile = "periodic", lp = "lp")
  if (is.null(check)) {
    check <- if (!is.null(fixed)) fixed else "any"
    if (type == "map") check <- "st"
    if (type == "summary") {
      check <- c("any", "st", "lv", "periodic", "lp", "range", "large")
    }
  }
  check <- check_names(check)
  if (!is.null(fixed) && !identical(check, fixed)) {
    stop("The selected plot has a fixed check.", call. = FALSE)
  }
  if (type != "summary" && length(check) != 1L) {
    stop("Select one check for this plot.", call. = FALSE)
  }

  if (type == "lp") {
    if (!is.null(pollutant) && !identical(pollutant, "PM10")) {
      stop("LP uses PM10 as target with a PM2.5 overlay.", call. = FALSE)
    }
    pollutant <- "PM10"
  }

  # A snapshot refers to one exact instant. Filter it before selecting a species.
  if (!is.null(at)) {
    instant <- report_time(at, tz)
    if (instant < report_time(from, tz) || instant > report_time(to, tz, TRUE)) {
      stop("Snapshot falls outside the requested time range.", call. = FALSE)
    }
    from <- to <- as.POSIXct(instant, origin = "1970-01-01", tz = tz)
  }
  d <- select_readings(x, station, pollutant, from, to, tz, year)
  pooled <- type %in% c("summary", "rates", "impact", "benchmark")
  if (!pooled) {
    if (length(pollutant) > 1L) {
      stop("Select a single pollutant for this plot.", call. = FALSE)
    }
    pollutant <- d$pollutant[1L]
    d <- d[d$pollutant == pollutant, , drop = FALSE]
  }

  settings <- list(type = type, tz = tz, check = check, qa = qa,
                   pollutant = unique(d$pollutant), station = unique(d$station),
                   start = min(d$datetime), end = max(d$datetime),
                   equation13 = x$control$equation13, min_year_fraction = min_year_fraction,
                   temporal_threshold = temporal_threshold,
                   st_threshold = x$thresholds[["st"]])
  if (type == "summary") {
    out <- count_flags(d, NULL, check, tz)
  } else if (type == "benchmark") {
    out <- table3_comparison(d, check, tz)
  } else if (type == "rates") {
    out <- count_flags(d, c("year", "pollutant"), check, tz)
    # LP is a subset of any positive. Never add it on top of that total.
    lp <- count_flags(d, c("year", "pollutant"), "lp", tz)
    out$lp_pct <- if (check == "any") lp$pct_all else NA_real_
    out$lp_assessed <- lp$assessed
  } else if (type %in% c("annual", "diurnal", "impact")) {
    if (check == "lp" && any(d$pollutant != "PM10")) {
      stop("LP comparisons require PM10 alone.", call. = FALSE)
    }
    out <- quality_means(d, type, check, qa, tz, min_year_fraction)
    if (type == "impact") {
      out <- add_coordinates(out, x)
    }
  } else if (type == "map") {
    if (is.null(at) && length(unique(d$datetime)) != 1L) {
      stop("Choose at = a single station-network timestamp.", call. = FALSE)
    }
    out <- add_coordinates(d, x)
    out$flag <- d[[paste0("outlier_", check)]]
  } else {
    if (length(station) > 1L) {
      stop("Select one target station. Set neighbors for other lines.",
           call. = FALSE)
    }
    station <- d$station[1L]
    settings$station <- station
    out <- d[d$station == station, , drop = FALSE]
    out <- out[order(out$datetime), , drop = FALSE]
    out$flag <- out[[paste0("outlier_", check)]]
    out$spatial_estimate <- x$data$spatial_estimate[out$row]
    out$temporal_estimate <- x$data$temporal_estimate[out$row]

    if (type == "lp") {
      out$pm25 <- paired_fine(x, station, out$datetime)
    }
    if (type == "comparison") {
      out <- cbind(out, comparison_bands(x, out$row, temporal_threshold))
    }
    if (type %in% c("profile", "periodic")) {
      fields <- grep("^periodic_", names(x$data), value = TRUE)
      out[fields] <- x$data[out$row, fields, drop = FALSE]
    }
    if (is.null(neighbors)) {
      neighbors <- type %in% c("st", "lv", "comparison")
    }
    attr(out, "neighbors") <- neighbor_traces(x, out, neighbors, tz)
  }
  rownames(out) <- NULL
  attr(out, "settings") <- settings
  out
}

add_coordinates <- function(data, x) {
  location <- x$stations
  id <- match(data$station, location$site)
  data$longitude <- location$longitude[id]
  data$latitude <- location$latitude[id]
  if (anyNA(data$longitude) || anyNA(data$latitude)) {
    stop("This map needs known station coordinates.", call. = FALSE)
  }
  data
}

paired_fine <- function(x, station, times) {
  cols <- x$columns
  rows <- which(x$data[[cols$station]] == station &
                x$data[[cols$pollutant]] == "PM2.5")
  if (!length(rows)) {
    stop("This station has no PM2.5 readings for an LP overlay.", call. = FALSE)
  }
  aligned <- match(times, x$data[[cols$datetime]][rows])
  x$data[[cols$value]][rows[aligned]]
}

# These are raw comparison lines, not the weighted spatial estimate.
neighbor_traces <- function(x, target, neighbors, tz) {
  if (identical(neighbors, FALSE)) return(NULL)
  station <- target$station[1L]
  species <- target$pollutant[1L]
  locations <- x$stations
  if (identical(neighbors, TRUE)) {
    if (identical(x$spatial, FALSE)) return(NULL)
    i <- match(station, locations$site)
    distances <- distances_from(locations$longitude[i], locations$latitude[i],
                                locations$longitude, locations$latitude)
    nearby <- which(distances < 2 * x$control$dc_km &
                    locations$site != station)
    nearby <- nearby[order(distances[nearby])]
    available <- x$data[[x$columns$pollutant]] == species
    ids <- unique(as.character(x$data[[x$columns$station]][available]))
    neighbors <- utils::head(intersect(locations$site[nearby], ids), 4L)
  } else if (!is.character(neighbors) || station %in% neighbors ||
             !all(neighbors %in% locations$site)) {
    stop("Use TRUE, FALSE or other valid station IDs for neighbors.",
         call. = FALSE)
  }
  if (!length(neighbors)) return(NULL)
  cols <- x$columns
  time <- x$data[[cols$datetime]]
  sites <- as.character(x$data[[cols$station]])
  use <- sites %in% neighbors & x$data[[cols$pollutant]] == species &
    as.numeric(time) >= min(as.numeric(target$datetime)) &
    as.numeric(time) <= max(as.numeric(target$datetime))
  lines <- data.frame(station = sites[use], datetime = time[use],
                      value = x$data[[cols$value]][use])
  attr(lines$datetime, "tzone") <- tz
  lines[order(lines$station, lines$datetime), , drop = FALSE]
}
##### plot_maps.R
# Offline station maps. Optional user-supplied boundaries must use the same
# longitude and latitude system. Segments are separated by NA coordinates.
map_limits <- function(x) {
  spread <- max(diff(range(x)), 0.01)
  range(x) + c(-0.22, 0.22) * spread
}

draw_station_map <- function(d, cfg, main, pal, labels, boundary) {
  impact <- cfg$type == "impact"
  lon <- d$longitude
  lat <- d$latitude
  values <- if (impact) d$difference else d$value
  # Retaining all unknowns can create an apparent zero change even when
  # the selected check never ran. Do not present this as evidence of no effect.
  if (impact) values[d$observed == d$unknown] <- NA_real_
  species <- d$pollutant[1L]
  if (is.null(main)) {
    main <- if (impact) "Absolute change in the mean" else "Station snapshot"
  }
  if (impact) {
    caption <- paste(species, d$year[1L], sep = "  /  ")
    rule <- if (cfg$qa == "clear") "Clear only" else "Unknowns kept"
    sub <- paste("Available hours", toupper(cfg$check), rule, sep = "  /  ")
  } else {
    caption <- species
    sub <- format(d$datetime[1L], "%d %b %Y  %H:%M", tz = cfg$tz)
    sub <- paste(sub, cfg$tz, " /  Rings mark", toupper(cfg$check), "flags")
  }

  # Local equirectangular aspect, with longitudes in degrees on the axes.
  aspect <- 1 / max(0.05, cos(mean(lat) * pi / 180))
  plot(NA_real_, type = "n", xlim = map_limits(lon), ylim = map_limits(lat),
       xlab = "", ylab = "", axes = FALSE, asp = aspect)
  ticks_x <- pretty(par("usr")[1:2], 4)
  ticks_y <- pretty(par("usr")[3:4], 4)
  abline(v = ticks_x, h = ticks_y, col = pal["grid"])
  axis(1, at = ticks_x, col = NA, col.axis = pal["muted"])
  axis(2, at = ticks_y, col = NA, col.axis = pal["muted"])
  mtext("Longitude", 1, line = 2.45, cex = 0.78 * par("cex"))
  mtext("Latitude", 2, line = 3.65, las = 0, cex = 0.78 * par("cex"))
  if (!is.null(boundary)) {
    if (!all(c("longitude", "latitude") %in% names(boundary))) {
      stop("Boundary needs longitude and latitude.", call. = FALSE)
    }
    lines(boundary$longitude, boundary$latitude, col = pal["neighbor"])
  }

  valid <- is.finite(values)
  fill <- rep(pal["grid"], length(values))
  if (any(valid)) {
    lo <- min(values[valid])
    hi <- max(values[valid])
    cols <- colorRampPalette(c("#1D5B9A", "#17837B", "#E7AF3F", "#A13527"))(6)
    if (lo == hi) {
      fill[valid] <- cols[2]
      key <- format(signif(lo, 4))
      cols <- cols[2]
    } else {
      edges <- seq(lo, hi, length.out = 7)
      bins <- findInterval(values[valid], edges, all.inside = TRUE)
      fill[valid] <- cols[bins]
      key <- paste0(">=", format(signif(edges[1:6], 4), trim = TRUE))
    }
  } else {
    key <- character()
    cols <- character()
  }
  if (any(!valid)) {
    key <- c(key, "Unavailable")
    cols <- c(cols, pal["grid"])
  }

  size <- if (nrow(d) > 100L) 0.95 else 1.85
  points(lon, lat, pch = 21, bg = fill, col = "white", lwd = 1, cex = size)
  if (!impact) {
    hit <- which(d$flag)
    points(lon[hit], lat[hit], col = pal["flag"], pch = 1,
           cex = size * 1.45, lwd = 2)
  }
  if (isTRUE(labels) || (is.null(labels) && nrow(d) <= 12L)) {
    label <- ifelse(valid, paste0(d$station, "  ", signif(values, 4)), d$station)
    # One multiline label at a shared location. Leave actual coordinates intact.
    groups <- split(seq_along(lon), paste(lon, lat))
    for (i in groups) {
      text(lon[i[1L]], lat[i[1L]], paste(label[i], collapse = "\n"),
           pos = 3, col = pal["ink"], font = 2, offset = 1.05, cex = 0.8, xpd = NA)
    }
  }
  chart_title(paste(main, caption, sep = "  /  "),
              paste(sub, unit_label(species), sep = "  /  "), pal)
  chart_key(key, cols, rep(15L, length(key)), rep(NA, length(key)), pal)
}

draw_maps <- function(d, main, pal, labels, boundary) {
  cfg <- attr(d, "settings")
  groups <- if (cfg$type == "map") list(seq_len(nrow(d))) else
    split_readings(d, c("year", "pollutant"))
  n <- length(groups)
  if (n > 6L) {
    stop("Select fewer years or pollutants for up to six maps.", call. = FALSE)
  }
  if (n > 1L) {
    prior <- par(mfrow = c(ceiling(n / 2), 2L))
    on.exit(par(prior), add = TRUE)
    par(mar = c(3.7, 5, 4.5, 1.5), mgp = c(2.4, 0.7, 0))
  }
  for (i in groups) {
    draw_station_map(d[i, , drop = FALSE], cfg, main, pal, labels, boundary)
  }
}
##### plot_series.R
# Shared styles also work inside a user's par(mfrow = ...) layout.
plot_colors <- function(colors) {
  defaults <- c(target = "#195BA3", flag = "#BE381F", neighbor = "#82919E",
                screened = "#078270", raw = "#C35F2D", ink = "#193349",
                muted = "#526778", grid = "#E2E9ED", temporal = "#D9DEE4",
                joint = "#A2DFC8")
  if (!is.null(colors)) {
    if (is.null(names(colors)) || !all(names(colors) %in% names(defaults))) {
      stop("Supply a named color vector. See ?paod_plot.", call. = FALSE)
    }
    grDevices::col2rgb(colors)
    defaults[names(colors)] <- colors
  }
  defaults
}

unit_label <- function(species) {
  if (species == "CO") "mg/m^3" else "ug/m^3"
}

chart_title <- function(main, subtitle, pal) {
  size <- min(1.18, par("pin")[1] / strwidth(main, font = 2, units = "inches"))
  mtext(main, 3, adj = 0, line = 2.75, font = 2, col = pal["ink"],
        cex = size * par("cex"))
  size <- min(0.85, par("pin")[1] / strwidth(subtitle, units = "inches"))
  mtext(subtitle, 3, adj = 0, line = 1.45, col = pal["muted"],
        cex = size * par("cex"))
}

# A compact legend sits in the upper margin, outside the data area.
chart_key <- function(labels, colors, symbols, styles, pal) {
  args <- list(x = par("usr")[1], y = par("usr")[4],
               legend = labels, col = colors, pch = symbols,
               lty = styles, lwd = 1.8, bty = "n", horiz = TRUE,
               yjust = 0, xpd = NA, seg.len = 1.3, x.intersp = 0.6,
               text.col = pal["ink"], cex = 0.78, pt.cex = 1.05)
  trial <- do.call(legend, c(args, list(plot = FALSE)))
  args$cex <- args$cex * min(1, diff(par("usr")[1:2]) / trial$rect$w)
  do.call(legend, args)
}

padded_range <- function(v, include_zero = FALSE) {
  v <- v[is.finite(v)]
  if (!length(v)) return(c(0, 1))
  extent <- range(v)
  if (include_zero) extent <- range(0, extent)
  delta <- max(diff(extent), abs(extent[2]) * 0.05, 1e-6)
  extent + delta * c(-0.065, 0.1)
}

start_axes <- function(xlim, ylim, ylabel, pal) {
  plot(NA_real_, NA_real_, type = "n", axes = FALSE, xlab = "", ylab = "",
       xlim = xlim, ylim = ylim, xaxs = "i", yaxs = "i")
  ticks <- pretty(ylim, n = 5)
  abline(h = ticks, col = pal["grid"])
  axis(2, at = ticks, lwd = 0, lwd.ticks = 0, col.axis = pal["muted"])
  mtext(ylabel, side = 2, line = 3.45, las = 0, col = pal["ink"],
        cex = 0.85 * par("cex"))
}

# A missing timestamp breaks the line, just like an explicit missing value.
hour_runs <- function(time, valid) {
  i <- which(valid)
  if (!length(i)) return(list())
  split(i, cumsum(c(TRUE, diff(as.numeric(time[i])) != 3600)))
}

hour_line <- function(time, value, color, width) {
  for (i in hour_runs(time, is.finite(value))) {
    if (length(i) == 1L) {
      points(as.numeric(time[i]), value[i], col = color, pch = 16, cex = 0.65)
    } else {
      lines(as.numeric(time[i]), value[i], col = color, lwd = width)
    }
  }
}

draw_band <- function(time, lower, upper, color) {
  valid <- is.finite(lower) & is.finite(upper)
  for (i in hour_runs(time, valid)) {
    t <- as.numeric(time[i])
    if (length(i) == 1L) {
      segments(t, lower[i], t, upper[i], col = color, lwd = 3)
    } else {
      polygon(c(t, rev(t)), c(lower[i], rev(upper[i])),
              col = color, border = NA)
    }
  }
}

time_axis <- function(time, tz, pal) {
  n <- max(2, min(7, floor(par("pin")[1] / 1.1)))
  ticks <- pretty(range(time), n = n)
  ticks <- ticks[ticks >= min(time) & ticks <= max(time)]
  if (length(ticks) > n) {
    ticks <- ticks[seq(1, length(ticks), by = ceiling(length(ticks) / n))]
  }
  if (!length(ticks)) ticks <- time[1L]
  hours <- diff(range(as.numeric(time))) / 3600
  fmt <- if (hours < 12) "%H:%M" else if (hours <= 120) "%d %b %Hh" else "%d %b"
  if (hours > 24 * 300) fmt <- "%b %Y"
  axis(1, at = as.numeric(ticks), labels = format(ticks, fmt, tz = tz),
       col = pal["grid"], col.axis = pal["muted"])
}

draw_series <- function(d, main, pal) {
  cfg <- attr(d, "settings")
  type <- cfg$type
  others <- attr(d, "neighbors")
  time <- d$datetime
  t <- as.numeric(time)
  value <- if (type == "profile") d$periodic_profile else d$value
  overlay <- switch(type, lp = d$pm25, profile = d$periodic_estimate)
  values <- c(value, overlay, others$value)
  has_joint <- FALSE
  if (type == "comparison") {
    has_joint <- any(d$joint_status == "bounded")
    values <- c(values, d$temporal_lower, d$temporal_upper,
                d$joint_lower, d$joint_upper)
  }
  limits <- range(t)
  if (diff(limits) == 0) limits <- limits + c(-1800, 1800)
  start_axes(limits, padded_range(values), unit_label(cfg$pollutant), pal)
  time_axis(time, cfg$tz, pal)

  title <- switch(type,
    series = paste("Hourly readings /", toupper(cfg$check)),
    st = "Spatiotemporal consistency", lv = "Low variation",
    comparison = "Temporal and joint decisions", lp = "Particle consistency",
    periodic = "Recurring observations", profile = "Same-hour profile"
  )
  if (is.null(main)) main <- paste(title, cfg$station, cfg$pollutant, sep = "  /  ")
  dates <- format(range(time), "%d %b %Y", tz = cfg$tz)
  subtitle <- paste(paste(unique(dates), collapse = " - "), cfg$tz,
                    paste(sum(!is.na(d$flag)), "of", nrow(d), "assessed"),
                    sep = "   |   ")
  chart_title(main, subtitle, pal)

  key <- data.frame(label = "Target", color = unname(pal["target"]),
                    symbol = NA_integer_, style = 1L)
  add <- function(label, color, symbol = NA_integer_, style = NA_integer_) {
    data.frame(label, color = unname(color), symbol, style)
  }
  if (type == "comparison") {
    draw_band(time, d$temporal_lower, d$temporal_upper, pal["temporal"])
    key <- rbind(key, add("Time band", pal["temporal"], 15))
    if (has_joint) {
      draw_band(time, d$joint_lower, d$joint_upper, pal["joint"])
      key <- rbind(key, add("Joint band", pal["joint"], 15))
    }
  }
  if (!is.null(others) && nrow(others) > 0L) {
    for (j in split(seq_len(nrow(others)), others$station)) {
      hour_line(others$datetime[j], others$value[j], pal["neighbor"], 0.9)
    }
    key <- rbind(key, add("Nearby", pal["neighbor"], style = 1))
  }
  if (!is.null(overlay)) {
    key$label[1] <- if (type == "lp") "PM10" else "11-day mean"
    label <- if (type == "lp") "PM2.5" else "3-hour median"
    hour_line(time, overlay, pal["screened"], 1.7)
    key <- rbind(key, add(label, pal["screened"], style = 1))
  }

  hour_line(time, value, pal["target"], 1.8)
  hit <- which(d$flag)
  if (type == "comparison") {
    temp <- which(d$temporal_flag)
    points(t[temp], value[temp], pch = 0, col = pal["flag"], lwd = 1.45, cex = 1.6)
    points(t[hit], value[hit], pch = 16, col = pal["flag"], cex = 0.86)
    key <- rbind(key, add("Time", pal["flag"], 0), add("Joint", pal["flag"], 16))
    note <- if (cfg$equation13 == "printed") {
      "Printed joint score used. No normal joint band."
    } else {
      "Fixed estimates and scales. Shading shows decision bands."
    }
  } else {
    points(t[hit], value[hit], pch = 8, col = pal["flag"], lwd = 1.5, cex = 1.1)
    key <- rbind(key, add("Flagged", pal["flag"], 8))
    if (type == "periodic") {
      joint <- which(d$outlier_st)
      points(t[joint], value[joint], pch = 1, col = pal["ink"], cex = 1.85)
      key <- rbind(key, add("ST", pal["ink"], 1))
    }
    note <- paste(length(hit), "flagged  / ", sum(is.na(d$flag)),
                  "unavailable  / ", sum(is.na(d$value)), "missing readings")
  }
  chart_key(key$label, key$color, key$symbol, key$style, pal)
  if (!any(is.finite(value))) {
    text(mean(limits), mean(par("usr")[3:4]), "No usable values", col = pal["ink"])
  }
  mtext(note, 1, line = 2.45, adj = 0, col = pal["muted"], cex = 0.76 * par("cex"))
}
##### plot_summary.R
# A bar is a fraction of applicable rows. Coverage uses a separate scale.
draw_overview <- function(d, main, pal) {
  if (is.null(main)) main <- "Which checks flagged observations?"
  cfg <- attr(d, "settings")
  n <- nrow(d)
  y <- rev(seq_len(n))
  labels <- c(any = "Any flag", selected = "Selected", st = "Spatiotemporal", lv = "Low variation",
              periodic = "Periodic", lp = "PM10 < PM2.5",
              range = "Instrument range", large = "Large error")
  label <- labels[d$check]
  plot(NA_real_, type = "n", xlim = c(0, 1), ylim = c(0.35, n + 1.22),
       axes = FALSE, xlab = "", ylab = "", xaxs = "i", yaxs = "i")
  dates <- format(c(cfg$start, cfg$end), "%d %b %Y", tz = cfg$tz)
  subtitle <- paste(length(cfg$station), "sites  / ", length(cfg$pollutant),
                    "pollutants  / ", paste(unique(dates), collapse = " - "), cfg$tz)
  chart_title(main, subtitle, pal)
  headings <- c("Check", "Flagged", "% of applicable rows", "Assessed")
  text(c(0, 0.275, 0.375, 0.766), n + 0.82, headings, adj = 0, cex = 0.84,
       font = 2, col = pal["muted"])
  segments(0, y + 0.45, 1, y + 0.45, col = pal["grid"])
  text(0, y, label, adj = 0, col = pal["ink"], cex = 0.91)
  text(0.335, y, format(d$flagged, big.mark = ",", trim = TRUE),
       adj = 1, col = pal["ink"], font = 2, cex = 0.88)

  d$pct_all[d$assessed == 0] <- NA_real_
  scale <- max(0.01, d$pct_all, na.rm = TRUE)
  rect(0.375, y - 0.14, 0.605, y + 0.14, col = pal["grid"], border = NA)
  rect(0.375, y - 0.14, 0.375 + 0.23 * d$pct_all / scale, y + 0.14,
       col = pal["target"], border = NA)
  rate <- function(v) ifelse(is.na(v), "N/A", sprintf("%.2f%%", v))
  text(0.718, y, rate(d$pct_all), adj = 1, cex = 0.83, col = pal["ink"])
  rect(0.766, y - 0.14, 0.893, y + 0.14, col = pal["grid"], border = NA)
  rect(0.766, y - 0.14, 0.766 + 0.127 * d$coverage / 100, y + 0.14,
       col = pal["screened"], border = NA)
  text(1, y, rate(d$coverage), adj = 1, col = pal["ink"], cex = 0.83)
  footer <- sprintf("Flag bars run from 0 to %.2f%%. Coverage runs from 0 to 100%%.",
                    scale)
  mtext(footer, 1, adj = 0, line = 0.35, cex = 0.81, col = pal["muted"])
  mtext("A reading can trigger several checks. Any flag counts it once.",
        1, adj = 0, line = 1.75, cex = 0.81, col = pal["muted"])
}

draw_rates <- function(d, main, pal) {
  cfg <- attr(d, "settings")
  if (is.null(main)) main <- paste("Flagged observations by year /", toupper(cfg$check))
  years <- sort(unique(d$year))
  species <- unique(d$pollutant)
  mat <- matrix(NA_real_, length(years), length(species))
  index <- cbind(match(d$year, years), match(d$pollutant, species))
  mat[index] <- ifelse(d$assessed > 0, d$pct_all, NA_real_)
  colors <- colorRampPalette(pal[c("target", "screened", "raw")])(length(years))
  ymax <- max(0.01, d$pct_all, na.rm = TRUE) * 1.18
  pos <- barplot(mat, beside = TRUE, names.arg = species, col = colors,
                 ylim = c(0, ymax), border = NA, axes = FALSE,
                 col.axis = pal["muted"])
  axis(2, col = NA, col.axis = pal["muted"])
  mtext("Flagged (%)", 2, line = 3.4, las = 0, cex = 0.86 * par("cex"))
  x <- pos[index]
  hatch <- which(d$lp_pct > 0)
  if (length(hatch)) {
    rect(x[hatch] - 0.5, 0, x[hatch] + 0.5, d$lp_pct[hatch],
         density = 18, angle = 45, col = pal["ink"], border = NA)
  }
  if (length(mat) <= 20L) {
    labels <- ifelse(is.na(mat), "N/A", sprintf("%.2f", mat))
    text(pos, ifelse(is.na(mat), 0, mat), labels, pos = 3, offset = 0.25,
         col = pal["ink"], cex = 0.75)
  }
  note <- "Percent of all applicable rows"
  if (length(hatch)) note <- paste(note, " /  Hatching shows the LP subset")
  chart_title(main, paste(note, cfg$tz, sep = "  /  "), pal)
  dates <- format(c(cfg$start, cfg$end), "%d %b %Y", tz = cfg$tz)
  stamp <- paste("Available dates", paste(unique(dates), collapse = " - "))
  mtext(stamp, 1, line = 2.45, adj = 0, col = pal["muted"], cex = 0.78 * par("cex"))
  chart_key(years, colors, rep(15L, length(years)), rep(NA, length(years)), pal)
}

draw_means <- function(d, main, pal) {
  cfg <- attr(d, "settings")
  annual <- cfg$type == "annual"
  data <- rbind(d$original, d$screened)
  if (is.null(main)) {
    label <- if (annual) "Available hours by year" else "Mean concentration by hour"
    main <- paste(label, cfg$pollutant, sep = "  /  ")
  }

  if (annual) {
    extent <- padded_range(data, TRUE)
    extent[2L] <- extent[2L] + 0.15 * diff(extent)
    if (all(data >= 0, na.rm = TRUE)) extent[1L] <- 0
    pos <- barplot(data, beside = TRUE, space = c(0.13, 0.8), col = pal[c("raw", "target")],
                   names.arg = d$year, border = NA, axes = FALSE, ylim = extent)
    axis(2, col = NA, col.axis = pal["muted"])
    mtext(unit_label(cfg$pollutant), 2, line = 3.45, las = 0,
          cex = 0.83 * par("cex"))
    if (ncol(data) <= 7L) {
      labels <- ifelse(is.na(data), "N/A", format(round(data, 2), trim = TRUE))
      partial <- is.finite(d$retained_fraction) & d$retained_fraction < 1
      if (any(partial)) {
        labels[, partial] <- paste0(labels[, partial], "*")
      }
      text(pos, ifelse(is.na(data), 0, data), labels, pos = 3, cex = 0.75)
    }
  } else {
    start_axes(c(-0.4, 23.4), padded_range(data), unit_label(cfg$pollutant), pal)
    axis(1, at = c(seq(0, 21, 3), 23), col = pal["grid"], col.axis = pal["muted"])
    # Explicit NA prevents lines through a wholly absent clock hour.
    index <- match(0:23, d$hour)
    lines(0:23, d$original[index], col = pal["raw"], lwd = 2.4, type = "o",
          pch = 1, cex = 0.9)
    lines(0:23, d$screened[index], col = pal["target"], lwd = 1.8, type = "o",
          pch = 16, cex = 0.65)
  }
  rule <- if (cfg$qa == "clear") "unknown excluded" else "unknown retained"
  dates <- format(c(cfg$start, cfg$end), "%d %b %Y", tz = cfg$tz)
  subtitle <- paste(paste(unique(dates), collapse = " - "), cfg$tz,
                    paste(length(cfg$station), "sites"), sep = "   /   ")
  chart_title(main, subtitle, pal)
  chart_key(c("Original", "After screening"), pal[c("raw", "target")],
            if (annual) c(15L, 15L) else c(1L, 16L),
            if (annual) c(NA, NA) else c(1, 1), pal)
  note <- paste(sum(d$retained), "of", sum(d$observed), "readings retained",
                "/", toupper(cfg$check), "/", sum(d$unknown), rule)
  if (annual && any(d$retained_fraction < 1, na.rm = TRUE)) {
    note <- paste(note, "/ * incomplete year")
  }
  mtext(note, 1, line = 2.45, adj = 0, cex = 0.77 * par("cex"), col = pal["muted"])
}

draw_benchmark <- function(d, main, pal) {
  cfg <- attr(d, "settings")
  if (is.null(main)) main <- paste("Table 3 comparison /", toupper(cfg$check))
  current <- ifelse(d$assessed > 0, d$pct_all, NA_real_)
  values <- rbind(current, d$paper_pct)
  ymax <- max(0.01, values, na.rm = TRUE) * 1.15
  pos <- barplot(values, beside = TRUE, space = c(0.1, 0.85),
                 names.arg = d$pollutant, col = pal[c("target", "neighbor")],
                 ylim = c(0, ymax), border = NA, axes = FALSE)
  axis(2, col = NA, col.axis = pal["muted"])
  mtext("Flagged (%)", 2, line = 3.5, las = 0, cex = 0.85 * par("cex"))
  text(pos, ifelse(is.na(values), 0, values),
       ifelse(is.na(values), "N/A", sprintf("%.2f", values)),
       pos = 3, offset = 0.25, cex = 0.78, col = pal["ink"])
  total <- function(v) format(sum(v), big.mark = ",", scientific = FALSE)
  subtitle <- paste(total(d$applicable), "applicable input rows  /",
                    total(d$paper_records[d$applicable > 0]), "published rows")
  chart_title(main, subtitle, pal)
  chart_key(c("Selected data", "Wu et al. (2018)"), pal[c("target", "neighbor")],
            c(15, 15), c(NA, NA), pal)
  note <- if (cfg$check == "any") {
    "Four categories only (ST, LV, periodic and LP). Samples and coverage differ."
  } else "Descriptive comparison only. Coverage, populations and settings may differ."
  mtext(note,
        1, line = 2.4, adj = 0, col = pal["muted"], cex = 0.76 * par("cex"))
}
##### plots.R
# Preserve the point plot used by the first package build. A type argument
# selects a new figure with the same station, pollutant and check arguments.
plot.paod <- function(x, station = NULL, pollutant = NULL, check = NULL,
                      ..., type = NULL) {
  if (is.null(type)) {
    if (is.null(check)) check <- "any"
    flag <- paste0("outlier_", check_names(check))
    plot_readings(x, station, pollutant, flag, ...)
  } else {
    paod_plot(x, type, station = station, pollutant = pollutant,
              check = check, ...)
  }
  invisible(x)
}

paod_plot <- function(x, type = "series", ..., main = NULL,
                      colors = NULL, labels = NULL, boundary = NULL) {
  d <- paod_plot_data(x, type, ...)
  draw_paod(d, main, colors, labels, boundary)
  invisible(d)
}

draw_paod <- function(d, main, colors, labels, boundary) {
  pal <- plot_colors(colors)
  type <- attr(d, "settings")$type
  margins <- if (type == "summary") c(3.4, 1.4, 4.2, 1.4) else c(4, 5, 4.6, 1.6)
  old <- par(mar = margins, mgp = c(2.5, 0.65, 0), las = 1, tcl = -0.18,
             col.axis = pal["muted"], col.lab = pal["ink"], cex.axis = 0.84)
  on.exit(par(old), add = TRUE)
  if (type == "summary") {
    draw_overview(d, main, pal)
  } else if (type == "benchmark") {
    draw_benchmark(d, main, pal)
  } else if (type == "rates") {
    draw_rates(d, main, pal)
  } else if (type %in% c("annual", "diurnal")) {
    draw_means(d, main, pal)
  } else if (type %in% c("map", "impact")) {
    draw_maps(d, main, pal, labels, boundary)
  } else {
    draw_series(d, main, pal)
  }
}

# Keep a failed render from replacing an existing figure. Use a temporary
# device in the output directory and close it even when drawing fails.
with_figure_file <- function(file, width, height, dpi, overwrite, draw) {
  positive_number(width, "width")
  positive_number(height, "height")
  positive_number(dpi, "dpi")
  if (!is.character(file) || length(file) != 1L || is.na(file) ||
      !dir.exists(dirname(file)) || dir.exists(file) || grepl("%", file)) {
    stop("Supply one output filename in an existing directory without %.",
         call. = FALSE)
  }
  if (file.exists(file) && !isTRUE(overwrite)) {
    stop("File exists. Choose a new name or set overwrite = TRUE.", call. = FALSE)
  }
  ext <- tolower(sub("^.*[.]", "", basename(file)))
  temp <- tempfile("paod-", tmpdir = dirname(file), fileext = paste0(".", ext))
  on.exit(unlink(temp), add = TRUE)
  switch(ext,
    pdf = grDevices::pdf(temp, width = width, height = height, useDingbats = FALSE),
    png = grDevices::png(temp, width = width, height = height,
                         units = "in", res = dpi),
    svg = grDevices::svg(temp, width = width, height = height),
    stop("Use a .pdf, .png or .svg file.", call. = FALSE)
  )
  device <- grDevices::dev.cur()
  tryCatch(draw(), finally = grDevices::dev.off(device))
  if (!file.copy(temp, file, overwrite = overwrite)) {
    stop("Could not write the figure file.", call. = FALSE)
  }
  invisible(file)
}

paod_save <- function(x, file, type = "series", ..., width = 9,
                      height = 5.5, dpi = 300, overwrite = FALSE) {
  with_figure_file(file, width, height, dpi, overwrite, function() {
    paod_plot(x, type, ...)
  })
}
##### pooling.R
# These summaries follow the user's Bangladesh study design. They are
# downstream analyses, separate from Wu et al.'s detection equations.
date_bound <- function(x, fallback) {
  if (is.null(x)) return(fallback)
  if (length(x) != 1L || is.na(as.Date(x))) stop("Use one valid calendar date.")
  as.Date(x)
}

calendar_month <- function(day) as.Date(format(day, "%Y-%m-01"))

calendar_span <- function(day, from, to, monthly = FALSE) {
  start <- date_bound(from, min(day))
  end <- date_bound(to, max(day))
  if (end < start) stop("The end date precedes the start date.")
  if (monthly) {
    return(seq(calendar_month(start), calendar_month(end), by = "month"))
  }
  seq(start, end, by = "day")
}

# rowsum preserves proportional memory use even for several million hours.
by_period <- function(x, group, n) {
  result <- numeric(n)
  i <- which(!is.na(group))
  if (length(i)) {
    total <- rowsum(as.numeric(x[i]), group[i], reorder = FALSE, na.rm = TRUE)
    result[as.integer(rownames(total))] <- total[, 1L]
  }
  result
}

pool_keys <- function(data, station, pollutant) {
  site <- station_ids(data[[station]])
  species <- station_ids(data[[pollutant]])
  unit <- data[["unit"]]
  if (is.null(unit)) unit <- rep(NA_character_, nrow(data))
  for (x in split(unit, species)) {
    if (length(unique(x)) > 1L) stop("Mixed or partly specified units for one pollutant.")
  }
  data.frame(station_id = site, pollutant = species, unit = as.character(unit))
}

# Require full calendar denominators even in a partial first or last period.
period_stats <- function(values, index, expected, fraction, eligible) {
  n <- length(expected)
  contributors <- is.finite(values)
  counted <- contributors & eligible
  valid <- by_period(counted, index, n)
  used <- by_period(contributors, index, n)
  required <- ceiling(expected * fraction)
  pass <- valid >= required
  total <- by_period(values, index, n)
  average <- rep(NA_real_, n)
  average[pass] <- total[pass] / used[pass]
  data.frame(mean = average, expected = expected, valid = valid,
             missing = expected - valid, required = required, used = used,
             fraction = valid / expected, eligible = pass,
             reason = ifelse(pass, "ok", "insufficient_coverage"))
}

paod_daily <- function(data, value = NULL, tz = "UTC", min_hour_fraction = 0.75,
                       station = "station_id", datetime = "datetime",
                       pollutant = "pollutant", from = NULL, to = NULL,
                       filled = NULL, count_filled = FALSE) {
  check_support(min_hour_fraction, Inf)
  check_switch(count_filled, "count_filled")
  if (length(tz) != 1L || !tz %in% OlsonNames()) stop("Choose a valid time zone.")
  if (is.null(value)) {
    value <- if ("value_clean" %in% names(data)) "value_clean" else "concentration"
  }
  require_columns(data, c(station, datetime, pollutant, value), "hourly data")
  keys <- pool_keys(data, station, pollutant)
  time <- data[[datetime]]
  v <- data[[value]]
  if (is.logical(v) && all(is.na(v))) v <- as.numeric(v)
  check_series(v, value)
  if (!inherits(time, "POSIXct") || any(!is.finite(time)) ||
      any(format(time, "%M%S", tz = tz) != "0000")) {
    stop("Use POSIXct on local whole hours.")
  }
  if (anyDuplicated(data.frame(keys[1:2], time))) stop("Duplicate station-hour-pollutant.")
  indicator <- function(key) {
    x <- data[[key]]
    if (is.null(x)) return(rep(FALSE, nrow(data)))
    if (!is.logical(x) || anyNA(x)) stop("Use a complete logical column for ", key)
    x
  }
  masked <- indicator("masked")
  unresolved <- indicator("unresolved")
  source_na <- if ("original_missing" %in% names(data)) indicator("original_missing") else is.na(v)
  if (is.null(filled) && "filled" %in% names(data)) filled <- "filled"
  if (!is.null(filled)) require_columns(data, filled, "filled indicator")
  imputed <- if (is.null(filled)) rep(FALSE, nrow(data)) else indicator(filled)
  if (any(imputed & is.na(v))) stop("A filled row needs a finite value.")
  if (any((masked | source_na) & is.finite(v) & !imputed)) {
    stop("Mark restored measurements in a logical filled column.")
  }

  # Elapsed time between local midnights respects 23- and 25-hour days.
  day <- as.Date(time, tz = tz)
  dates <- calendar_span(day, from, to)
  edges <- as.POSIXct(as.character(c(dates, max(dates) + 1L)), tz = tz)
  expected <- diff(as.numeric(edges)) / 3600
  if (anyNA(expected) || any(!expected %in% 23:25)) stop("Unsupported local clock transition.")
  index <- match(day, dates)
  rows <- lapply(split_readings(keys, c("station_id", "pollutant")), function(i) {
    count <- function(x) by_period(x[i], index[i], length(dates))
    available <- count(is.finite(v))
    supplied <- by_period(rep(1, length(i)), index[i], length(dates))
    info <- period_stats(v[i], index[i], expected, min_hour_fraction,
                         !imputed[i] | count_filled)
    data.frame(keys[rep(i[1L], length(dates)), ], date = dates, info,
               supplied = supplied, absent = expected - supplied,
               observed = available - count(imputed), original_missing = count(source_na),
               masked = count(masked), unresolved = count(unresolved),
               filled = count(imputed), partial = supplied < expected,
               tz = tz, row.names = NULL)
  })
  sort_report(rows, c("station_id", "pollutant", "date"))
}

paod_monthly <- function(daily, min_day_fraction = 0.75, from = NULL, to = NULL) {
  check_support(min_day_fraction, Inf)
  require_columns(daily, c("station_id", "pollutant", "date", "mean"), "daily data")
  keys <- pool_keys(daily, "station_id", "pollutant")
  day <- as.Date(daily$date)
  check_series(daily$mean, "mean")
  if (anyNA(day) || anyDuplicated(data.frame(keys[1:2], day))) stop("Invalid or duplicate day.")
  months <- calendar_span(day, from, to, monthly = TRUE)
  edges <- seq(min(months), by = "month", length.out = length(months) + 1L)
  expected <- diff(as.numeric(edges))
  index <- match(calendar_month(day), months)
  index[day < date_bound(from, min(day)) | day > date_bound(to, max(day))] <- NA
  rows <- lapply(split_readings(keys, c("station_id", "pollutant")), function(i) {
    info <- period_stats(daily$mean[i], index[i], expected, min_day_fraction, TRUE)
    supplied <- by_period(rep(1, length(i)), index[i], length(months))
    out <- data.frame(keys[rep(i[1L], length(months)), ], month = months, info,
                      partial = supplied < expected, row.names = NULL)
    for (key in intersect(c("observed", "masked", "unresolved", "filled"), names(daily))) {
      out[[paste0(key, "_hours")]] <- by_period(daily[[key]][i], index[i], length(months))
    }
    out
  })
  sort_report(rows, c("station_id", "pollutant", "month"))
}

paod_network <- function(monthly, min_stations = 3L, membership = NULL,
                         from = NULL, to = NULL) {
  positive_number(min_stations, "min_stations")
  if (min_stations != floor(min_stations)) stop("Use an integer station minimum.")
  require_columns(monthly, c("station_id", "pollutant", "month", "mean"), "monthly data")
  keys <- pool_keys(monthly, "station_id", "pollutant")
  month <- as.Date(monthly$month)
  check_series(monthly$mean, "mean")
  if (anyNA(month) || any(month != calendar_month(month)) ||
      anyDuplicated(data.frame(keys[1:2], month))) stop("Use unique station months starting on day 1.")
  months <- calendar_span(month, from, to, monthly = TRUE)
  if (is.null(membership)) membership <- unique(keys$station_id)
  if (is.character(membership)) membership <- data.frame(station_id = membership)
  require_columns(membership, "station_id", "membership")
  ids <- station_ids(membership$station_id)
  if (is.null(membership$network)) membership$network <- "network"
  group <- station_ids(membership$network)
  first <- last <- rep(as.Date(NA), length(ids))
  if ("from" %in% names(membership)) first <- calendar_month(as.Date(membership$from))
  if ("to" %in% names(membership)) last <- calendar_month(as.Date(membership$to))
  if (any(first > last, na.rm = TRUE)) stop("Invalid membership interval.")

  # Count distinct contributors separately within each active network.
  result <- list()
  for (network in unique(group)) {
    for (p in unique(keys$pollutant)) {
      subset <- which(keys$pollutant == p)
      for (j in seq_along(months)) {
        m <- months[j]
        active <- group == network & (is.na(first) | first <= m) & (is.na(last) | last >= m)
        roster <- sort(ids[active])
        if (anyDuplicated(roster)) stop("Duplicate active station in ", network)
        take <- subset[month[subset] == m & keys$station_id[subset] %in% roster &
                       is.finite(monthly$mean[subset])]
        n <- length(take)
        ok <- n >= min_stations
        result[[length(result) + 1L]] <- data.frame(
          network = network, pollutant = p, unit = keys$unit[subset[1L]], month = m,
          mean = if (ok) mean(monthly$mean[take]) else NA_real_,
          expected = length(roster), valid = n, missing = length(roster) - n,
          required = min_stations, eligible = ok,
          fraction = if (length(roster)) n / length(roster) else NA_real_,
          reason = if (ok) "ok" else "insufficient_stations",
          roster = paste(roster, collapse = "|"),
          contributors = paste(sort(keys$station_id[take]), collapse = "|")
        )
      }
    }
  }
  sort_report(result, c("network", "pollutant", "month"))
}

paod_pool <- function(data, value = NULL, tz = "UTC", min_hour_fraction = 0.75,
                      min_day_fraction = 0.75, min_stations = 3L, membership = NULL,
                      from = NULL, to = NULL, network = TRUE, ...) {
  check_switch(network, "network")
  daily <- paod_daily(data, value, tz, min_hour_fraction, from = from, to = to, ...)
  monthly <- paod_monthly(daily, min_day_fraction)
  pooled <- if (network) paod_network(monthly, min_stations, membership) else NULL
  dropped <- lapply(split_readings(daily, c("station_id", "pollutant")), function(i) {
    id <- daily[i[1L], c("station_id", "pollutant")]
    j <- monthly$station_id == id$station_id & monthly$pollutant == id$pollutant
    data.frame(id, failed_days = sum(!daily$eligible[i]), failed_months = sum(!monthly$eligible[j]))
  })
  list(daily = daily, monthly = monthly, network = pooled,
       exclusions = sort_report(dropped, c("station_id", "pollutant")),
       weighting = "Equal hours within days, equal days within months, equal station means.")
}
##### report.R
# A panel is a named list of arguments that would follow x in paod_plot().
# The caller controls which event to show, including separate flat episodes.
paod_panels <- function(x, panels, ncol = 2L, colors = NULL) {
  if (!is.list(panels) || !length(panels) ||
      !all(vapply(panels, is.list, logical(1)))) {
    stop("Supply a list of panel specifications.", call. = FALSE)
  }
  positive_number(ncol, "ncol")
  if (ncol != floor(ncol)) stop("Use an integer column count.", call. = FALSE)
  ncol <- min(length(panels), ncol)
  nrow <- ceiling(length(panels) / ncol)
  prior <- par(mfrow = c(nrow, ncol))
  on.exit(par(prior), add = TRUE)

  results <- lapply(panels, function(panel) {
    if (is.null(panel$colors)) panel$colors <- colors
    if (identical(panel$type, "impact")) {
      stop("Use a separate page for the impact maps.", call. = FALSE)
    }
    do.call(paod_plot, c(list(x = x), panel))
  })
  invisible(results)
}

# Choose reproducible event windows for a quick review. These selections
# illustrate positive decisions, not event prevalence or classification accuracy.
event_window <- function(d, check, hours, tz, st_scores = NULL) {
  hits <- which(d[[paste0("outlier_", check)]])
  if (!length(hits)) return(NULL)
  hits <- hits[order(d$datetime[hits], d$station[hits], d$pollutant[hits])]
  i <- hits[1L]
  if (check == "st") {
    # The smallest joint score gives a clear example for both ST figures.
    i <- hits[which.min(st_scores[d$row[hits]])]
  }
  if (check == "periodic") {
    # Find consecutive calls 24 elapsed hours apart within a series.
    # UTC clock hours keep this grouping independent of daylight saving.
    calls <- d[hits, , drop = FALSE]
    calls$hour <- format(calls$datetime, "%H", tz = "UTC")
    groups <- split_readings(calls, c("station", "pollutant", "hour"))
    longest <- 0L
    for (group in groups) {
      gaps <- diff(as.numeric(calls$datetime[group])) != 86400
      runs <- split(group, cumsum(c(TRUE, gaps)))
      run <- runs[[which.max(lengths(runs))]]
      if (length(run) > longest) {
        longest <- length(run)
        i <- hits[run[ceiling(longest / 2)]]
      }
    }
  }
  middle <- d$datetime[i]
  spec <- list(type = check, station = d$station[i], pollutant = d$pollutant[i],
       from = max(min(d$datetime), middle - 3600 * hours),
       to = min(max(d$datetime), middle + 3600 * hours), tz = tz)
  attr(spec, "event") <- middle
  spec
}

report_page <- function(number, heading, note) {
  mtext(paste("PAOD", sprintf("%02d", number), heading, sep = "    /    "),
        side = 3, outer = TRUE, adj = 0, line = 0.65, font = 2,
        cex = 0.95, col = "#126A65")
  mtext(note, side = 1, outer = TRUE, adj = 0, line = 0.3,
        cex = 0.8, col = "#526778")
}

paod_report <- function(x, file, station = NULL, pollutant = NULL,
                        from = NULL, to = NULL, tz = "UTC", year = NULL,
                        temporal_threshold = NULL, qa = "exclude_flagged",
                        boundary = NULL, colors = NULL, benchmark = FALSE,
                        overwrite = FALSE) {
  if (identical(x$details, FALSE)) stop("Refit with details = TRUE for a full report.")
  if (!grepl("[.]pdf$", file, ignore.case = TRUE)) {
    stop("Report output must be a PDF.", call. = FALSE)
  }
  d <- select_readings(x, station, pollutant, from, to, tz, year)
  scope <- list(station = station, pollutant = pollutant, from = from,
                to = to, tz = tz, year = year, qa = qa)
  overview <- function(type, args = list()) {
    options <- scope
    options[names(args)] <- args
    do.call(paod_plot, c(list(x = x, type = type, colors = colors), options))
  }

  # On a filtered report, show only the chosen target sites and years.
  # Other stations and simultaneous paired PM2.5 are display context.
  events <- list(st = event_window(d, "st", 36, tz, x$data$st_log_score),
                 lv = event_window(d, "lv", 48, tz),
                 periodic = event_window(d, "periodic", 84, tz),
                 lp = event_window(d, "lp", 36, tz))
  examples <- Filter(Negate(is.null), events)
  examples <- lapply(examples, function(z) {
    z$year <- year
    z
  })
  synthetic <- isTRUE(x$synthetic)
  note <- if (synthetic) "Synthetic example" else "Screening results"
  has_locations <- !identical(x$spatial, FALSE)
  stamp <- paste(note, paste("ST", x$control$equation13),
                 paste("cutoff", x$thresholds[["st"]]), tz, sep = "   /   ")
  pages <- character()
  finish <- function(heading) {
    pages <<- c(pages, heading)
    report_page(length(pages), heading, stamp)
  }

  draw <- function() {
    par(oma = c(2.1, 1.6, 2.8, 1.6), family = "sans")
    overview("summary")
    finish("Detection coverage")
    if (length(examples)) {
      paod_panels(x, examples, ncol = if (length(examples) == 2) 1L else 2L,
                  colors = colors)
      finish("Selected flagged hours")
    } else {
      # A series with no positive decisions still deserves a useful report.
      chosen <- d[1L, ]
      overview("series", list(station = chosen$station,
                              pollutant = chosen$pollutant))
      finish("First series in selection")
    }

    if (has_locations && !is.null(events$st)) {
      when <- attr(events$st, "event")
      overview("map", list(at = when, pollutant = events$st$pollutant,
                           boundary = boundary))
      finish("Lowest ST score in selection")
    }

    if (!is.null(temporal_threshold)) {
      spec <- events$st
      if (is.null(spec)) {
        i <- which(!is.na(d$outlier_st))
        if (length(i)) {
          j <- i[1L]
          spec <- list(station = d$station[j], pollutant = d$pollutant[j],
                       from = max(min(d$datetime), d$datetime[j] - 36 * 3600),
                       to = min(max(d$datetime), d$datetime[j] + 36 * 3600),
                       tz = tz)
        }
      }
      if (!is.null(spec)) {
        spec$type <- "comparison"
        spec$year <- year
        spec$temporal_threshold <- temporal_threshold
        do.call(paod_plot, c(list(x = x, colors = colors), spec))
        finish(paste("Temporal cutoff", temporal_threshold, "and joint decisions"))
      }
    }

    if (!is.null(examples$periodic)) {
      profile <- examples$periodic
      profile$type <- "profile"
      paod_panels(x, list(examples$periodic, profile), ncol = 1L, colors = colors)
      finish("Periodic profile and cross-check")
    }
    overview("rates")
    finish("Annual flag rates")
    if (isTRUE(benchmark)) {
      overview("benchmark")
      finish("Published aggregates and this sample")
    }

    for (p in sort(unique(d$pollutant))) {
      config <- scope
      config$pollutant <- p
      both <- list(c(list(type = "annual"), config),
                   c(list(type = "diurnal"), config))
      paod_panels(x, both, ncol = 1L, colors = colors)
      finish(paste("Concentration change", p, sep = "  /  "))
    }
    if (!has_locations) return(invisible(NULL))
    for (y in sort(unique(format(d$datetime, "%Y", tz = tz)))) {
      overview("impact", list(year = y, boundary = boundary))
      finish(paste("Absolute changes by site", y, sep = "  /  "))
    }
  }
  with_figure_file(file, width = 11, height = 8.5, dpi = 300,
                   overwrite = overwrite, draw = draw)
  invisible(pages)
}
##### report_data.R
# Only select rows here. Never repeat a rolling calculation on a cropped plot.
# An event on the first displayed day can use earlier data in the original fit.
check_names <- function(check) {
  checks <- sub("^outlier_", "", as.character(check))
  if (!length(checks) || anyNA(checks) ||
      !all(checks %in% c(sub("^outlier_", "", flag_columns), "any", "selected"))) {
    stop("Choose range, large, st, lv, periodic, lp or any.", call. = FALSE)
  }
  unique(checks)
}

report_time <- function(time, tz, end = FALSE) {
  if (is.null(time)) {
    return(if (end) Inf else -Inf)
  }
  if (length(time) != 1L || is.na(time)) {
    stop("Supply a single timestamp or date.", call. = FALSE)
  }
  if (inherits(time, "POSIXct") && is.finite(time)) {
    return(as.numeric(time))
  }
  if (inherits(time, "Date")) {
    time <- as.character(time)
  }
  if (!is.character(time)) {
    stop("Use POSIXct, Date or a date/time string.", call. = FALSE)
  }

  # Date-only end points include their whole local calendar day.
  date_only <- nchar(time) == 10
  fmt <- if (date_only) "%Y-%m-%d" else "%Y-%m-%d %H:%M:%S"
  parsed <- as.POSIXct(time, format = fmt, tz = tz)
  if (is.na(parsed) || format(parsed, fmt, tz = tz) != time) {
    stop("Use YYYY-MM-DD or YYYY-MM-DD HH:MM:SS in the chosen zone.",
         call. = FALSE)
  }
  if (date_only && end) {
    next_day <- as.character(as.Date(time) + 1)
    return(as.numeric(as.POSIXct(next_day, tz = tz)) - 1)
  }
  as.numeric(parsed)
}

select_readings <- function(x, station, pollutant, from, to, tz, year) {
  if (!inherits(x, "paod")) {
    stop("Supply the result of paod_detect().", call. = FALSE)
  }
  if (!is.character(tz) || length(tz) != 1L ||
      !tz %in% c("UTC", OlsonNames())) {
    stop("Choose a valid time zone such as UTC or Asia/Shanghai.",
         call. = FALSE)
  }

  # Read fits saved before scoped decisions were added.
  if (is.null(x$data[["outlier_selected"]])) {
    x$data$outlier_selected <- x$data$outlier_any
    x$data$selected_complete <- x$data$assessment_complete
    x$data$selected_expected <- x$data$checks_expected
  }
  cols <- x$columns
  time <- x$data[[cols$datetime]]
  site <- as.character(x$data[[cols$station]])
  species <- as.character(x$data[[cols$pollutant]])
  lower <- report_time(from, tz)
  upper <- report_time(to, tz, end = TRUE)
  keep <- as.numeric(time) >= lower & as.numeric(time) <= upper
  if (!is.null(station)) {
    if (!all(station %in% site)) {
      stop("Unknown station.", call. = FALSE)
    }
    keep <- keep & site %in% station
  }
  if (!is.null(pollutant)) {
    if (!all(pollutant %in% species)) {
      stop("Unknown pollutant.", call. = FALSE)
    }
    keep <- keep & species %in% pollutant
  }
  if (!is.null(year)) {
    keep <- keep & format(time, "%Y", tz = tz) %in% year
  }
  i <- which(keep)
  if (!length(i)) {
    stop("No readings match this selection.", call. = FALSE)
  }

  selected <- data.frame(
    row = i, station = site[i], pollutant = species[i],
    datetime = time[i], value = x$data[[cols$value]][i],
    x$data[i, c(flag_columns, "outlier_any", "outlier_selected",
                "assessment_complete", "selected_complete", "selected_expected"), drop = FALSE],
    row.names = NULL
  )
  attr(selected$datetime, "tzone") <- tz
  selected
}

split_readings <- function(data, by) {
  if (!length(by)) {
    return(list(seq_len(nrow(data))))
  }
  # Integer group codes avoid collisions such as A.B / C versus A / B.C.
  keys <- lapply(data[by], function(z) match(z, unique(z)))
  unname(split(seq_len(nrow(data)), do.call(paste, keys)))
}

sort_report <- function(rows, by) {
  out <- do.call(rbind, rows)
  if (length(by)) {
    out <- out[do.call(order, out[by]), , drop = FALSE]
  }
  rownames(out) <- NULL
  out
}

as_percent <- function(count, total) {
  ifelse(total > 0, 100 * count / total, NA_real_)
}

# A flagged row contributes once to "any" even if it has several flags.
# The denominator for LP contains only PM10 rows.
count_flags <- function(d, by, checks, tz) {
  if (anyDuplicated(by) ||
      !all(by %in% c("station", "pollutant", "year", "month", "date", "hour"))) {
    stop("Group by station, pollutant, year, month, date or hour.",
         call. = FALSE)
  }
  formats <- c(year = "%Y", month = "%Y-%m", date = "%Y-%m-%d", hour = "%H")
  for (key in intersect(by, names(formats))) {
    d[[key]] <- format(d$datetime, formats[[key]], tz = tz)
  }

  groups <- split_readings(d, by)
  rows <- lapply(groups, function(i) {
    tab <- lapply(checks, function(check) {
      j <- if (check == "lp") i[d$pollutant[i] == "PM10"] else i
      if (check == "selected") j <- j[d$selected_expected[j] > 0]
      flag <- d[[paste0("outlier_", check)]][j]
      n <- length(j)
      assessed <- sum(!is.na(flag))
      hits <- sum(flag, na.rm = TRUE)
      complete <- switch(check, any = d$assessment_complete[j],
                         selected = d$selected_complete[j], !is.na(flag))
      # For a combined test, avoid dividing all positives by only the
      # determinate rows. Early rejections can otherwise create a 100% rate.
      complete_hits <- sum(flag[complete], na.rm = TRUE)
      data.frame(
        check = check, applicable = n, missing = sum(is.na(d$value[j])),
        assessed = assessed, unavailable = n - assessed, flagged = hits,
        complete = sum(complete), complete_flagged = complete_hits,
        pct_all = if (assessed > 0) as_percent(hits, n) else NA_real_,
        pct_assessed = as_percent(complete_hits, sum(complete)),
        coverage = as_percent(assessed, n)
      )
    })
    values <- do.call(rbind, tab)
    for (key in by) {
      values[[key]] <- d[[key]][i[1L]]
    }
    values[c(by, setdiff(names(values), by))]
  })
  sort_report(rows, by)
}

paod_summary <- function(x, by = "pollutant", check = c("any", "st", "lv",
                         "periodic", "lp", "range", "large"),
                         station = NULL, pollutant = NULL, from = NULL,
                         to = NULL, tz = "UTC", year = NULL) {
  data <- select_readings(x, station, pollutant, from, to, tz, year)
  count_flags(data, by, check_names(check), tz)
}

# Figure 5 and Figure 6. The means pool the available station-hours.
# No hour is filled in, no data in the fitted object are altered.
quality_means <- function(d, type, check, qa, tz, min_year_fraction) {
  d$year <- format(d$datetime, "%Y", tz = tz)
  d$hour <- as.integer(format(d$datetime, "%H", tz = tz))
  keys <- switch(type, annual = "year", diurnal = "hour",
                 impact = c("pollutant", "year", "station"))
  flag <- d[[paste0("outlier_", check)]]
  retain <- if (qa == "clear") flag %in% FALSE else !flag %in% TRUE

  rows <- lapply(split_readings(d, keys), function(i) {
    observed <- i[is.finite(d$value[i])]
    kept <- observed[retain[observed]]
    raw <- if (length(observed)) mean(d$value[observed]) else NA_real_
    after <- if (length(kept)) mean(d$value[kept]) else NA_real_
    tested <- sum(!is.na(flag[observed]))
    expected <- NA_real_
    if (type != "diurnal") {
      year <- as.integer(d$year[i[1L]])
      edges <- as.POSIXct(paste0(c(year, year + 1L), "-01-01"), tz = tz)
      sites <- if (type == "annual") length(unique(d$station)) else 1L
      expected <- diff(as.numeric(edges)) / 3600 * sites
      required <- ceiling(min_year_fraction * expected)
      if (length(observed) < required) raw <- NA_real_
      if (length(kept) < required) after <- NA_real_
    }
    data.frame(
      d[i[1L], keys, drop = FALSE],
      input_rows = length(i), observed = length(observed), retained = length(kept),
      flagged = sum(flag[observed], na.rm = TRUE),
      unknown = sum(is.na(flag[observed])),
      expected_hours = expected, retained_fraction = length(kept) / expected,
      assessed = tested, original = raw, screened = after,
      difference = if (tested > 0) abs(raw - after) else NA_real_
    )
  })
  sort_report(rows, keys)
}

# Table 3 contains rounded category percentages and exact overall totals.
# Do not manufacture integer category counts by reversing the rounding.
table3_comparison <- function(d, check, tz) {
  if (!check %in% c("any", "st", "lv", "periodic", "lp")) {
    stop("Table 3 reports any, st, lv, periodic and lp.", call. = FALSE)
  }
  path <- paod_table3(
                      )
  paper <- utils::read.csv(path)
  if (check == "any") {
    categories <- decision(d, d$pollutant, flag_columns[3:6])
    d$outlier_any <- categories$hit
    d$assessment_complete <- categories$complete
  }
  study <- count_flags(d, "pollutant", check, tz)
  i <- match(study$pollutant, paper$pollutant)
  study$paper_records <- paper$records[i]
  study$paper_flagged <- if (check == "any") paper$flagged[i] else NA_real_
  study$paper_pct <- paper[[paste0(check, "_pct")]][i]
  study$paper_pct[study$applicable == 0] <- NA_real_
  study$difference_pp <- study$pct_all - study$paper_pct
  study$difference_pp[study$assessed == 0] <- NA_real_
  study
}
##### rolling.R
# All windows use the original hourly grid. Never squeeze out missing time.
window_count <- function(available, width) {
  prefix <- c(0, cumsum(available))
  start <- seq_len(length(available) - width + 1L)
  prefix[start + width] - prefix[start]
}

gap_allowed <- function(available, width, max_gap) {
  if (max_gap >= width) return(rep(TRUE, length(available) - width + 1L))
  # A gap is too long if any block of max_gap + 1 hours is wholly missing.
  bad <- window_count(available, max_gap + 1L) == 0
  window_count(bad, width - max_gap) == 0
}

window_centres <- function(available, width, min_coverage = 1, max_gap = Inf) {
  if (length(available) < width) return(integer())
  count <- window_count(available, width)
  centre <- seq_along(count) + width %/% 2L
  keep <- available[centre] & count >= max(2L, ceiling(width * min_coverage))
  if (min_coverage < 1 && max_gap < width) {
    keep <- keep & gap_allowed(available, width, max_gap)
  }
  centre[keep]
}

window_stat <- function(x, width, statistic, min_coverage = 1, max_gap = Inf) {
  answer <- rep(NA_real_, length(x))
  centres <- window_centres(is.finite(x), width, min_coverage, max_gap)
  half <- width %/% 2L
  for (i in centres) {
    values <- x[(i - half):(i + half)]
    if (min_coverage < 1) values <- values[is.finite(values)]
    answer[i] <- statistic(values)
  }
  answer
}

# Equation (3) is about zero. The extension uses observed terms and n - 1.
residual_scale <- function(residual, width, min_coverage = 1, max_gap = Inf) {
  answer <- rep(NA_real_, length(residual))
  ok <- is.finite(residual)
  keep <- window_centres(ok, width, min_coverage, max_gap)
  if (!length(keep)) return(answer)

  squares <- replace(residual^2, !ok, 0)
  total <- stats::filter(squares, rep(1, width), sides = 2)
  count <- window_count(ok, width)[keep - width %/% 2L]
  answer[keep] <- sqrt(total[keep] / (count - 1))
  answer
}

standardize <- function(residual, scale) {
  valid <- is.finite(residual) & is.finite(scale) & scale > 0
  z <- rep(NA_real_, length(residual))
  z[valid] <- residual[valid] / scale[valid]
  z
}

# Equation (6). Keep log densities even when the ordinary density underflows.
# Compare on the supplied scale, avoiding log(dnorm(z)) round trips at ties.
normal_score <- function(residual, scale, threshold) {
  z <- standardize(residual, scale)
  log_density <- stats::dnorm(z, log = TRUE)
  density <- stats::dnorm(z)
  list(z = z, log_density = log_density, density = density,
       flag = density < threshold)
}
##### screening.R
# Table 1. CO must be in mg/m^3, the other pollutants in micrograms/m^3.
# PM monitors can have two different upper limits. Never infer one from a value.
pollutant_names <- c("PM10", "PM2.5", "SO2", "NO2", "CO", "O3")

paod_range_check <- function(value, pollutant, pm_max = NULL) {
  check_series(value, "value")
  n <- length(value)
  pollutant <- as.character(pollutant)
  if (!length(pollutant) %in% c(1L, n) ||
      !all(pollutant %in% pollutant_names)) {
    stop("Use a supported pollutant name or one name per reading.",
         call. = FALSE)
  }

  pollutant <- rep_len(pollutant, n)
  limits <- c(SO2 = 1428, NO2 = 1026, CO = 62.5, O3 = 1071)
  upper <- unname(limits[pollutant])
  pm <- pollutant %in% c("PM10", "PM2.5")

  if (any(pm)) {
    if (!is.numeric(pm_max) || !length(pm_max) %in% c(1L, n)) {
      stop("Set pm_max to 1000 or 10000, or provide one limit per row.",
           call. = FALSE)
    }
    upper[pm] <- rep_len(pm_max, n)[pm]
    if (!all(upper[pm] %in% c(1000, 10000))) {
      stop("Each particulate monitor needs pm_max of 1000 or 10000.",
           call. = FALSE)
    }
  }

  data.frame(range_max = upper, outlier_range = value < 0 | value > upper)
}

# Section 2.3, Eqs. (7)-(8). Each residual uses its own rolling median.
# The second median is of absolute residuals about zero.
paod_large <- function(value, month_width = 721L, min_coverage = 1,
                       max_gap = Inf) {
  check_support(min_coverage, max_gap)
  check_series(value, "value")
  check_count(month_width, "month_width", odd = TRUE)

  estimate <- window_stat(value, month_width, stats::median,
                          min_coverage, max_gap)
  residual <- value - estimate
  scale <- 1.4826 * window_stat(abs(residual), month_width, stats::median,
                          min_coverage, max_gap)
  score <- normal_score(residual, scale, published_limits[["large"]])

  data.frame(
    large_estimate = estimate,
    large_residual = residual,
    large_scale = scale,
    large_z = score$z,
    large_density = score$density,
    large_log_density = score$log_density,
    outlier_large = score$flag
  )
}
##### spatial.R
# Eq. (12). Distances and the localization length use the same units.
paod_localization <- function(distance_km, dc_km) {
  check_series(distance_km, "distance_km")
  positive_number(dc_km, "dc_km")
  if (any(distance_km < 0, na.rm = TRUE)) {
    stop("Distances cannot be negative.", call. = FALSE)
  }

  ratio <- distance_km / dc_km
  weight <- rep(0, length(ratio))
  weight[is.na(ratio)] <- NA_real_

  inner <- which(ratio <= 1)
  x <- ratio[inner]
  weight[inner] <- 1 - 5 * x^2 / 3 + 5 * x^3 / 8 + x^4 / 2 - x^5 / 4

  # Factoring the outer polynomial avoids cancellation near the cutoff.
  outer <- which(ratio > 1 & ratio < 2)
  x <- ratio[outer]
  weight[outer] <- (2 - x)^4 * (2 * x^2 + 4 * x - 1) / (24 * x)
  weight
}

# Eq. (11) is directional. Both terms use the NEIGHBOR'S window mean.
paod_agreement <- function(target, neighbor, month_width = 721L,
                           min_coverage = 1, max_gap = Inf) {
  check_support(min_coverage, max_gap)
  check_series(target, "target")
  check_series(neighbor, "neighbor", length(target))
  check_count(month_width, "month_width", odd = TRUE)

  agreement <- rep(NA_real_, length(target))
  paired <- is.finite(target) & is.finite(neighbor)
  half <- month_width %/% 2L

  for (i in window_centres(paired, month_width, min_coverage, max_gap)) {
    index <- (i - half):(i + half)
    if (min_coverage < 1) index <- index[paired[index]]
    x <- target[index]
    y <- neighbor[index]
    reference <- mean(y)
    denominator <- sum(abs(x - reference) + abs(y - reference))

    if (denominator > 0) {
      difference <- sum(abs(y - x))
      agreement[i] <- max(0, 1 - difference / denominator)
    }
  }
  agreement
}

# Eq. (10). Every column must refer to another station, on the same grid.
paod_spatial <- function(value, neighbors, distance_km, dc_km,
                         month_width = 721L,
                         min_coverage = 1, max_gap = Inf) {
  check_support(min_coverage, max_gap)
  check_series(value, "value")
  check_count(month_width, "month_width", odd = TRUE)
  positive_number(dc_km, "dc_km")
  if (!is.matrix(neighbors) || !is.numeric(neighbors) ||
      nrow(neighbors) != length(value) || any(is.infinite(neighbors))) {
    stop("Use a numeric neighbor matrix with one row per hour.", call. = FALSE)
  }
  if (length(distance_km) != ncol(neighbors) || !is.numeric(distance_km) ||
      any(!is.finite(distance_km))) {
    stop("Supply one finite distance per neighbor.", call. = FALSE)
  }

  n <- length(value)
  weighted_sum <- weight_sum <- numeric(n)
  count <- integer(n)
  if (ncol(neighbors) > 0L) {
    localization <- paod_localization(distance_km, dc_km)
    for (j in which(localization > 0)) {
      neighbor <- neighbors[, j]
      agreement <- paod_agreement(value, neighbor, month_width,
                                  min_coverage, max_gap)
      weight <- agreement * localization[j]
      use <- which(is.finite(weight) & weight > 0)

      weighted_sum[use] <- weighted_sum[use] + neighbor[use] * weight[use]
      weight_sum[use] <- weight_sum[use] + weight[use]
      count[use] <- count[use] + 1L
    }
  }

  estimate <- rep(NA_real_, n)
  supported <- weight_sum > 0
  estimate[supported] <- weighted_sum[supported] / weight_sum[supported]
  data.frame(
    spatial_estimate = estimate,
    spatial_n = count,
    spatial_weight = weight_sum
  )
}

# Geographic convention for this implementation: great-circle distance
# on a sphere. The paper does not prescribe a particular Earth model.
distances_from <- function(lon, lat, longitude, latitude) {
  radians <- pi / 180
  dy <- (latitude - lat) * radians
  dx <- (longitude - lon) * radians
  a <- sin(dy / 2)^2 +
    cos(lat * radians) * cos(latitude * radians) * sin(dx / 2)^2

  2 * 6371.0088 * asin(sqrt(pmin(1, pmax(0, a))))
}
##### st_outliers.R
# Eq. (14). Estimate correlation from complete pairs of standardized scores.
rolling_correlation <- function(u, v, width, control = paod_control()) {
  rho <- rep(NA_real_, length(u))
  paired <- is.finite(u) & is.finite(v)
  half <- width %/% 2L

  for (i in window_centres(paired, width, control$min_coverage, control$max_gap)) {
    index <- (i - half):(i + half)
    if (control$min_coverage < 1) index <- index[paired[index]]
    x <- u[index] - mean(u[index])
    y <- v[index] - mean(v[index])
    denominator <- sqrt(sum(x^2) * sum(y^2))
    if (is.finite(denominator) && denominator > 0) {
      rho[i] <- sum(x * y) / denominator
    }
  }
  rho
}

# Eq. (13) has different cross terms in print and in the bivariate model.
# Retain both conventions. The printed expression is a score only.
joint_log_score <- function(u, v, rho, equation13) {
  score <- rep(NA_real_, length(u))
  valid <- is.finite(u) & is.finite(v) & is.finite(rho) &
    abs(rho) < 1 - 8 * .Machine$double.eps

  r <- rho[valid]
  x <- u[valid]
  y <- v[valid]
  variance <- (1 - r) * (1 + r)

  if (equation13 == "bivariate") {
    # Equivalent to (x^2 + y^2 - 2*r*x*y) / (1 - r^2).
    distance_sq <- x^2 + (y - r * x)^2 / variance
  } else {
    distance_sq <- (x - y)^2 / variance
  }

  score[valid] <- -log(2 * pi) - log(variance) / 2 - distance_sq / 2
  score
}

paod_st <- function(value, spatial_estimate, control = paod_control()) {
  check_series(value, "value")
  check_series(spatial_estimate, "spatial_estimate", length(value))
  control <- validate_control(control)

  temporal_estimate <- paod_filter(value, control$normalize_filter,
                                   control$min_coverage, control$max_gap)
  temporal_residual <- value - temporal_estimate
  spatial_residual <- value - spatial_estimate

  temporal_scale <- residual_scale(temporal_residual, control$scale_width,
                                   control$min_coverage, control$max_gap)
  spatial_scale <- residual_scale(spatial_residual, control$scale_width,
                                   control$min_coverage, control$max_gap)
  u <- standardize(temporal_residual, temporal_scale)
  v <- standardize(spatial_residual, spatial_scale)

  rho <- rolling_correlation(u, v, control$correlation_width, control)
  log_score <- joint_log_score(u, v, rho, control$equation13)

  score <- exp(log_score)
  data.frame(
    temporal_estimate = temporal_estimate,
    temporal_residual = temporal_residual,
    temporal_scale = temporal_scale,
    temporal_z = u,
    spatial_residual = spatial_residual,
    spatial_scale = spatial_scale,
    spatial_z = v,
    st_rho = rho,
    st_score = score,
    st_log_score = log_score,
    outlier_st = score < control$st_threshold
  )
}
##### temporal.R
# Eq. (9) and Table 2, lags -15 to +15. The table is symmetric.
# Keep every published digit. The weights sum to 1.139548.
temporal_weights <- function() {
  positive_lags <- c(
     0.130196,  0.117345,  0.098184,  0.075568,  0.052580,
     0.031918,  0.015445,  0.003967, -0.00270,  -0.00546,
    -0.00560,  -0.00436,  -0.00275,  -0.00139,  -0.00053
  )
  c(rev(positive_lags), 0.134722, positive_lags)
}

paod_filter <- function(value, normalize = FALSE, min_coverage = 1,
                        max_gap = Inf) {
  check_support(min_coverage, max_gap)
  check_switch(normalize, "normalize")
  check_series(value, "value")
  weights <- temporal_weights()
  if (length(value) < length(weights)) {
    return(rep(NA_real_, length(value)))
  }

  if (normalize) weights <- weights / sum(weights)
  if (min_coverage == 1) {
    return(as.numeric(stats::filter(value, weights, sides = 2)))
  }

  # Sensitivity mode. Restore the chosen total gain at supported gaps.
  # Negative side lobes can cancel the available positive weights.
  observed <- is.finite(value)
  keep <- window_centres(observed, length(weights), min_coverage, max_gap)
  weighted <- stats::filter(replace(value, !observed, 0), weights)
  mass <- stats::filter(as.numeric(observed), weights)
  result <- rep(NA_real_, length(value))
  keep <- keep[mass[keep] > sqrt(.Machine$double.eps)]
  result[keep] <- weighted[keep] * sum(weights) / mass[keep]
  result
}
