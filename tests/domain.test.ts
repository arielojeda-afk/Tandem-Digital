import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ALL_CARDS, EXPECTATIONS, FUNCTIONS, GUIDES, NON_NEGOTIABLES, OBJECTIVES, FAMILIES, CATEGORIES } from '../src/domain/catalog';
import { totalMinutes, stepMinutes, STEPS } from '../src/domain/timing';
import { toggleExpectation, emptyChoice, parseCodes, buildMap, teamChecks, canTakeFunction, evaluateVotes, stepGate, recorderOf } from '../src/domain/rules';
import { createSession, reduce } from '../src/domain/session';
import { createDemo } from '../src/domain/demo';

const doc = readFileSync('../brief/metodologia.md', 'utf8');
const rows = (startHeading: string) => {
  const i = doc.indexOf(startHeading);
  const part = doc.slice(i);
  const lines = part.split('\n').filter(l => l.startsWith('| ') && !l.startsWith('|---'));
  return lines.slice(1).map(l => l.split('|').slice(1, -1).map(c => c.trim()));
};

test('el catálogo tiene exactamente 73 cartas con la composición del documento', () => {
  assert.equal(ALL_CARDS.length, 73);
  assert.equal(GUIDES.length, 8);
  assert.equal(OBJECTIVES.length, 3);
  assert.equal(EXPECTATIONS.length, 36);
  assert.equal(FUNCTIONS.length, 16);
  assert.equal(NON_NEGOTIABLES.length, 10);
  assert.equal(new Set(ALL_CARDS.map(c => c.code)).size, 73, 'códigos únicos');
  for (const c of CATEGORIES) assert.equal(EXPECTATIONS.filter(e => e.category === c.id).length, 6);
  for (const f of FAMILIES) assert.equal(f.codes.length, 4);
});

test('las expectativas coinciden con el anexo (código, texto y función que la cuida)', () => {
  const r = rows('### Cartas de expectativas').filter(x => /^E\d\d$/.test(x[1])).slice(0, 36);
  assert.equal(r.length, 36);
  for (const [, code, text, guard] of r) {
    const e = EXPECTATIONS.find(x => x.code === code)!;
    assert.ok(e, code);
    assert.equal(e.text, text.replace(/ \(nueva\)$/, ''), code);
    assert.equal(e.isNew, / \(nueva\)$/.test(text), code + ' nueva');
    assert.equal(e.guardian, guard.slice(0, 3), code + ' guardián');
  }
});

test('las funciones coinciden con el anexo y la tabla de familias', () => {
  const r = rows('### Cartas de funciones').filter(x => /^R\d\d$/.test(x[0])).slice(0, 16);
  assert.equal(r.length, 16);
  for (const [code, character, role, text, family] of r) {
    const f = FUNCTIONS.find(x => x.code === code)!;
    assert.equal(f.character, character);
    assert.equal(f.role, role);
    assert.equal(f.text, text.replace(/ \(ajustado\)$/, ''));
    assert.equal(f.family, family.toLowerCase());
  }
  const fam = rows('### Las 4 familias y sus personajes').filter(x => /^R\d\d$/.test(x[1])).slice(0, 16);
  for (const [, code, , , objects, pair] of fam) {
    const f = FUNCTIONS.find(x => x.code === code)!;
    assert.equal(f.objects, objects);
    assert.equal(f.naturalTandem, pair.slice(0, 3));
  }
});

test('no negociables, objetivos y guías coinciden con el anexo', () => {
  const nn = rows('### Cartas de no negociables').filter(x => /^N\d\d$/.test(x[0]));
  assert.equal(nn.length, 10);
  for (const [code, text, fact] of nn) {
    const n = NON_NEGOTIABLES.find(x => x.code === code)!;
    assert.equal(n.text, text);
    assert.equal(n.fact, fact);
  }
  const ob = rows('### Cartas de objetivo').filter(x => /^O\d\d$/.test(x[0]));
  for (const [code, q] of ob) assert.equal(OBJECTIVES.find(o => o.code === code)!.question, q);
  const g = rows('### Cartas guía').filter(x => /^G\d$/.test(x[0]));
  assert.equal(g.length, 8);
  for (const [code, title, time, text] of g) {
    const c = GUIDES.find(x => x.code === code)!;
    assert.equal(c.title, title);
    assert.equal(c.time, time);
    assert.equal(c.text, text);
  }
});

test('los tiempos se ajustan a la cantidad de personas', () => {
  assert.equal(totalMinutes(3), 91);
  assert.equal(totalMinutes(10), 115);
  assert.equal(stepMinutes(3, 5), 10);
  assert.equal(stepMinutes(4, 5), 20);
  assert.equal(stepMinutes(5, 10), 20);
  assert.equal(stepMinutes(7, 3), 11.5);
  assert.equal(STEPS.length, 8);
});

test('nadie elige más de dos expectativas y hay una sola prioridad', () => {
  let c = emptyChoice();
  c = toggleExpectation(c, 'E01');
  assert.deepEqual(c.cards, ['E01']); assert.equal(c.priority, 'E01');
  c = toggleExpectation(c, 'E09');
  c = toggleExpectation(c, 'E20');
  assert.deepEqual(c.cards, ['E01', 'E09']);
  c = toggleExpectation(c, 'E01');
  assert.equal(c.priority, 'E09');
  assert.deepEqual(parseCodes('e7, 24*'), { cards: ['E07', 'E24'], priority: 'E24', invalid: [] });
  assert.deepEqual(parseCodes('E40 E3 E5 E8').invalid, ['E40', 'E8']);
});

test('el mapa agrupa coincidencias, prioridades, colores vacíos y tensiones', () => {
  const s = createDemo();
  const m = buildMap(s);
  assert.deepEqual(m.coincidences.map(e => e.code).sort(), ['E07', 'E24', 'E31']);
  assert.deepEqual(m.emptyCategories, ['naranja']);
  assert.deepEqual(m.tallest, ['verde']);
  const e31 = m.coincidences.find(e => e.code === 'E31')!;
  assert.equal(e31.count, 2);
  assert.equal(e31.holders.filter(h => h.priority).length, 1);
  assert.deepEqual(m.tensions.filter(t => t.active).map(t => t.a + '-' + t.b), ['azul-verde', 'amarillo-verde']);
  // cada carta una sola vez
  const all = m.columns.flatMap(c => c.entries.map(e => e.code));
  assert.equal(all.length, new Set(all).size);
});

test('la demo cumple el chequeo de funciones', () => {
  const s = createDemo();
  const bad = teamChecks(s).filter(c => c.status !== 'ok');
  assert.deepEqual(bad, []);
  assert.equal(recorderOf(s)!.name, 'Elena Franco');
});

const team = (n: number) => createSession({ project: 'P', organization: '', date: '2026-11-26', leaderName: 'L', others: Array.from({ length: n - 1 }, (_, i) => 'Persona ' + (i + 2)), modality: 'presencial', facilitation: 'lider', facilitatorName: '', choiceMode: 'turnos' });

test('reglas de asignación según el tamaño del equipo', () => {
  let s = team(5);
  const [a, b] = s.participants.map(p => p.id);
  s = reduce(s, { type: 'fn/take', pid: a, code: 'R01' });
  assert.equal(canTakeFunction(s, b, 'R01').ok, false, 'la Capitana no se repite');
  assert.equal(canTakeFunction(s, b, 'R05').ok, true);
  s = reduce(s, { type: 'fn/take', pid: b, code: 'R05' });
  assert.equal(canTakeFunction(s, a, 'R05').ok, false, 'con 5 personas no se repite');
  s = reduce(s, { type: 'fn/take', pid: a, code: 'R02' });
  assert.equal(canTakeFunction(s, a, 'R03').ok, false, 'nadie toma más de dos');
  let t = team(8);
  const [x, y] = t.participants.map(p => p.id);
  t = reduce(t, { type: 'fn/take', pid: x, code: 'R05' });
  assert.equal(canTakeFunction(t, y, 'R05').ok, true, 'con 8 personas se repite el Herrero');
  t = reduce(t, { type: 'fn/take', pid: x, code: 'R01' });
  assert.equal(canTakeFunction(t, y, 'R01').ok, false);
  assert.equal(teamChecks(t).find(c => c.id === 'tamano')!.status, 'aviso', '7 a 10: una carta por persona');
});

test('con aprendiz hace falta la Maga y el tándem', () => {
  let s = team(3);
  const [a, b, c] = s.participants.map(p => p.id);
  s = reduce(s, { type: 'place/set', pid: c, place: 'aprendiz' });
  assert.equal(teamChecks(s).find(x => x.id === 'aprendiz')!.status, 'falta');
  s = reduce(s, { type: 'fn/take', pid: b, code: 'R11' });
  assert.equal(teamChecks(s).find(x => x.id === 'aprendiz')!.status, 'aviso');
  s = reduce(s, { type: 'tandem/set', pid: c, cover: b });
  assert.equal(teamChecks(s).find(x => x.id === 'aprendiz')!.status, 'ok');
  s = reduce(s, { type: 'place/set', pid: b, place: 'lider' });
  assert.equal(s.participants.filter(p => p.place === 'lider').length, 1, 'un solo líder');
  assert.equal(s.setup.leaderId, b);
  void a;
});

test('Cinco dedos: acuerdo con 3 o más, bloqueo con 2 o menos', () => {
  assert.deepEqual(evaluateVotes({ a: 3, b: 5 }, ['a', 'b']), { complete: true, approved: true, blockers: [] });
  assert.deepEqual(evaluateVotes({ a: 2, b: 5 }, ['a', 'b']), { complete: true, approved: false, blockers: ['a'] });
  assert.equal(evaluateVotes({ a: 4 }, ['a', 'b']).complete, false);
});

test('exactamente tres no negociables y tres criterios', () => {
  let s = team(4);
  for (const c of ['N01', 'N02', 'N03', 'N04']) s = reduce(s, { type: 'nn/toggle', code: c });
  assert.deepEqual(s.nonNegotiables, ['N01', 'N02', 'N03']);
  assert.equal(stepGate(s, 6).blocking.length, 0);
  s = reduce(s, { type: 'nn/toggle', code: 'N02' });
  assert.equal(stepGate(s, 6).blocking.length, 1);
  assert.equal(s.criteria.length, 3);
});

test('equipos de 3, 5 y 10 personas', () => {
  for (const n of [3, 5, 10]) {
    const s = team(n);
    assert.equal(s.participants.length, n);
    assert.equal(new Set(s.participants.map(p => p.initials)).size, n, 'iniciales únicas');
    assert.equal(s.participants.filter(p => p.place === 'lider').length, 1);
  }
});
