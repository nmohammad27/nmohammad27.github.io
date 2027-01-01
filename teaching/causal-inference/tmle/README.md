# From a bus pass to targeted learning

Use [the course outline](https://nmohammad27.github.io/teaching.html#tmle) or [open the first lesson](https://nmohammad27.github.io/teaching/causal-inference/tmle/). The preceding section covers identification. Double machine learning follows the last TMLE case study.

## Reading order

Each row corresponds to a heading in [the course map](../../course/map.js). Every lesson has its own file under [units](units/). The [ordered imports](lessons.js) determine navigation and lesson numbering. See the [course maintenance guide](../../README.md) to add a problem.

| Part | Lesson IDs in order |
| --- | --- |
| Question and weighting | `compare`, `weights` |
| Influence, scores and projection | `influence`, `scores`, `eif`, `projection` |
| Corrections and targeting | `one-step`, `orthogonality`, `target`, `robustness`, `curve` |
| Finite-sample comparisons | `exact`, `enumeration`, `samples` |
| Failure modes and inference | `remainder`, `gap`, `noise`, `linearization`, `overlap`, `continuous` |

The stories are synthetic. The bus-pass comparison starts with an average treatment effect. Most follow-ups target the mean under universal offers, which is one arm of that contrast. The tutoring example uses different probabilities and switches between the arm mean and the ATE. Keep the target visible when comparing risks, biases and influence values.

## Calculations and sources

- [methods.js](methods.js) handles logistic targeting, the two-group population score and the travel curve. [plots.js](plots.js) handles common SVG scales and accessible tables.
- `influence` and `scores` change a three-point law. `eif` enumerates the eight tutoring records and exports their probability masses for `projection` and `linearization`. The latter uses 24 deterministic, paired pseudorandom registers for illustration. Its shifts are deliberate perturbations. They are not estimates of TMLE bias.
- `exact` computes the one-group binomial risk from study 01 with a fixed external forecast and known assignment probability. Empty samples keep that forecast. The exact comparison in study 02 enumerates 4,356 states for two groups of ten pupils.
- `target` uses grouped counts from three simulated registers in study 03. `robustness` and `remainder` solve population scores with fractional masses. In the latter the initial errors are in disjoint strata. A targeted update can move them into the same stratum.
- `samples` and `gap` use study 03, seed 21403, with 20,000 paired draws per setting. Groups are equally common. Access is 5% and 55%, and true treated risks are 30% and 10%. Separate training uses smoothed proportions (S+0.5)/(M+1) and (M+0.5)/(N+1). The gap is TMLE MSE minus raw one-step MSE. Positive gaps favor one-step.
- `overlap` uses study 04, seed 21404, with the Near and Low scenarios. Forecasts are two points high and the lower-access group has the higher risk. Access probabilities sum to 0.60. Each row includes all 20,000 draws including boundaries.
- `continuous` uses study 05 with 1,500 five-fold draws per setting. `noise` uses study 06 with 20,000 registers per setting and breaks paired losses down by the number of distant offers. Group frequencies weight the contributions.
- `curve` uses the n=100 teaching draw of study 08, seed 21408. Each update used the full sample. The displayed slice fixes V=5/7 and Z=0. The population truth integrates over the covariates.

## Refreshing the aggregate results

Run `python3 prepare.py /path/to/results` from this directory with the full-study CSV files `02_enumeration`, `03_g_switch`, `04_overlap`, `05_continuous`, `06_noise` and `08_curve`. The converter writes [studies.js](studies.js) and [comparisons.js](comparisons.js). Review the diff, then run both checks in the course guide. Publish only the aggregate teaching data and original explanations.

## Further reading

- [Hines et al., Demystifying statistical learning based on efficient influence functions](https://arxiv.org/abs/2107.00681)
- [The TMLE framework](https://tlverse.org/tlverse-handbook/tmle3.html)
- [Confounding adjustment and lack of positivity](https://pmc.ncbi.nlm.nih.gov/articles/PMC9225669/)
