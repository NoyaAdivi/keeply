<div dir="rtl">

<p align="center">
  <a href="https://noyaadivi.github.io/keeply/"><img src="docs/readme/banner-he.svg" width="100%" alt="Keeply: אף קבלה לא הולכת לאיבוד. מצלמים קבלה, האתר קורא אותה, שומר את תאריך האחריות ומזכיר לפני שהיא נגמרת"></a>
</p>

<p align="center"><a href="README.md"><img src="docs/readme/lang-en.svg" height="44" alt="English version"></a></p>

<p align="center">
  <a href="https://noyaadivi.github.io/keeply/"><img src="https://img.shields.io/badge/לפתיחת_Keeply-FBD5E0?style=for-the-badge&logo=googlechrome&logoColor=A03A5C" alt="לפתיחת Keeply"></a>
  <a href="#התחלה-מהירה"><img src="https://img.shields.io/badge/התחלה_מהירה-FFD5C9?style=for-the-badge&logo=rocket&logoColor=A8483A" alt="התחלה מהירה"></a>
  <a href="https://github.com/NoyaAdivi/keeply/archive/refs/heads/main.zip"><img src="https://img.shields.io/badge/הורדת_ZIP-D9F3E7?style=for-the-badge&logo=github&logoColor=1F7350" alt="הורדת ZIP"></a>
  <a href="#איך-זה-עובד"><img src="https://img.shields.io/badge/איך_זה_עובד-DAD5FF?style=for-the-badge&logo=databricks&logoColor=5548C8" alt="איך זה עובד"></a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/NoyaAdivi/keeply?color=DAD5FF&labelColor=5548C8" alt="רישיון"></a>
  <a href="https://github.com/NoyaAdivi/keeply/actions/workflows/tests.yml"><img src="https://img.shields.io/github/actions/workflow/status/NoyaAdivi/keeply/tests.yml?branch=main&label=tests&labelColor=1F7350" alt="בדיקות"></a>
  <a href="https://github.com/NoyaAdivi/keeply/commits/main"><img src="https://img.shields.io/github/last-commit/NoyaAdivi/keeply?color=FFD5C9&labelColor=A8483A" alt="עדכון אחרון"></a>
  <a href="#פרטיות"><img src="https://img.shields.io/badge/data-stays_on_your_device-D9F3E7?labelColor=1F7350" alt="המידע נשאר במכשיר"></a>
  <a href="#טכנולוגיות"><img src="https://img.shields.io/badge/cost-%240-FBD5E0?labelColor=A03A5C" alt="עלות: 0"></a>
</p>

<h3 align="center">המקרר התקלקל 11 חודשים אחרי שקניתם אותו. איפה הקבלה?</h3>

<p align="center">
  Keeply שומר את כל הקבלות והאחריות במקום אחד. מצלמים, Keeply קורא את הקבלה עם OCR,<br>
  מחשב מתי האחריות נגמרת <b>ומזכיר לכם לפני שהיא פגה</b>.<br>
  חינם, בלי הרשמה, והכל נשאר במכשיר שלכם.
</p>

<table align="center">
  <tr>
    <td align="center" width="25%"><a href="#איך-זה-עובד"><b>📸 מצלמים</b></a><br><sub>מצלמה, גלריה, PDF, גרירה או הדבקה</sub></td>
    <td align="center" width="25%"><a href="#איך-זה-עובד"><b>✨ קריאה אוטומטית</b></a><br><sub>OCR בעברית ובאנגלית ממלא את הטופס</sub></td>
    <td align="center" width="25%"><a href="#תזכורות"><b>🔔 תזכורות</b></a><br><sub>התראות בדפדפן ותזכורות ביומן</sub></td>
    <td align="center" width="25%"><a href="#פרטיות"><b>🔒 פרטי</b></a><br><sub>בלי שרת, בלי חשבון, עובד גם בלי אינטרנט</sub></td>
  </tr>
</table>

<p align="center"><img src="docs/images/home-he.png" width="88%" alt="דף הבית של Keeply עם נתונים ואחריות שנגמרת בקרוב"></p>

## תוכן העניינים

[יכולות](#יכולות) · [איך זה עובד](#איך-זה-עובד) · [תזכורות](#תזכורות) · [פרטיות](#פרטיות) · [התחלה מהירה](#התחלה-מהירה) · [טכנולוגיות](#טכנולוגיות) · [מבנה הפרויקט](#מבנה-הפרויקט) · [בדיקות](#בדיקות) · [יוצרת](#יוצרת)

## יכולות

| | |
|---|---|
| 📸 **הוספה בשניות** | מצלמים, בוחרים תמונה או PDF, גוררים או מדביקים עם Ctrl+V. התמונות מוקטנות כדי שהאחסון יישאר קל. |
| ✨ **קורא את הקבלה בשבילכם** | OCR של [Tesseract.js](https://github.com/naptha/tesseract.js) בעברית ובאנגלית מוצא חנות, תאריך, סכום ואפילו "שנתיים אחריות". שדות שמולאו מסומנים כדי שיהיה קל לבדוק. |
| 🛡️ **חישוב אחריות** | בוחרים חצי שנה, שנה, שנתיים, 3 שנים או כל אורך אחר, ותאריך הסיום מחושב לבד (כולל סופי חודש). אפשר גם לקבוע ידנית. |
| 🧾 **ספרייה חכמה** | חיפוש, סינון לפי מצב (בתוקף, נגמרת בקרוב, פגה, ללא) ולפי קטגוריה, ומיון לפי מה שנגמר ראשון. בכל כרטיס יש טבעת התקדמות. |
| 🔔 **תזכורות** | התראות בדפדפן בזמן שבוחרים, בדיקה ברקע כשהאתר מותקן, וייצוא של כל האחריות ליומן בלחיצה (קובץ ics עם התראות). |
| 📤 **שיתוף והורדה** | שיתוף קבלה מהטלפון, הורדת התמונה המקורית, הוספת אחריות אחת ליומן. |
| 💾 **גיבוי ושחזור** | קובץ JSON אחד עם כל הקבלות והתמונות. משחזרים בכל מכשיר. |
| 📲 **אפליקציה להתקנה** | PWA שעובד בלי אינטרנט, עם קיצורי דרך ל"קבלה חדשה" ול"הקבלות שלי". |
| ♿ **נגיש** | תפריט נגישות שאפשר לגרור, מצב כהה, ניווט במקלדת, תוויות לקוראי מסך, עברית ואנגלית. |

<p align="center">
  <img src="docs/images/list-he.png" width="49%" alt="ספריית הקבלות עם סינון וטבעות התקדמות">
  <img src="docs/images/detail-he.png" width="49%" alt="עמוד קבלה עם פרטי האחריות ופעולות">
</p>

## איך זה עובד

```mermaid
flowchart LR
  A[📸 תמונה או PDF] --> B[הקטנת התמונה]
  B --> C[✨ OCR<br>עברית ואנגלית]
  C --> D[ניתוח:<br>חנות, תאריך, סכום, אחריות]
  D --> E[בודקים ושומרים]
  E --> F[(IndexedDB<br>במכשיר שלכם)]
  F --> G[🔔 התראות]
  F --> H[📅 יומן]
  F --> I[💾 גיבוי]
```

1. **מצלמים.** התמונה מוקטנת בדפדפן ונשמרת כ JPEG.
2. **קוראים.** ה OCR רץ במכשיר. המנתח ([`static/parse.js`](static/parse.js)) מבין תאריכים בסדר הישראלי, מתקן טעויות נפוצות כמו `O` במקום `0`, מחפש `סה"כ` או `Total` ומזהה ביטויים כמו `שנתיים אחריות` או `12 months warranty`.
3. **מזכירים.** לכל קבלה יש מצב ותאריך תזכורת. [`static/reminders.js`](static/reminders.js) מחליט מה צריך להזכיר, ואותו קוד רץ גם בדף וגם ב service worker.

## תזכורות

<p align="center"><img src="docs/images/reminders-dark-he.png" width="80%" alt="עמוד התזכורות במצב כהה"></p>

Keeply הוא אתר סטטי בלי שרת, ולכן הוא משתמש בכל דרך תזכורת שהדפדפן מציע:

| דרך | מתי היא פועלת |
|---|---|
| 🔔 בדיקה בדף | בכל פעם שפותחים את Keeply, ובכל שעה כשהוא פתוח |
| 🌙 בדיקה ברקע | כש Keeply מותקן כאפליקציה בכרום או באדג׳ ([Periodic Background Sync](https://developer.mozilla.org/docs/Web/API/Web_Periodic_Background_Synchronization_API)) |
| 📅 יומן | תמיד. מייצאים אחריות אחת או את כולן ליומן גוגל, אאוטלוק או אייפון, עם התראה לפני תאריך הסיום |

## פרטיות

- הקבלות, התמונות והתזכורות נשמרות רק בדפדפן שלכם ([IndexedDB](https://developer.mozilla.org/docs/Web/API/IndexedDB_API)).
- אין שרת, אין חשבון ואין מעקב. גם ה OCR רץ במכשיר.
- אפשר לבקש מהדפדפן להגן על האחסון ממחיקה אוטומטית, ולהוריד גיבוי מתי שרוצים.

## התחלה מהירה

**להשתמש:** פותחים את [noyaadivi.github.io/keeply](https://noyaadivi.github.io/keeply/) בטלפון או במחשב. לוחצים "נסו עם דוגמאות" כדי לראות אותו מלא בנתונים.

**להריץ אצלכם:**

```bash
git clone https://github.com/NoyaAdivi/keeply.git
cd keeply
python -m http.server 8000
```

ואז פותחים `http://localhost:8000`. כל שרת סטטי מתאים. אפשר גם לפתוח את `index.html` ישירות, אבל התראות ומצב בלי אינטרנט צריכים `http`.

## טכנולוגיות

| חלק | בחירה |
|---|---|
| ממשק | HTML, CSS ו JavaScript נקיים. בלי build ובלי framework |
| OCR | [Tesseract.js 5](https://github.com/naptha/tesseract.js) עם מודלים לעברית ואנגלית, נטען רק כשצריך |
| אחסון | IndexedDB לקבלות ולתמונות, localStorage להגדרות |
| אופליין ותזכורות | Service worker, Notifications API, Periodic Background Sync, ייצוא iCalendar |
| עיצוב | פלטת פסטל, גופנים Fredoka ו Rubik, קונפטי, אפקט גלים, הטיית כרטיסים בתלת ממד ומעבר עגול למצב כהה |
| אחסון האתר | GitHub Pages, בעלות 0 |

## מבנה הפרויקט

```
keeply/
├── index.html              # מעטפת האתר, כותרת, תחתית ותפריט נגישות
├── sw.js                   # מטמון אופליין, תזכורות ברקע ולחיצה על התראה
├── static/
│   ├── app.js              # ניתוב וכל העמודים: בית, הוספה, רשימה, קבלה, תזכורות, גיבוי
│   ├── parse.js            # ניתוח טקסט ה OCR וחישובי תאריכים (עם בדיקות)
│   ├── reminders.js        # אילו תזכורות צריך לשלוח, משותף עם ה service worker
│   ├── db.js               # עטיפה קטנה ל IndexedDB
│   ├── demo.js             # מצייר קבלות לדוגמה על canvas
│   ├── a11y.js             # מצב כהה ותפריט נגישות שאפשר לגרור
│   ├── motion.js           # מעברי עמודים, הופעה בגלילה, גלים, הטיה וקונפטי
│   ├── style.css
│   ├── logo.svg
│   └── manifest.webmanifest
├── tests/parse.test.js     # node --test
└── docs/                   # תמונות ל README
```

## בדיקות

```bash
node --test
```

הבדיקות מכסות קבלות בעברית ובאנגלית, תיקון טעויות OCR, תאריכים עתידיים, ביטויי אחריות, חישוב סופי חודש וכל מצבי האחריות. הן רצות בכל push עם [GitHub Actions](https://github.com/NoyaAdivi/keeply/actions/workflows/tests.yml).

<p align="center"><img src="docs/images/mobile-he.png" width="300" alt="Keeply בטלפון"></p>

## יוצרת

נבנה על ידי **נויה אדיבי**, סטודנטית למדעי המחשב ב HIT.

<p>
  <a href="https://www.linkedin.com/in/noya-adivi"><img src="https://img.shields.io/badge/LinkedIn-Noya_Adivi-DAD5FF?style=for-the-badge&logo=linkedin&logoColor=5548C8" alt="LinkedIn"></a>
  <a href="https://github.com/NoyaAdivi"><img src="https://img.shields.io/badge/GitHub-NoyaAdivi-FFD5C9?style=for-the-badge&logo=github&logoColor=A8483A" alt="GitHub"></a>
</p>

מופץ תחת [רישיון MIT](LICENSE).

</div>
