// Barrido de anchos: sin desbordes horizontales en bienvenida, configuración, cada paso de la demo y el final.
import { launch, open } from './harness.mjs';
const b = await launch();
const widths = [320, 375, 390, 430, 768, 1024, 1440];
const problems = [];
const check = async (page, w, where) => {
  const r = await page.evaluate(() => {
    const W = document.documentElement.clientWidth;
    const bad = [];
    for (const el of document.querySelectorAll('body *')) {
      const rc = el.getBoundingClientRect();
      if (rc.width === 0 || rc.right <= W + 1) continue;
      let p = el.parentElement, clipped = false;
      while (p && p !== document.body) { if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(p).overflowX)) { clipped = true; break; } p = p.parentElement; }
      if (!clipped && getComputedStyle(el).position !== 'fixed') bad.push(el.tagName + '.' + String(el.className?.baseVal ?? el.className).slice(0, 60));
    }
    return { sw: document.documentElement.scrollWidth, W, bad: bad.slice(0, 3) };
  });
  if (r.sw > r.W || r.bad.length) problems.push(`${w}px ${where}: scrollWidth ${r.sw} > ${r.W} ${r.bad.join(' | ')}`);
};
for (const w of widths) {
  const { page, errors } = await open(b, { width: w, height: 800, dpr: 1 });
  await check(page, w, 'bienvenida');
  await page.getByRole('button', { name: 'Iniciar una partida' }).click(); await page.waitForTimeout(300);
  await check(page, w, 'configuración');
  await page.getByRole('button', { name: 'Volver al inicio' }).click(); await page.waitForTimeout(300);
  await page.getByText('Ver la demo con un equipo de ejemplo').click(); await page.waitForTimeout(500);
  for (let n = 0; n <= 7; n++) {
    await page.getByRole('listitem', { name: new RegExp(n === 0 ? 'Apertura' : 'Paso ' + n + ',') }).first().click();
    await page.waitForTimeout(n === 4 ? 2600 : 500);
    const subs = page.getByRole('navigation', { name: 'Etapas del paso' }).getByRole('button');
    const k = await subs.count();
    if (!k) await check(page, w, 'paso ' + n);
    for (let i = 0; i < k; i++) { await subs.nth(i).click(); await page.waitForTimeout(450); await check(page, w, `paso ${n}.${i}`); }
  }
  // turno privado en una partida nueva
  await page.getByRole('button', { name: 'Menú de la partida' }).click();
  await page.getByRole('button', { name: /Salir al inicio/ }).click(); await page.waitForTimeout(300);
  await page.getByRole('button', { name: 'Iniciar una partida' }).click();
  await page.getByLabel('Nombre del proyecto').fill('Prueba de anchos con un nombre de proyecto bastante largo');
  await page.getByRole('button', { name: 'Seguir' }).click();
  await page.getByLabel('Líder del proyecto').fill('María José Fernández de la Torre');
  for (const n of ['Bartolomé Estigarribia', 'Cecilia']) { await page.getByLabel('Agregar participante').fill(n); await page.getByRole('button', { name: 'Agregar' }).click(); }
  await check(page, w, 'configuración equipo');
  await page.getByRole('button', { name: 'Seguir' }).click(); await page.waitForTimeout(300); await check(page, w, 'configuración modalidad');
  await page.getByRole('button', { name: 'Seguir' }).click(); await page.waitForTimeout(400); await check(page, w, 'configuración recorrido');
  await page.getByRole('button', { name: 'Empezar la partida' }).click(); await page.waitForTimeout(400);
  await check(page, w, 'apertura real');
  await page.getByRole('listitem', { name: /Paso 1,/ }).first().click().catch(() => {});
  for (let i = 0; i < 3; i++) { await page.getByRole('navigation', { name: 'Acciones de la partida' }).getByRole('button').last().click(); await page.waitForTimeout(250); const ig = page.getByRole('button', { name: 'Seguir igual' }); if (await ig.count()) { await ig.click(); await page.waitForTimeout(250); } }
  await check(page, w, 'paso 3 real');
  await page.getByRole('button', { name: 'Empezar su turno' }).click(); await page.waitForTimeout(400);
  await check(page, w, 'portada del turno');
  await page.getByRole('button', { name: /empezar$/ }).click(); await page.waitForTimeout(500);
  await check(page, w, 'turno');
  if (errors.length) problems.push(w + ' errores: ' + errors.join(' | '));
  await page.close();
}
console.log(problems.length ? problems.join('\n') : 'sin desbordes en ' + widths.join(', '));
await b.close();
