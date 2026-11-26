import { launch, open, shot } from './harness.mjs';
const b = await launch();
for (const [w, h, tag] of [[390, 844, 'm'], [1440, 900, 'd']]) {
  const { page, errors } = await open(b, { width: w, height: h, dpr: tag === 'm' ? 2 : 1 });
  await page.waitForTimeout(1200);
  await shot(page, `w-${tag}`, false);
  await page.getByText('Ver la demo con un equipo de ejemplo').click();
  await page.waitForTimeout(500);
  // Vamos al paso 4 (mapa)
  await page.getByRole('listitem', { name: /Paso 4/ }).first().click();
  await page.waitForTimeout(3200);
  await shot(page, `map-${tag}`);
  console.log(tag, errors.join('\n') || 'sin errores');
}
await b.close();
