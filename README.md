# nmohammad27.github.io
Personal academic website of Nur Mohammad, featuring research, publications, teaching materials and statistical resources.


## Adding a statistical concept

The Teaching page builds its category filters and resource entries from `content.js`. To add a concept, add an object to the `materials` array with `type: "Statistical Concept"`, a unique `id`, a title, a short description, and a URL to its HTML page. The filter button is generated automatically by `site.js`.

Create each full lesson as a separate HTML file inside `concepts/`. Reuse `../style.css` and the shared header/footer so the page follows the site's typography, colours, responsive layout and dark-mode setting. If a lesson uses mathematical notation, load MathJax as shown in `concepts/unbiasedness-consistency.html`. Put companion PDFs in `pdfs/` and link to them using a path relative to the concept page (for example, `../pdfs/example.pdf`).

Current concept lesson: `concepts/unbiasedness-consistency.html`. Its companion Beamer presentation is `pdfs/unbiasedness-and-consistency-slides.pdf`.
