/* Keeply: photograph a receipt, keep it with its warranty end date, get reminded before it ends.
   OCR runs in the browser (Tesseract.js, Hebrew + English). Receipts and photos live in IndexedDB. */
(() => {
  'use strict';
  const K = () => window.Core;
  const P = () => window.KeeplyParse;
  const OCR = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
  const CATS = { electronics: ['📱', 'אלקטרוניקה', 'Electronics'], home: ['🛋️', 'בית ורהיטים', 'Home'], kitchen: ['🍳', 'מטבח', 'Kitchen'], clothes: ['👕', 'ביגוד', 'Clothes'], tools: ['🛠️', 'כלים', 'Tools'], other: ['📦', 'אחר', 'Other'] };
  const ST = { active: ['🛡️', 'באחריות', 'Covered', 'mint'], soon: ['⏳', 'נגמרת בקרוב', 'Ending soon', ''], expired: ['🌧️', 'פגה', 'Expired', 'blush'], none: ['🧾', 'בלי אחריות', 'No warranty', 'lilac'] };
  let items = [], q = '', fSt = 'all', draft = null;

  /* ---------- IndexedDB ---------- */
  let dbp;
  const db = () => dbp || (dbp = new Promise((ok, no) => { const r = indexedDB.open('keeply', 1); r.onupgradeneeded = () => r.result.createObjectStore('items', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
  const tx = async (m, fn) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('items', m), r = fn(t.objectStore('items')); t.oncomplete = () => ok(r && r.result); t.onerror = () => no(t.error); }); };
  const loadAll = async () => { items = (await tx('readonly', s => s.getAll())).sort((a, b) => (b.date || '').localeCompare(a.date || '')); };
  const put = it => tx('readwrite', s => s.put(it));
  const del = id => tx('readwrite', s => s.delete(id));

  const stOf = it => P().status(it);
  const today = () => P().iso(new Date());
  function shrink(file, max = 1400) {
    return new Promise((ok, no) => { const img = new Image(); img.onload = () => { const s = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src); ok(c.toDataURL('image/jpeg', .82)); }; img.onerror = no; img.src = URL.createObjectURL(file); });
  }
  const daysTxt = d => { const { L } = K(); if (d == null) return ''; if (d < 0) return L(`פגה לפני ${-d} ימים`, `expired ${-d} days ago`); if (d === 0) return L('נגמרת היום!', 'ends today!'); if (d < 60) return L(`עוד ${d} ימים`, `${d} days left`); const m = Math.round(d / 30.4); return m < 24 ? L(`עוד ${m} חודשים`, `${m} months left`) : L(`עוד ${(d / 365).toFixed(1)} שנים`, `${(d / 365).toFixed(1)} years left`); };

  /* ---------- views ---------- */
  const row = (it, i = 0) => {
    const { L, esc, money } = K(), s = stOf(it), c = CATS[it.cat] || CATS.other;
    return `<li class="item rc s-${s.key}" style="--i:${i}"><button class="i-main" data-act="open" data-id="${it.id}">${it.img ? `<img class="thumb" src="${it.img}" alt="">` : `<span class="t-emoji" aria-hidden="true">${c[0]}</span>`}<span class="t-txt grow"><b>${esc(it.name || it.store || L('קבלה', 'Receipt'))}</b><span class="meta"><span>🏬 ${esc(it.store || '-')}</span>${it.total ? `<span>${money(it.total)}</span>` : ''}<span class="${s.key === 'soon' ? 'due-today' : s.key === 'expired' ? 'due-late' : ''}">${ST[s.key][0]} ${s.key === 'none' ? L('בלי אחריות', 'No warranty') : daysTxt(s.days)}</span></span>
      ${s.key === 'active' || s.key === 'soon' ? `<span class="wbar"><i style="--w:${Math.round(s.pct * 100)}%"></i></span>` : ''}</span></button></li>`;
  };
  const home = {
    body() {
      const { L, money } = K(), act = items.filter(i => ['active', 'soon'].includes(stOf(i).key)), soon = items.filter(i => stOf(i).key === 'soon').sort((a, b) => a.expiry.localeCompare(b.expiry));
      const value = act.reduce((a, i) => a + (+i.total || 0), 0), pct = items.length ? Math.round(act.length / items.length * 100) : 0;
      return `<section class="hello"><p class="date">${new Date().toLocaleDateString(K().LOC(), { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <h1>${L('כל הקבלות במקום אחד', 'Every receipt in one place')} <span class="wave">🧾</span></h1><p class="sub">${L('מצלמים פעם אחת, ונזכיר לך לפני שהאחריות נגמרת', 'Snap it once, and we remind you before the warranty ends')}</p><img src="logo.svg" alt="" class="hello-art" width="96" height="96"></section>
      <div class="stats"><button class="stat ring-card" data-go="receipts" aria-label="${L(`${act.length} מוצרים באחריות`, `${act.length} items under warranty`)}"><div class="ring" style="--p:${pct}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="bgc" cx="50" cy="50" r="42"/><circle class="fg" cx="50" cy="50" r="42"/></svg><b>${act.length}</b></div><span class="l">${L('מוצרים באחריות', 'items under warranty')}</span></button>
        <button class="stat s-shop" data-go="receipts"><span class="n">🧾 ${items.length}</span><span class="l">${L('קבלות שמורות', 'Saved receipts')}</span></button>
        <button class="stat s-pts" data-go="receipts"><span class="n" style="font-size:1.35rem">🛡️ ${money(value)}</span><span class="l">${L('שווי מוגן', 'Value covered')}</span></button></div>
      <button class="snap" data-act="add"><span class="big" aria-hidden="true">📸</span><b>${L('צילום קבלה', 'Snap a receipt')}</b><small>${L('או בחירת תמונה. החנות, התאריך והסכום יזוהו לבד', 'Or pick a photo. Store, date and total are read for you')}</small></button>
      <section class="card"><div class="card-h"><h2>⏳ ${L('אחריות שנגמרת בקרוב', 'Warranty ending soon')}</h2><button class="link-btn" data-go="reminders">${L('לתזכורות', 'To reminders')} ←</button></div>
        ${soon.length ? `<ul class="list">${soon.slice(0, 4).map(row).join('')}</ul>` : `<div class="empty"><span class="big">😌</span>${L('שום אחריות לא נגמרת בקרוב.', 'No warranty is ending soon.')}</div>`}</section>
      ${!items.length ? `<section class="card"><div class="settings"><button class="set-row" data-act="sample"><span class="e">🧪</span><span><b>${L('לנסות עם קבלות לדוגמה', 'Try with sample receipts')}</b><small>${L('4 קבלות, אחת מהן נגמרת בקרוב', '4 receipts, one ending soon')}</small></span><span>←</span></button></div></section>` : ''}`;
    }
  };
  const receipts = {
    shell: () => `<div class="page-h"><h1>🧾 ${K().L('הקבלות שלי', 'My receipts')}</h1><div class="page-btns"><button class="btn soft" data-act="backup" style="min-height:42px;padding:0 14px">💾<span class="bt"> ${K().L('גיבוי', 'Backup')}</span></button><button class="btn soft" data-act="restore" style="min-height:42px;padding:0 14px">📂<span class="bt"> ${K().L('שחזור', 'Restore')}</span></button></div></div>
      <div class="add-bar"><span aria-hidden="true" style="padding-inline-start:8px">🔎</span><input id="q" type="search" value="${K().esc(q)}" aria-label="${K().L('חיפוש', 'Search')}" placeholder="${K().L('מוצר, חנות...', 'Product, store...')}"></div><div id="dyn"></div>`,
    body() {
      const { L, chips, empty } = K(), cnt = k => items.filter(i => stOf(i).key === k).length;
      const list = items.filter(i => (fSt === 'all' || stOf(i).key === fSt || i.cat === fSt) && (!q || `${i.name} ${i.store} ${i.notes}`.toLowerCase().includes(q.toLowerCase())));
      return `${chips('st', [['all', `🧾 ${L('הכל', 'All')} <span class="cnt">${items.length}</span>`], ...Object.keys(ST).map(k => [k, `${ST[k][0]} ${L(ST[k][1], ST[k][2])} <span class="cnt">${cnt(k)}</span>`]), ...Object.keys(CATS).map(k => [k, `${CATS[k][0]} ${L(CATS[k][1], CATS[k][2])}`])], fSt, 'scroll')}
        ${list.length ? `<ul class="list">${list.map(row).join('')}</ul>` : empty('🧾', items.length ? L('לא נמצאו קבלות.', 'No receipts found.') : L('עוד אין קבלות. מצלמים את הראשונה!', 'No receipts yet. Snap the first one!'), items.length ? '' : `<button class="btn primary" data-act="add">📸 ${L('צילום קבלה', 'Snap a receipt')}</button> <button class="btn soft" data-act="sample">🧪 ${L('דוגמה', 'Sample')}</button>`)}`;
    },
    after(root) { const i = root.querySelector('#q'); if (i && !i.dataset.on) { i.dataset.on = 1; i.oninput = () => { q = i.value.trim(); K().refresh(); }; } }
  };
  const reminders = {
    body() {
      const { L, esc } = K(), list = items.filter(i => i.expiry && stOf(i).key !== 'expired').sort((a, b) => a.expiry.localeCompare(b.expiry));
      const perm = 'Notification' in window ? Notification.permission : 'unsupported';
      return `<div class="page-h"><h1>⏰ ${L('תזכורות', 'Reminders')}</h1></div>
        <section class="card"><h2 style="margin-bottom:8px">🔔 ${L('איך נזכיר לך?', 'How do we remind you?')}</h2><div class="settings">
          <button class="set-row" data-act="perm"><span class="e">📲</span><span><b>${L('התראות בדפדפן', 'Browser notifications')}</b><small>${perm === 'granted' ? L('פעיל. נבדוק בכל כניסה לאתר', 'On. We check every time you open the site') : L('נקבל התראה כשנכנסים לאתר', 'Get a notification when you open the site')}</small></span><span>${perm === 'granted' ? '✅' : '←'}</span></button>
          <button class="set-row" data-act="ics-all" ${list.length ? '' : 'disabled'}><span class="e">📅</span><span><b>${L('הכל ליומן', 'Everything to my calendar')}</b><small>${L('קובץ אחד עם תזכורת לכל אחריות, ליומן גוגל, אאוטלוק או אייפון', 'One file with a reminder for every warranty, for Google, Outlook or iPhone')}</small></span><span>←</span></button></div></section>
        <h3 class="group-t">🗓️ ${L('לפי סדר', 'In order')} <span class="n">${list.length}</span></h3>
        ${list.length ? `<ul class="list">${list.map(it => { const s = stOf(it), rd = P().addDays(it.expiry, -(+it.remindDays || 30)); return `<li class="item"><span class="i-main"><span class="t-emoji" aria-hidden="true">${ST[s.key][0]}</span><span class="t-txt"><b>${esc(it.name || it.store)}</b><span class="meta"><span>🔔 ${K().fmtDate(rd)}</span><span>🛡️ ${K().fmtDate(it.expiry)}</span></span></span></span>
          <a class="i-btn" href="${gcal(it)}" target="_blank" rel="noopener" aria-label="${L('הוספה ליומן גוגל', 'Add to Google Calendar')}" title="${L('יומן גוגל', 'Google Calendar')}">📅</a></li>`; }).join('')}</ul>` : `<div class="card empty"><span class="big">🔕</span>${L('אין אחריות פעילה להזכיר עליה.', 'No active warranty to remind about.')}</div>`}`;
    }
  };

  /* ---------- reminders ---------- */
  const ymd = s => s.replace(/-/g, '');
  function gcal(it) {
    const { L } = K(), d = P().addDays(it.expiry, -(+it.remindDays || 30)), d2 = P().addDays(d, 1);
    const t = L(`האחריות על ${it.name || it.store} נגמרת ב־${K().fmtDate(it.expiry)}`, `Warranty for ${it.name || it.store} ends on ${K().fmtDate(it.expiry)}`);
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('🛡️ ' + t)}&dates=${ymd(d)}/${ymd(d2)}&details=${encodeURIComponent('Keeply · ' + location.origin + location.pathname)}`;
  }
  function ics(list) {
    const { L } = K(), esc = s => String(s).replace(/[,;\\]/g, m => '\\' + m).replace(/\n/g, '\\n');
    const ev = list.map(it => { const d = P().addDays(it.expiry, -(+it.remindDays || 30)); return ['BEGIN:VEVENT', `UID:${it.id}@keeply`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`, `DTSTART;VALUE=DATE:${ymd(d)}`, `DTEND;VALUE=DATE:${ymd(P().addDays(d, 1))}`, `SUMMARY:${esc('🛡️ ' + L(`האחריות על ${it.name || it.store} נגמרת ב־${it.expiry}`, `Warranty for ${it.name || it.store} ends ${it.expiry}`))}`, 'BEGIN:VALARM', 'TRIGGER:PT9H', 'ACTION:DISPLAY', 'DESCRIPTION:Keeply', 'END:VALARM', 'END:VEVENT'].join('\r\n'); });
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Keeply//NoyaAdivi//HE', ...ev, 'END:VCALENDAR'].join('\r\n');
  }
  function notifyDue() {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const seen = K().store.get('seen', {}), due = items.filter(i => stOf(i).key === 'soon' && seen[i.id] !== today());
    due.forEach(i => { seen[i.id] = today(); try { new Notification('Keeply 🛡️', { body: K().L(`האחריות על ${i.name || i.store}: ${daysTxt(stOf(i).days)}`, `Warranty for ${i.name || i.store}: ${daysTxt(stOf(i).days)}`), icon: 'icon-192.png', tag: i.id }); } catch { } });
    K().store.set('seen', seen);
  }

  /* ---------- add / edit ---------- */
  function pick() {
    const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.setAttribute('capture', 'environment');
    i.onchange = () => i.files[0] && scan(i.files[0]); i.click();
  }
  async function scan(file) {
    const { L, progressSheet, setProg, toast } = K();
    progressSheet(L('מכינים את התמונה...', 'Preparing the photo...'));
    let img = ''; try { img = await shrink(file); } catch { toast(L('😕 זה לא קובץ תמונה', '😕 This is not an image')); K().closeSheet(); return; }
    let text = '';
    try {
      setProg(.1, L('טוענים את זיהוי הטקסט (פעם ראשונה לוקח רגע)...', 'Loading text recognition (the first time takes a moment)...'));
      await K().loadScript(OCR);
      // errorHandler: without it a failed download leaves the sheet loading forever
      const r = await new Promise((ok, no) => { window.Tesseract.recognize(img, 'heb+eng', { logger: m => { if (m.status === 'recognizing text') setProg(.2 + m.progress * .8, L('קוראים את הקבלה...', 'Reading the receipt...')); }, errorHandler: no }).then(ok, no); });
      text = r.data.text || '';
    } catch (e) { console.warn(e); toast(L('🤖 לא הצלחנו לקרוא את הטקסט, אפשר למלא ידנית', '🤖 Could not read the text, you can fill it in')); }
    const p = P().parseReceipt(text);
    draft = { img, store: p.store || '', date: p.date || today(), total: p.total || '', months: p.warrantyMonths || 12, name: '', cat: 'electronics', remindDays: 30, notes: '', ocr: !!text };
    editSheet();
  }
  function editSheet(id) {
    const { L, esc, sheet } = K(); const it = id ? items.find(x => x.id === id) : draft; if (!it) return;
    const months = it.months ?? (it.expiry ? Math.round(P().daysBetween(it.date, it.expiry) / 30.4) : 0);
    sheet(() => `<h2 id="sheet-title">${id ? '✏️ ' + esc(it.name || it.store) : `🧾 ${L('קבלה חדשה', 'New receipt')}`}</h2>
      ${!id && it.ocr ? `<p class="note">✨ ${L('מילאנו מה שזיהינו בקבלה. כדאי לבדוק ולתקן.', 'We filled in what we found on the receipt. Check and correct it.')}</p>` : ''}
      ${it.img ? `<img class="preview" src="${it.img}" alt="${L('תמונת הקבלה', 'Receipt photo')}">` : ''}
      <form class="form" data-form="item" data-id="${id || ''}"><div class="grid2"><label class="field"><span>${L('מה קנית?', 'What did you buy?')}</span><input name="name" required maxlength="60" value="${esc(it.name)}" placeholder="${L('למשל: מקרר', 'e.g. Fridge')}"></label>
      <label class="field"><span>${L('חנות', 'Store')}</span><input name="store" maxlength="60" value="${esc(it.store)}"></label></div>
      <div class="grid2"><label class="field"><span>${L('תאריך קנייה', 'Purchase date')}</span><input type="date" name="date" required value="${esc(it.date)}" max="${today()}"></label>
      <label class="field"><span>${L('סכום (₪)', 'Total (₪)')}</span><input type="number" name="total" step="0.01" min="0" value="${esc(it.total)}"></label></div>
      <div class="grid2"><label class="field"><span>${L('אחריות', 'Warranty')}</span><select name="months">${[[0, L('בלי אחריות', 'None')], [6, L('חצי שנה', '6 months')], [12, L('שנה', '1 year')], [24, L('שנתיים', '2 years')], [36, L('3 שנים', '3 years')], [60, L('5 שנים', '5 years')]].map(([v, t]) => `<option value="${v}" ${+months === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <label class="field"><span>${L('להזכיר לפני', 'Remind before')}</span><select name="remindDays">${[7, 14, 30, 60].map(v => `<option value="${v}" ${+(it.remindDays || 30) === v ? 'selected' : ''}>${L(`${v} ימים`, `${v} days`)}</option>`).join('')}</select></label></div>
      <label class="field"><span>${L('קטגוריה', 'Category')}</span><select name="cat">${Object.keys(CATS).map(k => `<option value="${k}" ${it.cat === k ? 'selected' : ''}>${CATS[k][0]} ${L(CATS[k][1], CATS[k][2])}</option>`).join('')}</select></label>
      <label class="field"><span>${L('הערות', 'Notes')}</span><textarea name="notes" rows="2" maxlength="500" placeholder="${L('מספר סידורי, טלפון של מעבדה...', 'Serial number, service phone...')}">${esc(it.notes || '')}</textarea></label>
      <div class="actions"><button class="btn primary">💾 ${L('שמירה', 'Save')}</button>${id ? `<a class="btn soft" href="${gcal(it)}" target="_blank" rel="noopener" ${it.expiry ? '' : 'hidden'}>📅 ${L('ליומן', 'Calendar')}</a><button type="button" class="btn danger" data-act="del" data-id="${id}">🗑️</button>` : ''}</div></form>`);
  }
  function sample() {
    const d = n => P().addDays(today(), -n);
    const S = [[K().L('אוזניות אלחוטיות', 'Wireless earbuds'), K().L('מחסני חשמל', 'Electro Store'), d(340), 449, 12, 'electronics'], [K().L('מקרר', 'Fridge'), K().L('בית החשמל', 'Home Electric'), d(400), 5290, 36, 'kitchen'], [K().L('מקדחה', 'Drill'), K().L('עשה זאת בעצמך', 'DIY Center'), d(60), 389, 24, 'tools'], [K().L('ג׳ינס', 'Jeans'), K().L('אופנה פלוס', 'Fashion Plus'), d(20), 199, 0, 'clothes']];
    return S.map(([name, store, date, total, m, cat]) => ({ id: K().uid(), name, store, date, total, cat, expiry: m ? P().addMonths(date, m) : '', remindDays: 30, notes: '', sample: true }));
  }

  window.APP = {
    id: 'keeply', name: 'Keeply', repo: 'keeply',
    sub: ['שומר קבלות ואחריות', 'Receipts and warranty keeper'],
    title: ['Keeply · שומר קבלות ואחריות', 'Keeply · Receipts and warranty keeper'],
    desc: ['Keeply: מצלמים קבלה, והאתר שומר אותה עם תאריך סוף האחריות ומזכיר לפני שהיא נגמרת.', 'Keeply: snap a receipt, and the site keeps it with the warranty end date and reminds you before it ends.'],
    tagline: ['מצלמים קבלה פעם אחת, ונזכיר לך לפני שהאחריות נגמרת', 'Snap a receipt once, and we remind you before the warranty ends'],
    privacy: { he: 'הקבלות והתמונות נשמרות רק בדפדפן שלך (IndexedDB). זיהוי הטקסט רץ בתוך הדפדפן, ושום תמונה לא נשלחת לשרת.', en: 'Receipts and photos are kept only in your browser (IndexedDB). Text recognition runs inside the browser, and no photo is sent to a server.' },
    terms: { he: 'כדאי לשמור גם את הקבלה המקורית. זיהוי הטקסט עלול לטעות, לכן בודקים את הפרטים לפני שמירה.', en: 'Keep the original receipt too. Text recognition can be wrong, so check the details before saving.' },
    a11yLimits: { he: ['תמונות הקבלות שמעלים לא כוללות תיאור. כל הפרטים שבהן מופיעים גם בטקסט'], en: ['Receipt photos have no description. All their details are also shown as text'] },
    help: [['📸', 'מצלמים קבלה', 'מהטלפון או מתמונה שכבר יש לך. החנות, התאריך והסכום מזוהים לבד.', 'Snap a receipt', 'With your phone or a photo you already have. Store, date and total are read for you.'],
      ['🛡️', 'קובעים אחריות', 'שנה, שנתיים או כמה שצריך, ו־Keeply מחשב מתי היא נגמרת.', 'Set the warranty', '1 year, 2 years or whatever it is, and Keeply works out when it ends.'],
      ['⏰', 'מקבלים תזכורת', 'התראה בדפדפן, או תזכורת ביומן שלך שלא תפספס.', 'Get a reminder', 'A browser notification, or a reminder in your own calendar you won\'t miss.'],
      ['🔒', 'הכל אצלך', 'הקבלות והתמונות לא יוצאות מהמכשיר. אפשר לגבות לקובץ.', 'Everything stays with you', 'Receipts and photos never leave your device. You can back them up to a file.']],
    views: [{ id: 'home', icon: '🏠', he: 'בית', en: 'Home', ...home }, { id: 'receipts', icon: '🧾', he: 'קבלות', en: 'Receipts', ...receipts }, { id: 'reminders', icon: '⏰', he: 'תזכורות', en: 'Reminders', ...reminders }],
    badges: () => ({ reminders: items.filter(i => stOf(i).key === 'soon').length }),
    fab: () => K().L('צילום קבלה', 'Snap a receipt'),
    onFab: pick,
    onChip(g, v) { if (g === 'st') { fSt = v; K().refresh(); } },
    async init() { try { await loadAll(); } catch (e) { console.warn(e); } K().refresh(); notifyDue(); },
    forms: {
      async item(f, d) {
        const { L, toast, closeSheet, go, refresh, confetti } = K(), id = f.dataset.id, old = id ? items.find(x => x.id === id) : draft;
        const date = d.get('date'), m = +d.get('months');
        const it = { ...(old || {}), id: id || K().uid(), name: String(d.get('name')).trim(), store: String(d.get('store')).trim(), date, total: d.get('total') ? +d.get('total') : '', cat: d.get('cat'), remindDays: +d.get('remindDays'), notes: String(d.get('notes')).trim(), expiry: m ? P().addMonths(date, m) : '' };
        delete it.months; delete it.ocr;
        await put(it); await loadAll(); closeSheet(); draft = null;
        if (id) { toast(L('💾 עודכן', '💾 Updated')); refresh(); } else { toast(it.expiry ? L(`🛡️ נשמר! האחריות עד ${K().fmtDate(it.expiry)}`, `🛡️ Saved! Covered until ${K().fmtDate(it.expiry)}`) : L('🧾 נשמר', '🧾 Saved')); confetti(innerWidth / 2, 200, 50); go('receipts'); }
      }
    },
    acts: {
      add: pick, open(a) { editSheet(a.dataset.id); },
      async del(a) { const it = items.find(x => x.id === a.dataset.id); if (!it) return; await del(it.id); await loadAll(); K().closeSheet(); K().refresh(); K().toast(`🗑️ ${K().esc(it.name || it.store)} ${K().L('נמחקה', 'deleted')}`, { undo: async () => { await put(it); await loadAll(); K().refresh(); } }); },
      async sample() { for (const it of sample()) await put(it); await loadAll(); K().toast(K().L('🧪 נוספו 4 קבלות לדוגמה', '🧪 4 sample receipts added')); K().go('receipts'); },
      async perm() { if (!('Notification' in window)) { K().toast(K().L('📲 הדפדפן לא תומך בהתראות. אפשר להוסיף ליומן', '📲 Notifications not supported. Add to your calendar instead')); return; } const r = await Notification.requestPermission(); K().refresh(); K().toast(r === 'granted' ? K().L('📲 ההתראות פעילות', '📲 Notifications on') : K().L('🔕 ההתראות חסומות בהגדרות הדפדפן', '🔕 Notifications are blocked in the browser settings')); notifyDue(); },
      'ics-all'() { const list = items.filter(i => i.expiry && stOf(i).key !== 'expired'); if (!list.length) return; K().download('keeply-warranties.ics', ics(list), 'text/calendar'); K().toast(K().L('📅 פותחים את הקובץ והתזכורות נכנסות ליומן', '📅 Open the file to add the reminders to your calendar')); },
      restore() {
        const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
        i.onchange = async () => { try { const arr = JSON.parse(await i.files[0].text()); if (!Array.isArray(arr)) throw 0; let n = 0; for (const it of arr) if (it && it.id && it.date) { await put(it); n++; } await loadAll(); K().refresh(); K().toast(K().L(`📂 שוחזרו ${n} קבלות`, `📂 ${n} receipts restored`)); } catch { K().toast(K().L('😕 זה לא קובץ גיבוי של Keeply', '😕 This is not a Keeply backup')); } };
        i.click();
      },
      backup() { if (!items.length) { K().toast(K().L('עוד אין קבלות לגבות', 'No receipts to back up yet')); return; } K().download('keeply-backup.json', JSON.stringify(items), 'application/json'); K().toast(K().L('💾 הגיבוי ירד, כולל התמונות', '💾 Backup downloaded, photos included')); }
    }
  };
})();
