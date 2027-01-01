# Pero Studio

An offline writing studio for novels, short stories and screenplay drafts.

**[Download for Windows](https://github.com/doyleqcdillis194-rgb/pero-studio/releases/download/v1.0.0/PeroStudio-1.0.0-windows-x64.zip)**　·　**[Download for the browser](https://github.com/doyleqcdillis194-rgb/pero-studio/releases/download/v1.0.0/PeroStudio-1.0.0-browser.zip)**　·　[Release notes](https://github.com/doyleqcdillis194-rgb/pero-studio/releases/latest)

![The sample novel in Pero Studio with the chapter list, formatting toolbar and wallpaper controls](docs/editor.webp)

## Why I made Pero

I wanted to write a book. I also wanted opening my draft to feel a little like loading a saved game.

Sometimes I can picture a whole scene before I sit down. Then I open a document, see a blinking cursor on a bright white page, and suddenly all I can think about is how good the first sentence needs to be.

So I built a place where I can start with the mood. If I’m writing a scene by the sea, I can put a lighthouse on the horizon, turn the music down low and watch the first few words appear in soft yellow pixel lettering. Even if all I have is *Why are there blue shoes on the steps?*, I’m already inside the story.

I made Pero for anyone trying to get a novel, a short story or a screenplay out of their head. A single line of dialogue is a perfectly good reason to open the studio.

Some days, knowing I’m a few sentences away from earning a medal for my first page makes it easier to sit down and write. On other days, even a tiny goal feels like pressure. That’s why achievements for writing pages and finishing chapters are off by default. If they help you get going, turn them on under **View → Achievements**. If they start to weigh on you, turn them off there anytime. You’ll keep your medals. Nothing should get in the way of telling your story.

I’ll keep updating Pero. I still put off writing even when I’m excited about a story, and I hope this little studio helps many of you who struggle with that too.

*Just imagine you’re playing a game. What happens next?*

> Achievements are available in the latest source build. The v1.0.0 downloads above don’t include them yet.

## Start writing

Extract the ZIP file, then open the app. No account or internet connection is needed.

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
