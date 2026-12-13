// Upload new PDFs next to index.html and use the exact filename in the url field.
// To add materials, copy a complete {...}, entry inside this list.
// Use a unique id with lowercase letters, digits and hyphens. Keep old ids stable.
const materials = [
  {
    id: "mean-median",
    type: "Worksheet",
    title: "How one observation changes the mean",
    description: "Calculate two measures of center and check your answers.",
    url: "mean-median.pdf",
    action: "Open PDF",
  },
  {
    id: "walking-times-r",
    type: "R code",
    title: "Recreate the walking-time example in R",
    description: "Compare three scenarios using base R. No packages required.",
    url: "walking-times.R",
    action: "Download R",
    download: true,
  },
  {
    id: "beast-slides",
    type: "Slides",
    title: "Detecting changes in Dhaka’s air pollution",
    description: "My fourth-year project on trends, seasonality and BEAST. 24 slides.",
    url: "dhaka-air-quality.pdf",
    action: "Open PDF",
  },
];

// For a new note, copy a complete entry and write one quoted string per paragraph.
const notes = [
  {
    id: "outliers",
    related: { url: "#demo", label: "Try the walking-time example" },
    topic: "Descriptive statistics",
    title: "Why does the median stay at 10?",
    paragraphs: [
      "In the example above, the first six walking times in order are 4, 6, 8, 10, 12 and 14 minutes. The slider lets you add a seventh walk of 16 to 44 minutes. This walk is always the longest, so the fourth value stays at 10.",
      "The mean uses every value. Increasing the longest walk by 14 minutes adds 14 to the total, raising the mean by 14 ÷ 7 = 2 minutes.",
      "Try a different change. Starting with a final walk of 30 minutes, replace the 4-minute walk with a 20-minute one. After sorting again, the fourth value is 12. The median can change when the order changes.",
    ],
  },
  {
    id: "change-points",
    related: { url: "dhaka-air-quality.pdf#page=18", label: "See slide 18 (PDF)" },
    topic: "Time series",
    title: "Is it a seasonal peak or a change point?",
    paragraphs: [
      "Imagine a city where fine particle concentrations rise every winter. One high December reading could fit the usual seasonal pattern. Compare that December with the same month in earlier years, then check whether concentrations remain unusually high in the following months.",
      "A change point is a time at which a feature of the series shifts. In my undergraduate project, BEAST helped separate changes in the underlying trend from changes in the seasonal cycle.",
      "Slide 18 of the air pollution presentation shows three likely changes in the PM₂.₅ trend and none in the seasonal component. The timing of a shift alone cannot tell us its cause.",
    ],
  },
];
