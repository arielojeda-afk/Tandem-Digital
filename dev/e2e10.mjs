// Partida remota de 10 personas en escritorio: códigos por chat, reglas de 7 a 10, timer, pendientes y PDF.
import { launch, open, shot } from './harness.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';
import { execSync } from 'node:child_process';
import assert from 'node:assert/strict';

const b = await launch();
const { page, errors } = await open(b, { width: 1366, height: 860, dpr: 1 });
await page.addInitScript(() => {
  window.__downloads = [];
  window.claude = { use: async n => n === 'downloads' ? { save: async ({ filename, data }) => { const u = new Uint8Array(await data.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); window.__downloads.push({ filename, b64: btoa(s) }); } } : null };
});
await page.reload(); await page.waitForTimeout(400);
process.on('unhandledRejection', async e => { console.error('FALLO:', String(e?.message ?? e).split('\n')[0], errors.join('\n')); try { await page.screenshot({ path: 'shots/e2e10-fail.png' }); } catch {} process.exit(1); });
const log = (...a) => console.log('·', ...a);
const cont = async () => {
  await page.getByRole('navigation', { name: 'Acciones de la partida' }).getByRole('button').last().click();
  await page.waitForTimeout(300);
  const igual = page.getByRole('button', { name: 'Seguir igual' });
  if (await igual.count()) { await igual.click(); await page.waitForTimeout(300); }
};
const names = ['Ana Uno', 'Beto Dos', 'Ceci Tres', 'Dani Cuatro', 'Eva Cinco', 'Fede Seis', 'Gabi Siete', 'Hugo Ocho', 'Iris Nueve', 'Juan Diez'];

await page.getByRole('button', { name: 'Iniciar una partida' }).click();
await page.getByLabel('Nombre del proyecto').fill('Nueva sucursal');
await page.getByRole('button', { name: 'Seguir' }).click();
await page.getByLabel('Líder del proyecto').fill(names[0]);
for (const n of names.slice(1)) { await page.getByLabel('Agregar participante').fill(n); await page.getByRole('button', { name: 'Agregar' }).click(); }
assert.equal(await page.getByLabel('Agregar participante').isDisabled(), true, 'no se puede pasar de 10');
await page.getByRole('button', { name: 'Seguir' }).click();
await page.getByRole('button', { name: /^Remota/ }).click();
await page.getByRole('button', { name: /^Un facilitador externo/ }).click();
await page.getByLabel('Nombre de quien facilita').fill('Facilitador LUPE');
await page.getByRole('button', { name: 'Seguir' }).click();
await page.getByText(/Así va a ser la partida/).waitFor();
assert.ok((await page.locator('main').innerText()).includes('115'), '115 minutos con 10 personas');
await page.getByRole('button', { name: 'Empezar la partida' }).click();
await page.waitForTimeout(400);
log('configuración remota ok');

// Timer: forzar el paso 0 casi terminado y ver el aviso sin cambio de paso
await page.evaluate(() => {
  const st = JSON.parse(localStorage.getItem('tandem-v7'));
  const s = st.state.sessions[st.state.currentId];
  s.timer.stepElapsed = { 0: 5 * 60_000 - 2500 }; s.timer.running = true; s.timer.since = Date.now(); s.timer.lastTick = Date.now();
  localStorage.setItem('tandem-v7', JSON.stringify(st));
});
await page.reload(); await page.waitForTimeout(4500);
const t = await page.locator('header').innerText();
assert.ok(/\+00:0\d/.test(t), 'el timer pasa a tiempo extra: ' + t.slice(0, 80));
assert.ok((await page.getByRole('status').innerText()).includes('Se cumplió el tiempo'), 'aviso al llegar a cero');
assert.ok((await page.locator('h1').innerText()).includes('Apertura'), 'no cambia de paso solo');
log('timer ok');

// Pausa desde el menú
await page.getByRole('button', { name: 'Menú de la partida' }).click();
await page.getByRole('button', { name: 'Pausar la partida' }).click();
assert.equal(await page.getByRole('button', { name: 'Reanudar la partida' }).count(), 1, 'pausa');
await page.getByRole('button', { name: 'Reanudar la partida' }).click();
await page.keyboard.press('Escape');
await page.waitForTimeout(300);

await cont(); await cont(); await cont(); // apertura, objetivo y impacto con avisos
// Pendiente desde Cinco dedos: falta información
await page.getByRole('button', { name: /^Cinco dedos/ }).click();
let dlg = page.getByRole('dialog').filter({ hasText: 'Cinco dedos' });
await dlg.getByLabel('Tema del acuerdo').fill('Presupuesto de la sucursal');
await dlg.getByLabel('Propuesta').fill('Usamos el presupuesto del año pasado.');
await dlg.getByRole('button', { name: 'Contar hasta tres' }).click();
await page.waitForTimeout(3100);
for (let i = 0; i < 10; i++) await dlg.getByRole('radiogroup', { name: 'Dedos de ' + names[i] }).getByRole('radio', { name: new RegExp('^' + (i === 3 ? 1 : 4) + ' dedos') }).click();
await dlg.getByRole('button', { name: 'Registrar la votación' }).click();
await dlg.getByRole('button', { name: 'Falta información' }).click();
await dlg.getByLabel('Qué falta decidir').fill('Aprobación del presupuesto 2027');
await dlg.getByLabel('Para cuándo').fill('2026-12-15');
await dlg.getByRole('button', { name: 'Anotar el pendiente' }).click();
await dlg.getByText('Quedó como pendiente', { exact: true }).first().waitFor();
await dlg.getByRole('button', { name: 'Listo' }).click();
await page.waitForTimeout(300);
log('pendiente desde Cinco dedos ok');

// Paso 3 por códigos
assert.ok((await page.locator('main').innerText()).includes('Códigos por el chat de la videollamada'), 'modo remoto con códigos');
await page.getByRole('button', { name: 'Cuenta de tres' }).click();
await page.waitForTimeout(400);
const codes = ['E07 E31*', '7 9', 'E24 E14*', 'e1, e24', 'E06* E31', 'E07 E36', 'E12', 'E20 E19*', 'E31 E09', 'E40 E03'];
for (let i = 0; i < 10; i++) {
  await page.getByLabel('Códigos de ' + names[i]).fill(codes[i]);
  if (i < 9) await page.getByLabel('Códigos de ' + names[i]).press('Enter');
}
assert.ok((await page.locator('main').innerText()).includes('E40 no es un código válido'), 'valida códigos');
await page.getByLabel('Códigos de ' + names[9]).fill('E03 E31*');
await page.getByLabel('Códigos de ' + names[9]).press('Enter');
await page.waitForTimeout(300);
await shot(page, 'e2e10-codes');
await cont(); // ronda
for (let i = 0; i < 10; i++) { await page.getByRole('button', { name: 'Revelar sus cartas' }).first().click(); await page.waitForTimeout(120); }
await cont();
await page.waitForTimeout(3500);
const m = await page.getByRole('list', { name: 'Mapa de coincidencias' }).innerText();
assert.ok(/E31[\s\S]*×4/.test(m), 'E31 elegida por 4 personas');
await shot(page, 'e2e10-map');
await cont();
log('códigos y mapa ok');

// Paso 5 con 10 personas
await cont(); // a Funciones
const take = async (person, code) => {
  await page.getByRole('button', { name: new RegExp('^' + person.split(' ')[0]) }).first().click();
  await page.getByRole('button', { name: new RegExp('^' + code + ',') }).click();
  await page.waitForTimeout(150);
};
const plan = ['R01', 'R05', 'R15', 'R06', 'R10', 'R05', 'R06', 'R12', 'R04', 'R14'];
for (let i = 0; i < 10; i++) await take(names[i], plan[i]);
await take(names[9], 'R01');
let st = JSON.parse(await page.evaluate(() => localStorage.getItem('tandem-v7')));
let s = st.state.sessions[st.state.currentId];
assert.equal(s.participants.filter(p => s.functions[p.id].includes('R05')).length, 2, 'con 10 personas se repite el Herrero');
assert.equal(s.participants.filter(p => s.functions[p.id].includes('R01')).length, 1, 'la Capitana no se repite');
await cont(); // chequeo
await shot(page, 'e2e10-check');
const chk = await page.locator('main').innerText();
assert.ok(chk.includes('E24 la cuida La Sanadora') === false, 'R12 cubre E24');
await cont(); // tándems
for (let i = 0; i < 10; i++) await page.getByRole('radiogroup', { name: 'Quién cubre a ' + names[i] }).getByRole('radio', { name: new RegExp(names[(i + 1) % 10].split(' ')[0]) }).click();
await cont();
for (const c of ['N03', 'N05', 'N08']) await page.getByRole('button', { name: new RegExp('^' + c + ', no negociable') }).click();
await cont(); await cont(); await cont();
log('funciones y no negociables ok');

// Paso 7: firmas por confirmación
await page.getByRole('navigation', { name: 'Etapas del paso' }).getByRole('button', { name: /Firmas/ }).click();
await page.waitForTimeout(300);
for (let k = 0; k < 10; k++) {
  await page.getByRole('button', { name: 'Firmar' }).first().click();
  await page.waitForTimeout(250);
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Confirmar sin firmar' }).click();
  await page.waitForTimeout(250);
}
await cont();
await page.waitForTimeout(800);
const igual = page.getByRole('button', { name: 'Seguir igual' });
if (await igual.count()) await igual.click();
await page.getByText('Un equipo. Un objetivo. Un comienzo compartido.').waitFor();
await shot(page, 'e2e10-final', false);
await page.getByRole('button', { name: /^Ficha de juego/ }).click();
await page.waitForFunction(() => window.__downloads.length >= 1, null, { timeout: 30000 });
await page.getByRole('button', { name: /^Todas las fichas individuales/ }).click();
await page.waitForFunction(() => window.__downloads.length >= 2, null, { timeout: 30000 });
const dls = await page.evaluate(() => window.__downloads);
mkdirSync('shots/pdf10', { recursive: true });
for (const d of dls) writeFileSync('shots/pdf10/' + d.filename, Buffer.from(d.b64, 'base64'));
const pages = f => Number(execSync(`pdfinfo "shots/pdf10/${f}"`).toString().match(/Pages:\s+(\d+)/)[1]);
assert.equal(pages(dls[1].filename), 10, 'diez fichas individuales');
const juego = execSync(`pdftotext "shots/pdf10/${dls[0].filename}" - 2>/dev/null`).toString().replace(/\s+/g, ' ');
assert.ok(juego.includes('Aprobación del presupuesto 2027'), 'pendiente en la ficha de juego');
log('PDF 10 ok · ficha de juego:', pages(dls[0].filename), 'páginas');
console.log(errors.length ? 'ERRORES:\n' + errors.join('\n') : 'sin errores de consola');
await b.close();
