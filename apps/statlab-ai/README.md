# StatLab AI

The aim is to help students reason from a familiar situation to a precise mathematical statement. A typical lesson begins with a prediction. Students can inspect a small example or plot, see where the equation comes from, and change an assumption to test their understanding.

[Open IS-3](https://nmohammad27.github.io/apps/statlab-ai/?model=is3) · [Edit the teaching material](../../teaching/README.md) · [Website maintenance](../../README.md#how-is-3-learns-from-the-website)

## How a question reaches a lesson

1. On first use of IS-3 in a page, [guide.js](is3/guide.js) imports the [course map](../../teaching/course/map.js) and [search module](../../teaching/course/search.js). The chat page also loads [public content](../../data/content.js). Reloading the page picks up published changes once the new files are served.
2. The browser builds a list of active lessons, assigned notes and materials, and publication summaries. A lesson already supplies its own note and experiment. Compact notes and extra activities defined directly in the map are included too.
3. **Find a lesson** lets students browse the full list or filter by material type. Opening a link or selecting **Ask IS-3** makes no inference request. The latter writes an editable draft. Links from the course reader open IS-3 for that chat and preserve the saved model preference.
4. When a student sends a question, [app.js](app.js) tries the existing local IS-3 calculator first. For eligible model requests the guide looks for a relevant source. A chosen draft heading identifies its source. For ordinary questions the search ranks titles, labels and keywords ahead of lesson text, with extra weight for distinctive words. Search in the picker is deliberately broader. English and Bangla phrases can be supplied on each record. There is no automatic translation.
5. The guide adds at most one public excerpt to a temporary copy of the latest question. Catalogue excerpts are capped at 2,800 characters and skipped when the request would be too long. The original question stays in chat history. Slash commands and file submissions skip this step. A missing or slow index lets chat continue.
6. A matching card links to the source. Interactive lessons can also show a prediction, worked values from lesson defaults and a derivation. A source link suggests further reading. It does not verify an AI answer. The app computes cards again from current records when reopening chats.

The model and adapter remain in Cloudflare. Search happens in the browser and uses the existing chat request. A new lesson needs no fine-tuning, Worker deployment or paid search service. The usual chat quota applies. IS-1 and IS-2 keep their own response paths.

## Maintenance

- Edit course content using the [publishing table](../../README.md#add-or-revise-material). There is no second topic list to keep in sync for IS-3. If a natural question misses the lesson, add a specific alias such as `"inverse propensity weighting"` in that record’s `keywords` array and test the question again.
- Set `excludeFromSearch: true` on a record to omit it from IS-3 search. This is a display choice. The record is still public. Remove sensitive content from the publishing process entirely.
- Summarize linked files in the public record. PDF text, outside URLs, private conversations, uploads and dashboard data are never indexed. The short author and app descriptions at the top of [guide.js](is3/guide.js) are curated separately. Review them when the author’s role or model lineup changes.
- [teaching.js](teaching.js) contains examples, chart rendering and legacy prompts. [solve.js](is3/solve.js) and [explore.js](is3/explore.js) implement local calculations and interactive checks. Adding a course changes the available references. A new automatic calculator needs its own implementation and numerical tests.
- Keep secrets out of the public site. [config.js](config.js) holds the public Worker origin. Review [Worker documentation](../../statlab-ai-engine/worker/README.md) for backend configuration, owner access and usage reporting. Never put an owner key into a URL or browser script.

## Preview and test

Serve the whole repository so the app can load the shared directories. No front-end build is required. From the root, use Node 24 and Python 3.

```sh
node apps/statlab-ai/is3/test.mjs
node teaching/course/test.mjs
node teaching/causal-inference/tmle/test.mjs
node statlab-ai-engine/worker/test.mjs
python3 -m http.server 8080
```

Open [the local chat](http://localhost:8080/apps/statlab-ai/?model=is3). Find a lesson, inspect its link and draft, then try a question with different wording. Browser requests use the configured Worker when sent. The Node tests run offline with no credentials. They check the catalogue, assignment and links, future additions and edits, request boundaries, calculations and simulated Worker behavior. They cannot grade a live model’s teaching quality.

Attachments are sent as text. Shared snapshot links include the readable chat in the URL fragment. Sending a review to the owner is a separate action. Third-party notices are in [assets/THIRD_PARTY.txt](assets/THIRD_PARTY.txt).
