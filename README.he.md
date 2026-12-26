<div dir="rtl">

<p align="center">
  <a href="https://noyaadivi.github.io/keeply/"><img src="docs/readme/banner-he.svg" width="100%" alt="Keeply: שומר קבלות ואחריות"></a>
</p>

<p align="center"><a href="README.md"><img src="docs/readme/lang-en.svg" height="44" alt="Read in English"></a></p>

<p align="center">
  <a href="https://noyaadivi.github.io/keeply/"><img src="https://img.shields.io/badge/%D7%9C%D7%90%D7%AA%D7%A8_%D7%94%D7%97%D7%99-D4EBFB?style=for-the-badge&logo=googlechrome&logoColor=1B2D5C" alt="לאתר החי"></a>
  <a href="#how"><img src="https://img.shields.io/badge/%D7%90%D7%99%D7%9A_%D7%96%D7%94_%D7%A2%D7%95%D7%91%D7%93-DCF5EC?style=for-the-badge&logo=githubpages&logoColor=22745A" alt="איך זה עובד"></a>
  <a href="#run-locally"><img src="https://img.shields.io/badge/%D7%9C%D7%94%D7%A8%D7%99%D7%A5_%D7%91%D7%A2%D7%A6%D7%9E%D7%9A-EFEBFD?style=for-the-badge&logo=rocket&logoColor=5A4FC0" alt="להריץ בעצמך"></a>
</p>

<p align="center">
  <a href="https://github.com/NoyaAdivi/keeply/deployments"><img src="https://img.shields.io/badge/GitHub_Pages-live-DCF5EC?labelColor=2B7A6E&logo=githubpages&logoColor=white" alt="GitHub Pages"></a>
  <a href="https://github.com/NoyaAdivi/keeply/commits/main"><img src="https://img.shields.io/github/last-commit/NoyaAdivi/keeply?color=D8F0EA&labelColor=2B7A6E" alt="עדכון אחרון"></a>
  <a href="https://github.com/NoyaAdivi/keeply/search?l=javascript"><img src="https://img.shields.io/github/languages/top/NoyaAdivi/keeply?color=D8F0EA&labelColor=2B7A6E" alt="שפה עיקרית"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-FDE8EC?labelColor=2B7A6E" alt="MIT"></a>
</p>

<h3 align="center">שומר קבלות ואחריות 🧾</h3>

<p align="center">
  Keeply שומר <b>את כל הקבלות במקום אחד</b>.<br>מצלמים קבלה, והאתר <b>קורא לבד</b> את החנות, התאריך והסכום, מחשב <b>מתי האחריות נגמרת</b>,<br>ומזכיר לפני שהיא נגמרת, בהתראה או <b>ביומן שלך</b>.
</p>

<!-- new -->
<p align="center"><a href="https://noyaadivi.github.io/keeply/"><b>✨ חדש:</b></a> ↩️ כמה ימים נשארו להחזרה · 🛠️ הודעה מוכנה לחנות כשמשהו מתקלקל · 📊 הוצאות לפי קטגוריה · 📎 גרירה והדבקה של קבלות</p>

<table align="center" dir="rtl">
  <tr>
    <td align="center" width="25%"><a href="app.js"><b>📸 זיהוי טקסט</b></a><br><sub>Tesseract, עברית ואנגלית</sub></td>
    <td align="center" width="25%"><a href="parse.js"><b>🧠 פענוח קבלה</b></a><br><sub>חנות, תאריך, סכום, אחריות</sub></td>
    <td align="center" width="25%"><a href="app.js"><b>📅 תזכורת ביומן</b></a><br><sub>קובץ ICS או גוגל</sub></td>
    <td align="center" width="25%"><a href="sw.js"><b>📲 אפליקציה להתקנה</b></a><br><sub>עובדת גם בלי אינטרנט</sub></td>
  </tr>
</table>

<p align="center">
  <a href="https://noyaadivi.github.io/keeply/"><img src="docs/social/keeply-github-he.png" width="100%" alt="Keeply: שומר קבלות ואחריות"></a>
</p>

<p align="center">
  <a href="https://noyaadivi.github.io/keeply/"><img src="docs/social/screenshot-he.png" width="100%" alt="המסכים של Keeply, במצב בהיר וכהה"></a>
</p>

<a name="what"></a>
<p align="center"><a href="#how"><img src="docs/readme/what-he.svg" width="100%" alt="מה זה Keeply"></a></p>

<table dir="rtl">
  <tr valign="top">
    <td valign="top" width="33%" dir="rtl">
      <p><b>📸 צילום וזיהוי</b></p>
      <ul>
        <li><a href="app.js">מצלמה בטלפון או תמונה קיימת</a></li>
        <li><b>OCR בדפדפן</b> בעברית ובאנגלית</li>
        <li>התמונה מוקטנת ונשמרת עם הקבלה</li>
      </ul>
    </td>
    <td valign="top" width="33%" dir="rtl">
      <p><b>🧠 פענוח חכם</b></p>
      <ul>
        <li><a href="parse.js"><b>תאריך</b></a> בכל פורמט נפוץ</li>
        <li><b>סכום כולל</b> לפי שורות "סה״כ"</li>
        <li><b>שם החנות</b> והאם כתוב "אחריות לשנתיים"</li>
        <li>תיקון של טעויות OCR נפוצות</li>
      </ul>
    </td>
    <td valign="top" width="33%" dir="rtl">
      <p><b>🛡️ אחריות</b></p>
      <ul>
        <li>חישוב <a href="parse.js"><b>תאריך הסוף</b></a>, גם בסוף חודש</li>
        <li>סטטוס: באחריות, נגמרת בקרוב, פגה</li>
        <li>פס התקדמות לכל מוצר</li>
        <li><b>שווי מוגן</b> בדף הבית</li>
      </ul>
    </td>
  </tr>
  <tr valign="top">
    <td valign="top" width="33%" dir="rtl">
      <p><b>⏰ תזכורות</b></p>
      <ul>
        <li><a href="app.js"><b>7 עד 60 יום</b></a> לפני הסוף</li>
        <li>התראת דפדפן בכל כניסה</li>
        <li><b>קובץ ICS</b> עם כל התזכורות ליומן</li>
        <li>קישור ליומן גוגל לכל מוצר</li>
      </ul>
    </td>
    <td valign="top" width="33%" dir="rtl">
      <p><b>💾 הנתונים שלך</b></p>
      <ul>
        <li>הכל ב־<a href="app.js"><b>IndexedDB</b></a>, כולל התמונות</li>
        <li><b>גיבוי ושחזור</b> לקובץ JSON</li>
        <li>חיפוש וסינון לפי סטטוס וקטגוריה</li>
      </ul>
    </td>
    <td valign="top" width="33%" dir="rtl">
      <p><b>♿ נגיש ופסטלי</b></p>
      <ul>
        <li><a href="noya-kit.js"><b>כפתור נגישות שאפשר להזיז</b></a> בצבעים הפסטליים של האתר</li>
        <li><b>מצב כהה</b>, עברית ואנגלית</li>
        <li><a href="theme.css"><b>עיצוב נייר וחותמות</b></a> משלו: תפריט כמו גליל קופה עם קצה קרוע, כרטיסים כמו קבלות, חותמות דיו ומדפסת שמדפיסה קבלה ומחתימה "באחריות". דף הבית הוא קבלה ארוכה אחת: טור צר במרכז, והמספרים מודפסים כמו ספחי כרטיס עם חורים בצדדים.</li>
        <li><b>תפריט קבוע</b> שנשאר באותו מקום בכל עמוד, עם כפתורים פשוטים לשפה, מצב כהה, עזרה ושאלות נפוצות</li>
        <li><a href="faq.js"><b>שאלות נפוצות עם חיפוש</b></a></li>
      </ul>
    </td>
  </tr>
</table>

<a name="how"></a>
<p align="center"><a href="#tech-stack"><img src="docs/readme/how-he.svg" width="100%" alt="איך זה עובד"></a></p>

</div>

```mermaid
flowchart RL
  N0(["📸 צילום"])
  N1(["🔤 OCR בדפדפן"])
  N2(["🧠 פענוח"])
  N3(["✏️ בדיקה ושמירה"])
  N4(["🛡️ תאריך סוף"])
  N5(["⏰ תזכורת"])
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

<div dir="rtl">

<p align="center"><sub>זיהוי הטקסט רץ בתוך הדפדפן, ושום תמונה לא נשלחת לשרת. הפענוח: <a href="parse.js">parse.js</a> · הממשק: <a href="app.js">app.js</a></sub></p>

<a name="tech-stack"></a>
<p align="center"><a href="#run-locally"><img src="docs/readme/stack-he.svg" width="100%" alt="טכנולוגיות"></a></p>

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
<p align="center"><a href="#contact"><img src="docs/readme/run-he.svg" width="100%" alt="להריץ בעצמך"></a></p>

1. מורידים את הקוד: לוחצים למעלה על **Code** ואז **Download ZIP**, או `git clone https://github.com/NoyaAdivi/keeply.git`
2. בתיקייה מריצים שרת סטטי כלשהו, למשל `npx serve .` או `python -m http.server`
3. פותחים בדפדפן את הכתובת שמופיעה, וזהו. אין שלב בנייה ואין תלויות.

</div>

<details dir="rtl">
<summary><b>📂 מבנה הפרויקט</b></summary>

```
keeply/
├── index.html            מעטפת האתר
├── app.js                בית, קבלות, תזכורות, צילום
├── parse.js              פענוח קבלה וחישובי אחריות
├── styles.css            מבנה משותף, תפריט קבוע, מצב כהה
├── app.css               רכיבים של האתר הזה
├── theme.css             העיצוב הייחודי של האתר
├── theme.js              האנימציות של העיצוב
├── core.js               ניווט, חלונות, שפה, הודעות
├── noya-kit.js           כפתור נגישות שאפשר להזיז + מצב כהה
├── noya-app.js           שאלות נפוצות, התקנה כאפליקציה
├── fx.js                 אדוות, נצנצים, תנועה
├── faq.js                השאלות והתשובות
├── sw.js                 Service Worker לעבודה אופליין
├── manifest.webmanifest  הגדרות התקנה
├── logo.svg              לוגו מונפש
└── docs/                 גרפיקה ל־README
```

</details>

<details dir="rtl">
<summary><b>🙏 קרדיטים</b></summary>

[Tesseract.js](https://tesseract.projectnaptha.com) (Apache 2.0) · גופנים [Rubik](https://fonts.google.com/specimen/Rubik) ו־[Varela Round](https://fonts.google.com/specimen/Varela+Round) (SIL OFL) · העיצוב מבוסס על [Nestly](https://github.com/NoyaAdivi/nestly)
</details>

<div dir="rtl">

<a name="contact"></a>
<p align="center"><a href="https://www.linkedin.com/in/noya-adivi/"><img src="docs/readme/footer-he.svg" width="100%" alt="נבנה על ידי נויה אדיבי"></a></p>

<p align="center">
  <a href="https://noyaadivi.github.io/keeply/"><img src="https://img.shields.io/badge/%D7%9C%D7%A4%D7%AA%D7%95%D7%97_%D7%90%D7%AA_Keeply-D4EBFB?style=for-the-badge&logo=googlechrome&logoColor=1B2D5C" alt="לפתוח את Keeply"></a>
  <a href="https://www.linkedin.com/in/noya-adivi/"><img src="https://img.shields.io/badge/%D7%9C%D7%99%D7%A0%D7%A7%D7%93%D7%90%D7%99%D7%9F-EFEBFD?style=for-the-badge&logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iIzVBNEZDMCIgZD0iTTIwLjQ1IDIwLjQ1aC0zLjU2di01LjU3YzAtMS4zMy0uMDMtMy4wNC0xLjg1LTMuMDQtMS44NiAwLTIuMTQgMS40NS0yLjE0IDIuOTR2NS42N0g5LjM1VjloMy40MXYxLjU2aC4wNWMuNDgtLjkgMS42NC0xLjg1IDMuMzctMS44NSAzLjYgMCA0LjI3IDIuMzcgNC4yNyA1LjQ2djYuMjh6TTUuMzQgNy40M2EyLjA2IDIuMDYgMCAxIDEgMC00LjEzIDIuMDYgMi4wNiAwIDAgMSAwIDQuMTN6TTcuMTIgMjAuNDVIMy41NlY5aDMuNTZ2MTEuNDV6TTIyLjIyIDBIMS43N0MuNzkgMCAwIC43NyAwIDEuNzN2MjAuNTRDMCAyMy4yMy43OSAyNCAxLjc3IDI0aDIwLjQ1Yy45OCAwIDEuNzgtLjc3IDEuNzgtMS43M1YxLjczQzI0IC43NyAyMy4yIDAgMjIuMjIgMHoiLz48L3N2Zz4=" alt="לינקדאין"></a>
  <a href="https://noyaadivi.github.io/noya-website"><img src="https://img.shields.io/badge/%D7%A4%D7%95%D7%A8%D7%98%D7%A4%D7%95%D7%9C%D7%99%D7%95-DCF5EC?style=for-the-badge&logo=githubpages&logoColor=22745A" alt="פורטפוליו"></a>
  <a href="https://github.com/NoyaAdivi"><img src="https://img.shields.io/badge/%D7%A2%D7%95%D7%93_%D7%A4%D7%A8%D7%95%D7%99%D7%A7%D7%98%D7%99%D7%9D-FDE8EC?style=for-the-badge&logo=github&logoColor=B2465E" alt="עוד פרויקטים"></a>
</p>

</div>
