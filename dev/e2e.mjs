// Partida completa de 3 personas en un teléfono (390 px): reglas, privacidad, Cinco dedos, firmas, PDF y recarga.
import { launch, open, shot } from './harness.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';
import { execSync } from 'node:child_process';
import assert from 'node:assert/strict';

const fakeDownloads = () => {
  window.__downloads = [];
  window.claude = {
    use: async (name) => name === 'downloads' ? {
      save: async ({ filename, data }) => {
        const buf = new Uint8Array(await data.arrayBuffer());
        let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
        window.__downloads.push({ filename, b64: btoa(bin) });
      }
    } : null
  };
};

const b = await launch();
const W = Number(process.argv[2] || 390);
const { page, errors, ctx } = await open(b, { width: W, height: 844, dpr: 1 });
await page.addInitScript(fakeDownloads);
await page.reload(); await page.waitForTimeout(500);
const log = (...a) => console.log('·', ...a);
const click = async (loc) => { await loc.scrollIntoViewIfNeeded(); await loc.click(); };
const cont = async () => {
  await page.getByRole('navigation', { name: 'Acciones de la partida' }).getByRole('button').last().click();
  await page.waitForTimeout(350);
  const gate = page.getByRole('dialog').filter({ hasText: 'Antes de seguir' });
  if (await gate.count()) {
    const igual = gate.getByRole('button', { name: 'Seguir igual' });
    if (await igual.count()) { await igual.click(); await page.waitForTimeout(350); }
  }
};
const five = async (votes, { trigger, expect = 'Hay acuerdo' } = {}) => {
  if (trigger) await click(trigger);
  const dlg = page.getByRole('dialog').filter({ hasText: 'Cinco dedos' });
  await dlg.getByRole('button', { name: 'Contar hasta tres' }).click();
  await page.waitForTimeout(3100);
  for (const [name, v] of Object.entries(votes)) await dlg.getByRole('radiogroup', { name: 'Dedos de ' + name }).getByRole('radio', { name: new RegExp('^' + v + ' dedos') }).click();
  await dlg.getByRole('button', { name: 'Registrar la votación' }).click();
  await page.waitForTimeout(400);
  if (expect) { await dlg.getByText(expect, { exact: true }).first().waitFor({ timeout: 3000 }); await dlg.getByRole('button', { name: 'Listo' }).click(); await page.waitForTimeout(350); }
  return dlg;
};
const people = ['Lucía Gómez', 'Marcos Rivas', 'Nora Silva'];
process.on('uncaughtException', async e => { console.error('FALLO:', e.message.split('\n')[0], '\n', errors.join('\n')); try { await page.screenshot({ path: 'shots/e2e-fail.png', fullPage: false }); console.error(await page.evaluate(() => { const m = document.querySelector('main'); const k = m.children[m.children.length-1]; return 'MAIN TEXT: ' + m.innerText.slice(0, 300) + ' || last child style: ' + k?.getAttribute('style') + ' html len ' + k?.innerHTML.length; })); } catch (x) { console.error(x.message) } process.exit(1); });
process.on('unhandledRejection', async e => { console.error('FALLO:', String(e?.message ?? e).split('\n')[0]); try { await page.screenshot({ path: 'shots/e2e-fail.png', fullPage: false }); } catch {} process.exit(1); });

// ——— Bienvenida y configuración ———
await page.getByRole('button', { name: 'Iniciar una partida' }).click();
await page.getByLabel('Nombre del proyecto').fill('Portal de clientes');
await page.getByLabel('Organización o cliente').fill('Cooperativa Ejemplo');
await page.getByRole('button', { name: 'Seguir' }).click();
await page.getByLabel('Líder del proyecto').fill(people[0]);
for (const n of people.slice(1)) { await page.getByLabel('Agregar participante').fill(n); await page.getByRole('button', { name: 'Agregar' }).click(); }
await page.getByRole('button', { name: 'Seguir' }).click();
await page.getByRole('button', { name: /^Presencial/ }).click();
await page.getByRole('button', { name: /^Pasando este dispositivo/ }).click();
await page.getByRole('button', { name: 'Seguir' }).click();
await page.getByText(/Así va a ser la partida/).waitFor(); await page.waitForTimeout(300);
const est = await page.locator('main').innerText();
assert.ok(est.includes('91') && est.includes('90,5'), 'duración estimada para 3 personas: 91 min (80 + 3,5 × 3 = 90,5)');
await shot(page, 'e2e-setup-route');
await page.getByRole('button', { name: 'Empezar la partida' }).click();
await page.waitForTimeout(500);
log('configuración ok');

// ——— Apertura ———
for (const t of ['Contexto', 'Restricciones', 'Propósito']) await page.getByRole('button', { name: new RegExp('^' + t) }).click();
await cont();

// ——— Paso 1 ———
await page.getByLabel('O01 · Necesidad').fill('Bajar los reclamos por falta de información.');
await page.getByRole('button', { name: 'Dar vuelta O02' }).click();
await page.waitForTimeout(500);
await page.getByLabel('O02 · Objetivo').fill('Un portal donde cada socio vea el estado de su trámite.');
await page.getByRole('button', { name: 'Dar vuelta O03' }).click();
await page.waitForTimeout(500);
await page.getByLabel('O03 · Señal de éxito').fill('Los reclamos bajan a la mitad en tres meses.');
await five({ [people[0]]: 5, [people[1]]: 4, [people[2]]: 3 }, { trigger: page.getByRole('button', { name: 'Cerrar con Cinco dedos' }) });
await shot(page, 'e2e-step1');
await cont();
log('paso 1 ok');

// ——— Paso 2 ———
await page.getByRole('button', { name: /^Comercial/ }).click();
await page.getByRole('button', { name: /^Personas/ }).click();
await page.waitForTimeout(300);
await page.locator('#comercialchanges').fill('Menos llamadas al call center.');
await page.locator('#comercialchanges').locator('xpath=ancestor::div[contains(@class,"rounded-[20px]")]').getByRole('button', { name: 'Siguiente pregunta' }).click().catch(() => {});
await page.locator('#comercialwho').fill('La jefa de atención');
await page.locator('#personaschanges').fill('Capacitación al equipo de atención.');
const pq = page.locator('#personaschanges').locator('xpath=ancestor::div[contains(@class,"rounded-[20px]")]');
if (await pq.getByRole('button', { name: 'Siguiente pregunta' }).count()) await pq.getByRole('button', { name: 'Siguiente pregunta' }).click();
await page.locator('#personaswho').fill('Recursos humanos');
await cont();
log('paso 2 ok');

// ——— Paso 3: turnos privados ———
const choices = { [people[0]]: ['E07', 'E31'], [people[1]]: ['E07', 'E09'], [people[2]]: ['E31', 'E20'] };
await page.getByRole('button', { name: 'Empezar su turno' }).click();
for (let i = 0; i < 3; i++) {
  const p = people[i];
  const first = p.split(' ')[0];
  const dlg = page.getByRole('dialog', { name: 'Turno de ' + p });
  await dlg.getByText(`Ahora es el turno de ${p}.`).waitFor();
  await dlg.getByRole('button', { name: `Soy ${first}, empezar` }).click();
  await page.waitForTimeout(400);
  const [c1, c2] = choices[p];
  await click(dlg.getByRole('button', { name: new RegExp('^' + c1 + ',') }));
  await click(dlg.getByRole('button', { name: new RegExp('^' + c2 + ',') }));
  if (i === 0) {
    await click(dlg.getByRole('button', { name: /^E01,/ }));
    const n = await dlg.getByText('2 de 2 cartas seleccionadas').count();
    assert.equal(n, 1, 'no se pueden elegir más de 2');
    await dlg.getByRole('button', { name: 'Marcar ' + c2 + ' como prioridad' }).click();
    await shot(page, 'e2e-turn', false);
  }
  await dlg.getByRole('button', { name: 'Confirmar mi elección' }).click();
  await page.waitForTimeout(900);
  if (i === 0) {
    await shot(page, 'e2e-turn-done', false);
    // Al volver a la mesa, la pantalla compartida no muestra lo elegido
    await dlg.getByRole('button', { name: 'Volver a la mesa' }).click();
    await page.waitForTimeout(400);
    const shared = await page.locator('main').innerText();
    assert.ok(!shared.includes('E07') && !shared.includes('E31'), 'las elecciones son privadas antes de la ronda');
    await page.getByRole('button', { name: 'Acuerdos', exact: true }).click();
    await page.waitForTimeout(400);
    const ficha = await page.getByRole('dialog').innerText();
    assert.ok(!ficha.includes('E07') && !ficha.includes('E31'), 'la ficha de juego no revela elecciones antes de la ronda');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    await page.getByRole('button', { name: 'Empezar su turno' }).click();
  } else if (i === 1) {
    await dlg.getByRole('button', { name: /^Soy Nora, seguir/ }).click();
  } else {
    await dlg.getByRole('button', { name: 'Volver a la mesa' }).click();
  }
  await page.waitForTimeout(300);
}
log('turnos ok');
await cont(); // a la ronda
for (const p of people) {
  await page.getByRole('button', { name: 'Revelar sus cartas' }).first().click();
  await page.waitForTimeout(500);
}
const meanings = page.locator('textarea[id^="m-"]');
for (let i = 0; i < 3; i++) await meanings.nth(i).fill('Que se note en el portal ' + (i + 1));
await shot(page, 'e2e-round');
await cont();
log('ronda ok');

// ——— Paso 4: mapa ———
await page.waitForTimeout(2500);
const mapText = await page.getByRole('list', { name: 'Mapa de coincidencias' }).innerText();
assert.ok(/E07[\s\S]*×2/.test(mapText) && /E31[\s\S]*×2/.test(mapText), 'el mapa agrupa coincidencias');
assert.equal((mapText.match(/E07/g) || []).length, 1, 'cada carta aparece una sola vez');
await shot(page, 'e2e-map');
await page.getByLabel('Criterio 1: Coincidencias').fill('Cada idea que aprobamos se prueba con socios reales.');
await page.getByLabel('Criterio 2: Prioridades').fill('Primero la información del trámite, después el diseño.');
await page.getByLabel('Criterio 3: Tensiones').fill('Una demo por semana, aunque esté incompleta.');
const valids = page.getByRole('button', { name: 'Validar con Cinco dedos' });
await five({ [people[0]]: 4, [people[1]]: 4, [people[2]]: 5 }, { trigger: valids.nth(0) });
await five({ [people[0]]: 3, [people[1]]: 3, [people[2]]: 3 }, { trigger: page.getByRole('button', { name: 'Validar con Cinco dedos' }).nth(0) });
// desacuerdo: Marcos vota 2 dos veces → decide el líder
let dlg = await five({ [people[0]]: 4, [people[1]]: 2, [people[2]]: 4 }, { trigger: page.getByRole('button', { name: 'Validar con Cinco dedos' }).nth(0), expect: null });
await dlg.getByLabel('Cambio que propone ' + people[1]).fill('Una demo cada dos semanas.');
await dlg.getByRole('button', { name: 'Votar otra vez' }).click();
await page.waitForTimeout(3100);
for (const [name, v] of Object.entries({ [people[0]]: 4, [people[1]]: 2, [people[2]]: 3 })) await dlg.getByRole('radiogroup', { name: 'Dedos de ' + name }).getByRole('radio', { name: new RegExp('^' + v + ' dedos') }).click();
await dlg.getByRole('button', { name: 'Registrar la votación' }).click();
await page.waitForTimeout(400);
await dlg.getByLabel('Motivo de ' + people[1]).fill('Le preocupa el ritmo del equipo.');
await dlg.getByRole('button', { name: 'Registrar la decisión' }).click();
await dlg.getByText('Decidió el líder', { exact: true }).first().waitFor();
await dlg.getByRole('button', { name: 'Listo' }).click();
await page.waitForTimeout(300);
await shot(page, 'e2e-criteria');
await cont();
log('mapa y Cinco dedos ok');

// ——— Paso 5 ———
await page.getByRole('radiogroup', { name: 'Lugar de ' + people[2] }).getByRole('radio', { name: 'Aprendiz' }).click();
await page.getByRole('radiogroup', { name: 'Lugar de ' + people[1] }).getByRole('radio', { name: 'Líder' }).click();
let leaders = await page.getByRole('radio', { name: 'Líder', checked: true }).count();
assert.equal(leaders, 1, 'un solo líder');
await page.getByRole('radiogroup', { name: 'Lugar de ' + people[0] }).getByRole('radio', { name: 'Líder' }).click();
await cont(); // a Funciones
const take = async (person, code) => {
  await click(page.getByRole('button', { name: new RegExp('^' + person.split(' ')[0]) }).first());
  await click(page.getByRole('button', { name: new RegExp('^' + code + ',') }));
  await page.waitForTimeout(250);
};
await take(people[0], 'R01'); await take(people[0], 'R11');
await take(people[1], 'R05'); await take(people[1], 'R12');
await take(people[2], 'R15');
// Marcos intenta la Capitana: no se repite
await take(people[1], 'R01');
let st = JSON.parse(await page.evaluate(() => localStorage.getItem('tandem-v7')));
let sess = st.state.sessions[st.state.currentId];
const pid = n => sess.participants.find(p => p.name === n).id;
assert.deepEqual(sess.functions[pid(people[1])], ['R05', 'R12'], 'nadie toma más de dos y la Capitana no se repite');
await shot(page, 'e2e-roles');
await cont(); // Chequeo
await page.waitForTimeout(600);
const chk = await page.locator('main').innerText();
assert.ok(chk.includes('¿Hay al menos una carta de cada familia?'), 'chequeo de familias');
await shot(page, 'e2e-check');
await cont(); // Tándems
const tandem = async (who, cover) => page.getByRole('radiogroup', { name: 'Quién cubre a ' + who }).getByRole('radio', { name: new RegExp(cover.split(' ')[0]) }).click();
await tandem(people[0], people[1]); await tandem(people[1], people[0]); await tandem(people[2], people[0]);
await shot(page, 'e2e-tandems');
st = JSON.parse(await page.evaluate(() => localStorage.getItem('tandem-v7')));
sess = st.state.sessions[st.state.currentId];
await cont();
log('funciones ok');

// ——— Paso 6 ———
for (const c of ['N01', 'N02', 'N07', 'N09']) await click(page.getByRole('button', { name: new RegExp('^' + c + ', no negociable') }));
st = JSON.parse(await page.evaluate(() => localStorage.getItem('tandem-v7')));
assert.deepEqual(st.state.sessions[st.state.currentId].nonNegotiables, ['N01', 'N02', 'N07'], 'exactamente tres no negociables');
await shot(page, 'e2e-nn');
await cont(); // Prendas
for (const p of sess.participants) await page.locator('#pr-' + p.id).fill('Traigo el café');
await cont(); // Cerrar
await five({ [people[0]]: 5, [people[1]]: 5, [people[2]]: 4 }, { trigger: page.getByRole('button', { name: 'Cerrar con Cinco dedos' }) });
await cont();
log('no negociables ok');

// ——— Paso 7 ———
const hdr = await page.locator('header').innerText();
assert.ok(!hdr.includes('N01'), 'los no negociables se tapan antes de decirlos de memoria');
for (let i = 0; i < 3; i++) {
  const id = sess.participants[i].id;
  await page.getByRole('tab', { name: new RegExp(sess.participants[i].name.split(' ')[0]) }).click();
  await page.waitForTimeout(300);
  await page.locator('#ca' + id).fill('Entregar el prototipo de la pantalla ' + (i + 1));
  await page.locator('#cd' + id).fill('2026-12-1' + i);
  await page.locator('#cc' + id).fill('Lo prueban 5 socios');
  await page.getByRole('radiogroup', { name: 'Dedicación de ' + sess.participants[i].name }).getByRole('radio', { name: 'Alta' }).click();
  await page.locator('#cs' + id).fill('El orden de las pantallas');
  await page.locator('#cn' + id).fill('Datos de trámites');
  await page.locator('#cf' + id).fill('Sistemas');
}
await shot(page, 'e2e-commitments');
await cont(); // Lectura
await page.getByRole('button', { name: 'Terminamos la lectura' }).click();
await page.waitForTimeout(400);
await page.getByRole('button', { name: 'Darlas vuelta' }).click();
await page.waitForTimeout(600);
await page.getByRole('button', { name: 'Sí, los recordamos' }).click();
await cont(); // Cinco dedos
await five({ [people[0]]: 5, [people[1]]: 4, [people[2]]: 5 }, { trigger: page.getByRole('button', { name: 'Votar el cierre' }) });
await cont(); // Firmas
// intento de cerrar sin firmas: bloquea
await page.getByRole('navigation', { name: 'Acciones de la partida' }).getByRole('button').last().click();
await page.getByText('Esto hace falta para pasar al siguiente paso.').waitFor();
await page.getByRole('button', { name: 'Completar ahora' }).click();
await page.waitForTimeout(300);
await page.getByRole('button', { name: 'Firmar' }).first().click();
await page.waitForTimeout(500);
const pad = page.getByLabel('Espacio para firmar');
const box = await pad.boundingBox();
await page.mouse.move(box.x + 30, box.y + 120); await page.mouse.down();
for (let k = 0; k < 20; k++) await page.mouse.move(box.x + 30 + k * 12, box.y + 120 - Math.sin(k / 2) * 30);
await page.mouse.up();
await page.getByRole('button', { name: 'Guardar la firma' }).click();
await page.waitForTimeout(400);
for (let k = 0; k < 2; k++) {
  await page.getByRole('button', { name: 'Firmar' }).first().click();
  await page.waitForTimeout(400);
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Confirmar sin firmar' }).click();
  await page.waitForTimeout(400);
}
await shot(page, 'e2e-signatures');
await page.getByRole('navigation', { name: 'Acciones de la partida' }).getByRole('button').last().click();
await page.waitForTimeout(1200);
await page.getByText('Un equipo. Un objetivo. Un comienzo compartido.').waitFor();
await shot(page, 'e2e-final');
log('cierre ok');

// ——— PDF ———
await page.getByRole('button', { name: /^Ficha de juego/ }).click();
await page.waitForFunction(() => window.__downloads.length >= 1, null, { timeout: 20000 });
await page.getByRole('button', { name: /^Todas las fichas individuales/ }).click();
await page.waitForFunction(() => window.__downloads.length >= 2, null, { timeout: 20000 });
await page.locator('#fichas').getByRole('button', { name: /Nora/ }).click();
await page.waitForFunction(() => window.__downloads.length >= 3, null, { timeout: 20000 });
const dls = await page.evaluate(() => window.__downloads);
mkdirSync('shots/pdf', { recursive: true });
for (const d of dls) writeFileSync('shots/pdf/' + d.filename, Buffer.from(d.b64, 'base64'));
const txt = f => execSync(`pdftotext "shots/pdf/${f}" - 2>/dev/null`).toString().replace(/\s+/g, ' ');
const juego = txt(dls[0].filename);
for (const must of ['Portal de clientes', 'Cooperativa Ejemplo', 'Bajar los reclamos', 'E07', 'Cada idea que aprobamos', 'La Capitana', 'Las malas noticias se dan temprano', 'Decisión del líder', 'Marcos Rivas', 'Le preocupa el ritmo']) assert.ok(juego.includes(must), 'ficha de juego contiene: ' + must);
assert.ok(!juego.includes('Datos de trámites'), 'la ficha de juego no incluye lo individual');
const indiv = txt(dls[1].filename);
for (const must of ['Lucía Gómez', 'Marcos Rivas', 'Nora Silva', 'Entregar el prototipo', 'Datos de trámites', 'Traigo el café']) assert.ok(indiv.includes(must), 'fichas individuales contienen: ' + must);
const pages = execSync(`pdfinfo "shots/pdf/${dls[1].filename}"`).toString().match(/Pages:\s+(\d+)/)[1];
assert.equal(Number(pages), 3, 'una página por persona');
log('PDF ok:', dls.map(d => d.filename).join(', '), '· páginas individuales:', pages);

// ——— Recarga ———
await page.reload(); await page.waitForTimeout(800);
await page.getByText('Un equipo. Un objetivo. Un comienzo compartido.').waitFor();
log('recarga ok');
const sw = await page.evaluate(() => document.documentElement.scrollWidth);
assert.equal(sw, W, 'sin desborde horizontal');
console.log(errors.length ? 'ERRORES:\n' + errors.join('\n') : 'sin errores de consola');
await b.close();
