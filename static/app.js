// Keeply app: routing, views, OCR, reminders, calendar export and backups. Everything stays on the device.
(() => {
  const P = KeeplyParse, DB = KeeplyDB, R = KeeplyReminders;
  const root = document.documentElement, main = document.getElementById('main');
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const en = () => root.lang === 'en';
  const L = (he, e) => (en() ? e : he);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const today = () => P.iso(new Date());
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  let urls = [];
  const objUrl = (blob) => { const u = URL.createObjectURL(blob); urls.push(u); return u; };

  const CATS = {
    electronics: ['📱', 'אלקטרוניקה', 'Electronics'], home: ['🏠', 'בית ומטבח', 'Home & kitchen'], furniture: ['🛋️', 'ריהוט', 'Furniture'],
    clothing: ['👕', 'ביגוד והנעלה', 'Clothing & shoes'], car: ['🚗', 'רכב', 'Car'], other: ['📦', 'אחר', 'Other'],
  };
  const cat = (k) => { const c = CATS[k] || CATS.other; return `${c[0]} ${L(c[1], c[2])}`; };
  const STATUS = {
    active: ['בתוקף', 'Active', 'mint'], soon: ['נגמרת בקרוב', 'Ending soon', 'butter'], expired: ['פגה', 'Expired', 'warn'], none: ['ללא אחריות', 'No warranty', 'sky'],
  };
  const fmtDate = (s) => (s ? P.fromIso(s).toLocaleDateString(en() ? 'en-GB' : 'he-IL', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
  const money = (n, c = '₪') => (n || n === 0 ? c + Number(n).toLocaleString(en() ? 'en-US' : 'he-IL', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) : '');
  const daysText = (st) => {
    if (st.key === 'none') return L('בלי אחריות', 'No warranty');
    if (st.key === 'expired') return L(`פגה לפני ${-st.days} ימים`, `Expired ${-st.days} days ago`);
    if (st.days === 0) return L('נגמרת היום', 'Ends today');
    if (st.days > 60) { const m = Math.round(st.days / 30.4); return L(`עוד ${m} חודשים`, `${m} months left`); }
    return L(`עוד ${st.days} ימים`, `${st.days} days left`);
  };
  const chip = (st) => { const s = STATUS[st.key]; return `<span class="chip" style="--c:var(--${s[2]});--c-soft:var(--${s[2]}-soft)">${L(s[0], s[1])}</span>`; };
  const ring = (st, size = 64) => {
    const r = 26, c = 2 * Math.PI * r, s = STATUS[st.key];
    const big = st.key === 'none' ? '∞' : st.key === 'expired' ? '✕' : st.days > 99 ? Math.round(st.days / 30.4) : st.days;
    const unit = st.key === 'none' || st.key === 'expired' ? '' : st.days > 99 ? L('חוד׳', 'mo') : L('ימים', 'days');
    return `<div class="ring" style="--c:var(--${s[2]});width:${size}px;height:${size}px" aria-hidden="true">
      <svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="${r}" class="ring-bg"/><circle cx="32" cy="32" r="${r}" class="ring-fg" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - (st.key === 'none' ? 1 : st.pct))}"/></svg>
      <span><b>${big}</b><small>${unit}</small></span></div>`;
  };

  /* ---------- toasts and confirm ---------- */
  function toast(msg, kind = '') {
    const t = document.createElement('div'); t.className = 'toast ' + kind; t.textContent = msg;
    $('#toasts').append(t); setTimeout(() => t.classList.add('out'), 3200); setTimeout(() => t.remove(), 3700);
  }
  function confirmBox(title, text, yes) {
    const d = $('#confirm');
    $('#confirm-title').textContent = title; $('#confirm-text').textContent = text; $('#confirm-yes').textContent = yes || L('כן, למחוק', 'Yes, delete');
    d.returnValue = ''; d.showModal();
    return new Promise((res) => d.addEventListener('close', () => res(d.returnValue === 'yes'), { once: true }));
  }
  function download(name, blob) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  const safeName = (s) => String(s || 'keeply').replace(/[\\/:*?"<>|#&']/g, '').trim().slice(0, 40) || 'keeply';

  /* ---------- language ---------- */
  function applyLang() {
    $$('[data-en]').forEach((el) => { if (el.dataset.he === undefined) el.dataset.he = el.textContent; el.textContent = en() ? el.dataset.en : el.dataset.he; });
    $$('[data-en-label]').forEach((el) => { if (el.dataset.heLabel === undefined) el.dataset.heLabel = el.getAttribute('aria-label') || ''; el.setAttribute('aria-label', en() ? el.dataset.enLabel : el.dataset.heLabel); });
    $('#lang-btn').textContent = en() ? 'עב' : 'EN';
    document.title = L('Keeply · שומר קבלות ואחריות', 'Keeply · Receipts and warranty keeper');
  }
  $('#lang-btn').addEventListener('click', () => {
    const toEn = !en();
    root.lang = toEn ? 'en' : 'he'; root.dir = toEn ? 'ltr' : 'rtl';
    try { localStorage.setItem('keeply-lang', root.lang); } catch (e) {}
    DB.setMeta('lang', root.lang).catch(() => {});
    applyLang(); route();
  });

  /* ---------- views ---------- */
  async function loadAll() {
    const items = await DB.all();
    const t = today();
    return items.map((it) => ({ ...it, st: P.status(it, t) }));
  }

  async function thumbs(scope = main) {
    for (const el of $$('[data-thumb]', scope)) {
      const f = await DB.getFile(el.dataset.thumb);
      if (f && f.type && f.type.startsWith('image/')) el.style.backgroundImage = `url("${objUrl(f)}")`;
      else el.classList.add(f ? 'pdf' : 'empty');
    }
  }

  const rcard = (it, i = 0) => `
    <a class="rcard pop" style="--i:${i}" href="#/r/${encodeURIComponent(it.id)}">
      <div class="thumb" data-thumb="${esc(it.id)}"></div>
      <div class="rbody">
        <h3>${esc(it.product || it.store || L('קבלה', 'Receipt'))}</h3>
        <p class="muted">${esc(it.store && it.product ? it.store + ' · ' : '')}${fmtDate(it.date)}</p>
        <div class="chips">${chip(it.st)}<span class="chip neutral">${cat(it.category)}</span></div>
      </div>
      <div class="rside">${ring(it.st)}<small class="muted">${daysText(it.st)}</small></div>
    </a>`;

  async function home() {
    const items = await loadAll();
    const act = items.filter((i) => i.st.key === 'active' || i.st.key === 'soon');
    const soon = items.filter((i) => i.st.key === 'soon').sort((a, b) => a.st.days - b.st.days);
    const value = act.reduce((s, i) => s + (Number(i.total) || 0), 0);
    main.innerHTML = `
      <section class="hero-split">
        <div class="hero-text">
          <span class="chip pop">🧾 ${L('שומר קבלות ואחריות', 'Receipts and warranty keeper')}</span>
          <h1 class="pop" style="--i:1">${L('אף קבלה <em>לא הולכת לאיבוד</em>', 'Never lose <em>a receipt</em> again')}</h1>
          <p class="lead pop" style="--i:2">${L('מצלמים קבלה, Keeply קורא אותה לבד, שומר את תאריך האחריות ומזכיר לכם לפני שהיא נגמרת. חינם, בלי הרשמה, והכל נשאר אצלכם.', 'Snap a receipt, Keeply reads it for you, keeps the warranty date and reminds you before it runs out. Free, no sign up, and everything stays with you.')}</p>
          <div class="row pop" style="--i:3">
            <a class="btn lilac big" href="#/add">📸 ${L('צלמו קבלה', 'Snap a receipt')}</a>
            ${items.length ? `<a class="btn soft big" href="#/list">🧾 ${L('הקבלות שלי', 'My receipts')}</a>` : `<button class="btn soft big" type="button" id="try-demo">✨ ${L('נסו עם דוגמאות', 'Try with examples')}</button>`}
          </div>
        </div>
        <div class="hero-demo pop" style="--i:2" aria-hidden="true">
          <div class="paper"><b>${L('אלקטרו פלוס', 'Electro Plus')}</b><i></i><i></i><i class="s"></i><div class="sum">₪449.90</div><div class="scan"></div></div>
          <div class="float f1">🔍 ${L('קורא את הקבלה...', 'Reading receipt...')}</div>
          <div class="float f2">🛡️ ${L('אחריות עד', 'Warranty until')} 03/2027</div>
          <div class="float f3">🔔 ${L('תזכורת חודש לפני', 'Reminder a month before')}</div>
        </div>
      </section>

      <section class="kpis">
        <div class="kpi"><b data-count="${items.length}">0</b><span>${L('קבלות שמורות', 'Saved receipts')}</span></div>
        <div class="kpi"><b data-count="${act.length}">0</b><span>${L('אחריות בתוקף', 'Active warranties')}</span></div>
        <div class="kpi warn"><b data-count="${soon.length}">0</b><span>${L('נגמרות בקרוב', 'Ending soon')}</span></div>
        <div class="kpi"><b data-count="${Math.round(value)}" data-prefix="₪">₪0</b><span>${L('שווי מוגן', 'Value protected')}</span></div>
      </section>

      ${soon.length ? `<section><h2 class="section-title">⏰ ${L('כדאי לבדוק עכשיו', 'Worth checking now')}</h2>
        <p class="muted">${L('האחריות על המוצרים האלה נגמרת בקרוב. משהו לא עובד כמו שצריך? זה הזמן.', 'These warranties end soon. Anything not working right? Now is the time.')}</p>
        <div class="rgrid">${soon.slice(0, 4).map(rcard).join('')}</div></section>` : ''}

      <section id="how">
        <h2 class="section-title">${L('איך זה עובד', 'How it works')}</h2>
        <div class="steps">
          <div class="step card"><span class="num">1</span><div class="emo">📸</div><h3>${L('מצלמים', 'Snap')}</h3><p class="muted">${L('מצלמים את הקבלה בטלפון או מעלים תמונה או PDF.', 'Take a photo with your phone or upload an image or PDF.')}</p></div>
          <div class="step card"><span class="num">2</span><div class="emo">✨</div><h3>${L('Keeply קורא', 'Keeply reads')}</h3><p class="muted">${L('זיהוי טקסט (OCR) בעברית ובאנגלית ממלא לבד חנות, תאריך, סכום ותקופת אחריות.', 'Hebrew and English OCR fills in the store, date, total and warranty period for you.')}</p></div>
          <div class="step card"><span class="num">3</span><div class="emo">🔔</div><h3>${L('מקבלים תזכורת', 'Get reminded')}</h3><p class="muted">${L('התראה בדפדפן ותזכורת ביומן לפני שהאחריות פגה, בזמן שאתם בוחרים.', 'A browser notification and a calendar reminder before the warranty ends, when you choose.')}</p></div>
        </div>
      </section>

      <section class="faq">
        <h2 class="section-title">${L('שאלות נפוצות', 'FAQ')}</h2>
        ${[
          [L('איפה הקבלות שלי נשמרות?', 'Where are my receipts stored?'), L('רק במכשיר שלכם, בדפדפן (IndexedDB). שום דבר לא עולה לשרת. כדי לא לאבד אותן, מומלץ לשמור גיבוי מדי פעם בעמוד הגיבוי.', 'Only on your device, inside the browser (IndexedDB). Nothing is uploaded. To be safe, download a backup now and then from the Backup page.')],
          [L('האם זיהוי הטקסט עובד בלי אינטרנט?', 'Does OCR work offline?'), L('בפעם הראשונה צריך אינטרנט כדי להוריד את מנוע הזיהוי. אחר כך הוא נשמר ועובד גם בלי חיבור.', 'The first time it needs internet to download the OCR engine. After that it is cached and works offline too.')],
          [L('איך התזכורות מגיעות?', 'How do reminders arrive?'), L('אפשר להפעיל התראות בדפדפן, והן נבדקות בכל פעם שפותחים את האתר. אם מתקינים את Keeply כאפליקציה בכרום, הבדיקה רצה גם ברקע. הכי בטוח: להוסיף את התזכורת ליומן בלחיצה אחת.', 'Turn on browser notifications and they are checked every time you open the site. Install Keeply as an app in Chrome and it also checks in the background. Safest of all: add the reminder to your calendar in one tap.')],
          [L('זה עולה כסף?', 'Does it cost anything?'), L('לא. Keeply חינמי לגמרי, בלי פרסומות ובלי הרשמה.', 'No. Keeply is completely free, with no ads and no sign up.')],
        ].map(([q, a]) => `<details class="card"><summary>${q}</summary><p class="muted">${a}</p></details>`).join('')}
      </section>`;
    thumbs(); counters();
    const tryBtn = $('#try-demo'); if (tryBtn) tryBtn.addEventListener('click', loadDemo);
  }

  function counters() {
    $$('[data-count]').forEach((el) => {
      const to = +el.dataset.count, pre = el.dataset.prefix || '';
      const fmt = (n) => pre + Math.round(n).toLocaleString(en() ? 'en-US' : 'he-IL');
      if (root.classList.contains('a11y-still') || !to) { el.textContent = fmt(to); return; }
      const t0 = performance.now();
      const step = (now) => { const k = Math.min(1, (now - t0) / 900); el.textContent = fmt(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }

  async function loadDemo() {
    const list = await KeeplyDemo.make(en());
    for (const { item, blob } of list) { await DB.put(item); await DB.putFile(item.id, blob); }
    toast(L('נוספו 4 קבלות לדוגמה ✨', '4 example receipts added ✨'), 'ok');
    window.confetti && confetti(innerWidth / 2, 200, 90);
    location.hash = '#/list';
  }

  /* ---------- list ---------- */
  const filters = { q: '', status: 'all', cat: 'all', sort: 'expiry' };
  async function list() {
    const items = await loadAll();
    if (!items.length) {
      main.innerHTML = `<section class="empty card pop"><div class="emo big">🧾</div><h1>${L('עוד אין כאן קבלות', 'No receipts yet')}</h1>
        <p class="muted">${L('צלמו את הקבלה הראשונה, או נסו את האתר עם כמה קבלות לדוגמה.', 'Snap your first receipt, or try the site with a few example receipts.')}</p>
        <div class="row center"><a class="btn lilac" href="#/add">📸 ${L('קבלה חדשה', 'New receipt')}</a><button class="btn soft" id="try-demo" type="button">✨ ${L('קבלות לדוגמה', 'Example receipts')}</button></div></section>`;
      $('#try-demo').addEventListener('click', loadDemo); return;
    }
    const counts = { all: items.length }; items.forEach((i) => { counts[i.st.key] = (counts[i.st.key] || 0) + 1; });
    main.innerHTML = `
      <div class="page-head"><h1>🧾 ${L('הקבלות שלי', 'My receipts')}</h1><a class="btn lilac" href="#/add">＋ ${L('קבלה חדשה', 'New receipt')}</a></div>
      <div class="toolbar card">
        <label class="search"><span class="vh">${L('חיפוש', 'Search')}</span><input id="q" type="search" placeholder="${L('חיפוש לפי מוצר, חנות או הערה', 'Search by product, store or note')}" value="${esc(filters.q)}"></label>
        <div class="chips" role="group" aria-label="${L('סינון לפי מצב', 'Filter by status')}">
          ${['all', 'active', 'soon', 'expired', 'none'].map((k) => `<button type="button" class="chip filter" data-status="${k}" aria-pressed="${filters.status === k}">${k === 'all' ? L('הכל', 'All') : L(STATUS[k][0], STATUS[k][1])} <b>${counts[k] || 0}</b></button>`).join('')}
        </div>
        <div class="row">
          <label class="field inline"><span>${L('קטגוריה', 'Category')}</span><select id="cat"><option value="all">${L('הכל', 'All')}</option>${Object.keys(CATS).map((k) => `<option value="${k}" ${filters.cat === k ? 'selected' : ''}>${cat(k)}</option>`).join('')}</select></label>
          <label class="field inline"><span>${L('מיון', 'Sort')}</span><select id="sort">
            <option value="expiry" ${filters.sort === 'expiry' ? 'selected' : ''}>${L('האחריות שנגמרת ראשונה', 'Warranty ending first')}</option>
            <option value="new" ${filters.sort === 'new' ? 'selected' : ''}>${L('הקנייה האחרונה', 'Newest purchase')}</option>
            <option value="price" ${filters.sort === 'price' ? 'selected' : ''}>${L('הכי יקר', 'Most expensive')}</option></select></label>
        </div>
      </div>
      <div class="rgrid" id="rgrid"></div>`;
    const paint = () => {
      const q = filters.q.trim().toLowerCase();
      let out = items.filter((i) => (filters.status === 'all' || i.st.key === filters.status) && (filters.cat === 'all' || i.category === filters.cat)
        && (!q || [i.product, i.store, i.notes, i.serial, i.ocr].join(' ').toLowerCase().includes(q)));
      const order = { soon: 0, active: 1, none: 2, expired: 3 };
      if (filters.sort === 'expiry') out.sort((a, b) => order[a.st.key] - order[b.st.key] || (a.st.days ?? 1e9) - (b.st.days ?? 1e9));
      if (filters.sort === 'new') out.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
      if (filters.sort === 'price') out.sort((a, b) => (b.total || 0) - (a.total || 0));
      const grid = $('#rgrid');
      grid.innerHTML = out.length ? out.map(rcard).join('') : `<p class="muted center pad">${L('לא נמצאו קבלות שמתאימות לסינון.', 'No receipts match these filters.')} <button class="linkish" type="button" id="clear-f">${L('ניקוי הסינון', 'Clear filters')}</button></p>`;
      const cf = $('#clear-f'); if (cf) cf.addEventListener('click', () => { Object.assign(filters, { q: '', status: 'all', cat: 'all' }); list(); });
      thumbs(grid);
    };
    $('#q').addEventListener('input', (e) => { filters.q = e.target.value; paint(); });
    $('#cat').addEventListener('change', (e) => { filters.cat = e.target.value; paint(); });
    $('#sort').addEventListener('change', (e) => { filters.sort = e.target.value; paint(); });
    $$('.filter').forEach((b) => b.addEventListener('click', () => {
      filters.status = b.dataset.status; $$('.filter').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); paint();
    }));
    paint();
  }

  /* ---------- add / edit ---------- */
  let tess = null;
  const loadTesseract = () => tess || (tess = new Promise((res, rej) => {
    if (window.Tesseract) return res(window.Tesseract);
    const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
    s.onload = () => res(window.Tesseract); s.onerror = () => { tess = null; rej(new Error('load')); }; document.head.append(s);
  }));

  async function shrink(file) {
    if (!file.type.startsWith('image/') || file.type === 'image/gif') return file;
    try {
      const bmp = await createImageBitmap(file);
      const k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      return await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85)) || file;
    } catch (e) { return file; }
  }

  async function edit(id) {
    const old = id ? await DB.get(id) : null;
    if (id && !old) return notFound();
    const it = old || { category: 'electronics', date: today(), warrantyMonths: 12, remindDays: 30, currency: '₪' };
    let file = null, removeFile = false, ocrText = it.ocr || '';
    const months = [[0, L('ללא', 'None')], [6, L('חצי שנה', '6 months')], [12, L('שנה', '1 year')], [24, L('שנתיים', '2 years')], [36, L('3 שנים', '3 years')]];
    const custom = !months.some(([m]) => m === Number(it.warrantyMonths));
    main.innerHTML = `
      <div class="page-head"><h1>${old ? '✏️ ' + L('עריכת קבלה', 'Edit receipt') : '📸 ' + L('קבלה חדשה', 'New receipt')}</h1>
        ${old ? `<a class="btn soft" href="#/r/${encodeURIComponent(id)}">${L('חזרה לקבלה', 'Back to receipt')}</a>` : ''}</div>
      <div class="add-grid">
        <section class="card shot">
          <div class="drop" id="drop" tabindex="0" role="button" aria-label="${L('הוספת תמונה של הקבלה', 'Add a receipt photo')}">
            <div class="drop-empty" id="drop-empty"><div class="emo big">🧾</div><b>${L('גררו לכאן תמונה או PDF של הקבלה', 'Drop a photo or PDF of the receipt here')}</b><span class="muted">${L('או הדביקו עם Ctrl+V', 'or paste with Ctrl+V')}</span></div>
            <img id="preview" alt="${L('תצוגה מקדימה של הקבלה', 'Receipt preview')}" hidden>
            <div class="pdf-badge" id="pdf-badge" hidden>📄 PDF</div>
            <div class="scan" id="scanline" hidden></div>
          </div>
          <div class="row center">
            <label class="btn lilac">📷 ${L('צילום', 'Camera')}<input type="file" accept="image/*" capture="environment" class="vh" id="cam"></label>
            <label class="btn soft">🖼️ ${L('בחירת קובץ', 'Choose file')}<input type="file" accept="image/*,application/pdf" class="vh" id="pick"></label>
            <button class="btn soft" type="button" id="rm-file" ${old && old.hasFile ? '' : 'hidden'}>🗑️ ${L('הסרת התמונה', 'Remove image')}</button>
          </div>
          <div class="ocr" id="ocr" hidden>
            <div class="row between"><b id="ocr-label">✨ ${L('קורא את הקבלה...', 'Reading the receipt...')}</b><span id="ocr-pct">0%</span></div>
            <div class="bar"><i id="ocr-bar"></i></div>
          </div>
          <button class="btn peach" type="button" id="run-ocr" hidden>✨ ${L('קריאה אוטומטית של הקבלה', 'Read the receipt automatically')}</button>
          <details class="raw" id="raw" ${ocrText ? '' : 'hidden'}><summary>${L('הטקסט שזוהה', 'Recognized text')}</summary><pre id="raw-text">${esc(ocrText)}</pre></details>
        </section>

        <form class="card form" id="form" novalidate>
          <label class="field"><span>${L('מה קניתם?', 'What did you buy?')} *</span><input name="product" value="${esc(it.product)}" placeholder="${L('למשל: מקרר, אוזניות, ספה', 'e.g. fridge, headphones, sofa')}" autocomplete="off"></label>
          <div class="two">
            <label class="field"><span>${L('חנות', 'Store')}</span><input name="store" value="${esc(it.store)}" autocomplete="off"></label>
            <label class="field"><span>${L('קטגוריה', 'Category')}</span><select name="category">${Object.keys(CATS).map((k) => `<option value="${k}" ${it.category === k ? 'selected' : ''}>${cat(k)}</option>`).join('')}</select></label>
          </div>
          <div class="two">
            <label class="field"><span>${L('תאריך קנייה', 'Purchase date')}</span><input type="date" name="date" value="${esc(it.date)}" max="${today()}"></label>
            <label class="field"><span>${L('סכום', 'Total')}</span><input type="number" name="total" inputmode="decimal" step="0.01" min="0" value="${it.total ?? ''}" placeholder="₪"></label>
          </div>
          <fieldset class="field">
            <legend>${L('תקופת אחריות', 'Warranty period')}</legend>
            <div class="chips" id="months">
              ${months.map(([m, t]) => `<button type="button" class="chip filter" data-m="${m}" aria-pressed="${!custom && Number(it.warrantyMonths) === m}">${t}</button>`).join('')}
              <button type="button" class="chip filter" data-m="custom" aria-pressed="${custom}">${L('אחר', 'Other')}</button>
            </div>
            <label class="inline-num" id="custom-wrap" ${custom ? '' : 'hidden'}><input type="number" min="1" max="240" name="customMonths" value="${custom ? esc(it.warrantyMonths) : ''}"> ${L('חודשים', 'months')}</label>
          </fieldset>
          <div class="two">
            <label class="field"><span>${L('האחריות נגמרת ב', 'Warranty ends on')}</span><input type="date" name="expiry" value="${esc(it.expiry || '')}"></label>
            <label class="field"><span>${L('להזכיר לי', 'Remind me')}</span><select name="remindDays">
              ${[[3, L('3 ימים לפני', '3 days before')], [7, L('שבוע לפני', 'A week before')], [14, L('שבועיים לפני', 'Two weeks before')], [30, L('חודש לפני', 'A month before')], [60, L('חודשיים לפני', 'Two months before')]]
                .map(([d, t]) => `<option value="${d}" ${Number(it.remindDays) === d ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
          </div>
          <p class="hint" id="exp-hint"></p>
          <details class="more" ${it.serial || it.notes ? 'open' : ''}><summary>${L('פרטים נוספים (לא חובה)', 'More details (optional)')}</summary>
            <label class="field"><span>${L('מספר סידורי', 'Serial number')}</span><input name="serial" value="${esc(it.serial)}" autocomplete="off"></label>
            <label class="field"><span>${L('הערות', 'Notes')}</span><textarea name="notes" rows="3" placeholder="${L('למשל: טלפון של המעבדה, איפה שמתי את הקופסה', 'e.g. service center phone, where the box is')}">${esc(it.notes)}</textarea></label>
          </details>
          <div class="row end"><button class="btn lilac big" type="submit">💾 ${old ? L('שמירת שינויים', 'Save changes') : L('שמירת הקבלה', 'Save receipt')}</button></div>
        </form>
      </div>`;

    const f = $('#form'), preview = $('#preview');
    let monthsVal = custom ? Number(it.warrantyMonths) || '' : Number(it.warrantyMonths);
    let expiryTouched = !!(old && old.expiry && old.date && P.addMonths(old.date, old.warrantyMonths || 0) !== old.expiry);
    const calc = () => {
      const m = monthsVal === 'custom' ? Number(f.customMonths.value) : Number(monthsVal);
      if (!expiryTouched) f.expiry.value = m && f.date.value ? P.addMonths(f.date.value, m) : '';
      const st = P.status({ date: f.date.value, expiry: f.expiry.value, remindDays: f.remindDays.value });
      const rem = f.expiry.value ? P.addDays(f.expiry.value, -Number(f.remindDays.value)) : '';
      $('#exp-hint').innerHTML = f.expiry.value
        ? `${chip(st)} ${daysText(st)}${rem >= today() ? ` · 🔔 ${L('תזכורת ב', 'Reminder on')} ${fmtDate(rem)}` : ''}`
        : `<span class="muted">${L('בלי אחריות לא תישלח תזכורת, אבל הקבלה תישמר.', 'Without a warranty no reminder is sent, but the receipt is saved.')}</span>`;
    };
    $('#months').addEventListener('click', (e) => {
      const b = e.target.closest('[data-m]'); if (!b) return;
      $$('#months [data-m]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      monthsVal = b.dataset.m === 'custom' ? 'custom' : Number(b.dataset.m);
      $('#custom-wrap').hidden = monthsVal !== 'custom'; if (monthsVal === 'custom') f.customMonths.focus();
      expiryTouched = false; calc();
    });
    if (custom) monthsVal = 'custom';
    f.customMonths.addEventListener('input', calc);
    f.date.addEventListener('change', () => { expiryTouched = false; calc(); });
    f.remindDays.addEventListener('change', calc);
    f.expiry.addEventListener('change', () => { expiryTouched = !!f.expiry.value; calc(); });
    calc();

    if (old && old.hasFile) {
      const blob = await DB.getFile(id);
      if (blob) show(blob);
    }
    function show(blob) {
      $('#drop-empty').hidden = true;
      if (blob.type === 'application/pdf') { preview.hidden = true; $('#pdf-badge').hidden = false; $('#run-ocr').hidden = true; }
      else { preview.src = objUrl(blob); preview.hidden = false; $('#pdf-badge').hidden = true; $('#run-ocr').hidden = false; }
      $('#rm-file').hidden = false;
    }
    async function take(raw) {
      if (!raw) return;
      if (!raw.type.startsWith('image/') && raw.type !== 'application/pdf') return toast(L('אפשר להעלות רק תמונה או PDF', 'Only images or PDF files'), 'err');
      file = await shrink(raw); removeFile = false; show(file);
      if (file.type.startsWith('image/')) ocr();
      else toast(L('PDF נשמר. את הפרטים ממלאים ידנית.', 'PDF saved. Fill in the details by hand.'));
    }
    async function ocr() {
      const blob = file || (old && await DB.getFile(id)); if (!blob) return;
      const box = $('#ocr'), bar = $('#ocr-bar'), pct = $('#ocr-pct');
      box.hidden = false; $('#run-ocr').hidden = true; $('#scanline').hidden = false;
      $('#ocr-label').textContent = '⏳ ' + L('מוריד את מנוע הזיהוי...', 'Loading the OCR engine...');
      try {
        const T = await loadTesseract();
        const worker = await T.createWorker(['heb', 'eng'], 1, { logger: (m) => {
          if (m.status === 'recognizing text') { $('#ocr-label').textContent = '✨ ' + L('קורא את הקבלה...', 'Reading the receipt...'); const p = Math.round(m.progress * 100); bar.style.width = p + '%'; pct.textContent = p + '%'; }
        } });
        const { data } = await worker.recognize(blob); await worker.terminate();
        ocrText = data.text || '';
        const r = P.parseReceipt(ocrText);
        const fill = (name, v) => { if (v !== null && v !== undefined && v !== '' && !f[name].value) { f[name].value = v; f[name].closest('.field').classList.add('filled'); } };
        fill('store', r.store); if (r.date) { f.date.value = r.date; f.date.closest('.field').classList.add('filled'); } fill('total', r.total);
        if (r.warrantyMonths) {
          const b = $(`#months [data-m="${r.warrantyMonths}"]`) || $('#months [data-m="custom"]');
          if (b.dataset.m === 'custom') f.customMonths.value = r.warrantyMonths; b.click();
        }
        calc();
        $('#raw').hidden = false; $('#raw-text').textContent = ocrText;
        const got = [r.store, r.date, r.total].filter(Boolean).length;
        toast(got ? L(`זיהיתי ${got} פרטים. בדקו שהכל נכון ✨`, `Found ${got} details. Check that all is right ✨`) : L('לא הצלחתי לקרוא פרטים. אפשר למלא ידנית.', 'Could not read details. You can fill them by hand.'), got ? 'ok' : '');
      } catch (e) {
        toast(L('זיהוי הטקסט נכשל. בדקו את החיבור לאינטרנט ונסו שוב, או מלאו ידנית.', 'OCR failed. Check your connection and try again, or fill in by hand.'), 'err');
        $('#run-ocr').hidden = false;
      }
      box.hidden = true; $('#scanline').hidden = true; bar.style.width = '0'; pct.textContent = '0%';
    }
    $('#cam').addEventListener('change', (e) => take(e.target.files[0]));
    $('#pick').addEventListener('change', (e) => take(e.target.files[0]));
    $('#run-ocr').addEventListener('click', ocr);
    $('#rm-file').addEventListener('click', () => {
      file = null; removeFile = true; preview.hidden = true; preview.removeAttribute('src'); $('#pdf-badge').hidden = true;
      $('#drop-empty').hidden = false; $('#run-ocr').hidden = true; $('#rm-file').hidden = true;
    });
    const drop = $('#drop');
    drop.addEventListener('click', () => $('#pick').click());
    drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('#pick').click(); } });
    drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
    drop.addEventListener('dragleave', () => drop.classList.remove('over'));
    drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('over'); take(e.dataTransfer.files[0]); });
    const onPaste = (e) => { const fl = [...(e.clipboardData?.files || [])][0]; if (fl) take(fl); };
    document.addEventListener('paste', onPaste); cleanup.push(() => document.removeEventListener('paste', onPaste));

    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!f.product.value.trim() && !f.store.value.trim()) { f.product.focus(); f.product.closest('.field').classList.add('bad'); return toast(L('כתבו מה קניתם או את שם החנות', 'Write what you bought or the store name'), 'err'); }
      const m = monthsVal === 'custom' ? Number(f.customMonths.value) || 0 : Number(monthsVal);
      const item = {
        ...(old || {}), id: old ? old.id : uid(), product: f.product.value.trim(), store: f.store.value.trim(), category: f.category.value,
        date: f.date.value || today(), total: f.total.value === '' ? null : Number(f.total.value), currency: '₪', warrantyMonths: m,
        expiry: f.expiry.value || '', remindDays: Number(f.remindDays.value), serial: f.serial.value.trim(), notes: f.notes.value.trim(), ocr: ocrText,
        created: old ? old.created : Date.now(), updated: Date.now(),
      };
      if (old && (old.expiry !== item.expiry || old.remindDays !== item.remindDays)) delete item.notified;
      if (file) { await DB.putFile(item.id, file); item.hasFile = true; }
      else if (removeFile) { item.hasFile = false; }
      try { await DB.put(item); } catch (err) { return toast(L('השמירה נכשלה. ייתכן שהאחסון בדפדפן מלא.', 'Saving failed. Browser storage may be full.'), 'err'); }
      
      toast(old ? L('השינויים נשמרו', 'Changes saved') : L('הקבלה נשמרה! 🎉', 'Receipt saved! 🎉'), 'ok');
      if (!old && window.confetti) confetti(innerWidth / 2, 220, 100);
      checkReminders();
      location.hash = '#/r/' + encodeURIComponent(item.id);
    });
  }

  /* ---------- calendar (.ics) ---------- */
  const icsEsc = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/[,;]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
  const icsDate = (iso) => iso.replace(/-/g, '');
  function icsEvent(it) {
    const name = it.product || it.store || 'Keeply';
    const end = P.addDays(it.expiry, 1);
    return ['BEGIN:VEVENT', `UID:${it.id}@keeply`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')}`,
      `DTSTART;VALUE=DATE:${icsDate(it.expiry)}`, `DTEND;VALUE=DATE:${icsDate(end)}`,
      `SUMMARY:${icsEsc(L('🛡️ האחריות נגמרת: ', '🛡️ Warranty ends: ') + name)}`,
      `DESCRIPTION:${icsEsc([it.store && L('חנות: ', 'Store: ') + it.store, it.date && L('נקנה ב: ', 'Bought on: ') + fmtDate(it.date), it.total && L('סכום: ', 'Total: ') + money(it.total), it.serial && L('מספר סידורי: ', 'Serial: ') + it.serial, it.notes].filter(Boolean).join('\n'))}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEsc(L('האחריות על ', 'Warranty for ') + name + L(' נגמרת בקרוב', ' ends soon'))}`, `TRIGGER:-P${Number(it.remindDays) || 30}D`, 'END:VALARM',
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEsc(name)}`, 'TRIGGER:PT9H', 'END:VALARM', 'END:VEVENT'].join('\r\n');
  }
  const ics = (items) => new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Keeply//NoyaAdivi//HE', 'CALSCALE:GREGORIAN', ...items.map(icsEvent), 'END:VCALENDAR'].join('\r\n')], { type: 'text/calendar' });

  /* ---------- detail ---------- */
  function notFound() {
    main.innerHTML = `<section class="empty card pop"><div class="emo big">🔎</div><h1>${L('הקבלה לא נמצאה', 'Receipt not found')}</h1>
      <p class="muted">${L('אולי היא נמחקה, או שהקישור שייך למכשיר אחר.', 'It may have been deleted, or the link belongs to another device.')}</p>
      <div class="row center"><a class="btn lilac" href="#/list">🧾 ${L('לכל הקבלות', 'All receipts')}</a></div></section>`;
  }
  async function detail(id) {
    const raw = await DB.get(id); if (!raw) return notFound();
    const it = { ...raw, st: P.status(raw, today()) };
    const blob = it.hasFile ? await DB.getFile(id) : null;
    const img = blob && blob.type.startsWith('image/');
    const rem = it.expiry ? P.addDays(it.expiry, -Number(it.remindDays || 0)) : '';
    main.innerHTML = `
      <div class="page-head"><a class="btn soft small" href="#/list">${L('→ לכל הקבלות', '← All receipts')}</a></div>
      <div class="detail">
        <section class="card photo">
          ${img ? `<button class="zoom" type="button" id="zoom" aria-label="${L('הגדלת התמונה', 'Enlarge image')}"><img src="${objUrl(blob)}" alt="${L('הקבלה', 'The receipt')}"></button>`
            : blob ? `<div class="pdf-big">📄<b>PDF</b></div>` : `<div class="pdf-big">🧾<span class="muted">${L('אין תמונה', 'No image')}</span><a class="btn soft small" href="#/edit/${encodeURIComponent(id)}">📸 ${L('הוספת תמונה', 'Add image')}</a></div>`}
        </section>
        <section class="card info">
          <div class="row between top">
            <div><h1>${esc(it.product || it.store || L('קבלה', 'Receipt'))}</h1><p class="muted">${esc(it.store)}</p>
              <div class="chips">${chip(it.st)}<span class="chip neutral">${cat(it.category)}</span>${it.demo ? `<span class="chip neutral">✨ ${L('דוגמה', 'Example')}</span>` : ''}</div></div>
            <div class="ring-wrap">${ring(it.st, 104)}<small class="muted">${daysText(it.st)}</small></div>
          </div>
          <dl class="facts">
            <div><dt>${L('תאריך קנייה', 'Purchase date')}</dt><dd>${fmtDate(it.date) || '·'}</dd></div>
            <div><dt>${L('סכום', 'Total')}</dt><dd>${money(it.total, it.currency) || '·'}</dd></div>
            <div><dt>${L('אחריות עד', 'Warranty until')}</dt><dd>${fmtDate(it.expiry) || L('ללא', 'None')}</dd></div>
            <div><dt>${L('תזכורת', 'Reminder')}</dt><dd>${rem ? fmtDate(rem) : '·'}</dd></div>
            ${it.serial ? `<div><dt>${L('מספר סידורי', 'Serial number')}</dt><dd dir="ltr">${esc(it.serial)}</dd></div>` : ''}
          </dl>
          ${it.notes ? `<p class="notes">📝 ${esc(it.notes)}</p>` : ''}
          <div class="actions">
            <a class="btn lilac" href="#/edit/${encodeURIComponent(id)}">✏️ ${L('עריכה', 'Edit')}</a>
            ${it.expiry ? `<button class="btn soft" type="button" id="cal">📅 ${L('הוספה ליומן', 'Add to calendar')}</button>` : ''}
            ${blob ? `<button class="btn soft" type="button" id="dl">⬇️ ${L('הורדת הקבלה', 'Download receipt')}</button>` : ''}
            <button class="btn soft" type="button" id="share">📤 ${L('שיתוף', 'Share')}</button>
            <button class="btn danger" type="button" id="del">🗑️ ${L('מחיקה', 'Delete')}</button>
          </div>
          ${it.ocr ? `<details class="raw"><summary>${L('הטקסט שזוהה מהקבלה', 'Text recognized from the receipt')}</summary><pre>${esc(it.ocr)}</pre></details>` : ''}
        </section>
      </div>`;
    const name = safeName(it.product || it.store);
    const ext = blob ? (blob.type === 'application/pdf' ? 'pdf' : 'jpg') : '';
    if ($('#zoom')) $('#zoom').addEventListener('click', () => { $('#viewer-img').src = $('#zoom img').src; $('#viewer').showModal(); });
    if ($('#cal')) $('#cal').addEventListener('click', () => { download(`${name}.ics`, ics([it])); toast(L('פתחו את הקובץ כדי להוסיף ליומן 📅', 'Open the file to add it to your calendar 📅'), 'ok'); });
    if ($('#dl')) $('#dl').addEventListener('click', () => download(`${name}.${ext}`, blob));
    $('#share').addEventListener('click', async () => {
      const text = [it.product, it.store, it.date && L('נקנה ב ', 'Bought ') + fmtDate(it.date), it.total && money(it.total), it.expiry && L('אחריות עד ', 'Warranty until ') + fmtDate(it.expiry)].filter(Boolean).join(' · ');
      const files = blob ? [new File([blob], `${name}.${ext}`, { type: blob.type })] : [];
      try {
        if (navigator.canShare && files.length && navigator.canShare({ files })) await navigator.share({ title: 'Keeply', text, files });
        else if (navigator.share) await navigator.share({ title: 'Keeply', text });
        else { await navigator.clipboard.writeText(text); toast(L('הפרטים הועתקו ללוח 📋', 'Details copied to clipboard 📋'), 'ok'); }
      } catch (e) { if (e.name !== 'AbortError') toast(L('השיתוף לא הצליח', 'Sharing failed'), 'err'); }
    });
    $('#del').addEventListener('click', async () => {
      if (!(await confirmBox(L('למחוק את הקבלה?', 'Delete this receipt?'), L('הקבלה והתמונה יימחקו מהמכשיר. אי אפשר לבטל את זה.', 'The receipt and its image will be removed from this device. This cannot be undone.')))) return;
      await DB.del(id); toast(L('הקבלה נמחקה', 'Receipt deleted')); location.hash = '#/list';
    });
  }

  /* ---------- reminders ---------- */
  let installEvt = null;
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; if (location.hash === '#/reminders') route(); });
  async function reminders() {
    const items = (await loadAll()).filter((i) => i.expiry && i.st.key !== 'expired');
    const up = items.map((i) => ({ ...i, rem: P.addDays(i.expiry, -Number(i.remindDays || 0)) })).sort((a, b) => a.rem.localeCompare(b.rem));
    const sup = 'Notification' in window, perm = sup ? Notification.permission : 'unsupported';
    const last = await DB.getMeta('lastCheck').catch(() => null);
    const permCard = {
      granted: `<span class="chip" style="--c:var(--mint);--c-soft:var(--mint-soft)">✅ ${L('התראות פעילות', 'Notifications on')}</span><p class="muted">${L('נבדוק כל פעם שתפתחו את Keeply, וכל שעה כשהוא פתוח. אם האתר מותקן כאפליקציה בכרום, הבדיקה רצה גם ברקע.', 'We check every time you open Keeply and every hour while it is open. If installed as an app in Chrome, it also checks in the background.')}</p>
        <div class="row"><button class="btn soft" type="button" id="test-n">🔔 ${L('שליחת התראת בדיקה', 'Send a test notification')}</button></div>`,
      default: `<p class="muted">${L('הפעילו התראות כדי לקבל תזכורת בדפדפן לפני שהאחריות פגה.', 'Turn on notifications to get a browser reminder before a warranty ends.')}</p><div class="row"><button class="btn lilac" type="button" id="ask-n">🔔 ${L('הפעלת התראות', 'Turn on notifications')}</button></div>`,
      denied: `<span class="chip" style="--c:var(--warn);--c-soft:var(--warn-soft)">🚫 ${L('ההתראות חסומות', 'Notifications blocked')}</span><p class="muted">${L('חסמתם התראות לאתר הזה. כדי להפעיל: לחצו על סמל המנעול ליד הכתובת, אפשרו התראות ורעננו את הדף. בינתיים, הוסיפו את התזכורות ליומן.', 'You blocked notifications for this site. To allow: click the lock icon next to the address, allow notifications and reload. Meanwhile, add the reminders to your calendar.')}</p><div class="row"><button class="btn soft" type="button" id="reload">🔄 ${L('רענון הדף', 'Reload page')}</button></div>`,
      unsupported: `<p class="muted">${L('הדפדפן הזה לא תומך בהתראות מאתרים. באייפון: הוסיפו את Keeply למסך הבית (שיתוף ואז "הוספה למסך הבית") ופתחו משם. בכל מקרה, התזכורות ביומן תמיד עובדות.', 'This browser does not support site notifications. On iPhone: add Keeply to the home screen (Share, then "Add to Home Screen") and open it from there. Calendar reminders always work.')}</p>`,
    }[perm];
    main.innerHTML = `
      <div class="page-head"><h1>🔔 ${L('תזכורות', 'Reminders')}</h1></div>
      <div class="rem-grid">
        <section class="card"><h2>${L('התראות בדפדפן', 'Browser notifications')}</h2>${permCard}
          ${last ? `<p class="hint">${L('בדיקה אחרונה', 'Last check')}: ${new Date(last).toLocaleString(en() ? 'en-GB' : 'he-IL')}</p>` : ''}</section>
        <section class="card"><h2>📅 ${L('תזכורות ביומן', 'Calendar reminders')}</h2>
          <p class="muted">${L('הדרך הכי בטוחה: קובץ אחד שמוסיף את כל תאריכי האחריות ליומן גוגל, אאוטלוק או אייפון, עם התראה לפני כל אחד.', 'The safest way: one file that adds every warranty date to Google, Outlook or iPhone calendar, with an alert before each one.')}</p>
          <div class="row"><button class="btn lilac" type="button" id="ics-all" ${up.length ? '' : 'disabled'}>📅 ${L('הוספת הכל ליומן', 'Add all to calendar')} (${up.length})</button></div></section>
        ${installEvt ? `<section class="card"><h2>📲 ${L('התקנה כאפליקציה', 'Install as an app')}</h2><p class="muted">${L('Keeply ייפתח בחלון משלו, יעבוד בלי אינטרנט ויבדוק תזכורות גם ברקע.', 'Keeply opens in its own window, works offline and checks reminders in the background.')}</p><div class="row"><button class="btn peach" type="button" id="install">📲 ${L('התקנה', 'Install')}</button></div></section>` : ''}
      </div>
      <h2 class="section-title">${L('התזכורות הבאות', 'Upcoming reminders')}</h2>
      ${up.length ? `<ol class="timeline">${up.map((i, n) => `<li class="pop" style="--i:${n % 8}">
          <span class="when"><b>${fmtDate(i.rem)}</b><small class="muted">${i.rem <= today() ? L('התזכורת כבר פעילה', 'Reminder is active') : L('תזכורת', 'Reminder')}</small></span>
          <a href="#/r/${encodeURIComponent(i.id)}"><b>${esc(i.product || i.store)}</b><small class="muted">${L('אחריות עד', 'Warranty until')} ${fmtDate(i.expiry)}</small></a>
          ${chip(i.st)}</li>`).join('')}</ol>`
        : `<p class="muted card">${L('אין תזכורות קרובות. קבלות עם אחריות בתוקף יופיעו כאן.', 'No upcoming reminders. Receipts with an active warranty show up here.')} <a href="#/add">${L('הוספת קבלה', 'Add a receipt')}</a></p>`}`;
    const ask = $('#ask-n');
    if (ask) ask.addEventListener('click', async () => {
      const r = await Notification.requestPermission();
      if (r === 'granted') { toast(L('מעולה! התראות הופעלו 🔔', 'Great! Notifications are on 🔔'), 'ok'); await setupBackground(); checkReminders(); }
      route();
    });
    if ($('#test-n')) $('#test-n').addEventListener('click', async () => {
      const reg = await swReady();
      const t = { title: L('🔔 ככה תיראה תזכורת מ Keeply', '🔔 This is how a Keeply reminder looks'), body: L('נזכיר לכם לפני שהאחריות נגמרת.', 'We will remind you before a warranty ends.') };
      if (reg) reg.showNotification(t.title, { body: t.body, icon: 'static/icons/icon-192.png', tag: 'keeply-test' }); else new Notification(t.title, { body: t.body, icon: 'static/icons/icon-192.png' });
    });
    if ($('#reload')) $('#reload').addEventListener('click', () => location.reload());
    if ($('#ics-all')) $('#ics-all').addEventListener('click', () => { download('keeply-reminders.ics', ics(up)); toast(L('פתחו את הקובץ כדי להוסיף ליומן 📅', 'Open the file to add it to your calendar 📅'), 'ok'); });
    if ($('#install')) $('#install').addEventListener('click', async () => { installEvt.prompt(); const c = await installEvt.userChoice; installEvt = null; if (c.outcome === 'accepted') toast(L('Keeply הותקן! 🎉', 'Keeply installed! 🎉'), 'ok'); route(); });
  }

  /* ---------- backup and privacy ---------- */
  const toDataUrl = (b) => new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
  async function data() {
    const items = await DB.all();
    const est = navigator.storage && navigator.storage.estimate ? await navigator.storage.estimate().catch(() => null) : null;
    const persisted = navigator.storage && navigator.storage.persisted ? await navigator.storage.persisted().catch(() => false) : false;
    const mb = (n) => (n / 1048576).toFixed(1);
    const demoCount = items.filter((i) => i.demo).length;
    main.innerHTML = `
      <div class="page-head"><h1>💾 ${L('גיבוי ופרטיות', 'Backup and privacy')}</h1></div>
      <div class="rem-grid">
        <section class="card"><h2>🔒 ${L('הכל נשאר אצלכם', 'Everything stays with you')}</h2>
          <p class="muted">${L('הקבלות, התמונות והתזכורות נשמרות רק בדפדפן במכשיר הזה. אין שרת, אין חשבון ואין מעקב. זיהוי הטקסט רץ גם הוא במכשיר.', 'Receipts, images and reminders are saved only in this browser on this device. No server, no account, no tracking. OCR also runs on the device.')}</p>
          ${est ? `<div class="meter"><i style="width:${Math.min(100, (est.usage / est.quota) * 100 || 0).toFixed(1)}%"></i></div><p class="hint">${L('בשימוש', 'Used')}: ${mb(est.usage)}MB ${L('מתוך', 'of')} ${mb(est.quota)}MB · ${items.length} ${L('קבלות', 'receipts')}</p>` : ''}
          ${navigator.storage && navigator.storage.persist ? (persisted ? `<span class="chip" style="--c:var(--mint);--c-soft:var(--mint-soft)">🛡️ ${L('האחסון מוגן ממחיקה אוטומטית', 'Storage protected from automatic clearing')}</span>`
            : `<div class="row"><button class="btn soft" type="button" id="persist">🛡️ ${L('הגנה על האחסון ממחיקה', 'Protect storage from clearing')}</button></div>`) : ''}
        </section>
        <section class="card"><h2>⬇️ ${L('שמירת גיבוי', 'Download a backup')}</h2>
          <p class="muted">${L('קובץ אחד עם כל הקבלות והתמונות. שמרו אותו בדרייב או במייל, ותוכלו לשחזר בכל מכשיר.', 'One file with all receipts and images. Keep it in Drive or email and restore on any device.')}</p>
          <div class="row"><button class="btn lilac" type="button" id="export" ${items.length ? '' : 'disabled'}>⬇️ ${L('הורדת גיבוי', 'Download backup')}</button></div></section>
        <section class="card"><h2>⬆️ ${L('שחזור מגיבוי', 'Restore from backup')}</h2>
          <p class="muted">${L('בחרו קובץ גיבוי של Keeply. קבלות קיימות לא יימחקו.', 'Choose a Keeply backup file. Existing receipts are kept.')}</p>
          <div class="row"><label class="btn soft">⬆️ ${L('בחירת קובץ גיבוי', 'Choose backup file')}<input type="file" accept="application/json,.json" class="vh" id="import"></label></div></section>
        <section class="card"><h2>🧹 ${L('ניקוי', 'Clean up')}</h2>
          <div class="row">
            ${demoCount ? `<button class="btn soft" type="button" id="rm-demo">✨ ${L('מחיקת הדוגמאות', 'Remove examples')} (${demoCount})</button>` : `<button class="btn soft" type="button" id="add-demo">✨ ${L('הוספת קבלות לדוגמה', 'Add example receipts')}</button>`}
            <button class="btn danger" type="button" id="wipe" ${items.length ? '' : 'disabled'}>🗑️ ${L('מחיקת הכל', 'Delete everything')}</button>
          </div></section>
      </div>`;
    if ($('#persist')) $('#persist').addEventListener('click', async () => { const ok = await navigator.storage.persist(); toast(ok ? L('האחסון מוגן 🛡️', 'Storage protected 🛡️') : L('הדפדפן לא אישר כרגע. התקנה כאפליקציה בדרך כלל עוזרת.', 'The browser declined for now. Installing as an app usually helps.'), ok ? 'ok' : ''); route(); });
    $('#export').addEventListener('click', async () => {
      const all = await DB.all(), out = [];
      for (const it of all) { const f = it.hasFile ? await DB.getFile(it.id) : null; out.push({ ...it, file: f ? await toDataUrl(f) : null }); }
      download(`keeply-backup-${today()}.json`, new Blob([JSON.stringify({ app: 'keeply', version: 1, exported: new Date().toISOString(), items: out })], { type: 'application/json' }));
      toast(L('הגיבוי ירד ✅', 'Backup downloaded ✅'), 'ok');
    });
    $('#import').addEventListener('change', async (e) => {
      const fl = e.target.files[0]; if (!fl) return;
      try {
        const j = JSON.parse(await fl.text());
        if (j.app !== 'keeply' || !Array.isArray(j.items)) throw new Error('format');
        let n = 0;
        for (const { file, ...it } of j.items) {
          if (!it.id) continue;
          if (file) { await DB.putFile(it.id, await (await fetch(file)).blob()); it.hasFile = true; }
          await DB.put(it); n++;
        }
        toast(L(`שוחזרו ${n} קבלות ✅`, `${n} receipts restored ✅`), 'ok'); window.confetti && confetti(); location.hash = '#/list';
      } catch (err) { toast(L('זה לא נראה כמו קובץ גיבוי של Keeply', 'This does not look like a Keeply backup file'), 'err'); }
    });
    if ($('#add-demo')) $('#add-demo').addEventListener('click', loadDemo);
    if ($('#rm-demo')) $('#rm-demo').addEventListener('click', async () => { for (const i of items.filter((x) => x.demo)) await DB.del(i.id); toast(L('הדוגמאות נמחקו', 'Examples removed')); route(); });
    $('#wipe').addEventListener('click', async () => {
      if (!(await confirmBox(L('למחוק את כל הקבלות?', 'Delete all receipts?'), L('כל הקבלות, התמונות והתזכורות יימחקו מהמכשיר. מומלץ להוריד גיבוי קודם.', 'All receipts, images and reminders will be removed from this device. Download a backup first.'), L('כן, למחוק הכל', 'Yes, delete all')))) return;
      await DB.clear(); await DB.setMeta('lang', root.lang); toast(L('הכל נמחק', 'Everything deleted')); route();
    });
  }

  function accessibility() {
    main.innerHTML = `<article class="card prose pop"><h1>♿ ${L('הצהרת נגישות', 'Accessibility statement')}</h1>
      <p>${L('Keeply נבנה כדי שכל אחד ואחת יוכלו להשתמש בו. האתר שואף לעמוד בתקן הישראלי 5568 ובהנחיות WCAG 2.1 ברמה AA.', 'Keeply is built so everyone can use it. The site aims to meet Israeli Standard 5568 and WCAG 2.1 level AA.')}</p>
      <h2>${L('מה יש באתר', 'What the site offers')}</h2>
      <ul>
        <li>${L('תפריט נגישות שאפשר לגרור לכל מקום במסך: הגדלת טקסט, ניגודיות גבוהה, עצירת אנימציות, הדגשת קישורים וגופן פשוט.', 'An accessibility menu you can drag anywhere: bigger text, high contrast, stop animations, highlighted links and a simple font.')}</li>
        <li>${L('מצב כהה, ותמיכה בהגדרת "הפחתת תנועה" של המערכת.', 'Dark mode, and support for the system "reduce motion" setting.')}</li>
        <li>${L('ניווט מלא במקלדת, קישור "דילוג לתוכן" ומיקוד ברור.', 'Full keyboard navigation, a "skip to content" link and a clear focus ring.')}</li>
        <li>${L('תוויות לקוראי מסך, הודעות שמוקראות אוטומטית, ותמיכה בעברית ובאנגלית.', 'Screen reader labels, announced messages, and Hebrew and English support.')}</li>
      </ul>
      <h2>${L('נתקלתם בבעיה?', 'Found a problem?')}</h2>
      <p>${L('נשמח לשמוע ולתקן. אפשר לפתוח דיווח ב', 'We would love to hear and fix it. Open an issue on ')}<a href="https://github.com/NoyaAdivi/keeply/issues" target="_blank" rel="noopener noreferrer">GitHub</a>${L(' או לכתוב לנויה ב', ' or message Noya on ')}<a href="https://www.linkedin.com/in/noya-adivi" target="_blank" rel="noopener noreferrer">LinkedIn</a>.</p>
      <p class="hint">${L('עודכן לאחרונה: דצמבר 2026', 'Last updated: December 2026')}</p></article>`;
  }

  /* ---------- router ---------- */
  let cleanup = [];
  async function route() {
    cleanup.forEach((f) => f()); cleanup = [];
    urls.forEach((u) => URL.revokeObjectURL(u)); urls = [];
    const h = location.hash.replace(/^#\/?/, '');
    const [page, arg] = [h.split('/')[0], decodeURIComponent(h.split('/').slice(1).join('/'))];
    const nav = { '': 'home', add: 'add', edit: 'add', list: 'list', r: 'list', reminders: 'reminders', data: 'data' }[page];
    $$('.site-head nav a').forEach((a) => (a.dataset.nav === nav ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    try {
      if (page === '') await home();
      else if (page === 'add') await edit(null);
      else if (page === 'edit') await edit(arg);
      else if (page === 'list') await list();
      else if (page === 'r') await detail(arg);
      else if (page === 'reminders') await reminders();
      else if (page === 'data') await data();
      else if (page === 'accessibility') accessibility();
      else { location.hash = '#/'; return; }
    } catch (e) {
      console.error(e);
      main.innerHTML = `<section class="empty card"><div class="emo big">😕</div><h1>${L('משהו השתבש', 'Something went wrong')}</h1><p class="muted">${L('ייתכן שהדפדפן חוסם אחסון (למשל בגלישה בסתר).', 'Your browser may be blocking storage (for example in private mode).')}</p><div class="row center"><button class="btn lilac" type="button" onclick="location.reload()">🔄 ${L('ניסיון נוסף', 'Try again')}</button></div></section>`;
    }
    if (!location.hash.startsWith('#main')) scrollTo({ top: 0, behavior: 'instant' });
  }
  addEventListener('hashchange', route);
  $('.skip').addEventListener('click', (e) => { e.preventDefault(); main.focus(); });

  /* ---------- service worker and reminder checks ---------- */
  let swReg = null;
  const swReady = async () => swReg || (navigator.serviceWorker ? await navigator.serviceWorker.getRegistration().catch(() => null) : null);
  async function setupBackground() {
    const reg = await swReady();
    if (!reg || !('periodicSync' in reg)) return;
    try {
      const st = await navigator.permissions.query({ name: 'periodic-background-sync' });
      if (st.state === 'granted') await reg.periodicSync.register('keeply-check', { minInterval: 12 * 60 * 60 * 1000 });
    } catch (e) {}
  }
  async function checkReminders() {
    try {
      const reg = await swReady();
      const fired = await R.run(reg || (('Notification' in window && Notification.permission === 'granted') ? { showNotification: (t, o) => new Notification(t, o) } : null));
      if (fired.length && !(('Notification' in window) && Notification.permission === 'granted') && !sessionStorage.getItem('keeply-nudged')) {
        sessionStorage.setItem('keeply-nudged', '1');
        toast(L(`⏰ יש ${fired.length} אחריות שנגמרות בקרוב`, `⏰ ${fired.length} warranties end soon`));
      }
    } catch (e) {}
  }
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').then((r) => { swReg = r; setupBackground(); checkReminders(); }).catch(() => checkReminders());
  } else checkReminders();
  setInterval(checkReminders, 60 * 60 * 1000);

  DB.setMeta('lang', root.lang).catch(() => {});
  applyLang();
  route();
})();
