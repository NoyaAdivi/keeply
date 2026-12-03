// Keeply reminders: decide which warranties need a reminder today and show a notification.
// Shared by the page (on open and every hour) and the service worker (periodic background sync).
(function (root) {
  const P = root.KeeplyParse;
  const due = (items, today = P.iso(new Date())) => items.filter((it) => {
    if (!it.expiry || it.archived) return false;
    const days = Number(it.remindDays) || 0;
    const from = P.addDays(it.expiry, -days);
    const key = it.expiry + ':' + days;
    return today >= from && today <= it.expiry && it.notified !== key;
  });

  function text(it, lang, today) {
    const left = P.daysBetween(today, it.expiry);
    const name = it.product || it.store || (lang === 'en' ? 'your item' : 'המוצר שלך');
    if (lang === 'en') return { title: `⏰ Warranty for ${name} ends ${left === 0 ? 'today' : `in ${left} days`}`, body: 'Something not working? Now is the time to use it. Tap to see the receipt.' };
    return { title: `⏰ האחריות על ${name} ${left === 0 ? 'נגמרת היום' : `נגמרת בעוד ${left} ימים`}`, body: 'משהו לא עובד? זה הזמן לממש אותה. לחצו כדי לראות את הקבלה.' };
  }

  async function run(reg) {
    const DB = root.KeeplyDB;
    const today = P.iso(new Date());
    const lang = (await DB.getMeta('lang')) || 'he';
    const list = due(await DB.all(), today);
    const canShow = reg && typeof Notification !== 'undefined' && Notification.permission === 'granted';
    for (const it of list) {
      if (canShow) {
        const { title, body } = text(it, lang, today);
        await reg.showNotification(title, { body, icon: 'static/icons/icon-192.png', badge: 'static/icons/icon-192.png', tag: 'keeply-' + it.id, data: { id: it.id }, dir: lang === 'en' ? 'ltr' : 'rtl', lang });
        it.notified = it.expiry + ':' + (Number(it.remindDays) || 0);
        await DB.put(it);
      }
    }
    await DB.setMeta('lastCheck', new Date().toISOString());
    return list;
  }
  root.KeeplyReminders = { due, run, text };
})(typeof self !== 'undefined' ? self : this);
