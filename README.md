<div>

<p align="center">
  <a href="https://noyaadivi.github.io/keeply/"><img src="docs/readme/banner-en.svg" width="100%" alt="Keeply: Receipts and warranty keeper"></a>
</p>

<p align="center"><a href="README.he.md"><img src="docs/readme/lang-he.svg" height="44" alt="לגרסה בעברית"></a></p>

<p align="center">
  <a href="https://noyaadivi.github.io/keeply/"><img src="https://img.shields.io/badge/Live_site-D4EBFB?style=for-the-badge&logo=googlechrome&logoColor=1B2D5C" alt="Live site"></a>
  <a href="#how"><img src="https://img.shields.io/badge/How_it_works-DCF5EC?style=for-the-badge&logo=githubpages&logoColor=22745A" alt="How it works"></a>
  <a href="#run-locally"><img src="https://img.shields.io/badge/Run_it_yourself-EFEBFD?style=for-the-badge&logo=rocket&logoColor=5A4FC0" alt="Run it yourself"></a>
</p>

<p align="center">
  <a href="https://github.com/NoyaAdivi/keeply/deployments"><img src="https://img.shields.io/badge/GitHub_Pages-live-DCF5EC?labelColor=2B7A6E&logo=githubpages&logoColor=white" alt="GitHub Pages"></a>
  <a href="https://github.com/NoyaAdivi/keeply/commits/main"><img src="https://img.shields.io/github/last-commit/NoyaAdivi/keeply?color=D8F0EA&labelColor=2B7A6E" alt="Last commit"></a>
  <a href="https://github.com/NoyaAdivi/keeply/search?l=javascript"><img src="https://img.shields.io/github/languages/top/NoyaAdivi/keeply?color=D8F0EA&labelColor=2B7A6E" alt="Top language"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-FDE8EC?labelColor=2B7A6E" alt="MIT"></a>
</p>

<h3 align="center">Receipts and warranty keeper 🧾</h3>

<p align="center">
  Keeply keeps <b>every receipt in one place</b>.<br>Snap a receipt, and the site <b>reads by itself</b> the store, date and total, works out <b>when the warranty ends</b>,<br>and reminds you before it does, with a notification or <b>in your own calendar</b>.
</p>

<!-- new -->
<p align="center"><a href="https://noyaadivi.github.io/keeply/"><b>✨ New:</b></a> ↩️ Days left to return · 🛠️ A ready message to the store when something breaks · 📊 Spending by category · 📎 Drag, drop and paste receipts</p>

<table align="center">
  <tr>
    <td align="center" width="25%"><a href="app.js"><b>📸 Text recognition</b></a><br><sub>Tesseract, Hebrew and English</sub></td>
    <td align="center" width="25%"><a href="parse.js"><b>🧠 Receipt parsing</b></a><br><sub>store, date, total, warranty</sub></td>
    <td align="center" width="25%"><a href="app.js"><b>📅 Calendar reminder</b></a><br><sub>ICS file or Google</sub></td>
    <td align="center" width="25%"><a href="sw.js"><b>📲 Installable app</b></a><br><sub>works offline too</sub></td>
  </tr>
</table>

<p align="center">
  <a href="https://noyaadivi.github.io/keeply/"><img src="docs/social/keeply-github-en.png" width="100%" alt="Keeply: Receipts and warranty keeper"></a>
</p>

<p align="center">
  <a href="https://noyaadivi.github.io/keeply/"><img src="docs/social/screenshot-en.png" width="100%" alt="Keeply screens, in light and dark mode"></a>
</p>

<a name="what"></a>
<p align="center"><a href="#how"><img src="docs/readme/what-en.svg" width="100%" alt="What is Keeply"></a></p>

<table>
  <tr valign="top">
    <td valign="top" width="33%">
      <p><b>📸 Snap and read</b></p>
      <ul>
        <li><a href="app.js">Phone camera or an existing photo</a></li>
        <li><b>In browser OCR</b> in Hebrew and English</li>
        <li>The photo is shrunk and kept with the receipt</li>
      </ul>
    </td>
    <td valign="top" width="33%">
      <p><b>🧠 Smart parsing</b></p>
      <ul>
        <li>A <a href="parse.js"><b>date</b></a> in any common format</li>
        <li>The <b>total</b> from "Total" lines</li>
        <li>The <b>store name</b> and phrases like "2 year warranty"</li>
        <li>Fixes common OCR mistakes</li>
      </ul>
    </td>
    <td valign="top" width="33%">
      <p><b>🛡️ Warranty</b></p>
      <ul>
        <li>Works out <a href="parse.js"><b>the end date</b></a>, even at month end</li>
        <li>Status: covered, ending soon, expired</li>
        <li>A progress bar per item</li>
        <li><b>Value covered</b> on the home page</li>
      </ul>
    </td>
  </tr>
  <tr valign="top">
    <td valign="top" width="33%">
      <p><b>⏰ Reminders</b></p>
      <ul>
        <li><a href="app.js"><b>7 to 60 days</b></a> before the end</li>
        <li>A browser notification on every visit</li>
        <li>An <b>ICS file</b> with every reminder for your calendar</li>
        <li>A Google Calendar link per item</li>
      </ul>
    </td>
    <td valign="top" width="33%">
      <p><b>💾 Your data</b></p>
      <ul>
        <li>Everything in <a href="app.js"><b>IndexedDB</b></a>, photos included</li>
        <li><b>Backup and restore</b> to a JSON file</li>
        <li>Search and filter by status and category</li>
      </ul>
    </td>
    <td valign="top" width="33%">
      <p><b>♿ Accessible and pastel</b></p>
      <ul>
        <li><a href="noya-kit.js"><b>A draggable accessibility button</b></a> in the site's own soft pastels</li>
        <li><b>Dark mode</b>, Hebrew and English</li>
        <li>Its own <a href="theme.css"><b>paper and stamps design</b></a>: a till-roll menu with a torn edge, receipt cards, ink stamps and a printer that prints a receipt and stamps it "covered". The home page is one long receipt: a narrow centered column, and the stats print out like ticket stubs with punched sides.</li>
        <li>A <b>fixed menu</b> that stays in the same place on every page, with plain buttons for language, dark mode, help and FAQ</li>
        <li><a href="faq.js"><b>A searchable FAQ</b></a></li>
      </ul>
    </td>
  </tr>
</table>

<a name="how"></a>
<p align="center"><a href="#tech-stack"><img src="docs/readme/how-en.svg" width="100%" alt="How it works"></a></p>

</div>

```mermaid
flowchart LR
  N0(["📸 Snap"])
  N1(["🔤 In browser OCR"])
  N2(["🧠 Parse"])
  N3(["✏️ Check and save"])
  N4(["🛡️ End date"])
  N5(["⏰ Reminder"])
  N0 --> N1
  N1 --> N2
  N2 --> N3
  N3 --> N4
  N4 --> N5
  style N0 fill:#D8F0EA,stroke:#2B7A6E,color:#2B7A6E
  style N1 fill:#EFEBFD,stroke:#6F63D0,color:#2B7A6E
  style N2 fill:#DCF5EC,stroke:#2F8F6F,color:#2B7A6E
  style N3 fill:#D8F0EA,stroke:#2B7A6E,color:#2B7A6E
  style N4 fill:#EFEBFD,stroke:#6F63D0,color:#2B7A6E
  style N5 fill:#DCF5EC,stroke:#2F8F6F,color:#2B7A6E
```

<div>

<p align="center"><sub>Text recognition runs inside the browser, and no photo is sent to a server. Parsing: <a href="parse.js">parse.js</a> · The UI: <a href="app.js">app.js</a></sub></p>

<a name="tech-stack"></a>
<p align="center"><a href="#run-locally"><img src="docs/readme/stack-en.svg" width="100%" alt="Tech stack"></a></p>

<p align="center">
<a href="https://noyaadivi.github.io/keeply/"><img src="https://img.shields.io/badge/HTML5-D4EBFB?style=for-the-badge&logo=html5&logoColor=1B2D5C" alt="HTML5"></a>
<a href="https://noyaadivi.github.io/keeply/"><img src="https://img.shields.io/badge/CSS3-D4EBFB?style=for-the-badge&logo=css&logoColor=1B2D5C" alt="CSS3"></a>
<a href="https://noyaadivi.github.io/keeply/"><img src="https://img.shields.io/badge/Vanilla_JS-D4EBFB?style=for-the-badge&logo=javascript&logoColor=1B2D5C" alt="Vanilla JS"></a>
<a href="https://noyaadivi.github.io/keeply/"><img src="https://img.shields.io/badge/Tesseract.js-DCF5EC?style=for-the-badge&logo=tesseract&logoColor=22745A" alt="Tesseract.js"></a>
<a href="https://noyaadivi.github.io/keeply/"><img src="https://img.shields.io/badge/IndexedDB-DCF5EC?style=for-the-badge&logo=googlechrome&logoColor=22745A" alt="IndexedDB"></a>
<a href="https://noyaadivi.github.io/keeply/"><img src="https://img.shields.io/badge/iCalendar-EFEBFD?style=for-the-badge&logo=googlecalendar&logoColor=5A4FC0" alt="iCalendar"></a>
<a href="https://noyaadivi.github.io/keeply/"><img src="https://img.shields.io/badge/PWA-EFEBFD?style=for-the-badge&logo=pwa&logoColor=5A4FC0" alt="PWA"></a>
<a href="https://noyaadivi.github.io/keeply/"><img src="https://img.shields.io/badge/GitHub_Pages-FDE8EC?style=for-the-badge&logo=githubpages&logoColor=B2465E" alt="GitHub Pages"></a>
</p>

<a name="run-locally"></a>
<p align="center"><a href="#contact"><img src="docs/readme/run-en.svg" width="100%" alt="Run it yourself"></a></p>

1. Get the code: click **Code** above and then **Download ZIP**, or `git clone https://github.com/NoyaAdivi/keeply.git`
2. In the folder run any static server, for example `npx serve .` or `python -m http.server`
3. Open the address it prints in the browser, and that's it. No build step and no dependencies.

</div>

<details>
<summary><b>📂 Project structure</b></summary>

```
keeply/
├── index.html            App shell
├── app.js                Home, receipts, reminders, snapping
├── parse.js              Receipt parsing and warranty math
├── styles.css            Shared layout, fixed menu, dark mode
├── app.css               Components of this site
├── theme.css             The site's own design
├── theme.js              The motion of that design
├── core.js               Navigation, sheets, language, toasts
├── noya-kit.js           Draggable accessibility button + dark mode
├── noya-app.js           FAQ, installable app
├── fx.js                 Ripples, sparkles, motion
├── faq.js                The questions and answers
├── sw.js                 Service Worker for offline
├── manifest.webmanifest  Install settings
├── logo.svg              Animated logo
└── docs/                 README graphics
```

</details>

<details>
<summary><b>🙏 Credits</b></summary>

[Tesseract.js](https://tesseract.projectnaptha.com) (Apache 2.0) · Fonts [Rubik](https://fonts.google.com/specimen/Rubik) and [Varela Round](https://fonts.google.com/specimen/Varela+Round) (SIL OFL) · Design based on [Nestly](https://github.com/NoyaAdivi/nestly)
</details>

<div>

<a name="contact"></a>
<p align="center"><a href="https://www.linkedin.com/in/noya-adivi/"><img src="docs/readme/footer-en.svg" width="100%" alt="Built by Noya Adivi"></a></p>

<p align="center">
  <a href="https://noyaadivi.github.io/keeply/"><img src="https://img.shields.io/badge/Open_Keeply-D4EBFB?style=for-the-badge&logo=googlechrome&logoColor=1B2D5C" alt="Open Keeply"></a>
  <a href="https://www.linkedin.com/in/noya-adivi/"><img src="https://img.shields.io/badge/LinkedIn-EFEBFD?style=for-the-badge&logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iIzVBNEZDMCIgZD0iTTIwLjQ1IDIwLjQ1aC0zLjU2di01LjU3YzAtMS4zMy0uMDMtMy4wNC0xLjg1LTMuMDQtMS44NiAwLTIuMTQgMS40NS0yLjE0IDIuOTR2NS42N0g5LjM1VjloMy40MXYxLjU2aC4wNWMuNDgtLjkgMS42NC0xLjg1IDMuMzctMS44NSAzLjYgMCA0LjI3IDIuMzcgNC4yNyA1LjQ2djYuMjh6TTUuMzQgNy40M2EyLjA2IDIuMDYgMCAxIDEgMC00LjEzIDIuMDYgMi4wNiAwIDAgMSAwIDQuMTN6TTcuMTIgMjAuNDVIMy41NlY5aDMuNTZ2MTEuNDV6TTIyLjIyIDBIMS43N0MuNzkgMCAwIC43NyAwIDEuNzN2MjAuNTRDMCAyMy4yMy43OSAyNCAxLjc3IDI0aDIwLjQ1Yy45OCAwIDEuNzgtLjc3IDEuNzgtMS43M1YxLjczQzI0IC43NyAyMy4yIDAgMjIuMjIgMHoiLz48L3N2Zz4=" alt="LinkedIn"></a>
  <a href="https://noyaadivi.github.io/noya-website"><img src="https://img.shields.io/badge/Portfolio-DCF5EC?style=for-the-badge&logo=githubpages&logoColor=22745A" alt="Portfolio"></a>
  <a href="https://github.com/NoyaAdivi"><img src="https://img.shields.io/badge/More_projects-FDE8EC?style=for-the-badge&logo=github&logoColor=B2465E" alt="More projects"></a>
</p>

</div>
