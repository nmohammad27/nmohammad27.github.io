# nmohammad27.github.io
Personal academic website of Nur Mohammad, featuring research, publications, teaching materials and statistical resources.


## Adding a statistical concept

The Teaching page builds its category filters and resource entries from `content.js`. To add a concept, add an object to the `materials` array with `type: "Statistical Concept"`, a unique `id`, a title, a short description, and a URL to its HTML page. The filter button is generated automatically by `site.js`.

Create each full lesson as a separate HTML file inside `concepts/`. Reuse `../style.css` and the shared header/footer so the page follows the site's typography, colours, responsive layout and dark-mode setting. If a lesson uses mathematical notation, load MathJax as shown in `concepts/unbiasedness-consistency.html`. Put companion PDFs in `pdfs/` and link to them using a path relative to the concept page (for example, `../pdfs/example.pdf`).

Current concept lesson: `concepts/unbiasedness-consistency.html`. Its companion Beamer presentation is `pdfs/unbiasedness-and-consistency-slides.pdf`.

## Adding a standalone statistical note

The Notes page uses the `notes` array in `content.js`. Each note's short summary appears on `notes.html`; its `related` link can open a full standalone lesson.

Keep full Notes lessons in `notes-concepts/` and their supporting images in `notes-concepts/images/`. For a new lesson:

1. Create `notes-concepts/your-topic.html`.
2. Put supporting images in `notes-concepts/images/` and reference them with paths such as `images/example.webp` from the lesson.
3. Reuse the site's shared files with parent-relative paths: `../style.css`, `../content.js`, `../site.js`, and `../mark.svg`. Add `data-root="../"` to the lesson's `<body>` so the shared navigation, theme and CV links work from the subfolder.
4. Add a new object to the `notes` array in the root `content.js`. Use a unique `id`, `topic`, `title`, `paragraphs`, and `related: ["Read the full lesson", "notes-concepts/your-topic.html"]`.
5. Commit the HTML, supporting assets and updated `content.js` together.

The existing `notes.html` and `site.js` already render the Notes list and its related link, so they normally do not need changes for each new lesson. See `notes-concepts/README` for the folder-specific maintenance guide.

### Current short Notes topics

The first four entries in `content.js` are expandable explanations shown directly on `notes.html`: p-values, confidence intervals, standard deviation versus standard error, and correlation versus causation. Simpson's Paradox is also listed there and links to its full lesson at `notes-concepts/simpsons-paradox.html`. The first four entries retain their original IDs so existing Notes bookmarks continue to work.


## Mean, median and robustness teaching unit

The Teaching page includes a connected learning unit on the mean, median and sensitivity to extreme observations:

- Full concept lesson: `concepts/mean-median-robustness.html`.
- Practice worksheet and answer key: `pdfs/mean-median.pdf`.
- Reproducible base-R lab: `walking-times.R`.
- Short explanation in the Notes page: the `mean-median-outliers` entry in `content.js`.

The interactive walking-time example in `teaching.html` links to that Notes entry. Keep the `outliers` Notes ID unchanged: it is a legacy bookmark for the separate correlation-versus-causation note.
