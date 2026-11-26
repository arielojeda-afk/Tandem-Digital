// Estado de la partida como documento serializable y reductor de acciones.
// Todas las modificaciones pasan por `reduce`, así una versión futura puede sincronizar acciones entre dispositivos.
import { produce } from 'immer';
import type {
  AreaId, ChoiceMode, Commitment, CriterionKind, Decision, DecisionContext, DecisionOutcome,
  Facilitation, Modality, Participant, Pending, Place, Session, Setup, Signature
} from './types';
import { AREAS } from './catalog';
import { emptyChoice, toggleExpectation, uniqueInitials, canTakeFunction } from './rules';
import { FINISHED_STEP } from './timing';

export const uid = () => {
  try { return crypto.randomUUID().slice(0, 8); } catch { return Math.random().toString(36).slice(2, 10); }
};

export const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const addDaysISO = (iso: string, days: number) => {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
};

export const emptyCommitment = (): Commitment => ({ action: '', date: '', criterion: '', dedication: '', canDecide: '', needs: '', needsFrom: '' });

export interface NewSessionInput {
  project: string;
  organization: string;
  date: string;
  leaderName: string;
  others: string[];
  modality: Modality;
  facilitation: Facilitation;
  facilitatorName: string;
  choiceMode: ChoiceMode;
  notes?: Record<number, string>;
  isDemo?: boolean;
}

export function createSession(input: NewSessionInput, now = Date.now()): Session {
  const names = [input.leaderName, ...input.others].map(n => n.trim()).filter(Boolean);
  const raw = names.map((name, i) => ({ id: 'p' + (i + 1) + uid().slice(0, 3), name, note: input.notes?.[i] }));
  const ini = uniqueInitials(raw);
  const participants: Participant[] = raw.map((p, i) => ({ id: p.id, name: p.name, note: p.note, initials: ini[p.id], place: (i === 0 ? 'lider' : 'participante') as Place }));
  const setup: Setup = {
    project: input.project.trim(),
    organization: input.organization.trim(),
    date: input.date || todayISO(),
    leaderId: participants[0].id,
    modality: input.modality,
    facilitation: input.facilitation,
    facilitatorName: input.facilitatorName.trim(),
    choiceMode: input.modality === 'remota' ? 'codigos' : input.choiceMode
  };
  return {
    id: 's' + uid(),
    schema: 7,
    createdAt: now,
    updatedAt: now,
    isDemo: !!input.isDemo,
    setup,
    participants,
    activeStep: 0,
    sub: {},
    opening: { context: false, constraints: false, purpose: false },
    objective: { O01: '', O02: '', O03: '', revealed: 1 },
    impact: { areas: [] },
    expectations: Object.fromEntries(participants.map(p => [p.id, emptyChoice()])),
    turnOrder: participants.map(p => p.id),
    mapRevealed: false,
    criteria: (['coincidencias', 'prioridades', 'tensiones'] as CriterionKind[]).map(kind => ({ kind, text: '' })),
    functions: Object.fromEntries(participants.map(p => [p.id, []])),
    tandems: {},
    nonNegotiables: [],
    prendas: {},
    commitments: Object.fromEntries(participants.map(p => [p.id, emptyCommitment()])),
    nnRecall: 'pendiente',
    readDone: false,
    decisions: [],
    pendings: [],
    signatures: {},
    timer: { running: false, stepElapsed: {}, sessionElapsed: 0, since: null, lastTick: now, overtimeNotified: {} }
  };
}

export type Action =
  | { type: 'setup/update'; patch: Partial<Setup> }
  | { type: 'participant/rename'; pid: string; name: string }
  | { type: 'step/advance'; now: number }
  | { type: 'step/goto'; step: number; now: number }
  | { type: 'sub/set'; step: number; value: number }
  | { type: 'timer/start'; now: number }
  | { type: 'timer/pause'; now: number }
  | { type: 'timer/heartbeat'; now: number }
  | { type: 'timer/overtime'; step: number }
  | { type: 'opening/toggle'; key: 'context' | 'constraints' | 'purpose' }
  | { type: 'objective/set'; code: 'O01' | 'O02' | 'O03'; text: string }
  | { type: 'objective/reveal'; count: number }
  | { type: 'impact/toggle'; area: AreaId }
  | { type: 'impact/field'; area: AreaId; field: 'changes' | 'who' | 'label'; text: string }
  | { type: 'exp/toggle'; pid: string; code: string }
  | { type: 'exp/priority'; pid: string; code: string }
  | { type: 'exp/confirm'; pid: string }
  | { type: 'exp/reopen'; pid: string }
  | { type: 'exp/set'; pid: string; cards: string[]; priority: string | null; confirmed: boolean }
  | { type: 'exp/meaning'; pid: string; text: string }
  | { type: 'exp/missing'; pid: string; text: string }
  | { type: 'exp/reveal'; pid: string; revealed: boolean }
  | { type: 'map/revealed'; value: boolean }
  | { type: 'criterion/set'; kind: CriterionKind; text: string }
  | { type: 'place/set'; pid: string; place: Place }
  | { type: 'fn/take'; pid: string; code: string }
  | { type: 'fn/drop'; pid: string; code: string }
  | { type: 'tandem/set'; pid: string; cover: string | null }
  | { type: 'nn/toggle'; code: string }
  | { type: 'prenda/set'; pid: string; text: string }
  | { type: 'commitment/set'; pid: string; patch: Partial<Commitment> }
  | { type: 'read/done'; value: boolean }
  | { type: 'recall/set'; value: 'pendiente' | 'si' | 'con-ayuda' }
  | { type: 'decision/start'; id: string; context: DecisionContext; topic: string; proposal: string; now: number }
  | { type: 'decision/update'; id: string; patch: Partial<Pick<Decision, 'proposal' | 'adjustedProposal' | 'leaderDecision' | 'topic' | 'unblockStartedAt'>> }
  | { type: 'decision/vote'; id: string; pid: string; value: number | null }
  | { type: 'decision/newRound'; id: string; now: number }
  | { type: 'decision/objection'; id: string; pid: string; change: string }
  | { type: 'decision/dissent'; id: string; dissent: { pid: string; reason: string }[] }
  | { type: 'decision/close'; id: string; outcome: DecisionOutcome; now: number; pendingId?: string }
  | { type: 'decision/remove'; id: string }
  | { type: 'pending/add'; pending: Pending }
  | { type: 'pending/update'; id: string; patch: Partial<Pending> }
  | { type: 'pending/remove'; id: string }
  | { type: 'signature/set'; pid: string; signature: Signature }
  | { type: 'signature/clear'; pid: string }
  | { type: 'session/finish'; now: number }
  | { type: 'session/reopen' };

const settle = (s: Session, now: number) => {
  const t = s.timer;
  if (t.running && t.since != null) {
    const d = Math.max(0, now - t.since);
    t.stepElapsed[s.activeStep] = (t.stepElapsed[s.activeStep] ?? 0) + d;
    t.sessionElapsed += d;
    t.since = now;
  }
  t.lastTick = now;
};

export const reduce = (state: Session, a: Action): Session => produce(state, s => {
  switch (a.type) {
    case 'setup/update': Object.assign(s.setup, a.patch); break;
    case 'participant/rename': {
      const p = s.participants.find(x => x.id === a.pid);
      if (p) {
        p.name = a.name;
        const ini = uniqueInitials(s.participants);
        s.participants.forEach(x => (x.initials = ini[x.id]));
      }
      break;
    }
    case 'step/advance': {
      if (s.activeStep >= 7) break;
      settle(s, a.now);
      s.activeStep += 1;
      if (!s.timer.running) { s.timer.running = true; s.timer.since = a.now; }
      break;
    }
    case 'step/goto': {
      settle(s, a.now);
      s.activeStep = Math.max(0, Math.min(7, a.step));
      break;
    }
    case 'sub/set': s.sub[a.step] = a.value; break;
    case 'timer/start': if (!s.timer.running) { s.timer.running = true; s.timer.since = a.now; s.timer.lastTick = a.now; } break;
    case 'timer/pause': if (s.timer.running) { settle(s, a.now); s.timer.running = false; s.timer.since = null; } break;
    case 'timer/heartbeat': settle(s, a.now); break;
    case 'timer/overtime': s.timer.overtimeNotified[a.step] = true; break;
    case 'opening/toggle': s.opening[a.key] = !s.opening[a.key]; break;
    case 'objective/set': s.objective[a.code] = a.text; break;
    case 'objective/reveal': s.objective.revealed = Math.max(s.objective.revealed, Math.min(3, a.count)); break;
    case 'impact/toggle': {
      const i = s.impact.areas.findIndex(x => x.id === a.area);
      if (i >= 0) s.impact.areas.splice(i, 1);
      else {
        const def = AREAS.find(x => x.id === a.area)!;
        s.impact.areas.push({ id: a.area, label: a.area === 'otra' ? '' : def.label, changes: '', who: '' });
        s.impact.areas.sort((x, y) => AREAS.findIndex(d => d.id === x.id) - AREAS.findIndex(d => d.id === y.id));
      }
      break;
    }
    case 'impact/field': {
      const ar = s.impact.areas.find(x => x.id === a.area);
      if (ar) ar[a.field] = a.text;
      break;
    }
    case 'exp/toggle': s.expectations[a.pid] = toggleExpectation(s.expectations[a.pid] ?? emptyChoice(), a.code); break;
    case 'exp/priority': {
      const c = s.expectations[a.pid];
      if (c && !c.confirmed && c.cards.includes(a.code)) c.priority = a.code;
      break;
    }
    case 'exp/confirm': {
      const c = s.expectations[a.pid];
      if (c && c.cards.length && c.priority) c.confirmed = true;
      break;
    }
    case 'exp/reopen': {
      const c = s.expectations[a.pid];
      if (c) { c.confirmed = false; c.revealed = false; }
      s.mapRevealed = false;
      break;
    }
    case 'exp/set': {
      const c = s.expectations[a.pid] ?? emptyChoice();
      const cards = a.cards.slice(0, 2);
      s.expectations[a.pid] = { ...c, cards, priority: a.priority && cards.includes(a.priority) ? a.priority : cards[0] ?? null, confirmed: a.confirmed && cards.length > 0 };
      s.mapRevealed = false;
      break;
    }
    case 'exp/meaning': if (s.expectations[a.pid]) s.expectations[a.pid].meaning = a.text; break;
    case 'exp/missing': if (s.expectations[a.pid]) s.expectations[a.pid].missing = a.text; break;
    case 'exp/reveal': if (s.expectations[a.pid]) s.expectations[a.pid].revealed = a.revealed; break;
    case 'map/revealed': s.mapRevealed = a.value; break;
    case 'criterion/set': {
      const c = s.criteria.find(x => x.kind === a.kind);
      if (c) c.text = a.text;
      break;
    }
    case 'place/set': {
      if (a.place === 'lider') {
        s.participants.forEach(p => { if (p.place === 'lider' && p.id !== a.pid) p.place = 'participante'; });
        s.setup.leaderId = a.pid;
      }
      const p = s.participants.find(x => x.id === a.pid);
      if (p) p.place = a.place;
      break;
    }
    case 'fn/take': {
      const check = canTakeFunction(s as Session, a.pid, a.code);
      if (!check.ok) break;
      const mine = s.functions[a.pid] ?? (s.functions[a.pid] = []);
      if (!mine.includes(a.code)) mine.push(a.code);
      break;
    }
    case 'fn/drop': s.functions[a.pid] = (s.functions[a.pid] ?? []).filter(c => c !== a.code); break;
    case 'tandem/set': if (a.cover && a.cover !== a.pid) s.tandems[a.pid] = a.cover; else delete s.tandems[a.pid]; break;
    case 'nn/toggle': {
      const i = s.nonNegotiables.indexOf(a.code);
      if (i >= 0) s.nonNegotiables.splice(i, 1);
      else if (s.nonNegotiables.length < 3) s.nonNegotiables.push(a.code);
      break;
    }
    case 'prenda/set': s.prendas[a.pid] = a.text; break;
    case 'commitment/set': s.commitments[a.pid] = { ...(s.commitments[a.pid] ?? emptyCommitment()), ...a.patch }; break;
    case 'read/done': s.readDone = a.value; break;
    case 'recall/set': s.nnRecall = a.value; break;
    case 'decision/start': {
      if (s.decisions.some(d => d.id === a.id)) break;
      s.decisions.push({ id: a.id, step: s.activeStep, context: a.context, topic: a.topic, proposal: a.proposal, adjustedProposal: '', rounds: [{ votes: {}, at: a.now }], objections: [], outcome: 'abierta', leaderDecision: '', dissent: [], startedAt: a.now });
      break;
    }
    case 'decision/update': { const d = s.decisions.find(x => x.id === a.id); if (d) Object.assign(d, a.patch); break; }
    case 'decision/vote': {
      const d = s.decisions.find(x => x.id === a.id);
      if (!d) break;
      const r = d.rounds[d.rounds.length - 1];
      if (a.value == null) delete r.votes[a.pid]; else r.votes[a.pid] = Math.max(0, Math.min(5, a.value));
      break;
    }
    case 'decision/newRound': {
      const d = s.decisions.find(x => x.id === a.id);
      if (d && d.rounds.length < 2) d.rounds.push({ votes: {}, at: a.now });
      break;
    }
    case 'decision/objection': {
      const d = s.decisions.find(x => x.id === a.id);
      if (!d) break;
      const o = d.objections.find(x => x.pid === a.pid);
      if (o) o.change = a.change; else d.objections.push({ pid: a.pid, change: a.change });
      break;
    }
    case 'decision/dissent': { const d = s.decisions.find(x => x.id === a.id); if (d) d.dissent = a.dissent; break; }
    case 'decision/close': {
      const d = s.decisions.find(x => x.id === a.id);
      if (!d) break;
      d.outcome = a.outcome; d.closedAt = a.now;
      if (a.pendingId) d.pendingId = a.pendingId;
      // Si la decisión cierra un criterio, se enlaza con él.
      if (d.context.startsWith('criterio-')) {
        const kind = d.context.replace('criterio-', '') as CriterionKind;
        const c = s.criteria.find(x => x.kind === kind);
        if (c) c.decisionId = d.id;
      }
      break;
    }
    case 'decision/remove': s.decisions = s.decisions.filter(d => d.id !== a.id); break;
    case 'pending/add': s.pendings.push(a.pending); break;
    case 'pending/update': { const p = s.pendings.find(x => x.id === a.id); if (p) Object.assign(p, a.patch); break; }
    case 'pending/remove': s.pendings = s.pendings.filter(p => p.id !== a.id); break;
    case 'signature/set': s.signatures[a.pid] = a.signature; break;
    case 'signature/clear': delete s.signatures[a.pid]; break;
    case 'session/finish': {
      settle(s, a.now);
      s.timer.running = false; s.timer.since = null;
      s.finishedAt = a.now;
      s.activeStep = FINISHED_STEP;
      break;
    }
    case 'session/reopen': { if (s.activeStep === FINISHED_STEP) { s.activeStep = 7; s.finishedAt = undefined; } break; }
  }
  s.updatedAt = Date.now();
});

/** Al recuperar una partida: si el timer quedó corriendo hace mucho (pestaña cerrada), se pausa en el último registro. */
export function recoverTimer(s: Session, now = Date.now()): Session {
  if (!s.timer.running || s.timer.since == null) return s;
  if (now - s.timer.lastTick < 120_000) return s;
  return produce(s, d => {
    const end = d.timer.lastTick;
    const delta = Math.max(0, end - (d.timer.since ?? end));
    d.timer.stepElapsed[d.activeStep] = (d.timer.stepElapsed[d.activeStep] ?? 0) + delta;
    d.timer.sessionElapsed += delta;
    d.timer.running = false;
    d.timer.since = null;
  });
}

export const elapsedNow = (s: Session, now: number) => {
  const run = s.timer.running && s.timer.since != null ? Math.max(0, now - s.timer.since) : 0;
  return {
    step: (s.timer.stepElapsed[s.activeStep] ?? 0) + run,
    session: s.timer.sessionElapsed + run
  };
};
