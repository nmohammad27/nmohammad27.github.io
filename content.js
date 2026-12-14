// Nur Mohammad | Academic website
// Edit the lists below in any text editor. You can copy a whole entry, including
// the comma after its closing brace. Keep ids unique. Use double quotes for text.
// Keep PDFs in pdfs/ and the other assets next to index.html. Match filenames exactly.

const profile = {
  name: "Nur Mohammad",
  email: "nmohammad@isrt.ac.bd",
  cv: "pdfs/nur-mohammad-cv.pdf",
  scholar: "https://scholar.google.com/citations?user=YdhVNH8AAAAJ&hl=en",
  orcid: "https://orcid.org/0009-0008-1598-3448",
  github: "https://github.com/nmohammad27",
  codeforces: "https://codeforces.com/profile/nurm22r",
  linkedin: "https://www.linkedin.com/in/nurmohammad-forhad-605a19324/",
};

// All news is visible at first. Add new items above older ones, using YYYY-MM-DD.
// For a presentation, use a complete sentence for text and set slidesId to the
// teaching material's id. The PDF comes from that material. Set link and url
// for the official notice. An optional reportUrl adds a separate event report.
const news = [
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
    url: "pdfs/dhaka-air-quality.pdf",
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
    slidesLabel: "Selected slides (PDF)",
  },
];

// Use selected:true for papers to include on the homepage.
// To include an open-access manuscript, add a link such as ["PDF","pdfs/paper.pdf"].
// For each entry, include the exact BibTeX or leave the bib field empty.
const publications = [
  {
    id: "air-pollution",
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

// Add new slides here. The type field creates a filter automatically.
// Use download:true for scripts. For a PDF use a path such as pdfs/new-slides.pdf for url.
// Keep dated presentations newest first. slideDate and context are optional.
// The context label is displayed above the title, for example "Fourth-year tutorial".
const materials = [
  {
    id: "holland-causal-inference",
    type: "Slides",
    slideDate: "25 Aug 2026",
    context: "IASDS seminar",
    title: "Paul Holland’s insights into the fundamental problem of causal inference",
    description:
      "My slides cover sections 5 and 6 of Holland’s “Statistics and Causal Inference,” from Hume’s ideas about causation to the Fisher–Neyman debate on treatment effects.",
    url: "pdfs/holland-causal-inference.pdf",
    action: "Open PDF",
  },
  {
    id: "optimization-in-r",
    type: "Slides",
    slideDate: "12 Jun 2025",
    context: "Fourth-year tutorial",
    title: "Optimization in R with gradient descent and optim()",
    description:
      "Fit a regression line by minimizing mean squared error. Compare the estimates from your own gradient descent routine with those from R’s optim() function.",
    url: "pdfs/optimization-in-r.pdf",
    action: "Open PDF",
  },
  {
    id: "rfest-slides",
    type: "Slides",
    slideDate: "27 Jan 2024",
    context: "R-Fest 2024",
    title: "Building statistical tables in R",
    description:
      "Selected slides from our team presentation show how to turn survey counts into percentages, label groups and format tables with gt, gtExtras and gtsummary.",
    url: "pdfs/r-fest.pdf",
    action: "Open PDF",
  },
  {
    id: "mean-median",
    type: "Worksheet",
    title: "How one observation changes the mean",
    description:
      "Practice calculating the mean and median with seven walking times. Check your answers on the same page.",
    url: "pdfs/mean-median.pdf",
    action: "Open PDF",
  },
  {
    id: "walking-times-r",
    type: "R code",
    title: "Recreate the walking-time example in R",
    description: "Use base R to compare three scenarios and check how the sample median behaves.",
    url: "walking-times.R",
    action: "Download R",
    download: true,
  },
  {
    id: "course-101-slides",
    type: "Slides",
    title: "How much do exam scores vary within groups?",
    description:
      "Course 101. Compare group variation, interpret correlations and explore a salary distribution.",
    url: "pdfs/course-101.pdf",
    action: "Open PDF",
  },
  {
    id: "beast-slides",
    type: "Slides",
    title: "Separating trend and seasonality in air pollution",
    description: "My B.S. project. Follow a Bayesian analysis of six air pollutants in Greater Dhaka.",
    url: "pdfs/dhaka-air-quality.pdf",
    action: "Open PDF",
  },
  {
    id: "random-sample-method-of-moments",
    type: "Statistical Concept",
    title: "Random Samples and the Method of Moments",
    description:
      "Understand random samples, iid observations, statistics and sampling distributions. Then learn population and sample moments, moment matching, and the exponential-distribution estimator through interactive experiments.",
    url: "concepts/random-sample-method-of-moments.html",
    action: "Explore concept",
  },
  {
    id: "unbiasedness-consistency",
    type: "Statistical Concept",
    context: "Statistical inference · Foundations",
    title: "Unbiasedness and consistency of estimators",
    description:
      "A complete web-based lesson explaining bias, unbiased estimators, variance, consistency, the sample mean, Chebyshev’s inequality and the unbiased sample variance, with worked proofs and self-check questions.",
    url: "concepts/unbiasedness-consistency.html",
    action: "Read concept",
  },
  {
    id: "p-value-concept",
    type: "Statistical Concept",
    context: "Statistical inference · Hypothesis testing",
    title: "Understanding the P-value: A Story About Extremeness",
    description:
        "An intuitive, interactive lesson explaining p-values through two discrete null distributions. Explore why we add probabilities of outcomes at least as extreme as the observed statistic, with interactive charts and step-by-step examples.",
    url: "concepts/p-value-story.html",
    action: "Explore concept",
},
];

// Each note has a permanent link, for example notes.html#change-points.
// Split the text into paragraphs. To remove a related link, delete its line.
const notes = [
  {
    id: "change-points",
    topic: "Time series",
    title: "Is it a seasonal peak or a change point?",
    paragraphs: [
      "Suppose a city’s air pollution rises every winter. A high December reading could be part of the familiar seasonal pattern. How would you decide whether something had changed?",
      "Start by comparing December with the same month in earlier years. Then look at the following months. A sustained shift in the baseline suggests a change in trend. A winter peak that grows or moves from year to year could instead signal a change in seasonality.",
      "In my B.S. project, I used a Bayesian model called BEAST. It identified three likely changes in the underlying PM₂.₅ trend and none in the seasonal component. Slide 18 shows the two components side by side. The timing of a change alone cannot establish its cause.",
    ],
    related: ["See slide 18", "pdfs/dhaka-air-quality.pdf#page=18"],
  },
  {
    id: "percentages",
    topic: "Survey analysis",
    title: "Which way should the percentages add up?",
    paragraphs: [
      "Consider a table with children’s ages in the columns and birth certificate status in the rows. To compare certificate status across ages, divide each count by the total in its age column.",
      "For practice, suppose 40 of 50 children in one group and 60 of 100 children in another have a certificate. The second group has more certificates, but the first has a higher proportion, 80% compared with 60%.",
      "A different question needs a different denominator. If you want the ages of children who have a certificate, divide each count in that row by the row total. In survey research, also check whether you need sampling weights before making population estimates.",
    ],
    related: ["See the R-Fest example", "pdfs/r-fest.pdf#page=6"],
  },
  {
    id: "icc",
    topic: "Applied statistics",
    title: "What does a small intraclass correlation tell us?",
    paragraphs: [
      "Suppose we group students by whether they joined a program on time or later. Scores may vary both between the two groups and among students in the same group.",
      "In a simple random-intercept model, the intraclass correlation (ICC) is the between-group variance divided by the total variance. If the between-group variance is 4 and the within-group variance is 96, the ICC is 4 ÷ 100 = 0.04.",
      "Under that model, 4% of the variation lies between groups. This descriptive comparison cannot establish the causal effect of joining late. With only two groups, estimates of a between-group variance also deserve caution.",
    ],
    related: ["Read the Course 101 summary", "pdfs/course-101.pdf"],
  },
  {
    id: "outliers",
    topic: "Descriptive statistics",
    title: "Why does the median stay at ten?",
    paragraphs: [
      "Six walking times in ascending order are 4, 6, 8, 10, 12 and 14 minutes. Add a seventh time between 16 and 44 minutes. That walk is always the longest, so the fourth value stays at 10.",
      "The mean uses all seven values. Increasing the longest walk by 14 minutes adds 14 to the total and raises the mean by 14 ÷ 7 = 2 minutes.",
      "Try a different change. Start with a final walk of 30 minutes and replace the 4-minute walk with a 20-minute walk. The fourth value is now 12. The median changes when a value crosses the middle of the ordered sample.",
    ],
    related: ["Try the interactive example", "teaching.html#demo"],
  },
  {
    id: "simpsons-paradox",
    topic: "Statistical reasoning",
    title: "Simpson's Paradox: When the overall story reverses",
    paragraphs: [
      "A conclusion based on one piece of information may change when we examine the groups hidden inside an overall result. The two photographs in this lesson offer an everyday analogy: the same arrangement appears to have two pillars from one viewpoint and three from another.",
      "The photographs are not themselves Simpson's Paradox. The formal paradox occurs when a comparison seen within separate subgroups changes direction or disappears after those groups are combined. This can happen because the subgroups contribute different numbers of observations to the overall totals.",
      "Before making a confident claim, examine the subgroup results, their denominators and the way the groups are weighted. Ask yourself: what might be hidden behind the overall number?"
    ],
    related: ["Explore the full interactive lesson", "notes-concepts/simpsons-paradox.html"],
  },
];
