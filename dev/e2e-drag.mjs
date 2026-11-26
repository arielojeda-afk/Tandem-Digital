// Arrastre con mouse y con el dedo (mantener apretado), y la carta ampliada durante el turno privado.
import { launch, open, shot } from './harness.mjs';
import assert from 'node:assert/strict';
const b = await launch();
const drag = async (page, from, to, touch) => {
  const a = await from.boundingBox(); const z = await to.boundingBox();
  const sx = a.x + a.width / 2, sy = a.y + a.height / 3, ex = z.x + z.width / 2, ey = z.y + z.height / 2;
  if (touch) {
    const cdp = await page.context().newCDPSession(page);
    const pt = (x, y) => [{ x, y, id: 1 }];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(sx, sy) });
    await page.waitForTimeout(380);
    for (let i = 1; i <= 12; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(sx + (ex - sx) * i / 12, sy + (ey - sy) * i / 12) }); await page.waitForTimeout(16); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else {
    await page.mouse.move(sx, sy); await page.mouse.down();
    for (let i = 1; i <= 14; i++) await page.mouse.move(sx + (ex - sx) * i / 14, sy + (ey - sy) * i / 14);
    await page.mouse.up();
  }
  await page.waitForTimeout(400);
};
const state = async page => { const st = JSON.parse(await page.evaluate(() => localStorage.getItem('tandem-v7'))); return st.state.sessions[st.state.currentId]; };

for (const touch of [false, true]) {
  const { page, errors } = await open(b, touch ? { width: 390, height: 844, dpr: 2, touch: true } : { width: 1280, height: 900, dpr: 1 });
  await page.getByRole('button', { name: 'Iniciar una partida' }).click();
  await page.getByLabel('Nombre del proyecto').fill('Arrastre');
  await page.getByRole('button', { name: 'Seguir' }).click();
  await page.getByLabel('Líder del proyecto').fill('Ana');
  for (const n of ['Beto', 'Ceci']) { await page.getByLabel('Agregar participante').fill(n); await page.getByRole('button', { name: 'Agregar' }).click(); }
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: /^(Seguir|Empezar la partida)$/ }).click();
  await page.waitForTimeout(400);
  for (let i = 0; i < 3; i++) { await page.getByRole('navigation', { name: 'Acciones de la partida' }).getByRole('button').last().click(); await page.waitForTimeout(250); const ig = page.getByRole('button', { name: 'Seguir igual' }); if (await ig.count()) { await ig.click(); await page.waitForTimeout(250); } }
  await page.getByRole('button', { name: 'Empezar su turno' }).click();
  await page.getByRole('button', { name: 'Soy Ana, empezar' }).click(); await page.waitForTimeout(500);
  const tray = page.locator('[data-drop="tray"]');
  await drag(page, page.getByRole('button', { name: /^E02,/ }), tray, touch);
  let s = await state(page);
  assert.deepEqual(s.expectations[s.participants[0].id].cards, ['E02'], (touch ? 'dedo' : 'mouse') + ': arrastrar una carta a la bandeja');
  // carta ampliada durante el turno
  await page.getByRole('button', { name: 'Ampliar E05 y ver el dorso' }).click(); await page.waitForTimeout(400);
  await page.getByRole('button', { name: 'Ver el dorso', exact: true }).click(); await page.waitForTimeout(600);
  await shot(page, 'drag-zoom-' + (touch ? 't' : 'm'), false);
  await page.getByRole('button', { name: 'Elegir esta carta' }).click(); await page.waitForTimeout(400);
  s = await state(page);
  assert.deepEqual(s.expectations[s.participants[0].id].cards, ['E02', 'E05'], 'elegir desde la carta ampliada');
  console.log(touch ? 'dedo' : 'mouse', 'ok', errors.join(' | ') || '');
  await page.close();
}
await b.close();
