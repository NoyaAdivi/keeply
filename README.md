<p align="center">
  <a href="https://noyaadivi.github.io/keeply/"><img src="docs/readme/banner-en.svg" width="100%" alt="Keeply: never lose a receipt again. Snap a receipt, Keeply reads it, keeps the warranty date and reminds you before it ends"></a>
</p>

<p align="center"><a href="README.he.md"><img src="docs/readme/lang-he.svg" height="44" alt="לגרסה בעברית"></a></p>

<p align="center">
  <a href="https://noyaadivi.github.io/keeply/"><img src="https://img.shields.io/badge/Open_Keeply-FBD5E0?style=for-the-badge&logo=googlechrome&logoColor=A03A5C" alt="Open Keeply"></a>
  <a href="#quick-start"><img src="https://img.shields.io/badge/Quick_start-FFD5C9?style=for-the-badge&logo=rocket&logoColor=A8483A" alt="Quick start"></a>
  <a href="https://github.com/NoyaAdivi/keeply/archive/refs/heads/main.zip"><img src="https://img.shields.io/badge/Download_ZIP-D9F3E7?style=for-the-badge&logo=github&logoColor=1F7350" alt="Download ZIP"></a>
  <a href="#how-it-works"><img src="https://img.shields.io/badge/How_it_works-DAD5FF?style=for-the-badge&logo=databricks&logoColor=5548C8" alt="How it works"></a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/NoyaAdivi/keeply?color=DAD5FF&labelColor=5548C8" alt="License"></a>
  <a href="https://github.com/NoyaAdivi/keeply/actions/workflows/tests.yml"><img src="https://img.shields.io/github/actions/workflow/status/NoyaAdivi/keeply/tests.yml?branch=main&label=tests&labelColor=1F7350" alt="Tests"></a>
  <a href="https://github.com/NoyaAdivi/keeply/commits/main"><img src="https://img.shields.io/github/last-commit/NoyaAdivi/keeply?color=FFD5C9&labelColor=A8483A" alt="Last commit"></a>
  <a href="#privacy"><img src="https://img.shields.io/badge/data-stays_on_your_device-D9F3E7?labelColor=1F7350" alt="Data stays on your device"></a>
  <a href="#tech-stack"><img src="https://img.shields.io/badge/cost-%240-FBD5E0?labelColor=A03A5C" alt="Cost: $0"></a>
</p>

<h3 align="center">The fridge broke 11 months after you bought it. Where is the receipt?</h3>

<p align="center">
  Keeply keeps every receipt and warranty in one place. Snap a photo, Keeply reads it with OCR,<br>
  works out when the warranty ends and <b>reminds you before it runs out</b>.<br>
  Free, no sign up, and everything stays on your own device.
</p>

<table align="center">
  <tr>
    <td align="center" width="25%"><a href="#how-it-works"><b>📸 Snap</b></a><br><sub>Camera, gallery, PDF, drag and drop or paste</sub></td>
    <td align="center" width="25%"><a href="#how-it-works"><b>✨ Auto read</b></a><br><sub>Hebrew and English OCR fills the form</sub></td>
    <td align="center" width="25%"><a href="#reminders"><b>🔔 Reminders</b></a><br><sub>Browser notifications and calendar alerts</sub></td>
    <td align="center" width="25%"><a href="#privacy"><b>🔒 Private</b></a><br><sub>No server, no account, works offline</sub></td>
  </tr>
</table>

<p align="center"><img src="docs/images/home-en.png" width="88%" alt="Keeply home page with stats and a warranty that ends soon"></p>

## Table of contents

[Features](#features) · [How it works](#how-it-works) · [Reminders](#reminders) · [Privacy](#privacy) · [Quick start](#quick-start) · [Tech stack](#tech-stack) · [Project structure](#project-structure) · [Tests](#tests) · [Author](#author)

## Features

| | |
|---|---|
| 📸 **Add in seconds** | Take a photo, pick an image or PDF, drag it in or paste it with Ctrl+V. Images are shrunk so storage stays light. |
| ✨ **Reads the receipt for you** | [Tesseract.js](https://github.com/naptha/tesseract.js) OCR in Hebrew and English finds the store, date, total and even "2 year warranty". Filled fields glow so you can check them. |
| 🛡️ **Warranty math** | Pick 6 months, 1, 2 or 3 years or any custom length, and the end date is calculated (end of month safe). You can also set it by hand. |
| 🧾 **Smart library** | Search, filter by status (active, ending soon, expired, none) and category, sort by what ends first. Every card has a live progress ring. |
| 🔔 **Reminders** | Browser notifications at the time you choose, background checks when installed, and one click export of every warranty to your calendar (.ics with alerts). |
| 📤 **Share and download** | Share a receipt from your phone, download the original image, add a single warranty to your calendar. |
| 💾 **Backup and restore** | One JSON file with all receipts and images. Restore on any device. |
| 📲 **Installable app** | A PWA that works offline, with shortcuts to "New receipt" and "My receipts". |
| ♿ **Accessible** | A draggable accessibility menu, dark mode, keyboard navigation, screen reader labels, Hebrew and English. |

<p align="center">
  <img src="docs/images/list-en.png" width="49%" alt="Receipts library with filters and progress rings">
  <img src="docs/images/detail-en.png" width="49%" alt="A receipt page with warranty details and actions">
</p>

## How it works

```mermaid
flowchart LR
  A[📸 Photo or PDF] --> B[Shrink image]
  B --> C[✨ Tesseract OCR<br>Hebrew + English]
  C --> D[Parser:<br>store, date, total, warranty]
  D --> E[You check and save]
  E --> F[(IndexedDB<br>on your device)]
  F --> G[🔔 Notifications]
  F --> H[📅 Calendar .ics]
  F --> I[💾 Backup file]
```

1. **Snap.** The image is resized in the browser and kept as a JPEG.
2. **Read.** OCR runs on your device. The parser ([`static/parse.js`](static/parse.js)) understands Israeli date order, fixes common OCR mix ups like `O` instead of `0`, looks for `סה"כ` or `Total` and reads warranty phrases such as `שנתיים אחריות` or `12 months warranty`.
3. **Remind.** Every receipt gets a status and a reminder date. [`static/reminders.js`](static/reminders.js) decides what is due, and the same code runs in the page and in the service worker.

## Reminders

<p align="center"><img src="docs/images/reminders-dark-en.png" width="80%" alt="Reminders page in dark mode"></p>

Keeply is a static site with no server, so it uses every reminder path a browser offers:

| Path | When it fires |
|---|---|
| 🔔 In page check | Every time you open Keeply, and every hour while it is open |
| 🌙 Background check | When Keeply is installed as an app in Chrome or Edge ([Periodic Background Sync](https://developer.mozilla.org/docs/Web/API/Web_Periodic_Background_Synchronization_API)) |
| 📅 Calendar | Always. Export one warranty or all of them to Google, Outlook or iPhone calendar, with an alert before the end date |

## Privacy

- Receipts, images and reminders are saved only in your browser ([IndexedDB](https://developer.mozilla.org/docs/Web/API/IndexedDB_API)).
- There is no server, no account and no analytics. OCR runs on your device.
- You can ask the browser to protect your storage from automatic clearing, and download a backup any time.

## Quick start

**Use it:** open [noyaadivi.github.io/keeply](https://noyaadivi.github.io/keeply/) on your phone or computer. Tap "Try with examples" to see it full of data.

**Run it locally:**

```bash
git clone https://github.com/NoyaAdivi/keeply.git
cd keeply
python -m http.server 8000
```

Then open `http://localhost:8000`. Any static server works. Opening `index.html` directly also works, but notifications and offline mode need `http`.

## Tech stack

| Part | Choice |
|---|---|
| UI | Vanilla HTML, CSS and JavaScript. No build step, no framework |
| OCR | [Tesseract.js 5](https://github.com/naptha/tesseract.js) with Hebrew and English models, loaded on demand |
| Storage | IndexedDB for receipts and images, localStorage for settings |
| Offline and reminders | Service worker, Notifications API, Periodic Background Sync, iCalendar export |
| Design | Pastel palette, Fredoka and Rubik fonts, confetti, ripples, 3D card tilt and a circle reveal for dark mode |
| Hosting | GitHub Pages, cost $0 |

## Project structure

```
keeply/
├── index.html              # app shell, header, footer, accessibility menu
├── sw.js                   # offline cache, background reminders, notification clicks
├── static/
│   ├── app.js              # router and all pages: home, add, list, receipt, reminders, backup
│   ├── parse.js            # OCR text parser and warranty date math (tested)
│   ├── reminders.js        # which reminders are due, shared with the service worker
│   ├── db.js               # small IndexedDB wrapper
│   ├── demo.js             # draws example receipts on a canvas
│   ├── a11y.js             # dark mode and the draggable accessibility menu
│   ├── motion.js           # page transitions, reveal, ripples, tilt, confetti
│   ├── style.css
│   ├── logo.svg
│   └── manifest.webmanifest
├── tests/parse.test.js     # node --test
└── docs/                   # README images
```

## Tests

```bash
node --test
```

The tests cover Hebrew and English receipts, OCR digit fixes, future dates, warranty phrases, end of month math and every warranty status. They run on every push with [GitHub Actions](https://github.com/NoyaAdivi/keeply/actions/workflows/tests.yml).

<p align="center"><img src="docs/images/mobile-en.png" width="300" alt="Keeply on a phone"></p>

## Author

Built by **Noya Adivi**, Computer Science student at HIT.

<p>
  <a href="https://www.linkedin.com/in/noya-adivi"><img src="https://img.shields.io/badge/LinkedIn-Noya_Adivi-DAD5FF?style=for-the-badge&logo=linkedin&logoColor=5548C8" alt="LinkedIn"></a>
  <a href="https://github.com/NoyaAdivi"><img src="https://img.shields.io/badge/GitHub-NoyaAdivi-FFD5C9?style=for-the-badge&logo=github&logoColor=A8483A" alt="GitHub"></a>
</p>

Released under the [MIT License](LICENSE).
