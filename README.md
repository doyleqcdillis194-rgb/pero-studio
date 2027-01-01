# Pero Studio

An offline writing app for novels. Keep your chapters in one place, choose a landscape and soundtrack, and write without an account or a connection.

![The sample novel in Pero Studio with the chapter list, formatting toolbar and wallpaper controls](docs/editor.webp)

## Start writing

Download a build from **Releases** on this repository. Extract the archive before opening the app.

- **Windows x64** — Run `PeroStudio.exe`. The app uses Microsoft Edge WebView2. The executable is unsigned.
- **Browser** — Open `PeroStudio.html` in a recent Chrome or Edge. It contains the editor, artwork, fonts and soundtracks in one file.

Choose **File → New book** or explore the five sections of *Letters from the Coast*. The first launch includes a four-step tour with writing prompts and an interactive preview of the blur setting. Press **F1** to revisit it.

![A preview of the first page of the illustrated tour](docs/tour.webp)

## Make the room yours

Open **Themes → All wallpapers** to choose from 23 scenes, from a desert palace to a frozen lake, or bring your own image. Each scene has an instrumental track. Playback starts on request, loops and fades between tracks as you change scenes. Click a track name to assign different music.

Adjust **Blur** from 0 to 24 pixels to soften the scenery. The text and moving lights stay sharp. Turn **Shimmer** off for a completely still workspace. The initial setting respects reduced motion.

![Wallpaper gallery](docs/wallpapers.webp)

## Work on a manuscript

- Drag chapters into order, bookmark a scene or restore a deleted chapter from the File menu.
- Set paragraph styles, margins and spacing. Add links, lists and images.
- Click the word count for chapter and book totals. Search and replace within the active chapter.
- Open a Pero book, Word document or plain text file. Heading 1 marks chapter breaks on Word import. Tables, tracked changes and complex Word layouts may not transfer faithfully.
- Export a DOCX, plain text or an editable `.pero` book. Use **Print or PDF** for a clean reading copy without the wallpaper.

| Shortcut | Action |
| --- | --- |
| Ctrl + Alt + N | Start a new book |
| Ctrl + O | Open a file |
| Ctrl + S | Save now |
| Ctrl + Shift + S | Save a portable book |
| Ctrl + F | Find and replace |
| F9 | Toggle focus mode |
| F11 | Toggle full screen |
| Esc | Leave focus mode or dismiss a panel |

## Where your writing lives

The editor saves automatically in IndexedDB. Windows also keeps plain-text JSON backups under `%LOCALAPPDATA%\PeroStudio\Books`, including earlier daily copies in `History`. Use **File → Show backup on disk** to find your current book. The files are unencrypted.

Browser and Windows libraries are independent. Clearing browser data, moving the HTML file or changing profiles can make a browser library unavailable. **Export → Pero book** saves a portable copy with chapters, formatting and images. Back it up on another drive and reopen it with **File → Open file**. Importing creates a new book.

The editor has no analytics or cloud sync. It uses no remote service to open, edit or play music. Browser and operating system features such as spell check follow your own settings.

## Build and test

Use Node.js 24 and npm. From the project root run

```sh
npm ci
npm run build
```

Open `dist/PeroStudio.html`. Run `npm run check` with Google Chrome installed to rebuild and exercise editing, import and export, all soundtracks, wallpaper rendering, autosave and the tour in disposable browser profiles.

For Windows x64, install the .NET 10 SDK and build the HTML first. Then run

```powershell
dotnet publish desktop/Pero.csproj -c Release -o desktop/publish
```

The self-contained executable embeds the HTML. Distribute it with `dist/Notices.txt` and `LICENSE`. A separate build with `-p:Verify=true -o checks/native` runs an isolated WebView2 smoke test when launched. It writes `result.txt` and `music.txt`, then exits.

See [Contributing](CONTRIBUTING.md) and [Credits](docs/credits.md). Pero Studio is released under the [MIT License](LICENSE).
