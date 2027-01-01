# Seven walks to class | Nur Mohammad
# Run with source("walking-times.R") in R. No extra packages are needed.
walks <- c(12, 6, 10, 4, 14, 8, 30)

# Each modification starts with the same seven observations (in minutes).
cases <- list(
  Original = walks,
  Longer = replace(walks, 7, 44),
  Extreme = replace(walks, 7, 300),
  Rank_change = replace(walks, 4, 20)
)

# sd() divides the sum of squared deviations by n - 1 before taking the root.
# IQR() uses the difference between the 75th and 25th percentiles.
summarize_walks <- function(x) {
  c(Mean = mean(x), Median = median(x), SD = sd(x), IQR = IQR(x, type = 7))
}
# vapply returns one column per scenario. Transpose for one row per scenario.
results <- t(vapply(cases, summarize_walks, numeric(4)))
print(round(results, 2))
stopifnot(all(results[, "Median"] == c(10, 10, 10, 12)),
          all(abs(results[, "Mean"] - c(12, 14, 354/7, 100/7)) < 1e-10))

# Vary only the largest time. The mean grows by 1/7 minute per extra minute.
longest <- 30:300
means <- vapply(longest, function(z) mean(c(walks[-7], z)), numeric(1))
medians <- vapply(longest, function(z) median(c(walks[-7], z)), numeric(1))
inks <- c("#007869", "#6448BA")
matplot(longest, cbind(means, medians), type = "l", lty = c(1, 2), lwd = 2,
        col = inks, xlab = "Longest walk (minutes)", ylab = "Summary (minutes)",
        ylim = c(0, max(means) + 2))
legend("topleft", c("Mean", "Median"), col = inks, lty = c(1, 2), lwd = 2, bty = "n")
