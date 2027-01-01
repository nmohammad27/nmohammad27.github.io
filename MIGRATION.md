# File migration map

The website now keeps resources in folders by purpose. Use this table when moving files from the previous version.

| Previous path | Current path |
|---|---|
| `style.css` | `assets/css/style.css` |
| `site.js` | `assets/js/site.js` |
| `content.js` | `data/content.js` |
| `mark.svg`, `portrait.webp` | `assets/images/` |
| `inter.woff2`, `newsreader.woff2` | `assets/fonts/` |
| `pdfs/nur-mohammad-cv.pdf` | `cv/nur-mohammad-cv.pdf` |
| `pdfs/4th-year-project-report.pdf` | `research/undergraduate-project/report.pdf` |
| `pdfs/dhaka-air-quality.pdf` | `teaching/seminar-conference-talks/dhaka-air-quality-project-presentation.pdf` |
| `pdfs/holland-causal-inference.pdf` | `teaching/seminar-conference-talks/holland-causal-inference.pdf` |
| `pdfs/r-fest.pdf` | `teaching/seminar-conference-talks/r-fest.pdf` |
| `pdfs/course-101.pdf` | `teaching/statistical-concepts/slides/course-101.pdf` |
| `pdfs/optimization-in-r.pdf` | `teaching/programming/optimization-in-r-slides.pdf` |
| `pdfs/mean-median.pdf` | `teaching/worksheets/mean-median.pdf` |
| `pdfs/bayesian-method-slides.pdf` | `teaching/statistical-concepts/slides/bayesian-method-slides.pdf` |
| `pdfs/likelihood-function-mle-slides.pdf` | `teaching/statistical-concepts/slides/likelihood-function-mle-slides.pdf` |
| `pdfs/random-sample-and-moments-slides.pdf` | `teaching/statistical-concepts/slides/random-sample-and-moments-slides.pdf` |
| `pdfs/bayesian-problem-solving-slides.pdf` | `teaching/advanced-statistical-concepts/slides/bayesian-problem-solving-slides.pdf` |
| `pdfs/unbiasedness-and-consistency-slides.pdf` | `teaching/advanced-statistical-concepts/slides/unbiasedness-and-consistency-slides.pdf` |
| `pdfs/uniform-distribution-mle-slides.pdf` | `teaching/advanced-statistical-concepts/slides/uniform-distribution-mle-slides.pdf` |
| `walking-times.R` | `teaching/programming/walking-times.R` |
| `concepts/*.html` | `teaching/statistical-concepts/` or `teaching/advanced-statistical-concepts/` |
| `notes-concepts/*.html` | `notes/articles/` |
| `notes-concepts/images/*` | `notes/images/` |

Old concept and Notes HTML URLs have redirect pages to the new lesson locations.

Use the current paths above when sharing files. GitHub Pages serves `404.html` at a missing address with HTTP status 404. In a browser with JavaScript, a listed old PDF address opens its current PDF and preserves a `#page=3` bookmark. The old R script address offers a download button. The file list works without JavaScript. When moving another document, add its old path to `data-from` and its current path to `href` in that list.
