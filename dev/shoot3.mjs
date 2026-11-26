import { launch, open, shot } from './harness.mjs';
import { readFileSync } from 'node:fs';
// Final de la demo: firmar todo y cerrar
const b = await launch();
for (const [w, h, tag] of [[1440, 900, 'd'], [390, 844, 'm']]) {
  const { page, errors } = await open(b, { width: w, height: h, dpr: 1 });
  await page.getByText('Ver la demo con un equipo de ejemplo').click();
  await page.waitForTimeout(400);
  await page.getByRole('listitem', { name: /Paso 7/ }).first().click();
  await page.waitForTimeout(500);
  await page.getByRole('navigation', { name: 'Etapas del paso' }).getByRole('button', { name: /Firmas/ }).click();
  await page.waitForTimeout(500);
  for (let k = 0; k < 5; k++) {
    await page.getByRole('button', { name: 'Firmar' }).first().click();
    await page.waitForTimeout(400);
    if (k < 2) {
      const pad = page.getByLabel('Espacio para firmar'); const bx = await pad.boundingBox();
      await page.mouse.move(bx.x + 40, bx.y + 110); await page.mouse.down();
      for (let i = 0; i < 24; i++) await page.mouse.move(bx.x + 40 + i * 10, bx.y + 110 - Math.sin(i / 2.2) * (24 + k * 8));
      await page.mouse.up();
      await page.getByRole('button', { name: 'Guardar la firma' }).click();
    } else { await page.getByRole('checkbox').check(); await page.getByRole('button', { name: 'Confirmar sin firmar' }).click(); }
    await page.waitForTimeout(350);
  }
  await page.getByRole('navigation', { name: 'Acciones de la partida' }).getByRole('button').last().click();
  await page.waitForTimeout(1500);
  await shot(page, 'final-' + tag);
  console.log(tag, errors.join('\n') || 'sin errores');
}
await b.close();
