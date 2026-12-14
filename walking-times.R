# Mean, Median and Sensitivity to Extreme Values
# ------------------------------------------------
# A base-R lab using seven illustrative student walking times (minutes).
# No additional packages are required.

# 1. Start with the original observations --------------------------------
walk_times <- c(12, 6, 10, 4, 14, 8, 30)

# A small helper to compare location and spread.
summarise_walks <- function(x) {
  c(
    n = length(x),
    mean = mean(x),
    median = median(x),
    sd = sd(x),
    IQR = IQR(x)
  )
}

cat("Original observations (minutes):\n")
print(walk_times)
cat("Sorted observations:\n")
print(sort(walk_times))
cat("\nOriginal summary:\n")
print(round(summarise_walks(walk_times), 2))

# 2. Change only the seventh student's walking time ----------------------
# The first six observations stay fixed; the last walk is varied.
first_six <- c(12, 6, 10, 4, 14, 8)
last_walks <- c(16, 30, 44)

scenario_data <- lapply(last_walks, function(last) c(first_six, last))
scenario_summary <- do.call(
  rbind,
  lapply(scenario_data, summarise_walks)
)
rownames(scenario_summary) <- paste("Last walk =", last_walks, "minutes")

cat("\nScenario comparison: changing the last walk\n")
print(round(scenario_summary, 2))

# The mean changes, but the median stays at 10 because the last walk
# remains the largest observation in all three scenarios.
stopifnot(all(round(scenario_summary[, "mean"], 2) == c(10, 12, 14)))
stopifnot(all(scenario_summary[, "median"] == 10))

# 3. Change an observation's rank ----------------------------------------
# Replace the smallest walk (4 minutes) with 20 minutes.
rank_changed <- walk_times
rank_changed[which.min(rank_changed)] <- 20

cat("\nAfter replacing 4 minutes with 20 minutes:\n")
print(sort(rank_changed))
print(round(summarise_walks(rank_changed), 2))

# The median moves from 10 to 12 because the ordered middle position changes.
stopifnot(median(walk_times) == 10)
stopifnot(median(rank_changed) == 12)

# 4. Change only the magnitude of the largest observation ----------------
# This is an intentionally extreme teaching example, not a realistic walk.
very_long_walk <- walk_times
very_long_walk[which.max(very_long_walk)] <- 300

magnitude_comparison <- rbind(
  Original = summarise_walks(walk_times),
  `30 replaced by 300` = summarise_walks(very_long_walk)
)

cat("\nMagnitude sensitivity: replacing 30 with 300 minutes\n")
print(round(magnitude_comparison, 2))

stopifnot(median(very_long_walk) == 10)
stopifnot(mean(very_long_walk) > mean(walk_times))

# 5. Visualise how the mean and median respond ----------------------------
# Base R only. The median is constant while the final walk remains largest.
plot(
  last_walks,
  scenario_summary[, "mean"],
  type = "b", pch = 19, lwd = 2,
  xlab = "Seventh student's walking time (minutes)",
  ylab = "Summary of walking time (minutes)",
  main = "Mean and median as one observation changes",
  ylim = range(c(scenario_summary[, "mean"], scenario_summary[, "median"]))
)
lines(last_walks, scenario_summary[, "median"], type = "b", pch = 17, lwd = 2, lty = 2)
legend(
  "topleft",
  legend = c("Mean", "Median"),
  lty = c(1, 2), pch = c(19, 17), lwd = 2,
  bty = "n"
)

# 6. Interpretation -------------------------------------------------------
cat("\nKey interpretation:\n")
cat("- The mean uses the numerical magnitude of every observation.\n")
cat("- The median is determined by the ordered middle position.\n")
cat("- The median is resistant to an extreme magnitude if the rank order\n")
cat("  around the centre does not change; it is not immune to every change.\n")
cat("- A large value is not automatically an outlier: use context and\n")
cat("  appropriate diagnostics before deciding how to summarize the data.\n")
