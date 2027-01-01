# From a bus pass to TMLE

Start a static HTTP server from the repository root and open /teaching/causal-inference/tmle/. The page uses JavaScript modules and the existing local KaTeX assets. Run `node teaching/causal-inference/tmle/test.mjs` with Node 24 for the numerical checks.

## Maintaining the lessons

| File | Contents |
| --- | --- |
| index.html and lab.css | Page structure, navigation, accessible controls and responsive layout |
| lessons.js | One record per problem with story, task, controls, calculations, interpretation, derivation and a self-check |
| methods.js | Logistic targeting, the population calculation and continuous risk curves |
| plots.js | SVG and HTML charts, tables and readouts |
| reader.js | Chapter selection, keyboard navigation, math rendering and updates |
| studies.js | Small, precomputed simulation summaries |
| prepare.py | Python standard library conversion from the three aggregate CSV tables |
| test.mjs | Checkpoints against R, population identities, boundaries and control combinations |

To add a problem, copy a lesson record and choose a stable lowercase id. Its id becomes the page fragment. Add an editable discussion prompt under the same key in `apps/statlab-ai/teaching.js`. Update the lesson count in introduction and catalog copy. Keep narrative and chart labels as trusted local text. Do not interpolate query parameters, imported chat text or free-form user input into HTML.

## Which numbers come from where?

The school stories illustrate synthetic experiments. They provide no evidence about real students or policies. Chapter 1 is an average treatment effect. The remaining chapters study the population mean under treatment. Subtracting the untreated mean would require a second estimate.

- Chapters 1 and 2 use designed teaching examples. Chapter 3 uses the grouped counts from the first three simulated registers in study 03, with independent training probabilities or known probabilities. Chapter 4 solves a population score directly.
- Chapter 5 uses study 03 (seed 21403), 20,000 draws per setting. Group prevalence is 50/50. Offer probabilities are 5% and 55%, and treated risks are 30% and 10%. Independent fits estimate risks as (S+0.5)/(M+1) and propensities as (M+0.5)/(N+1) on training samples of the same size. Paired comparisons use identical evaluation samples.
- Chapter 6 uses the Near and Low scenarios in study 04 (seed 21404). This means both forecasts are two points high and the group with lower access has higher risk. The two true access probabilities sum to 0.60. Each row includes all 20,000 draws, including boundary cases.
- Chapter 7 uses the single n=100 teaching draw in study 08 (seed 21408). Each ε was fitted across the full sample. The curve is conditional on V=5/7 and Z=0. The population truth integrates over all covariates.

To refresh the summaries, run `python3 prepare.py /path/to/results` from this directory. Supply the full-study 03_g_switch.csv, 04_overlap.csv and 08_curve.csv from the R research kit. Review the generated diff and run the numerical tests before publishing changes. Keep the input folder outside the website.

## Reading

- [The TMLE framework](https://tlverse.org/tlverse-handbook/tmle3.html)
- [Confounding adjustment and lack of positivity](https://pmc.ncbi.nlm.nih.gov/articles/PMC9225669/)
