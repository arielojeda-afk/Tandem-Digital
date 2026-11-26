import { launch, open } from './harness.mjs';
const b = await launch();
const { page } = await open(b, { width: 390, height: 844, dpr: 1 });
await page.getByText('Ver la demo con un equipo de ejemplo').click();
await page.waitForTimeout(400);
await page.getByRole('listitem', { name: /Paso 4/ }).first().click();
await page.waitForTimeout(3000);
const r = await page.evaluate(() => {
  const W = document.documentElement.clientWidth;
  const out = [];
  for (const el of document.querySelectorAll('body *')) {
    const rc = el.getBoundingClientRect();
    if (rc.right > W + 1 && rc.width > 0) {
      // skip if inside a horizontally scrollable ancestor
      let p = el.parentElement, clipped = false;
      while (p && p !== document.body) { const cs = getComputedStyle(p); if (/(auto|scroll|hidden)/.test(cs.overflowX)) { clipped = true; break; } p = p.parentElement; }
      if (!clipped) out.push(el.tagName + '.' + (el.className?.baseVal ?? el.className).toString().slice(0, 90) + ' right=' + Math.round(rc.right));
    }
  }
  return { W, sw: document.documentElement.scrollWidth, out: out.slice(0, 15) };
});
console.log(JSON.stringify(r, null, 1));
await b.close();
