# PortArena

A lightweight, responsive catalog of Android game ports. Browse 340 games, explore screenshots and install notes, and find direct download links where available.

![PortArena catalog](screenshots/catalog.png)

## Features

- Search games by title, developer, genre, or language.
- Filter by genre and sort by rating, votes, release date, or name.
- View game descriptions, screenshots, trailers, requirements, install notes, and available files.
- Rate games and leave comments or bug reports in the browser.
- Responsive dark theme built with plain HTML, CSS, and JavaScript—no build step or dependencies.

### Game details

![Call of Duty: Modern Warfare 3 detail page](screenshots/game-detail.png)

## Run locally

The catalog loads `data/games.json` with `fetch`, so serve the project over HTTP rather than opening `index.html` as a `file://` URL.

With Node.js installed, run:

```sh
npx serve .
```

Open the local URL printed by the command. Alternatively, use any static-file server from the project directory.

## Deploy to GitHub Pages

1. Create a GitHub repository and push the contents of this project to it.
2. Open the repository’s **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Choose the branch containing the site and the `/ (root)` folder, then click **Save**.
5. Wait for GitHub Pages to publish, then open the URL shown in the Pages settings.

The site uses relative paths for its CSS, JavaScript, and catalog data, so it works from a GitHub Pages project URL as well as from a custom domain.

## Catalog data and downloads

- `data/games.json` contains the game catalog (about 900 KB).
- Game information, icons, screenshots, and download links are credited to [APKVision.org](https://apkvision.org/ports/).
- Download buttons use a direct file URL when the source provides one. Links that point to a share page or have no extracted direct file URL open the APKVision download page instead.
- Large APK, ISO, ZIP, and archive files are **not** stored in this repository; downloads are provided by their respective source hosts.

## Ratings, comments, and bug reports

Ratings and comments are stored in the visitor’s browser using `localStorage`; they are not shared across visitors or devices. Bug reports are saved as local comments by default. To show an optional GitHub issue link on game pages, set `githubRepo` in `js/common.js` to your `owner/repository` value.

## Project structure

```text
.
├── index.html          # Catalog page
├── game.html           # Game detail page template
├── data/
│   └── games.json      # Static catalog data
├── css/
│   └── style.css       # Responsive site styles
├── js/
│   ├── common.js       # Shared helpers and download handling
│   ├── index.js        # Search, filters, sorting, and catalog rendering
│   └── game.js         # Detail page, gallery, ratings, and comments
└── screenshots/        # README preview images
```

## Credits

Game catalog, artwork, screenshots, and source download links: [APKVision.org](https://apkvision.org/ports/).

Follow for updates on X: [@coretechhq](https://x.com/coretechhq).
