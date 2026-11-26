// Reglas de negocio de Tándem: expectativas, mapa de coincidencias, funciones, Cinco dedos y cierre de cada paso.
import { CATEGORIES, EXP_BY_CODE, FAMILIES, FN_BY_CODE, TENSIONS } from './catalog';
import type { Category, CategoryId, ExpectationChoice, FamilyId, Participant, Session } from './types';
import { MAX_PLAYERS, MIN_PLAYERS } from './timing';

// ——— Participantes ———

export const initialsOf = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

/** Iniciales únicas dentro del equipo (si dos coinciden, se agrega una letra). */
export const uniqueInitials = (people: { id: string; name: string }[]) => {
  const out: Record<string, string> = {};
  const used = new Map<string, number>();
  for (const p of people) {
    let ini = initialsOf(p.name);
    const n = used.get(ini) ?? 0;
    used.set(ini, n + 1);
    if (n > 0) {
      const extra = p.name.replace(/\s+/g, '').slice(1, 2 + n).toUpperCase();
      ini = (ini[0] + extra).slice(0, 3);
    }
    out[p.id] = ini;
  }
  return out;
};

export const teamSizeOk = (n: number) => n >= MIN_PLAYERS && n <= MAX_PLAYERS;

export const leaderOf = (s: Session) => s.participants.find(p => p.id === s.setup.leaderId) ?? s.participants[0];

export const personName = (s: Session, pid: string) => s.participants.find(p => p.id === pid)?.name ?? '—';

/** El líder completa la ficha de juego hasta el paso 5; desde que alguien toma R15, registra esa persona. */
export const recorderOf = (s: Session): Participant | undefined => {
  if (s.activeStep >= 5) {
    const holder = s.participants.find(p => (s.functions[p.id] ?? []).includes('R15'));
    if (holder) return holder;
  }
  return leaderOf(s);
};

// ——— Paso 3: expectativas ———

export const emptyChoice = (): ExpectationChoice => ({ cards: [], priority: null, confirmed: false, revealed: false, meaning: '', missing: '' });

/** Elegir o soltar una carta. Hasta 2 cartas y siempre una sola prioridad. */
export function toggleExpectation(choice: ExpectationChoice, code: string): ExpectationChoice {
  if (choice.confirmed) return choice;
  const has = choice.cards.includes(code);
  if (has) {
    const cards = choice.cards.filter(c => c !== code);
    const priority = choice.priority === code ? (cards[0] ?? null) : choice.priority;
    return { ...choice, cards, priority };
  }
  if (choice.cards.length >= 2) return choice;
  const cards = [...choice.cards, code];
  return { ...choice, cards, priority: choice.priority ?? code };
}

export const canConfirmChoice = (c: ExpectationChoice) => c.cards.length >= 1 && c.cards.length <= 2 && !!c.priority && c.cards.includes(c.priority);

/** Interpreta lo que alguien escribe en el chat: «E07 E24*» o «7, 24». La estrella marca la prioridad. */
export function parseCodes(raw: string): { cards: string[]; priority: string | null; invalid: string[] } {
  const tokens = raw.toUpperCase().split(/[\s,;/]+/).filter(Boolean);
  const cards: string[] = [];
  const invalid: string[] = [];
  let priority: string | null = null;
  for (const t of tokens) {
    const star = /[*★]/.test(t);
    const m = t.replace(/[*★]/g, '').match(/^E?0*(\d{1,2})$/);
    const n = m ? Number(m[1]) : NaN;
    if (!m || n < 1 || n > 36) { invalid.push(t); continue; }
    const code = 'E' + String(n).padStart(2, '0');
    if (cards.includes(code)) continue;
    if (cards.length >= 2) { invalid.push(t); continue; }
    cards.push(code);
    if (star) priority = code;
  }
  return { cards, priority: priority ?? cards[0] ?? null, invalid };
}

// ——— Paso 4: mapa de coincidencias ———

export interface MapHolder { pid: string; initials: string; name: string; priority: boolean }
export interface MapEntry { code: string; category: CategoryId; text: string; guardian: string; holders: MapHolder[]; count: number; coincidence: boolean; priorities: number }
export interface MapColumn { category: Category; entries: MapEntry[]; choices: number; empty: boolean }
export interface CoincidenceMapData {
  columns: MapColumn[];
  coincidences: MapEntry[];
  priorities: MapEntry[];
  emptyCategories: CategoryId[];
  tensions: { a: CategoryId; b: CategoryId; text: string; active: boolean }[];
  tallest: CategoryId[];
  totalChoices: number;
  people: number;
}

export function buildMap(s: Session, opts: { onlyRevealed?: boolean } = {}): CoincidenceMapData {
  const byCode = new Map<string, MapEntry>();
  let people = 0;
  for (const p of s.participants) {
    const ch = s.expectations[p.id];
    if (!ch || !ch.confirmed) continue;
    if (opts.onlyRevealed && !ch.revealed) continue;
    people++;
    for (const code of ch.cards) {
      const def = EXP_BY_CODE[code];
      if (!def) continue;
      let e = byCode.get(code);
      if (!e) {
        e = { code, category: def.category, text: def.text, guardian: def.guardian, holders: [], count: 0, coincidence: false, priorities: 0 };
        byCode.set(code, e);
      }
      const pr = ch.priority === code;
      e.holders.push({ pid: p.id, initials: p.initials, name: p.name, priority: pr });
      e.count++;
      if (pr) e.priorities++;
    }
  }
  const entries = [...byCode.values()];
  entries.forEach(e => (e.coincidence = e.count > 1));
  const columns: MapColumn[] = CATEGORIES.map(c => {
    const list = entries.filter(e => e.category === c.id).sort((a, b) => b.count - a.count || b.priorities - a.priorities || a.code.localeCompare(b.code));
    return { category: c, entries: list, choices: list.reduce((a, e) => a + e.count, 0), empty: list.length === 0 };
  });
  const present = new Set(columns.filter(c => !c.empty).map(c => c.category.id));
  const max = Math.max(0, ...columns.map(c => c.choices));
  return {
    columns,
    coincidences: entries.filter(e => e.coincidence).sort((a, b) => b.count - a.count || a.code.localeCompare(b.code)),
    priorities: entries.filter(e => e.priorities > 0).sort((a, b) => a.code.localeCompare(b.code)),
    emptyCategories: columns.filter(c => c.empty).map(c => c.category.id),
    tensions: TENSIONS.map(t => ({ ...t, active: present.has(t.a) && present.has(t.b) })),
    tallest: max > 0 ? columns.filter(c => c.choices === max).map(c => c.category.id) : [],
    totalChoices: entries.reduce((a, e) => a + e.count, 0),
    people
  };
}

// ——— Paso 5: funciones ———

export const REQUIRED_FUNCTIONS = ['R01', 'R05', 'R15'] as const;
export const REPEATABLE_FUNCTIONS = ['R05', 'R06'] as const;

export const holdersOf = (s: Session, code: string) => s.participants.filter(p => (s.functions[p.id] ?? []).includes(code));
export const heldCodes = (s: Session) => new Set(s.participants.flatMap(p => s.functions[p.id] ?? []));

export type SizeBand = 'tres' | 'cuatro-a-seis' | 'siete-a-diez';
export const sizeBand = (n: number): SizeBand => (n <= 3 ? 'tres' : n <= 6 ? 'cuatro-a-seis' : 'siete-a-diez');

export const SIZE_RULE: Record<SizeBand, string> = {
  'tres': 'Juegan las cinco cartas mínimas: la Capitana (R01), el Herrero (R05), el Cronista (R15), una carta de Saber y una de Lazos. Dos personas toman dos cartas.',
  'cuatro-a-seis': 'Las cinco cartas mínimas, más una carta para cada persona que haya quedado sin función. Nadie toma más de dos.',
  'siete-a-diez': 'Una carta por persona, empezando por las cinco mínimas. Se pueden repetir el Herrero (R05) y la Exploradora (R06); la Capitana no se repite.'
};

/** Restricciones duras al tomar una carta. */
export function canTakeFunction(s: Session, pid: string, code: string): { ok: boolean; reason?: string } {
  const mine = s.functions[pid] ?? [];
  if (mine.includes(code)) return { ok: true };
  if (mine.length >= 2) return { ok: false, reason: 'Nadie toma más de dos cartas de función.' };
  const others = holdersOf(s, code).filter(p => p.id !== pid);
  if (others.length > 0) {
    const n = s.participants.length;
    const fn = FN_BY_CODE[code];
    if (n >= 7 && (REPEATABLE_FUNCTIONS as readonly string[]).includes(code)) return { ok: true };
    if (code === 'R01') return { ok: false, reason: 'La Capitana no se repite: ya la tomó ' + others[0].name + '.' };
    return {
      ok: false,
      reason: n >= 7
        ? `${fn.character} ya la tomó ${others[0].name}. Con 7 a 10 personas solo se repiten el Herrero y la Exploradora.`
        : `${fn.character} ya la tomó ${others[0].name}. Con menos de 7 personas, las cartas no se repiten.`
    };
  }
  return { ok: true };
}

export type CheckStatus = 'ok' | 'falta' | 'aviso';
export interface TeamCheck { id: string; question: string; status: CheckStatus; detail: string; suggestion?: string }

const famName = (id: FamilyId) => FAMILIES.find(f => f.id === id)!.name;

export function teamChecks(s: Session): TeamCheck[] {
  const n = s.participants.length;
  const held = heldCodes(s);
  const checks: TeamCheck[] = [];
  const nameList = (ps: Participant[]) => ps.map(p => p.name).join(', ');

  // Lugar: un solo líder
  const leaders = s.participants.filter(p => p.place === 'lider');
  checks.push({
    id: 'lider', question: '¿Hay un solo líder?',
    status: leaders.length === 1 ? 'ok' : 'falta',
    detail: leaders.length === 1 ? `${leaders[0].name} es el lugar de líder.` : leaders.length === 0 ? 'Nadie marcó el lugar de líder.' : 'Hay más de un líder.',
    suggestion: leaders.length === 1 ? undefined : 'Marquen un solo líder: el lugar de líder es uno por equipo.'
  });

  // Todos con función
  const without = s.participants.filter(p => (s.functions[p.id] ?? []).length === 0);
  checks.push({
    id: 'todos', question: '¿Cada persona tiene su función?',
    status: without.length ? 'falta' : 'ok',
    detail: without.length ? `Sin función: ${nameList(without)}.` : 'Cada persona tomó al menos una carta.',
    suggestion: without.length ? 'Cada persona toma la carta de la función que va a cumplir, no la que le gustaría ver en otro.' : undefined
  });

  // G5 · 1: foco, práctica y registro
  const missingReq = REQUIRED_FUNCTIONS.filter(c => !held.has(c));
  checks.push({
    id: 'obligatorias', question: '¿Están la Capitana, el Herrero y el Cronista?',
    status: missingReq.length ? 'falta' : 'ok',
    detail: missingReq.length ? 'Falta ' + missingReq.map(c => `${FN_BY_CODE[c].character} (${c})`).join(', ') + '.' : 'Están el foco, la práctica y el registro.',
    suggestion: missingReq.length ? (n <= 6 ? 'La toma alguien que tenga una sola carta.' : 'Cambien una carta: con 7 a 10 personas, cada una lleva una carta y se empieza por las cinco mínimas.') : undefined
  });

  // G5 · 2: una carta de cada familia
  const famMissing = FAMILIES.filter(f => !f.codes.some(c => held.has(c)));
  checks.push({
    id: 'familias', question: '¿Hay al menos una carta de cada familia?',
    status: famMissing.length ? 'falta' : 'ok',
    detail: famMissing.length ? 'Falta la familia ' + famMissing.map(f => f.name).join(' y ') + '.' : 'Rumbo, Obra, Saber y Lazos están en el equipo.',
    suggestion: famMissing.length ? famMissing.map(f => `${f.name}: ${f.codes.map(c => FN_BY_CODE[c].character).join(', ')}`).join(' · ') : undefined
  });

  // G5 · 3: quién enseña a cada aprendiz
  const apprentices = s.participants.filter(p => p.place === 'aprendiz');
  if (apprentices.length === 0) {
    checks.push({ id: 'aprendiz', question: '¿Quién enseña a cada aprendiz?', status: 'ok', detail: 'Nadie marcó el lugar de aprendiz.' });
  } else {
    const teachers = holdersOf(s, 'R11');
    const problems: string[] = [];
    for (const a of apprentices) {
      const t = teachers.filter(x => x.id !== a.id);
      if (t.length === 0) { problems.push(`Nadie más tomó la Maga (R11) para ${a.name}.`); continue; }
      const paired = t.some(x => s.tandems[a.id] === x.id || s.tandems[x.id] === a.id);
      if (!paired) problems.push(`${a.name} y ${t.map(x => x.name).join(' o ')} todavía no forman tándem.`);
    }
    const noTeacher = problems.some(p => p.includes('Nadie más'));
    checks.push({
      id: 'aprendiz', question: '¿Quién enseña a cada aprendiz?',
      status: problems.length ? (noTeacher ? 'falta' : 'aviso') : 'ok',
      detail: problems.length ? problems.join(' ') : apprentices.map(a => `${a.name} aprende con ${teachers.filter(x => x.id !== a.id).map(x => x.name).join(' y ')}.`).join(' '),
      suggestion: problems.length ? 'Si alguien marcó Aprendiz, otra persona toma la Maga (R11) y forman tándem.' : undefined
    });
  }

  // G5 · 4: cada coincidencia tiene quien la cuide
  const map = buildMap(s);
  const uncovered = map.coincidences.filter(e => !held.has(e.guardian));
  checks.push({
    id: 'coincidencias', question: '¿Cada coincidencia tiene quien la cuide?',
    status: map.coincidences.length === 0 ? 'ok' : uncovered.length ? 'falta' : 'ok',
    detail: map.coincidences.length === 0
      ? 'El mapa no tiene coincidencias.'
      : uncovered.length
        ? uncovered.map(e => `${e.code} la cuida ${FN_BY_CODE[e.guardian].character} (${e.guardian}), que no está.`).join(' ')
        : map.coincidences.map(e => `${e.code}: ${FN_BY_CODE[e.guardian].character}`).join(' · '),
    suggestion: uncovered.length ? 'Si esa función no está en el equipo, la suma alguien que tenga una sola carta.' : undefined
  });

  // Regla por tamaño del equipo
  const band = sizeBand(n);
  const total = s.participants.reduce((a, p) => a + (s.functions[p.id] ?? []).length, 0);
  const doubles = s.participants.filter(p => (s.functions[p.id] ?? []).length > 1);
  let sizeStatus: CheckStatus = 'ok';
  let sizeDetail = SIZE_RULE[band];
  if (band === 'tres') {
    const saber = FAMILIES.find(f => f.id === 'saber')!.codes.filter(c => held.has(c)).length;
    const lazos = FAMILIES.find(f => f.id === 'lazos')!.codes.filter(c => held.has(c)).length;
    const extra = [...held].filter(c => !(REQUIRED_FUNCTIONS as readonly string[]).includes(c) && FN_BY_CODE[c].family !== 'saber' && FN_BY_CODE[c].family !== 'lazos');
    if (total > 5 || saber > 1 || lazos > 1 || extra.length) { sizeStatus = 'aviso'; sizeDetail = `Con 3 personas juegan las cinco cartas mínimas; hoy hay ${total}. ` + SIZE_RULE[band]; }
  } else if (band === 'siete-a-diez' && doubles.length) {
    sizeStatus = 'aviso';
    sizeDetail = `Con 7 a 10 personas va una carta por persona. ${nameList(doubles)} ${doubles.length > 1 ? 'tienen' : 'tiene'} dos: conviene que la segunda solo cubra una coincidencia o al aprendiz.`;
  }
  checks.push({ id: 'tamano', question: `¿Se respeta la regla para ${n} personas?`, status: sizeStatus, detail: sizeDetail });

  // Tándem real
  const noTandem = s.participants.filter(p => !s.tandems[p.id]);
  checks.push({
    id: 'tandems', question: '¿Cada persona sabe quién la cubre?',
    status: noTandem.length ? 'falta' : 'ok',
    detail: noTandem.length ? `Falta el tándem de ${nameList(noTandem)}.` : 'Cada persona escribió quién la cubre si se frena.',
    suggestion: noTandem.length ? 'Cada persona escribe en su ficha quién la cubre si se frena.' : undefined
  });

  return checks;
}

/** Sugerencia del tándem natural: quién del equipo tiene la función par de mi carta. */
export function naturalTandemFor(s: Session, pid: string): { code: string; holders: Participant[] }[] {
  return (s.functions[pid] ?? []).map(code => {
    const pair = FN_BY_CODE[code].naturalTandem;
    return { code: pair, holders: holdersOf(s, pair).filter(p => p.id !== pid) };
  });
}

export const familyName = famName;

// ——— Cinco dedos ———

export const FIVE_LABELS: Record<number, string> = {
  0: 'Así no puedo avanzar', 1: 'Así no puedo avanzar', 2: 'Así no puedo avanzar',
  3: 'Puedo trabajar con esto', 4: 'Puedo trabajar con esto', 5: 'Estoy completamente de acuerdo'
};

export function evaluateVotes(votes: Record<string, number>, pids: string[]) {
  const complete = pids.every(id => typeof votes[id] === 'number');
  const blockers = pids.filter(id => typeof votes[id] === 'number' && votes[id] <= 2);
  return { complete, approved: complete && blockers.length === 0, blockers };
}

// ——— Cierre de cada paso ———

export interface StepGate { blocking: string[]; warnings: string[] }

export function stepGate(s: Session, step: number): StepGate {
  const blocking: string[] = [];
  const warnings: string[] = [];
  const decisionOpen = (ctx: string) => !s.decisions.some(d => d.context === ctx && d.outcome !== 'abierta');
  switch (step) {
    case 0:
      if (!s.opening.context || !s.opening.constraints || !s.opening.purpose) warnings.push('Quedaron temas de la apertura sin marcar como conversados.');
      break;
    case 1: {
      const miss = (['O01', 'O02', 'O03'] as const).filter(k => !s.objective[k].trim());
      if (miss.length) warnings.push('Falta la frase de ' + miss.join(', ') + '.');
      if (decisionOpen('objetivo')) warnings.push('El objetivo todavía no se cerró con Cinco dedos.');
      break;
    }
    case 2: {
      if (s.impact.areas.length === 0) warnings.push('No marcaron ningún área.');
      const inc = s.impact.areas.filter(a => !a.changes.trim() || !a.who.trim());
      if (inc.length) warnings.push('Faltan respuestas en ' + inc.map(a => a.label).join(', ') + '.');
      if (decisionOpen('impacto')) warnings.push('El impacto todavía no se cerró con Cinco dedos.');
      break;
    }
    case 3: {
      const pending = s.participants.filter(p => !s.expectations[p.id]?.confirmed);
      if (pending.length) blocking.push('Falta la elección de ' + pending.map(p => p.name).join(', ') + '.');
      const notRead = s.participants.filter(p => s.expectations[p.id]?.confirmed && !s.expectations[p.id]?.revealed);
      if (!pending.length && notRead.length) warnings.push('La ronda no terminó: falta leer las cartas de ' + notRead.map(p => p.name).join(', ') + '.');
      break;
    }
    case 4: {
      const empty = s.criteria.filter(c => !c.text.trim());
      if (empty.length) warnings.push('Faltan ' + empty.length + ' de los 3 criterios compartidos.');
      const open = s.criteria.filter(c => c.text.trim() && decisionOpen('criterio-' + c.kind));
      if (open.length) warnings.push('Hay criterios sin cerrar con Cinco dedos.');
      break;
    }
    case 5: {
      for (const c of teamChecks(s)) if (c.status !== 'ok') warnings.push(c.detail);
      break;
    }
    case 6: {
      if (s.nonNegotiables.length !== 3) blocking.push('Elijan exactamente 3 no negociables.');
      const noPrenda = s.participants.filter(p => !(s.prendas[p.id] ?? '').trim());
      if (noPrenda.length) warnings.push('Falta la prenda de ' + noPrenda.map(p => p.name).join(', ') + '.');
      if (decisionOpen('no-negociables')) warnings.push('Los no negociables todavía no se cerraron con Cinco dedos.');
      break;
    }
    case 7: {
      const inc = s.participants.filter(p => { const c = s.commitments[p.id]; return !c || !c.action.trim() || !c.date || !c.criterion.trim(); });
      if (inc.length) warnings.push('Compromisos incompletos: ' + inc.map(p => p.name).join(', ') + '.');
      if (!s.readDone) warnings.push('Falta la lectura de la ficha de juego.');
      if (s.nnRecall === 'pendiente') warnings.push('Falta que el equipo diga de memoria los 3 no negociables.');
      if (decisionOpen('cierre')) warnings.push('Falta el último Cinco dedos.');
      const unsigned = s.participants.filter(p => !s.signatures[p.id]);
      if (unsigned.length) blocking.push('Falta la firma de ' + unsigned.map(p => p.name).join(', ') + '.');
      break;
    }
  }
  return { blocking, warnings };
}

/** Señales para el cierre: si la partida cerró alineada o con temas abiertos. */
export function closureSignals(s: Session) {
  const signals: string[] = [];
  if ((['O01', 'O02', 'O03'] as const).some(k => !s.objective[k].trim())) signals.push('objetivo');
  if (s.pendings.length) signals.push('pendientes');
  if (s.decisions.some(d => d.outcome === 'decision-lider')) signals.push('desacuerdos');
  const map = buildMap(s);
  if (map.tensions.some(t => t.active)) signals.push('tensiones');
  if (map.emptyCategories.length) signals.push('colores-vacios');
  if (teamChecks(s).some(c => c.status !== 'ok')) signals.push('funciones');
  return signals;
}

export const isFunctionFamily = (code: string, fam: FamilyId) => FN_BY_CODE[code]?.family === fam;
export { famName };
