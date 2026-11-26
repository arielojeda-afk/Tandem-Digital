import { launch, open, shot } from './harness.mjs';
const b = await launch();
const { page, errors } = await open(b, { width: 390, height: 844, dpr: 2 });
await page.waitForTimeout(900);
await shot(page, 'w3-m', false);
await page.getByRole('button', { name: /Cómo se juega/ }).click(); await page.waitForTimeout(500);
await shot(page, 'howto-m', false);
await page.getByRole('radio', { name: 'El mazo' }).click(); await page.waitForTimeout(400);
await page.getByRole('button', { name: /^Funciones · 16/ }).click(); await page.waitForTimeout(400);
await page.getByRole('button', { name: 'Dar vuelta R01' }).click(); await page.waitForTimeout(700);
await shot(page, 'howto-deck-m', false);
const counts = {};
for (const [k, label] of [['g', /^Guías y objetivo/], ['e', /^Expectativas · 36/], ['f', /^Funciones · 16/], ['n', /^No negociables · 10/]]) {
  await page.getByRole('button', { name: label }).click(); await page.waitForTimeout(300);
  counts[k] = await page.getByRole('button', { name: /^Dar vuelta/ }).count();
}
console.log('cartas en el mazo:', counts, 'total', Object.values(counts).reduce((a, x) => a + x, 0));
await page.keyboard.press('Escape'); await page.waitForTimeout(300);
await page.getByRole('button', { name: /Tenés el kit/ }).click(); await page.waitForTimeout(400);
await shot(page, 'kit-m', false);
console.log(errors.join('\n') || 'sin errores');
await b.close();
