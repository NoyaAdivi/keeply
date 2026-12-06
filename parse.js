// Keeply receipt helpers: read store, date, total and warranty hints from OCR text, and do warranty date math.
// Works in the browser (window.KeeplyParse) and in Node for the tests (module.exports).
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.KeeplyParse = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const fromIso = (s) => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };

  // OCR often reads 0 as O and 1 as l or I inside numbers; fix them next to digits (used only for finding numbers)
  // written without lookbehind so it also runs on iPhones before iOS 16.4
  const isD = (c) => c >= '0' && c <= '9';
  const cleanDigits = (t) => t
    .replace(/[Oo]/g, (m, i, s) => (isD(s[i - 1]) || isD(s[i + 1]) ? '0' : m))
    .replace(/[lI|]/g, (m, i, s) => (isD(s[i - 1]) && isD(s[i + 1]) ? '1' : m));

  function validDate(y, m, d) {
    if (y < 100) y += 2000;
    if (m < 1 || m > 12 || d < 1 || d > 31 || y < 2000 || y > 2100) return null;
    const dt = new Date(y, m - 1, d);
    return dt.getMonth() === m - 1 ? dt : null;
  }

  function findDate(text, today = new Date()) {
    const t = cleanDigits(text);
    const found = [];
    // 2026-03-14 or 2026/03/14
    for (const m of t.matchAll(/\b(20\d{2})[-/.](\d{1,2})[-/.](\d{1,2})\b/g)) {
      const d = validDate(+m[1], +m[2], +m[3]); if (d) found.push(d);
    }
    // 14/03/2026, 14.03.26, 14-3-2026 (Israeli order: day first)
    for (const m of t.matchAll(/\b(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{2}|\d{4})\b/g)) {
      const d = validDate(+m[3], +m[2], +m[1]); if (d) found.push(d);
    }
    // a receipt date is never in the future; prefer the latest date that is not
    const ok = found.filter((d) => d <= today);
    if (!ok.length) return null;
    ok.sort((a, b) => b - a);
    return iso(ok[0]);
  }

  const toNum = (s) => {
    s = s.replace(/\s/g, '');
    if (/,\d{2}$/.test(s) && !/\.\d/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
    else s = s.replace(/,/g, '');
    const n = parseFloat(s);
    return Number.isFinite(n) ? n : null;
  };

  function findTotal(text) {
    const lines = cleanDigits(text).split(/\r?\n/);
    const NUM = /(\d{1,3}(?:[,\s]\d{3})*(?:[.,]\d{1,2})|\d+(?:[.,]\d{1,2})?)/g;
    const KEY = /(סה["״']?כ|סך הכל|סה"כ לתשלום|לתשלום|total|amount due|grand total|sum)/i;
    for (let i = lines.length - 1; i >= 0; i--) {
      if (!KEY.test(lines[i])) continue;
      const nums = [...lines[i].matchAll(NUM)].map((m) => toNum(m[1])).filter((n) => n !== null && n > 0);
      if (nums.length) return Math.max(...nums);
      const next = lines[i + 1] && [...lines[i + 1].matchAll(NUM)].map((m) => toNum(m[1])).filter((n) => n > 0);
      if (next && next.length) return Math.max(...next);
    }
    // fallback: the biggest amount written with agorot / cents
    const all = [...cleanDigits(text).matchAll(/\b\d{1,6}[.,]\d{2}\b/g)].map((m) => toNum(m[0])).filter((n) => n && n < 1e6);
    return all.length ? Math.max(...all) : null;
  }

  function findStore(text) {
    const SKIP = /(קבלה|חשבונית|receipt|invoice|tax|מס|עוסק|ע\.מ|ח\.פ|טל|tel|phone|www|http|\d{5,}|תאריך|date)/i;
    for (const raw of text.split(/\r?\n/).slice(0, 8)) {
      const line = raw.replace(/[^\p{L}\p{N}\s&'".-]/gu, '').trim();
      if (line.length >= 2 && line.length <= 40 && /\p{L}{2,}/u.test(line) && !SKIP.test(line)) return line;
    }
    return '';
  }

  function findWarrantyMonths(text) {
    const t = text.toLowerCase();
    let m = t.match(/(\d{1,2})\s*(?:חודשי|חודשים|חודש)\s*אחריות|אחריות[^\n\d]{0,20}(\d{1,2})\s*(?:חודשים|חודש)/);
    if (m) return +(m[1] || m[2]);
    m = t.match(/(\d)\s*(?:שנות|שנים|שנה)\s*אחריות|אחריות[^\n\d]{0,20}(\d)\s*(?:שנים|שנה|שנות)/);
    if (m) return 12 * +(m[1] || m[2]);
    if (/שנתיים\s*אחריות|אחריות[^\n]{0,20}שנתיים/.test(t)) return 24;
    if (/שנת\s*אחריות|אחריות[^\n]{0,12}לשנה/.test(t)) return 12;
    m = t.match(/(\d{1,2})[\s-]*(?:year|yr)s?\s*warranty|warranty[^\n\d]{0,20}(\d{1,2})\s*(?:year|yr)/);
    if (m) return 12 * +(m[1] || m[2]);
    m = t.match(/(\d{1,2})[\s-]*months?\s*warranty|warranty[^\n\d]{0,20}(\d{1,2})\s*months?/);
    if (m) return +(m[1] || m[2]);
    return null;
  }

  function parseReceipt(text, today = new Date()) {
    return { store: findStore(text), date: findDate(text, today), total: findTotal(text), warrantyMonths: findWarrantyMonths(text) };
  }

  function addMonths(isoDate, months) {
    const d = fromIso(isoDate), day = d.getDate();
    d.setDate(1); d.setMonth(d.getMonth() + Number(months));
    const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(day, last));
    return iso(d);
  }
  function addDays(isoDate, days) { const d = fromIso(isoDate); d.setDate(d.getDate() + Number(days)); return iso(d); }
  function daysBetween(a, b) { return Math.round((fromIso(b) - fromIso(a)) / 864e5); }

  // status of one item: active, soon (inside the reminder window), expired, none (no warranty)
  function status(item, todayIso = iso(new Date())) {
    if (!item.expiry) return { key: 'none', days: null, pct: 0 };
    const left = daysBetween(todayIso, item.expiry);
    const total = Math.max(1, daysBetween(item.date || todayIso, item.expiry));
    const pct = Math.max(0, Math.min(1, left / total));
    if (left < 0) return { key: 'expired', days: left, pct: 0 };
    if (left <= Math.max(Number(item.remindDays) || 30, 0)) return { key: 'soon', days: left, pct };
    return { key: 'active', days: left, pct };
  }

  return { parseReceipt, findDate, findTotal, findStore, findWarrantyMonths, addMonths, addDays, daysBetween, status, iso, fromIso };
});
