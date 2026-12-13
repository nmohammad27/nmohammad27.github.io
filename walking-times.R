# Example data in minutes. Start with the last student's walk set to 30.
first_six <- c(12, 6, 10, 4, 14, 8)
summarize_walks <- function(last_walk) {
  minutes <- c(first_six, last_walk)
  c(last_walk = last_walk, mean = mean(minutes), median = median(minutes))
}
results <- t(sapply(c(16, 30, 44), summarize_walks))
print(results)
stopifnot(all(results[, "mean"] == c(10, 12, 14)))
stopifnot(all(results[, "median"] == 10))
# Extension: What changes if the 4-minute walk becomes 20 minutes?
walks <- c(first_six, 30)
walks[walks == 4] <- 20
print(sort(walks))
print(c(mean = mean(walks), median = median(walks)))
