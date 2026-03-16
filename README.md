# 💰 מנהל הוצאות

פרויקט ניהול הוצאות אישיות בנוי עם HTML, CSS ו-TypeScript.

## מבנה הקבצים

```
expense-manager/
├── index.html          ← דף הבית
├── filters.html        ← דף הפילטרים
├── charts.html         ← דף גרפים ודוחות
├── about.html          ← דף אודות
├── tsconfig.json       ← הגדרות TypeScript
├── css/
│   └── style.css       ← עיצוב
├── ts/                 ← קוד מקור TypeScript (לא מגיע לדפדפן)
│   ├── types.ts
│   ├── storage.ts
│   ├── main.ts
│   ├── filters.ts
│   └── charts.ts
├── js/                 ← JS שנוצר אוטומטית מ-tsc (מגיע לדפדפן)
│   ├── types.js
│   ├── storage.js
│   ├── main.js
│   ├── filters.js
│   └── charts.js
└── assets/
    └── profile.jpg     ← תמונת פרופיל
```

## 🛠️ הוראות הפעלה ב-VS Code

### שלב 1 — התקנת TypeScript (פעם אחת בלבד)
```bash
npm install -g typescript
```

### שלב 2 — קימפול TypeScript ל-JavaScript
```bash
cd expense-manager
tsc
```

הפקודה `tsc` תקרא את `tsconfig.json` ותיצור אוטומטית את תיקיית `js/` עם כל קבצי ה-JS.

### שלב 3 — הרצה עם Live Server
- פתח VS Code
- התקן את התוסף **Live Server** (אם אין)
- לחץ קליק ימני על `index.html`
- בחר **"Open with Live Server"**

### שלב 4 — מצב פיתוח (watch)
כדי ש-TypeScript יקמפל אוטומטית בכל שמירה:
```bash
tsc --watch
```

## טכנולוגיות
- **HTML5** — מבנה
- **CSS3** — עיצוב dark theme מותאם אישית
- **TypeScript** — לוגיקה + type safety
- **Chart.js** — גרפים
- **jsPDF** — ייצוא PDF
- **LocalStorage** — שמירת נתונים
