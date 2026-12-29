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
