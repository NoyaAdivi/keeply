// Tests for the receipt parser and warranty math. Run with: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../static/parse.js');

const TODAY = new Date(2026, 11, 3); // 3 Dec 2026

test('reads a Hebrew receipt', () => {
  const text = `אלקטרו פלוס\nח.פ 512345678\nתאריך: 14/03/2026 12:40\nאוזניות אלחוטיות 449.90\n12 חודשי אחריות\nסה"כ לתשלום 449.90`;
  const r = P.parseReceipt(text, TODAY);
  assert.equal(r.store, 'אלקטרו פלוס');
  assert.equal(r.date, '2026-03-14');
  assert.equal(r.total, 449.9);
  assert.equal(r.warrantyMonths, 12);
});

test('reads an English receipt', () => {
  const text = `PC World\nInvoice 7781\n2026-01-05\nLaptop 4,590.00\n3 year warranty\nTOTAL 4,590.00`;
  const r = P.parseReceipt(text, TODAY);
  assert.equal(r.store, 'PC World');
  assert.equal(r.date, '2026-01-05');
  assert.equal(r.total, 4590);
  assert.equal(r.warrantyMonths, 36);
});

test('ignores dates in the future and short years work', () => {
  assert.equal(P.findDate('valid until 01/01/2030\nbought 02.11.26', TODAY), '2026-11-02');
});

test('fixes OCR letter mistakes inside numbers', () => {
  assert.equal(P.findDate('תאריך 1O/O5/2026', TODAY), '2026-05-10');
});

test('warranty words in Hebrew', () => {
  assert.equal(P.findWarrantyMonths('שנתיים אחריות יבואן'), 24);
  assert.equal(P.findWarrantyMonths('אחריות לשנה'), 12);
  assert.equal(P.findWarrantyMonths('3 שנות אחריות'), 36);
  assert.equal(P.findWarrantyMonths('ללא'), null);
});

test('total falls back to the largest amount', () => {
  assert.equal(P.findTotal('item 12.50\nitem 99.90\ncash 100.00'), 100);
});

test('addMonths keeps the end of month safe', () => {
  assert.equal(P.addMonths('2026-01-31', 1), '2026-02-28');
  assert.equal(P.addMonths('2026-03-14', 24), '2028-03-14');
});

test('status: active, soon, expired, none', () => {
  assert.equal(P.status({ date: '2026-01-01', expiry: '2027-06-01', remindDays: 30 }, '2026-12-03').key, 'active');
  assert.equal(P.status({ date: '2026-01-01', expiry: '2026-12-20', remindDays: 30 }, '2026-12-03').key, 'soon');
  assert.equal(P.status({ date: '2025-01-01', expiry: '2026-11-01', remindDays: 30 }, '2026-12-03').key, 'expired');
  assert.equal(P.status({ date: '2026-01-01', expiry: '' }, '2026-12-03').key, 'none');
});
