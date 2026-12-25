# KanbanLite

[Workspace](https://kanban-lite.vercel.app/kanban) · [Portable HTML](https://kanban-lite.vercel.app/KanbanLite.html)

Work locally in the browser, install the site as a PWA or open the self-contained download. Keep the HTML in the same location and browser profile. Browser storage can be erased or evicted, so export JSON backups from Settings. Import adds separate boards. The original kanbanBoards key is left intact on migration.

Select the board title to create or switch boards. Drag cards or change their column in the editor. The last column counts as complete. Press N for a card and / to search. Use the column menu to reorder columns.

## Sync

Register once, choose whether to copy guest boards, then click Sync. Sign in with that email on other devices. Sync pulls remote changes when clean and pushes local edits with a revision check when dirty. A conflict offers replacement or separate copies. Workspaces have a 2 MB sync limit. Sign out online on shared devices. Local copies are unencrypted and persist after sign-out. Email ownership verification and password recovery are not implemented.

## Development

The deployed application is in client. The previous Django prototype is unused. Create a Neon database and run client/schema.sql once. Set DATABASE_URL to the Neon Postgres connection string in client/.env.local and in production. Use Node 22, then run the following in client.

```
npm ci
npm run dev
npm test
npm run build
npm start
```

The build generates PWA icons and public/KanbanLite.html from the same React components. If changing the production hostname, update the portable URL in Studio.jsx. Change the service worker cache version for releases. Production sessions use secure HTTP-only cookies. Standalone file sessions use a locally stored opaque bearer token. Never share your browser profile or storage. Passwords are salted with scrypt. The API uses Neon SQL over HTTPS and does not expose database credentials to clients.
