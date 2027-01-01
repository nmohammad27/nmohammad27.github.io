# StatLab AI · Worker

Use Node 24, run `npm ci`, `npm test` and `npm run check`. See START_HERE in the release for the deployment commands. The source is a single ES module in `src/index.js`. The settings and allowed model IDs are server-side. The public website never needs an API token.

| Endpoint | Purpose |
| --- | --- |
| GET /health | Supported model IDs and feature flags |
| POST /api/chat | Streams an answer for messages, model and style |
| POST /api/review | Receives an explicitly approved snapshot |
| POST /api/withdraw | Deletes a snapshot using the receipt secret |
| GET /owner | Same-origin dashboard sign-in |
| GET /owner/data | Owner-only totals and up to ten private submissions per page |
| POST /owner/delete | Owner-only deletion |

The optional D1 binding must be named DB and initialized from schema.sql. Set OWNER_KEY with Wrangler secrets. Schedule cleanup using the included daily cron. After a database is attached, retain its configuration when updating the Worker.

The local Node test uses SQLite, generated credentials, the Node timing-safe equality implementation and simulated AI responses. It never calls the hosted models. The production Worker uses Cloudflare's timing-safe comparison. Test both models after deployment. Configure additional abuse protection if traffic grows. Rate limits are approximate and cannot guarantee a hard cost ceiling.

## Website statistics

The existing owner sign-in also protects the website dashboard. Open the Worker's /owner route and enter the existing owner key on that origin only. Nothing on GitHub Pages needs the key. Run `node test.mjs` before deployment.

Deploy the single module in src/index.js to the existing statlab-ai-api Worker. With the Cloudflare dashboard editor, replace the module contents only. Retain the AI and D1 bindings, owner secret, model configuration, origin, rate limits and scheduled cleanup. The example wrangler.toml does not describe production secrets or D1, so avoid deploying that example over the production settings.

The module creates page_daily in the existing D1 database on first use. No previous table is replaced. Check /health for pageCounts and storyTeaching. Confirm all three model IDs remain available. Visit the published site, then refresh the private dashboard. If necessary, roll the code back to the last working Worker version. The website checks for analytics support before sending a count.

- The browser sends only a fixed page label and Small, Medium or Large to POST /api/view. Add each new label to the pages set and to the visits.js script tag on the corresponding page. The counter deliberately excludes error, privacy and redirect pages.
- Each UTC day has one row per page and screen group. The owner query covers 30 days and the daily scheduled task deletes older counts. Repeated views count again. Counts can be affected by blockers and automated traffic. No identity or unique visitor estimate is inferred.
- The page analytics route has no public read operation. A validated owner request to GET /owner/data receives the rows. The private inbox and AI usage counts remain separate.
- The browser and Worker both support story-led answers. When the Worker advertises storyTeaching, it supplies the teaching instructions itself. During rollout the web app sends the teaching preference alongside ordinary learning questions.
