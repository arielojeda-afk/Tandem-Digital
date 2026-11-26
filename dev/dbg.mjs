import { launch, open } from './harness.mjs';
const b = await launch();
const { page } = await open(b, { width: 390, height: 844, dpr: 2 });
await page.getByRole('button', { name: /Cómo se juega/ }).click(); await page.waitForTimeout(400);
await page.getByRole('radio', { name: 'El mazo' }).click(); await page.waitForTimeout(300);
await page.getByRole('button', { name: /^Funciones · 16/ }).click(); await page.waitForTimeout(500);
const r = await page.evaluate(() => {
  const btn = [...document.querySelectorAll('button')].find(b => b.getAttribute('aria-label') === 'Dar vuelta R02');
  const card = btn.querySelector('.tcard');
  const cr = card.getBoundingClientRect();
  const out = [];
  for (const el of card.querySelectorAll('*')) { const r = el.getBoundingClientRect(); if (r.bottom > cr.bottom + 1 && r.width > 0) out.push(el.tagName + '.' + String(el.className?.baseVal ?? el.className).slice(0, 50) + ' ' + Math.round(r.top - cr.top) + '..' + Math.round(r.bottom - cr.top) + ' h=' + Math.round(cr.height)); }
  return out.slice(0, 8);
});
console.log(r.join('\n'));
await b.close();
