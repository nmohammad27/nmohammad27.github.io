# Notes

The Notes directory uses the four subjects and sections in [the course map](../teaching/course/map.js). Each interactive lesson contributes its own study question, context and answer. Edit the lesson itself to update that note.

For a separate note, add a record with a stable ID, topic, title and paragraphs to `notes` in `data/content.js` and reference its ID in the relevant section's `notes` list. The optional `related` pair links to a longer explanation. Place full articles under `articles/`, worked problems under `problem/` and illustrations under `images/`. Preserve existing IDs and check `notes.html#your-id` from a local server.
