# Run this after you change the PAOD package, then push the new files.
# Usage (from the website folder):
#   Rscript apps/paod/update_package.R "path/to/PAOD"
# It copies the package code into apps/paod/r/ so the web app uses it.

args <- commandArgs(trailingOnly = TRUE)
pkg <- if (length(args)) args[1] else stop("Give the path to the PAOD source folder.")
out <- if (length(args) > 1) args[2] else "apps/paod/r"
stopifnot(file.exists(file.path(pkg, "DESCRIPTION")), dir.exists(out))
version <- read.dcf(file.path(pkg, "DESCRIPTION"), "Version")[1]

files <- sort(list.files(file.path(pkg, "R"), "[.][Rr]$", full.names = TRUE),
              method = "radix")
code <- unlist(lapply(files, function(f) c(paste("#####", basename(f)),
                                           readLines(f, warn = FALSE))))

# A web page has no installed package, so these lookups are replaced.
swap <- function(code, pattern, replacement) {
  if (!any(grepl(pattern, code))) stop("Pattern not found, check: ", pattern)
  gsub(pattern, replacement, code)
}
code <- swap(code, 'as\\.character\\(utils::packageVersion\\("PAOD"\\)\\)',
             "PAOD_VERSION")
code <- swap(code, 'system\\.file\\("extdata", "wu2018-table3\\.csv",', "paod_table3(")
code <- swap(code, 'package = "PAOD", mustWork = TRUE\\)', ")")
code <- swap(code, 'package = "PAOD", envir = example\\)', "envir = example)")
code <- swap(code, 'utils::data\\("example_air_quality", "example_stations",',
             'load_example(c("example_air_quality", "example_stations"),')

head <- c(sprintf('PAOD_VERSION <- "%s"', version),
          'paod_table3 <- function(...) file.path(PAOD_DIR, "wu2018-table3.csv")',
          "load_example <- function(names, envir) {",
          "  for (n in names) load(file.path(PAOD_DIR, paste0(n, '.rda')), envir = envir)",
          "}")
writeLines(c(head, code), file.path(out, "paod.R"), useBytes = TRUE)

table3 <- file.path(pkg, "inst", "extdata", "wu2018-table3.csv")
stopifnot(file.copy(table3, out, overwrite = TRUE))
stopifnot(all(file.copy(list.files(file.path(pkg, "data"), "[.]rda$", full.names = TRUE),
                        out, overwrite = TRUE)))
ns <- readLines(file.path(pkg, "NAMESPACE"))
exports <- sub("^export\\((.*)\\)$", "\\1", grep("^export\\(", ns, value = TRUE))
writeLines(c(sprintf("version %s", version), exports), file.path(out, "exports.txt"))
cat("Wrote PAOD", version, "into", out, "with", length(exports), "exports\n")
