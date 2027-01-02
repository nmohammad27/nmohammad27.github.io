// Nur Mohammad | Academic website
// Edit the lists below in any text editor. You can copy a whole entry, including
// the comma after its closing brace. Keep ids unique. Use double quotes for text.
// Keep shared assets in assets/ and resource files in their matching folders. Match filenames exactly.

const profile = {
  name: "Nur Mohammad",
  email: "nmohammad@isrt.ac.bd",
  cv: "cv/nur-mohammad-cv.pdf",
  scholar: "https://scholar.google.com/citations?user=YdhVNH8AAAAJ&hl=en",
  orcid: "https://orcid.org/0009-0008-1598-3448",
  github: "https://github.com/nmohammad27",
  codeforces: "https://codeforces.com/profile/nurm22r",
  linkedin: "https://www.linkedin.com/in/nurmohammad-forhad-605a19324/",
};

// All news is visible at first. Add new items above older ones, using YYYY-MM-DD.
// For an event presentation, set slidesId to the matching teaching material's
// id so the presentation PDF is also linked from the news entry. Set link and url
// for the official notice. An optional reportUrl adds a separate event report.
const news = [
  {
    date: "2027-01-01",
    text: "I added IS-3 Beta, a Mistral 7B model adapted with LoRA, to",
    link: "StatLab AI",
    url: "apps/statlab-ai/",
    after: ".",
  },
  {
    date: "2026-12-11",
    text: "I presented a poster on changes in Dhaka’s air pollution at",
    link: "ICPS 2026",
    url: "publications.html#icps-2026",
    after: "in Sylhet.",
  },
  {
    date: "2026-12-08",
    text: "My first journal article appeared online in",
    link: "Environmental Pollution",
    url: "https://doi.org/10.1016/j.envpol.2026.129696",
    after: ".",
  },
  {
    date: "2026-10-08",
    text: "I began tutoring first- and second-year students at",
    link: "IASDS",
    url: "teaching.html",
    after: ", University of Dhaka.",
  },
  {
    date: "2026-08-30",
    text: "I ranked first in my B.S. class in Applied Statistics with a CGPA of 3.98/4.00.",
  },
  {
    date: "2026-08-25",
    text: "Md. Kamruzzaman, Andaleeb Hassan and I presented Paul Holland’s work on causal inference at an IASDS seminar.",
    link: "Seminar notice",
    url: "https://iasds-du.ac.bd/event/asds-seminar-on-tuesday-25-august-2026/",
    slidesId: "holland-causal-inference",
  },
  {
    date: "2026-07-15",
    text: "I started my M.S. in Applied Statistics and Data Science at the University of Dhaka.",
  },
  {
    date: "2026-04-01",
    text: "I presented my",
    link: "B.S. research project",
    url: "teaching/seminar-conference-talks/dhaka-air-quality-project-presentation.pdf",
    after: "on Bayesian change-point analysis.",
  },
  {
    date: "2024-02-05",
    text: "I delivered a seminar talk on",
    link: "Data Tracker Table",
    url: "https://iasds-du.ac.bd/event/applied-statistics-and-data-science-seminar-on-monday-february-5-2024/",
    after: "at the Applied Statistics and Data Science Seminar, ISRT, University of Dhaka.",
  },
  {
    date: "2024-01-27",
    text: "At R-Fest 2024, I led a team presentation on building statistical tables from survey data in R.",
    link: "Event notice",
    url: "https://iasds-du.ac.bd/event/r-fest-on-january-27-saturday-at-isrt/",
    reportUrl: "https://iasds-du.ac.bd/news/r-fest-2024-organized-by-batch-28-of-isrt/",
    slidesId: "rfest-slides",
    slidesLabel: "Selected presentation (PDF)",
  },
];

// Use selected:true for papers to include on the homepage.
// To include an open-access manuscript, add a link such as ["PDF","research/project-name/manuscript.pdf"].
// For each entry, include the exact BibTeX or leave the bib field empty.
const publications = [
  {
    id: "air-pollution",
    keywords: ["BEAST", "Dhaka air pollution", "air quality in Dhaka", "change point analysis"],
    selected: true,
    kind: "Journal article",
    year: 2026,
    title: "Abrupt Regime Shifts in Dhaka’s Air Pollution: A Bayesian Change-Point Analysis, 2012–2024",
    authors: ["Nur Mohammad", "Sifat Sharmin", "Md Muhitul Alam", "Md Israt Rayhan"],
    venue: "Environmental Pollution",
    detail: "Article 129696",
    summary:
      "This study investigates nonlinear trends, seasonal dynamics, and abrupt structural changes in air pollution across Greater Dhaka. Using the Bayesian Estimator of Abrupt Change, Seasonality, and Trend (BEAST), we analyzed 146 months of observations on six major air pollutants from five monitoring stations. The analysis identified several changes in underlying pollution trends. PM₂.₅ concentrations likely increased in late 2020, while no distinct change point was identified for PM₁₀.",
    links: [
      ["DOI", "https://doi.org/10.1016/j.envpol.2026.129696"],
      ["Project", "research.html#air-quality"],
    ],
    bib: `@article{mohammad2026dhaka,
  author = {Mohammad, Nur and Sharmin, Sifat and Alam, Md Muhitul and Rayhan, Md Israt},
  title = {Abrupt Regime Shifts in {Dhaka}'s Air Pollution: A {Bayesian} Change-Point Analysis, 2012--2024},
  journal = {Environmental Pollution},
  year = {2026},
  pages = {129696},
  doi = {10.1016/j.envpol.2026.129696}
}`,
  },
  {
    id: "icps-2026",
    kind: "Conference poster",
    year: 2026,
    title: "Abrupt Regime Shifts in Dhaka’s Air Pollution: A Bayesian Change-Point Analysis, 2012–2024",
    authors: ["Nur Mohammad", "Md. Israt Rayhan", "Md. Muhitul Alam"],
    venue: "2nd International Conference of Physical Sciences (ICPS 2026)",
    detail: "Statistics session, poster 186",
    summary:
      "I presented this poster at Shahjalal University of Science and Technology in Sylhet, Bangladesh, on 11 December 2026. It describes how Bayesian change-point analysis can distinguish abrupt shifts in Dhaka’s air pollution from recurring seasonal patterns.",
    links: [
      [
        "Abstract · p. 683",
        "https://icps2026.sust.edu/ICPS_2026_Abstract_Book_FULL_Verified.pdf#page=683",
      ],
      ["Program", "https://icps2026.sust.edu/schedule/ICPS_2026_Final_Schedule.pdf#page=107"],
    ],
    bib: `@misc{mohammad2026icps,
  author = {Mohammad, Nur and Rayhan, Md. Israt and Alam, Md. Muhitul},
  title = {Abrupt Regime Shifts in {Dhaka}'s Air Pollution: A {Bayesian} Change-Point Analysis, 2012--2024},
  year = {2026},
  note = {Poster 186, 2nd International Conference of Physical Sciences (ICPS 2026), Sylhet, Bangladesh, 11 December}
}`,
  },
];

// Use repository-relative URLs. Assign each ID to its section in teaching/course/map.js.
// The same records also provide links from news and events. See teaching/README.md.
const materials = [
  {
    id: "tmle-bus", type: "Advanced Statistical Concept",
    context: "Causal inference · TMLE",
    title: "From a bus pass to TMLE",
    description: "A sequence of interactive problems on confounding, inverse probability weighting, the efficient influence function, logistic targeting, double robustness, misspecification, bias and overlap.",
    url: "teaching/causal-inference/tmle/", action: "Start the story",
  },
  {
    id: "causal-adjustment", type: "Advanced Statistical Concept",
    context: "Causal inference · Standardization",
    title: "Can a better treatment look worse?",
    description: "Change the share of severe cases among treated patients. Compare the crude difference in recovery with the difference after standardizing both groups to the same population.",
    url: "lab.html#adjust", action: "Run experiment",
  },
  {
    id: "ridge-regression", type: "ML Concept",
    keywords: ["ridge regression", "ridge penalty", "L2 regularization"],
    context: "Machine learning · Regularization",
    title: "What does a ridge penalty do?",
    description: "Fit a curve to 24 noisy observations. Vary the penalty and resample the noise to see why the fit with the lowest training error can miss the underlying signal.",
    url: "lab.html#ridge", action: "Fit a curve",
  },
  {
    id: "token-temperature", type: "ML Concept",
    keywords: ["token temperature", "softmax", "sampling temperature"],
    context: "Language models · Softmax",
    title: "How does temperature change the next word?",
    description: "Start with five fixed token scores. Adjust the temperature to reshape the probability distribution, then sample the end of a sentence.",
    url: "lab.html#tokens", action: "Sample a token",
  },
  {
    id: "walking-worksheet", type: "Worksheet",
    context: "Descriptive statistics · Robustness",
    title: "Seven walks to class",
    description: "Predict how the mean and median respond to a single changed observation. Work through four samples and check your reasoning with the answer key.",
    url: "teaching/worksheets/mean-median.pdf", action: "Open PDF",
  },
  {
    id: "walking-r", type: "Programming",
    context: "Base R · Descriptive statistics",
    title: "Walking times in R",
    description: "Reproduce the worksheet calculations, then graph how the mean and median change as the longest walk increases from 30 to 300 minutes.",
    url: "teaching/programming/walking-times.R", action: "Download R script", download: true,
  },
  {
    id: "mouse-in-a-maze",
    keywords: ["mouse maze", "mouse in a maze"],
    type: "Statistical Concept",
    context: "Probability · Expected value · First-step analysis",
    title: "Mouse in a Maze: How Long Until It Escapes?",
    description:
      "A story-led probability puzzle in which a mouse chooses among three exits. Follow the loops, experiment with random journeys, and discover how expected time can be found by conditioning on the first move.",
    url: "teaching/statistical-concepts/mouse-in-a-maze.html",
    action: "Explore the solution",
  },
  {
    id: "exam-preparation-puzzle",
    type: "Puzzle Problem",
    context: "Probability · Decision making · Expected value",
    title: "The Night-Before Exam Puzzle",
    description:
      "How many topics should a student study to maximize the probability of passing an examination?",
    url: "teaching/puzzle-problems/exam-preparation-puzzle.html",
    action: "Explore the puzzle",
  },
  {
    id: "shower-queue-puzzle",
    type: "Puzzle Problem",
    context: "Probability · Queueing theory · Expected waiting time",
    title: "The Shower Queue Puzzle",
    description:
      "Thirty-two flatmates share three showers. Would you wait less at 12:45 PM or 1:15 PM? Choose an arrival time and explore how the queue builds up.",
    url: "teaching/puzzle-problems/shower-queue.html",
    action: "Explore the puzzle",
  },
  {
    id: "holland-causal-inference",
    type: "Seminar & Conference Talks",
    slideDate: "25 Aug 2026",
    context: "IASDS seminar",
    title: "Paul Holland’s insights into the fundamental problem of causal inference",
    description:
      "My slides cover sections 5 and 6 of Holland’s “Statistics and Causal Inference,” from Hume’s ideas about causation to the Fisher–Neyman debate on treatment effects.",
    url: "teaching/seminar-conference-talks/holland-causal-inference.pdf",
    action: "Open PDF",
  },
  {
    id: "optimization-in-r",
    type: "Programming",
    slideDate: "12 Jun 2025",
    context: "Fourth-year tutorial",
    title: "Optimization in R with gradient descent and optim()",
    description:
      "Fit a regression line by minimizing mean squared error. Compare the estimates from your own gradient descent routine with those from R’s optim() function.",
    url: "teaching/programming/optimization-in-r-slides.pdf",
    action: "Open PDF",
  },
  
  {
    id: "data-tracker-table",
    type: "Seminar & Conference Talks",
    slideDate: "5 Feb 2024",
    context: "Applied Statistics and Data Science Seminar",
    title: "Data Tracker Table",
    description:
      "A 20-minute talk on Data Tracker Table, delivered at the Applied Statistics and Data Science Seminar at ISRT, University of Dhaka.",
    url: "https://iasds-du.ac.bd/event/applied-statistics-and-data-science-seminar-on-monday-february-5-2024/",
    action: "Seminar notice",
  },

  {
    id: "rfest-slides",
    type: "Seminar & Conference Talks",
    slideDate: "27 Jan 2024",
    context: "R-Fest 2024",
    title: "Building statistical tables in R",
    description:
      "Selected slides from our team presentation show how to turn survey counts into percentages, label groups and format tables with gt, gtExtras and gtsummary.",
    url: "teaching/seminar-conference-talks/r-fest.pdf",
    action: "Open PDF",
  },
  {
    id: "mean-median-robustness",
    type: "Statistical Concept",
    context: "Descriptive statistics · Robustness",
    title: "Why Is the Median More Resistant to Extreme Values Than the Mean?",
    description:
      "A story-led lesson on how the mean responds to the magnitude of every observation, while the median depends on rank. Explore sensitivity, resistance, outliers and the limits of robust summaries.",
    url: "teaching/statistical-concepts/mean-median-robustness.html",
    action: "Explore concept",
  },
  {
    id: "course-101-slides",
    type: "Statistical Concept",
    title: "How much do exam scores vary within groups?",
    description:
      "Course 101. Compare group variation, interpret correlations and explore a salary distribution.",
    url: "teaching/statistical-concepts/slides/course-101.pdf",
    action: "Open PDF",
  },
  {
    id: "beast-slides",
    keywords: ["BEAST slides", "Dhaka air pollution slides"],
    type: "Seminar & Conference Talks",
    title: "Separating trend and seasonality in air pollution",
    description: "My B.S. project. Follow a Bayesian analysis of six air pollutants in Greater Dhaka.",
    url: "teaching/seminar-conference-talks/dhaka-air-quality-project-presentation.pdf",
    action: "Open PDF",
  },
  {
    id: "random-sample-method-of-moments",
    keywords: ["method of moments"],
    type: "Statistical Concept",
    title: "Random Samples and the Method of Moments",
    description:
      "Understand random samples, iid observations, statistics and sampling distributions. Then learn population and sample moments, moment matching, and the exponential-distribution estimator through interactive experiments.",
    url: "teaching/statistical-concepts/random-sample-method-of-moments.html",
    action: "Explore concept",
  },
  {
      id: "likelihood-function-mle",
    keywords: ["MLE", "maximum likelihood estimation", "likelihood function"],
      type: "Statistical Concept",
      context: "Statistical inference · Parameter estimation",
      title: "Likelihood Function and Maximum Likelihood Estimation",
      description:
          "An intuitive interactive lesson explaining probability versus likelihood, likelihood for independent samples, and the step-by-step derivation of the Bernoulli maximum likelihood estimator.",
      url: "teaching/statistical-concepts/likelihood-function-mle.html",
      action: "Explore concept",
  },
  {
    id: "uniform-distribution-mle",
    keywords: ["uniform MLE", "uniform distribution"],
    type: "Advanced Statistical Concept",
    context: "Statistical inference · Parameter estimation",
    title: "Uniform Distribution and Maximum Likelihood Estimation",
    description:
      "A story-driven interactive lesson deriving the MLE of the unknown upper endpoint in a Uniform(0, θ) model. Explains the density, indicator function, sample maximum, likelihood curve, and boundary maximum.",
    url: "teaching/advanced-statistical-concepts/uniform-distribution-mle.html",
    action: "Explore concept",
  },
  {
    id: "unbiasedness-consistency",
    type: "Advanced Statistical Concept",
    context: "Statistical inference · Foundations",
    title: "Unbiasedness and consistency of estimators",
    description:
      "A complete web-based lesson explaining bias, unbiased estimators, variance, consistency, the sample mean, Chebyshev’s inequality and the unbiased sample variance, with worked proofs and self-check questions.",
    url: "teaching/advanced-statistical-concepts/unbiasedness-consistency.html",
    action: "Read concept",
  },
  
  {
      id: "p-value-concept",
      type: "Statistical Concept",
      context: "Statistical inference · Hypothesis testing",
      title: "Understanding the P-value: A Story About Extremeness",
      description:
          "An intuitive, interactive lesson explaining p-values through two discrete null distributions. Explore why we add probabilities of outcomes at least as extreme as the observed statistic, with interactive charts and step-by-step examples.",
      url: "teaching/statistical-concepts/p-value-story.html",
      action: "Explore concept",
  },
  
  {
    id: "bayesian-method",
    keywords: ["Bayesian inference", "prior posterior", "Bayes theorem"],
    type: "Statistical Concept",
    context: "Statistical inference · Bayesian inference",
    title: "Bayesian Method: From Prior to Posterior",
    description:
      "A story-driven interactive lesson explaining prior beliefs, likelihood, Bayes' rule, posterior updating, the Beta prior, the Bernoulli likelihood, Beta–Bernoulli conjugacy, and the posterior mean.",
    url: "teaching/statistical-concepts/bayesian-method.html",
    action: "Explore concept",
  },
  {
    id: "bayesian-problem-solving",
    keywords: ["Gamma Poisson", "Poisson Gamma"],
    type: "Advanced Statistical Concept",
    context: "Statistical inference · Bayesian problem solving",
    title: "Bayesian Problem Solving: Discrete Bayes and Poisson–Gamma",
    description:
      "A story-driven interactive lesson covering four-case Bayesian updating and a full Poisson–Gamma conjugate analysis, including the likelihood, posterior derivation, Gamma parameter updates, and posterior mean.",
    url: "teaching/advanced-statistical-concepts/bayesian-problem-solving.html",
    action: "Explore concept",
  },

];

// Notes are displayed on notes.html. IDs are stable URL fragments; keep them unchanged to preserve existing bookmarks.
// Keep these IDs stable: existing Notes bookmarks use them as URL fragments.
const notes = [
  {
    id: "intraclass",
    topic: "Sampling and estimation",
    title: "How similar are two students in the same class?",
    paragraphs: [
      "Suppose we draw two students from one randomly chosen class. Shared teachers and learning conditions may make their scores more alike than scores from different classes. The intraclass correlation coefficient (ICC) quantifies that resemblance.",
      "Write a score as Yᵢⱼ = μ + Uⱼ + εᵢⱼ. Here μ is the population mean, Uⱼ is a random shift shared by class j and εᵢⱼ is the individual deviation of student i in that class. Assume independent, mean-zero class shifts and independent, mean-zero individual deviations, with the two sets also independent of each other.",
      "If the class variance is τ² and the individual variance is σ², each score has variance τ² + σ². Two different students in one class share only Uⱼ, so their covariance equals τ². Their correlation is ICC = τ² / (τ² + σ²).",
      "For τ² = 16 and σ² = 64, the ICC is 0.20. Under this model, 20% of the variance lies between classes. With 10 students per class, the variance of the overall mean is 1 + 9 × 0.20 = 2.8 times the variance for the same number of independent students. Sampling more classes can improve precision."
    ],
    related: ["View the course slides on ICC", "teaching/statistical-concepts/slides/course-101.pdf"],
  },
  {
    id: "coaching-centre-staffing",
    topic: "Problems",
    title: "How Many Teachers Should a Coaching Centre Call?",
    paragraphs: [
      "Imagine you are managing a coaching centre with five scheduled classes and eight available teachers. Each teacher has an 80% probability of attending.",
      "Every arriving teacher costs $10, while every uncovered class incurs a penalty of $20. How many teachers should you call to minimize the expected total cost?"
    ],
    related: [
      "Explore the complete problem and solution",
      "notes/problem/coaching-centre-staffing.html"
    ],
  },
  {
    id: "heterogeneous-coaching-staffing",
    topic: "Problems",
    title: "Who Should the Coaching Centre Call? A Heterogeneous Attendance Model",
    paragraphs: [
      "A coaching centre has five classes and eight available teachers, but historical attendance records show that teachers have different probabilities of arriving. How should the director choose whom to call to minimize expected staffing cost?",
      "Explore a Poisson-binomial model, estimate individual attendance probabilities from historical records, and compare all 256 possible teacher combinations using an interactive calculator."
    ],
    related: [
      "Explore the interactive model and worked solution",
      "notes/problem/coaching-centre-heterogeneous-model.html"
    ],
  },
  {
    id: "change-points",
    keywords: ["p-value", "p-values", "pvalue", "পি ভ্যালু"],
    topic: "Statistical inference",
    title: "What does a p-value actually tell us?",
    paragraphs: [
      "You observe 15 heads in 20 independent tosses. Under the fair-coin hypothesis the head count X follows a binomial distribution with n = 20 and p = 0.5. If you specified an excess of heads in advance, the one-sided p-value is P(X ≥ 15) ≈ 0.0207. For a two-sided test based on distance from 10, include X ≤ 5 as well. By symmetry the p-value doubles to about 0.0414.",
      "More generally, a p-value is the probability—assuming the null hypothesis and the statistical model are correct—of observing a test statistic as extreme as, or more extreme than, the one calculated from our sample. It measures how surprising the data would be under the null model; it does not measure the probability that the null hypothesis is true.",
      "A p-value of 0.03 does not mean there is a 3% probability that the null hypothesis is true, or a 97% probability that the research hypothesis is true. It also does not tell us how large or important an effect is. It says that data this extreme would be relatively unusual under the stated null model and test procedure.",
      "A small p-value can be evidence against the null hypothesis, but it is not proof. Check the study design, model assumptions, sample size and whether many hypotheses were tested. Interpret the p-value alongside the estimated effect and its confidence interval. Statistical significance and practical importance are different questions."
    ],
  },
  {
    id: "percentages",
    topic: "Statistical inference",
    title: "What does a 95% confidence interval really mean?",
    paragraphs: [
      "Suppose a random sample of students gives an average study time of 4.2 hours per day, with a 95% confidence interval from 3.8 to 4.6 hours. The interval gives us a range of estimates that are reasonably compatible with the sample and the method used. The observed sample mean is known. The uncertainty concerns the population mean we are trying to estimate.",
      "The formal frequentist meaning is about the method, not the one interval after it has been calculated. Imagine repeating the same sampling process many times and building a 95% confidence interval each time. If the assumptions are satisfied, about 95% of those intervals would contain the fixed population mean. The population mean does not change from sample to sample; the interval does.",
      "A wider interval usually means less precision, while a narrower interval means more precision. The width depends on sample size, variability, the chosen confidence level and the sampling design. Larger samples often produce narrower intervals, provided the data collection process remains appropriate.",
      "A confidence interval does not automatically fix biased sampling or poor measurement. A very narrow interval from an unrepresentative sample can still give a misleading answer. Always ask how the sample was collected and what population the interval is intended to describe."
    ],
  },
  {
    id: "icc",
    topic: "Sampling and estimation",
    title: "Standard deviation vs standard error: what is the difference?",
    paragraphs: [
      "Imagine recording the exam marks of 100 students. The standard deviation describes how spread out the individual students' marks are around their sample mean. It answers: how different are the observations from one another?",
      "The standard error describes something different: how much an estimate, such as the sample mean, would vary from sample to sample if we repeatedly collected new random samples in the same way. It answers: how precisely have we estimated the population mean?",
      "For n independent observations from the same population with finite standard deviation σ, the sample mean has standard error σ / √n. Variances add under independence, and dividing the sum by n divides its variance by n². When σ is unknown, we estimate this standard error with s / √n, where s is the sample standard deviation. If the sample size becomes four times larger, the standard error is roughly cut in half, even if the spread of individual marks stays about the same.",
      "Use standard deviation to describe variation among observations. Use standard error to describe the sampling precision of an estimate. The simple formula assumes independent observations; clustered samples, complex surveys and other designs require an appropriate standard-error calculation."
    ],
  },
  {
    id: "outliers",
    keywords: ["correlation and causation", "correlation does not imply causation"],
    topic: "Statistical reasoning",
    title: "Why does correlation not prove causation?",
    paragraphs: [
      "Imagine that ice-cream sales and the number of swimming-related accidents both increase during the summer. The two variables are positively associated: when one is high, the other also tends to be high. But it would be unreasonable to conclude that buying ice cream causes swimming accidents.",
      "A third variable—hot weather—can help explain the pattern. Hot weather encourages people to buy ice cream and also encourages more people to swim. In this explanation, weather is a common cause. It creates a path from sales back through weather to accidents. To choose adjustment variables we need to understand the causal relationships. Adjusting for a shared consequence of two variables can introduce bias.",
      "There are other possibilities too. The direction may run the other way (reverse causation), or the association may be coincidental. A correlation coefficient summarises the strength and direction of an association; by itself, it does not tell us which explanation is correct.",
      "To investigate causation, we need a design and assumptions that support a causal interpretation. Random assignment can help balance confounders in an experiment. In observational studies, researchers need a clear causal question, relevant subject-matter knowledge and suitable methods to address confounding. Simply adding more variables to a model does not automatically prove causation."
    ],
  },
  {
    id: "mean-median-outliers",
    keywords: ["mean vs median", "median and outliers"],
    topic: "Descriptive statistics",
    title: "Why can one extreme observation move the mean more than the median?",
    paragraphs: [
      "Imagine seven students whose walking times are 12, 6, 10, 4, 14, 8 and 30 minutes. The mean is 12 minutes, while the median is 10 minutes. Now imagine that the last student's walk takes 300 minutes instead of 30. The mean rises sharply to about 50.57 minutes, but the median remains 10 minutes.",
      "Why? The mean uses the numerical size of every observation: changing one value by 270 minutes changes the total by 270, so the mean changes by 270/7 minutes. The median, in contrast, is the middle value after sorting the observations. If the changed value remains the largest observation, the middle position does not move.",
      "But the median is not completely unaffected by every change. If we replace the 4-minute walk with 20 minutes, the ordered observations become 6, 8, 10, 12, 14, 20 and 30. The median moves from 10 to 12 because the change alters the ordering around the middle. The median is resistant to the magnitude of an extreme value, not immune to changes in rank.",
      "The practical lesson is to choose a summary that matches the data and the question. The mean uses all numerical values and is useful when the arithmetic average is meaningful; the median is often more representative for skewed data or data with extreme observations. A value is not automatically an outlier just because it is the largest: context, measurement quality and the distribution all matter."
    ],
    related: ["Explore the full lesson and interactive example", "teaching/statistical-concepts/mean-median-robustness.html"],
  },
  {
    id: "simpsons-paradox",
    keywords: ["Simpson paradox", "সিম্পসনের প্যারাডক্স"],
    topic: "Statistical reasoning",
    title: "Simpson's Paradox: When the overall story reverses",
    paragraphs: [
      "A conclusion based on one piece of information may change when we examine the groups hidden inside an overall result. The two photographs in this lesson offer an everyday analogy: the same arrangement appears to have two pillars from one viewpoint and three from another.",
      "The photographs are not themselves Simpson's Paradox. The formal paradox occurs when a comparison seen within separate subgroups changes direction or disappears after those groups are combined. Each overall rate is a weighted average. A reversal can occur when subgroup proportions differ across the groups being compared and the underlying rates differ across subgroups. For example, one treatment may be given much more often to severe cases.",
      "Before making a confident claim, examine the subgroup results, their denominators and the way the groups are weighted. Ask yourself: what might be hidden behind the overall number?"
    ],
    related: ["Explore the full interactive lesson", "notes/articles/simpsons-paradox.html"],
  },
  
  {
    id: "relative-vs-absolute-measurement",
    topic: "Descriptive statistics",
    title: "Why can relative measurement be more informative than absolute measurement?",
    paragraphs: [
      "Imagine that in 2015 you could buy a chocolate bar for Tk. 1. Today, the same chocolate bar costs Tk. 10. During the same period, suppose the price of gold increased from Tk. 50,000 to Tk. 60,000. Now, which one experienced the greater increase in price? If you look only at the absolute increase, gold seems to have increased much more: Tk. 10,000 compared with just Tk. 9 for chocolate. But is that the complete story?",
  
      "Let's look at the relative increase. Chocolate increased by (10 - 1) / 1 × 100 = 900%, whereas gold increased by (60,000 - 50,000) / 50,000 × 100 = 20%. So, although gold increased by a much larger amount of money, the price of chocolate increased much more relative to its original price. The conclusion depends on what we measure: absolute change or percentage change.",
  
      "Why does this distinction matter? Because the starting values are very different. A Tk. 1 increase in a product that originally cost Tk. 1 represents a 100% increase. But a Tk. 1 increase in a product that originally cost Tk. 50,000 represents only a 0.002% increase. The same absolute change can have very different meanings depending on the original value. This is why relative measurement is often more informative when comparing proportional changes across products or variables with different starting values. Remember, however, that comparing real purchasing power over time may also require adjusting prices for inflation.",
  
      "Consider another example involving public health. Suppose we compare the total number of deaths in India and Bangladesh over one year. If India records more deaths, can we immediately conclude that Bangladesh has better health conditions? Definitely not. India has a much larger population, and the age distributions of the two countries may also differ. A population with more older people may have a higher crude death rate simply because older age groups generally have higher mortality risks.",
  
      "To make a fairer comparison, we should consider deaths relative to population size, such as the number of deaths per 100,000 people. However, even crude mortality rates may not be sufficient when populations have different age structures. In that situation, age-standardized mortality rates help us compare countries as if they had the same reference age distribution. This allows us to separate differences related to population age composition from differences in mortality across age groups. Other factors, such as income, healthcare access and disease patterns, may still matter.",
  
      "This idea also explains why statisticians sometimes prefer the Coefficient of Variation (CV) over Standard Deviation (SD) when comparing variability across datasets with different means or measurement scales. Standard Deviation measures absolute dispersion in the original units, whereas the Coefficient of Variation measures dispersion relative to the mean. For example, Dataset A has a mean of 50 and an SD of 5, giving a CV of 10%. Dataset B has a mean of 200 and an SD of 10, giving a CV of 5%. Although Dataset B has a larger SD, Dataset A has greater variability relative to its mean. Use the CV on a ratio scale with a meaningful zero and a positive mean well away from zero. A near-zero mean makes the ratio unstable, and changing the origin of a scale can change the comparison.",
  
      "The key lesson is that absolute and relative measurements answer different questions. Absolute measurement tells us how much something changes or varies in its original units. Relative measurement tells us how large that change or variation is compared with a reference value or denominator. Relative measurement is not always superior: the appropriate choice depends on the research question, the scale of measurement and the comparison being made. Before comparing two numbers, always ask: Are their starting points, denominators and underlying conditions comparable?"
    ],
  },
  {
    id: "bias-confidence-intervals",
    topic: "Statistical inference",
    title: "When can a small bias make a confidence interval unreliable?",
    paragraphs: [
      "An estimator can be asymptotically unbiased but still produce unreliable conventional confidence intervals if its bias does not disappear quickly enough relative to its standard error."
    ],
    related: [
      "Explore the full story, derivation and interactive demonstration",
      "notes/articles/bias-and-confidence-intervals.html"
    ],
  },
];

// Add a record for each public model or package. Use site-root-relative paths
// or full HTTPS URLs for direct Hugging Face, CRAN, PyPI and source links.
const releases = [
  {
    id: "statlab", kind: "Language model", version: "IS-3 Beta",
    title: "StatLab AI",
    text: "Ask a statistical question or try /mean 8 12 16. I adapted Mistral 7B Instruct v0.2 with LoRA for IS-3 Beta. Supported commands run in the calculator. Open questions go to Cloudflare Workers AI. Check generated code and derivations before using them.",
    stack: ["LoRA", "Mistral 7B", "Workers AI"],
    links: [["Open StatLab AI", "apps/statlab-ai/"], ["Worker source", "https://github.com/nmohammad27/nmohammad27.github.io/tree/main/statlab-ai-engine/worker"]]
  },
  {
    id: "paod", kind: "R package", version: "0.2.0.9000 · Development",
    title: "PAOD",
    text: "Screen hourly air quality observations for unusual readings using the method of Wu et al. (2018). Upload station files or a single table and add station coordinates to inspect coverage and flags. The analysis runs locally in your browser with webR.",
    stack: ["R", "webR", "Air quality"],
    links: [["Launch PAOD", "apps/paod/"], ["Browse R source", "https://github.com/nmohammad27/nmohammad27.github.io/tree/main/apps/paod/r"]]
  },
  {
    id: "experiments", kind: "Teaching software", version: "Interactive",
    title: "Statistical lab",
    text: "Explore treatment selection, ridge regression and next-token probabilities. Each experiment uses a small synthetic example with adjustable parameters.",
    stack: ["JavaScript", "SVG"],
    links: [["Open the lab", "lab.html"], ["Source code", "https://github.com/nmohammad27/nmohammad27.github.io/blob/main/assets/js/lab.js"]]
  }
];
