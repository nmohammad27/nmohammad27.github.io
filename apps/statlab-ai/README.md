# StatLab AI · Chat interface

Serve this entire directory at `/apps/statlab-ai/`. The browser loads all icons, styles, scripts and fonts from this folder. Third-party license texts are in `assets/THIRD_PARTY.txt`. The site does not need a front-end build.

Set the public Worker origin in `config.js`. Keep private keys out of website files. The selected model and response style are sent as allowlisted IDs to the Worker. Existing nonempty chats in the same site's browser storage migrate on first load.

The attachment is sent as text. No statistical code is executed. Shared snapshot links contain the readable chat in the URL fragment. The consent-based feedback inbox is separate from link sharing. See START_HERE in the release for deployment and privacy details.
