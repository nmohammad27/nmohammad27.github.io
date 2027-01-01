# Nur Mohammad — Academic Website

Personal academic website for research, publications, projects, teaching resources and statistical notes.

The site runs directly on GitHub Pages. Preview it with `python3 -m http.server 8080` from the repository root. Shared pages use the Midnight, Paper and Dusk themes. The homepage density plot supports keyboard controls and respects reduced motion.

## GitHub Pages

When adding or removing a public HTML page, update [sitemap.xml](sitemap.xml). Use the full HTTPS address and the directory URL for each index page. Omit redirects and the error page. [robots.txt](robots.txt) points to this sitemap.

The [custom 404 page](404.html) lists moved documents and handles old browser bookmarks. Use paths starting with `/` on this page because GitHub Pages can serve it at any directory depth. See [MIGRATION.md](MIGRATION.md) for the original addresses.

## Publishing software

Add an entry to the releases array in data/content.js with a unique id, kind, version, title, text, stack and links. Each link is a pair containing a label and a site-relative path or HTTPS URL. Copy the PAOD entry for an R package or the StatLab entry for a model. Use the specific Hugging Face model card, CRAN package or PyPI project URL once published. The catalog at apps/index.html renders these records automatically.

The demonstrations in lab.html use assets/js/lab.js. Add a record to materials with a link to the matching experiment when adding a lesson.

## Folder map

```text
.
├── index.html, research.html, publications.html, projects.html
├── teaching.html, notes.html, lab.html, apps/index.html, cv.html
├── assets/
│   ├── css/style.css             # Shared site styles and design tokens
│   ├── js/site.js                # Navigation, filters and interactions
│   ├── fonts/                    # Newsreader and Inter web fonts
│   └── images/                   # Logo, portrait and shared visual assets
├── data/
│   └── content.js                # Profile, news, publications, teaching and notes data
├── cv/
│   └── nur-mohammad-cv.pdf
├── research/
│   └── undergraduate-project/   # B.S. project report
├── publications/
│   ├── manuscripts/
│   ├── posters/
│   └── supplementary/
├── academic/
│   ├── awards/
│   ├── certificates/
│   ├── academic-service/
│   └── workshops/
├── teaching/
│   ├── seminar-conference-talks/
│   ├── statistical-concepts/
│   │   └── slides/               # Companion decks and concept slide PDFs
│   ├── advanced-statistical-concepts/
│   │   └── slides/
│   ├── ml-concepts/
│   ├── worksheets/
│   └── programming/
├── notes/
│   ├── articles/                 # Full-length Notes lessons
│   └── images/                   # Images used by Notes articles
├── concepts/                     # Legacy redirects; do not add new lessons here
├── notes-concepts/               # Legacy redirects; do not add new articles here
└── pdfs/                         # Legacy folder note only; do not add new PDFs here
```

See [`MIGRATION.md`](MIGRATION.md) for the exact old-to-new file mapping.

## The main rule: content data vs. files

- **`data/content.js`** controls what appears in the Teaching and Notes lists, plus profile links, news and publications.
- **The folders under `teaching/`, `notes/`, `research/` and `cv/` hold the actual files.**
- **`assets/` holds shared code, fonts and images.** Edit `assets/css/style.css` only when changing the design; edit `assets/js/site.js` for site-wide behaviour.

When adding a resource, first place the file in its matching folder, then add an entry to `data/content.js`. The `url` in that file must be a path from the repository root, for example:

```js
url: "teaching/statistical-concepts/my-new-lesson.html"
```

Do not put a leading `/` in these data URLs. This keeps the links working on GitHub Pages and local previews.

## Teaching: add a new resource

The Teaching page has seven permanent categories, shown in this order:

1. Seminar & Conference Talks
2. Statistical Concept
3. Advanced Statistical Concept
4. Puzzle Problem
5. ML Concept
6. Worksheet
7. Programming

The filters are intentionally configured to show all seven categories. The lab experiments also appear here.

### Add a PDF, worksheet, talk or programming file

1. Upload the file to the matching folder:
   - Talk or conference presentation → `teaching/seminar-conference-talks/`
   - Worksheet → `teaching/worksheets/`
   - R/Python/programming material → `teaching/programming/`
   - Companion slides for a lesson → that lesson category's `slides/` folder
2. Add an object to the `materials` array in `data/content.js`.
3. Set `type` to the exact category label above.
4. Give the entry a unique `id`, title, short description, root-relative `url` and action label.
5. Commit the file and `data/content.js` together.

Example:

```js
{
  id: "new-r-lab",
  type: "Programming",
  context: "R · Simulation",
  title: "A New R Simulation Lab",
  description: "A short explanation of what students will learn and practise.",
  url: "teaching/programming/new-r-lab.R",
  action: "Download R script",
  download: true,
},
```

For PDFs, omit `download: true` unless you want the browser to download rather than open the file.

### Add a full interactive statistical lesson

1. Create the HTML file in `teaching/statistical-concepts/` or `teaching/advanced-statistical-concepts/`. Put an ML lesson in `teaching/ml-concepts/`.
2. Use one of the existing lesson pages as a template. The shared stylesheet, scripts and logo are two levels above the lesson, so use paths such as:
   - `../../assets/css/style.css`
   - `../../data/content.js`
   - `../../assets/js/site.js`
   - `../../assets/images/mark.svg`
3. Set the body to include `data-root="../../"` so the shared navigation and CV links work.
4. Add the lesson to `materials` in `data/content.js` with the matching category `type`.
5. If it has a companion PDF, place that PDF in the category's `slides/` folder and link it from the lesson.

### Add a new teaching category

The seven categories above are already established. If a genuinely new category is needed later, update the category array passed to `listing("#resources", ...)` in `assets/js/site.js`, then use the exact same label in the new `materials` entries. Add the matching folder under `teaching/`.

## Adding a statistical explanation or problem to Notes

The Notes page groups entries into five categories.

- Statistical inference
- Sampling and estimation
- Statistical reasoning
- Descriptive statistics
- Problems

To add a short note, add an object to the `notes` array in `data/content.js`. Each note needs a unique `id`, `topic`, `title` and `paragraphs` array. For a worked problem, use the following topic.

```js
topic: "Problems"
```

Keep existing note IDs unchanged: IDs are used in page links and bookmarks.

For a longer explanation:
1. Create the full HTML article in `notes/articles/`.
2. Put its images in `notes/images/`.
3. Use `../../assets/css/style.css`, `../../data/content.js` and `../../assets/js/site.js`.
4. Set `data-root="../../"` on the body.
5. Add a `related` link in the matching Notes entry, for example:

```js
related: ["Read the full explanation", "notes/articles/my-new-article.html"]
```

## Other academic updates

- **CV:** replace `cv/nur-mohammad-cv.pdf` with the updated file, keeping the filename stable. The CV page reads the path from `profile.cv` in `data/content.js`.
- **Research documents:** store project reports and research presentations under `research/`, in a folder named for the project.
- **Publication files:** store shareable author manuscripts, posters and supplementary files under `publications/`; keep metadata and DOI links in `data/content.js`.
- **Academic records:** store awards, certificates, academic service and workshop documents under `academic/`. These folders do not change the public site until you choose to add a public-facing entry.
- **News:** add the newest item at the top of the `news` array in `data/content.js`, using `YYYY-MM-DD`.
- **Publications:** update the `publications` array in `data/content.js`; keep publication IDs stable so internal links continue to work.
- **Shared images:** place the logo, portrait and shared site images in `assets/images/`. Images used only in a Notes article belong in `notes/images/`.

## Maintenance safeguards

- Keep IDs unique and do not rename existing IDs unless you also update every link that uses them.
- Keep the exact category spelling in `data/content.js`.
- Keep paths and filenames lowercase and descriptive; avoid spaces.
- Do not upload new files into `pdfs/`, `concepts/` or `notes-concepts/`. Those are retained only as legacy notes/redirects.
- Preserve the existing page design by reusing the shared stylesheet and lesson templates rather than creating a new visual system for each page.
- Preview the site after adding files, especially links from nested lesson pages.

## Current interactive feature

The Teaching page now features **Mouse in a Maze**. Visitors can step through random door choices, see how time accumulates when the mouse loops back, and run a many-mouse simulation. The linked lesson explains the first-step expectation equation and why the expected escape time is 15 minutes.

## Interactive teaching tools

- [TMLE lessons and numerical checks](teaching/causal-inference/tmle/README.md) describe the data, seven experiments and how to add another problem.
- The home plot lives in `assets/js/figure.js`. The three independently animated illustrations and their controls live in `assets/js/work.js`. The neural network and time series are illustrative.
- [StatLab AI](apps/statlab-ai/) uses `teaching.js` to prepare editable drafts and draw charts from numeric Markdown tables. The default Story first mode applies to learning questions. Keep the teaching preference aligned with the Worker when editing it.
- [Website statistics](statlab-ai-engine/worker/README.md) explains the separate Worker deployment. The public site includes [privacy controls](privacy.html) and sends page counts only after the Worker announces support.
