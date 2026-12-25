<img align="right" width="34%" src="client/public/clouds.webp" alt="Moonlight, the default KanbanLite background">

# KanbanLite

A personal Kanban board for Windows and the web. Save locally and sync on your own schedule.

[Download for Windows](https://github.com/Arhaan-Siddiquee/KanbanLite/releases/latest/download/KanbanLite-Setup-x64.exe) · [Open the board](https://kanban-lite.vercel.app/kanban) · [Download the single-file app](https://kanban-lite.vercel.app/KanbanLite.html)

<br clear="right">

## Windows desktop

Download **KanbanLite-Setup-x64.exe** from [Releases](https://github.com/Arhaan-Siddiquee/KanbanLite/releases/latest), run it and open **KanbanLite** from Start. The app installs for your Windows account. It includes the board editor, glass interface and all four cloud themes. You can launch it with Wi-Fi off.

Windows 10 or 11 x64 with .NET Framework 4.8 and the [WebView2 Evergreen Runtime](https://developer.microsoft.com/microsoft-edge/webview2/) is required. The installer is unsigned. Each release includes a SHA-256 checksum.

The desktop app keeps its own profile under `%LOCALAPPDATA%\KanbanLite\Profile`. To bring over an existing board, sync it from the website and sign in to the app, or use **Settings → Export JSON** on the web and **Import JSON** on Windows. Uninstalling leaves this profile in place.

## A single file for the browser

Download `KanbanLite.html`, disconnect, and open it in your browser. Click **Studio launch** to start a fresh board. Press **N**, give the card a title, and save it. Close the tab and open the file again. Your card should be right where you left it.

The file holds the app. **Your browser holds the cards.** Sending someone the HTML gives them a fresh copy of KanbanLite. To move your work, use **Settings → Export JSON**. Importing a backup adds separate boards, so you can check them before deleting anything.

For offline use in a browser, wait for **Ready offline** in Settings before disconnecting.

## A few things worth knowing

- The rightmost column counts as finished. Move *Review* to the right of *Done* and the progress ring will start counting *Review* instead.
- Press **/** to search across titles, notes, labels and checklist items. On a phone, open a card and use the column picker to move it.
- The sun or moon button changes the light over the same clouds. Choose Moonlight, Day, Amber or Dusk. Each browser remembers its own choice.
- After five saved edits, guests get a sign-in reminder. **Continue as guest** keeps the board local. You can work offline indefinitely.

## Moving from laptop to phone

On the laptop, sign in, accept the offer to copy guest boards, then choose **Sync changes**. On your phone, sign in with the same email. If you're already signed in, tap **Sync** to fetch the latest copy.

If you edited both copies, choose **Keep both**. Your laptop or phone gets a second set of boards marked `(local)`. Compare them, keep what you need, then sync again. The cloud limit is 2 MB per workspace.

Keep the downloaded file in the same location and browser profile. Clearing site data can erase local work. Signing out leaves local copies on the device, so use a separate browser profile on shared computers. Email verification and password recovery aren't available yet.

## Running the code

The [Next.js app](client) serves the board and the [sync API](client/src/app/api/workspace/route.js). The Django directory is an earlier prototype. You can leave it alone.

With Node 22 installed, run the following from the repository root.

```sh
cd client
npm ci
npm run dev
```

Local boards work without a database. For accounts and sync, run [schema.sql](client/schema.sql) once in a fresh Neon database and put its connection string in `client/.env.local` as `DATABASE_URL`. Set the same variable in your deployment environment.

`npm test` runs the board, offline and reminder tests. `npm run build` also lints the app, generates the icons and bundles the [same board editor](client/src/app/Studio.jsx) into `public/KanbanLite.html`. Run `npm start` to serve the production build.

If you host a fork, change the portable sync URL in [Studio.jsx](client/src/app/Studio.jsx) before building. Bump the cache version in [sw.js](client/public/sw.js) when shipping a new offline bundle.


## Building Windows setup

On Windows x64, install Node 22, NuGet CLI, .NET Framework 4.8 and Inno Setup 6. From the repo root in PowerShell, run

```powershell
cd client
npm ci
node bundle.cjs
cd ..
./desktop/build.ps1
```

The installer lands in `desktop/dist`. The [Windows workflow](.github/workflows/windows.yml) runs installation and persistence checks in a clean runner before publishing. The test script installs and removes the app, so use it only on a disposable machine.
