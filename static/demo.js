// Keeply demo: draws a few sample receipts on a canvas so anyone can try the site without real data.
(function (root) {
  const P = root.KeeplyParse;
  const SAMPLES = [
    { store: 'אלקטרו פלוס', storeEn: 'Electro Plus', product: 'אוזניות אלחוטיות', productEn: 'Wireless headphones', cat: 'electronics', total: 449.9, back: 353, months: 12, color: '#FFB4A2' },
    { store: 'בית ונוי', storeEn: 'Home & Co', product: 'מכונת קפה', productEn: 'Coffee machine', cat: 'home', total: 1299, back: 120, months: 24, color: '#8B7BFF' },
    { store: 'מחשבים בע"מ', storeEn: 'PC World', product: 'מחשב נייד', productEn: 'Laptop', cat: 'electronics', total: 4590, back: 400, months: 36, color: '#9EE6C3' },
    { store: 'ספורט טופ', storeEn: 'Sport Top', product: 'שעון ספורט', productEn: 'Sports watch', cat: 'other', total: 799, back: 420, months: 12, color: '#FFD97A' },
  ];

  function draw(s, dateIso, en) {
    const c = document.createElement('canvas'); c.width = 520; c.height = 760;
    const g = c.getContext('2d');
    g.fillStyle = '#FFFDFB'; g.fillRect(0, 0, 520, 760);
    g.fillStyle = s.color; g.fillRect(0, 0, 520, 14);
    g.fillStyle = '#2B2140'; g.textAlign = 'center'; g.direction = en ? 'ltr' : 'rtl';
    g.font = '700 34px Rubik, Arial'; g.fillText(en ? s.storeEn : s.store, 260, 80);
    g.font = '400 20px Rubik, Arial'; g.fillStyle = '#7A6B88';
    g.fillText((en ? 'Receipt no. ' : 'קבלה מס׳ ') + (1000 + Math.round(s.total) % 900), 260, 118);
    const [y, m, d] = dateIso.split('-');
    g.fillText((en ? 'Date: ' : 'תאריך: ') + `${d}/${m}/${y}`, 260, 148);
    g.strokeStyle = '#E8DCE2'; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(30, 180); g.lineTo(490, 180); g.stroke();
    g.font = '500 24px Rubik, Arial'; g.fillStyle = '#2B2140'; g.textAlign = en ? 'left' : 'right';
    const x0 = en ? 40 : 480, x1 = en ? 480 : 40;
    g.fillText(en ? s.productEn : s.product, x0, 240);
    g.textAlign = en ? 'right' : 'left'; g.fillText(s.total.toFixed(2), x1, 240);
    g.textAlign = en ? 'left' : 'right'; g.fillStyle = '#7A6B88'; g.font = '400 20px Rubik, Arial';
    g.fillText(en ? `${s.months / 12} year warranty` : `${s.months} חודשי אחריות`, x0, 280);
    g.beginPath(); g.moveTo(30, 330); g.lineTo(490, 330); g.stroke();
    g.font = '700 30px Rubik, Arial'; g.fillStyle = '#2B2140';
    g.fillText(en ? 'Total' : 'סה"כ לתשלום', x0, 390);
    g.textAlign = en ? 'right' : 'left'; g.fillText('₪' + s.total.toFixed(2), x1, 390);
    g.textAlign = 'center'; g.font = '400 18px Rubik, Arial'; g.fillStyle = '#7A6B88';
    g.fillText(en ? 'Thank you and see you again!' : 'תודה ולהתראות!', 260, 470);
    for (let i = 0; i < 46; i++) { g.fillStyle = i % 3 ? '#2B2140' : '#FFFDFB'; g.fillRect(70 + i * 8.4, 520, i % 4 ? 3 : 6, 90); }
    return new Promise((res) => c.toBlob(res, 'image/jpeg', 0.86));
  }

  async function make(en) {
    const today = P.iso(new Date());
    const out = [];
    for (const s of SAMPLES) {
      const date = P.addDays(today, -s.back);
      out.push({
        item: { id: 'demo-' + s.cat + '-' + s.back, demo: true, store: en ? s.storeEn : s.store, product: en ? s.productEn : s.product, category: s.cat,
          date, total: s.total, currency: '₪', warrantyMonths: s.months, expiry: P.addMonths(date, s.months), remindDays: 30, notes: '', serial: '', hasFile: true, created: Date.now() },
        blob: await draw(s, date, en),
      });
    }
    return out;
  }
  root.KeeplyDemo = { make };
})(this);
