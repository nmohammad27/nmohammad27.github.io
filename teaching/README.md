# Maintaining the courses

[Teaching](../teaching.html) lists the course sequence and extra resources. [Notes](../notes.html) opens short questions with answers. [Lab](../lab.html) leads with the question students can investigate. Each directory uses the same subject map and the same stable lesson IDs.

## Where to edit

| Change | File |
| --- | --- |
| Subjects, sections, headings, reading links and resource placement | [course/map.js](course/map.js) |
| Causal inference sequence | [Foundations](causal-inference/foundations/lessons.js), [TMLE](causal-inference/tmle/lessons.js), [DML](causal-inference/dml/lessons.js) |
| TMLE experiments, data definitions and equations | [TMLE guide](causal-inference/tmle/README.md) and individual files in [units](causal-inference/tmle/units/) |
| Other subject problems | [Machine learning](ml-concepts/lessons.js), [Basic statistics](statistical-concepts/lessons.js), [Advanced statistics](advanced-statistical-concepts/lessons.js) |
| Course lists, search, bookmarks, last lesson and notes | [directory.js](course/directory.js) and [directory.css](course/directory.css) |
| Controls, equations, solution and navigation | [reader.js](course/reader.js), [reader.css](course/reader.css), and each subject's index.html |
| Plots and numerical helpers | [tools.js](course/tools.js), [plots.js](causal-inference/tmle/plots.js), [methods.js](causal-inference/tmle/methods.js) |
| IS-3 source ranking and checks | [search.js](course/search.js) and [test.mjs](../apps/statlab-ai/is3/test.mjs) |
| Standalone notes and resources | [data/content.js](../data/content.js) |

## Adding one interactive problem

1. Start from a small lesson such as [the influence example](causal-inference/tmle/units/influence.js). Choose a unique lowercase ID with hyphens. Place a TMLE problem in `causal-inference/tmle/units/your-id.js` and import it in `tmle/lessons.js`. In other subjects add a record or import to that subject's `lessons.js`.
2. Give the learner a decision to make. Define the units, outcome and target. State what is simulated. Use `label` for the concept, `title` for the question, `story` for the scenario and `task` for a prediction to make before changing a control.
3. Supply `controls` with `slider` or `choice` from `course/tools.js`. The render function gets numbers for sliders and strings for choices. Return `chart`, `stats`, `explanation` and `detail`. Show a numeric interpretation as well as color. Use only trusted local markup in plots and tables.
4. In `math` connect the story to the notation and assumptions. Write one paragraph per line and put each display equation on a line enclosed by `$$` in a JavaScript raw template string. Local KaTeX handles the display. The `check` and `answer` should make sense with the story even when read in Notes without a graph.
5. Causal sections take their order directly from their lesson arrays. The TMLE section can start a new part at any stable lesson ID via `breaks` in `course/map.js`. For the other subjects include the ID in the section's `select(...)` call. The reader, sequence, Lab listing, Notes entry and editable StatLab prompt then follow automatically. If changing the first lesson on a page, update its `data-start` attribute.
6. Add a numerical checkpoint in [course/test.mjs](course/test.mjs). Test at least one case that challenges the story's intuition. Keep simulation inputs, research drafts and student information outside this public repository.

## Connect a problem to IS-3

Once the problem is in the course map, its existing record supplies the StatLab reference. Keep the core explanation and assumptions in the text fields so students can understand them even without the chart. Choose a descriptive label such as `Score orthogonality` and a story question for the title. Put common alternate names beside the lesson, for example `keywords: ["Neyman orthogonality", "orthogonal score", "স্কোর অর্থোগোনালিটি"]`. These phrases are optional. See the [worked unit](causal-inference/tmle/units/orthogonality.js).

Check the link in **Find a lesson** and try an ordinary question in a fresh IS-3 chat. The public text updates after publication and reload. Only a short excerpt can travel with a model question. A complete derivation and experiment remain available at the linked lesson. The [IS-3 guide](../apps/statlab-ai/README.md) explains what gets indexed and how to test it.

## Check your changes

No compilation step is needed. From the repository root with Node 24 and Python 3, run

```sh
node apps/statlab-ai/is3/test.mjs
node teaching/course/test.mjs
node teaching/causal-inference/tmle/test.mjs
python3 -m http.server 8000
```

Open `http://localhost:8000/teaching.html#tmle`. Check the new lesson, selector, previous and next links, a narrow screen, and `notes.html#note-your-id`. Open StatLab and inspect the draft before sending anything. Use an HTTP server because browsers restrict modules on local file URLs.

## Adding other materials

For a PDF, standalone lesson or script, keep the file in the relevant subject, `seminar-conference-talks/`, `programming/` or `worksheets/`. Register a unique `materials` ID with a root-relative path in `data/content.js`. Add the ID to the section's `extras` array in `course/map.js`. PDFs and downloads stay out of Lab. Put reading-only HTML IDs into `skipLab` in `course/directory.js`. See the [Notes guide](../notes/README.md) for separate short notes.

Preserve bookmarked URLs. The original experiments still open at `lab.html#adjust`, `lab.html#ridge`, `lab.html#tokens` and `teaching.html#mouse-maze`. Course links use a subject folder plus a stable fragment, for example `teaching/causal-inference/tmle/#orthogonality`. A new folder needs an index page, an appropriate relative `data-root`, metadata and a sitemap entry.
