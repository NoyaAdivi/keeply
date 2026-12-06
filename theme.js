/* theme.js: Keeply's own look and motion ("paper and stamps").
   - draws the animated scene next to the greeting on the home screen
   - plays the entrance motion only when you move to another screen, never on a tap
   - keeps the scene moving smoothly when the screen redraws, and counts numbers up
   Nothing here changes data or behavior. Everything stops for reduced motion
   or when "stop animations" is on in the accessibility menu. */
(() => {
  'use strict';
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const still = () => RM || document.documentElement.classList.contains('nk-still');
  const T0 = performance.now();
  const SCENE = `<svg viewBox="0 0 360 210" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="180" cy="196" rx="150" ry="9" fill="var(--k-shadow)"/>
  <g class="k-stack">
    <g transform="translate(250 92) rotate(9)"><rect x="-38" y="0" width="76" height="96" rx="4" fill="var(--k-paper)" stroke="var(--k-line)" stroke-width="2"/><rect x="-26" y="14" width="40" height="5" rx="2.5" fill="var(--k-lav)"/><rect x="-26" y="26" width="52" height="4" rx="2" fill="var(--k-line)"/><rect x="-26" y="36" width="44" height="4" rx="2" fill="var(--k-line)"/></g>
    <g transform="translate(262 100) rotate(-5)"><rect x="-38" y="0" width="76" height="92" rx="4" fill="var(--k-paper)" stroke="var(--k-line)" stroke-width="2"/><rect x="-26" y="14" width="34" height="5" rx="2.5" fill="var(--k-apri)"/><rect x="-26" y="26" width="52" height="4" rx="2" fill="var(--k-line)"/><rect x="-26" y="36" width="40" height="4" rx="2" fill="var(--k-line)"/><rect x="-26" y="66" width="52" height="7" rx="3" fill="var(--k-mint)"/></g>
  </g>
  <g class="k-shield"><path d="M318 46l20 8v14c0 13-9 22-20 26-11-4-20-13-20-26V54z" fill="var(--k-mint)" stroke="var(--k-mint-d)" stroke-width="2.5"/><path d="M309 70l7 7 12-14" fill="none" stroke="var(--k-mint-d)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g>
  <g class="k-receipt">
    <path d="M70 56h110v118l-9-6-9 6-9-6-9 6-9-6-9 6-9-6-9 6-9-6-9 6-9-6-11 6z" fill="var(--k-paper)" stroke="var(--k-line)" stroke-width="2"/>
    <rect x="84" y="76" width="50" height="7" rx="3.5" fill="var(--k-ink)" opacity=".75"/>
    <rect x="84" y="92" width="82" height="4" rx="2" fill="var(--k-line)"/><rect x="84" y="102" width="64" height="4" rx="2" fill="var(--k-line)"/><rect x="84" y="112" width="74" height="4" rx="2" fill="var(--k-line)"/>
    <path d="M84 126h82" stroke="var(--k-line)" stroke-width="2" stroke-dasharray="4 4"/>
    <text x="166" y="148" text-anchor="end" font-size="15" font-weight="700" fill="var(--k-ink)" style="font-family:var(--k-mono)">₪249.90</text>
    <g class="k-stamp"><g transform="translate(124 110) rotate(-14)"><rect x="-44" y="-17" width="88" height="34" rx="8" fill="none" stroke="var(--k-rose-d)" stroke-width="3"/><rect x="-39" y="-12" width="78" height="24" rx="5" fill="none" stroke="var(--k-rose-d)" stroke-width="1.5"/><text x="0" y="6" text-anchor="middle" font-size="16" font-weight="700" fill="var(--k-rose-d)" class="k-stamp-t" data-en="Covered">באחריות</text></g></g>
  </g>
  <g class="k-printer">
    <rect x="46" y="22" width="158" height="46" rx="16" fill="var(--k-mint)" stroke="var(--k-mint-d)" stroke-width="2.5"/>
    <rect x="64" y="52" width="122" height="7" rx="3.5" fill="var(--k-mint-d)" opacity=".55"/>
    <circle cx="70" cy="38" r="5" class="k-led" fill="var(--k-apri-d)"/><rect x="84" y="34" width="40" height="7" rx="3.5" fill="#fff" opacity=".7"/>
  </g>
  <g class="k-bell" transform="translate(30 138)"><circle r="20" fill="var(--k-apri)" stroke="var(--k-apri-d)" stroke-width="2"/><text y="7" text-anchor="middle" font-size="20">⏰</text></g>
</svg>`;

  /* the scene is redrawn with the screen, so its animations continue from where they were */
  function scene() {
    const hello = document.querySelector('.hello');
    if (!hello || hello.querySelector('.t-scene')) return;
    const s = document.createElement('div');
    s.className = 't-scene';
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = SCENE;
    if (document.documentElement.lang === 'en') s.querySelectorAll('[data-en]').forEach(x => { x.textContent = x.dataset.en; });
    hello.appendChild(s);
    hello.classList.add('t-hello');
    if (s.getAnimations) requestAnimationFrame(() => s.getAnimations({ subtree: true }).forEach(a => { try { a.currentTime = performance.now() - T0; } catch (e) { } }));
  }

  /* numbers count up when a screen opens */
  function countUp(root) {
    root.querySelectorAll('.stat .n, .ring b, .big-n').forEach(el => {
      const txt = el.textContent, m = txt.match(/\d[\d,]*(\.\d+)?/);
      if (!m) return;
      const target = parseFloat(m[0].replace(/,/g, '')), dec = m[1] ? m[1].length - 1 : 0;
      if (!isFinite(target) || target === 0) return;
      const t0 = performance.now(), dur = 850;
      const step = now => {
        if (!el.isConnected) return;
        const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3), v = target * e;
        el.textContent = k < 1 ? txt.replace(m[0], dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US')) : txt;
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  let lastView = null, timer = null;
  function onRender() {
    const main = document.getElementById('main');
    if (!main) return;
    scene();
    if (typeof extra === 'function') extra(main);
    const view = location.hash.slice(1) || 'home';
    if (view === lastView) return;
    lastView = view;
    if (still()) return;
    main.classList.add('t-enter');
    clearTimeout(timer);
    timer = setTimeout(() => main.classList.remove('t-enter'), 1400);
    countUp(main);
  }
  function start() {
    const main = document.getElementById('main');
    if (!main) return;
    
    let queued = false;
    new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; onRender(); }); } })
      .observe(main, { childList: true, subtree: true });
    onRender();
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
