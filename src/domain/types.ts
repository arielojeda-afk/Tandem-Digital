// Tipos del dominio de Tándem. La lógica metodológica vive en /domain y no depende de la interfaz.

export type CategoryId = 'azul' | 'verde' | 'amarillo' | 'violeta' | 'naranja' | 'rojo';
export type FamilyId = 'rumbo' | 'obra' | 'saber' | 'lazos';
export type CardKind = 'guia' | 'objetivo' | 'expectativa' | 'funcion' | 'no-negociable';
export type GuideCode = 'G1' | 'G2' | 'G3' | 'G4' | 'G5' | 'G6' | 'G7' | 'G8';
export type ObjectiveCode = 'O01' | 'O02' | 'O03';

export interface Category {
  id: CategoryId;
  name: string;        // Azul
  label: string;       // Aprender y descubrir
  short: string;       // Aprender
  hex: string;         // color de la categoría
  ink: string;         // el mismo tono para texto sobre papel (AA)
}

export interface Family {
  id: FamilyId;
  name: string;        // Rumbo
  symbol: string;      // brújula
  codes: string[];
}

export interface GuideCardDef {
  kind: 'guia';
  code: GuideCode;
  title: string;
  time: string;        // tal como figura en la carta
  text: string;
  step: number | null; // paso que guía; G8 no tiene paso
}

export interface ObjectiveCardDef {
  kind: 'objetivo';
  code: ObjectiveCode;
  question: string;
  label: string;       // necesidad, objetivo, señal de éxito
}

export interface ExpectationCardDef {
  kind: 'expectativa';
  code: string;        // E01–E36
  category: CategoryId;
  text: string;
  guardian: string;    // función que la cuida (dorso)
  isNew: boolean;      // carta nueva de esta versión
}

export interface FunctionCardDef {
  kind: 'funcion';
  code: string;        // R01–R16
  character: string;   // La Capitana
  role: string;        // Quien mantiene el foco
  text: string;        // texto en primera persona (dorso)
  family: FamilyId;
  naturalTandem: string;
  objects: string;     // lo que lleva en la ilustración
}

export interface NonNegotiableCardDef {
  kind: 'no-negociable';
  code: string;        // N01–N10
  text: string;
  fact: string;        // dato al dorso
  source: string;
  url: string;
}

export type AnyCard = GuideCardDef | ObjectiveCardDef | ExpectationCardDef | FunctionCardDef | NonNegotiableCardDef;

// ——— Partida ———

export type Place = 'lider' | 'participante' | 'aprendiz';
export type Modality = 'presencial' | 'remota';
export type ChoiceMode = 'turnos' | 'codigos';
export type Facilitation = 'lider' | 'externo';

export interface Participant {
  id: string;
  name: string;
  initials: string;
  note?: string;       // rol en el proyecto (opcional, solo descriptivo)
  place: Place;
}

export interface Setup {
  project: string;
  organization: string;
  date: string;        // AAAA-MM-DD
  leaderId: string;
  modality: Modality;
  facilitation: Facilitation;
  facilitatorName: string;
  choiceMode: ChoiceMode;
}

export type AreaId = 'comercial' | 'marketing' | 'operaciones' | 'finanzas' | 'personas' | 'otra';

export interface AreaEntry {
  id: AreaId;
  label: string;       // para «Otra área», el nombre que le da el equipo
  changes: string;
  who: string;
}

export interface ExpectationChoice {
  cards: string[];     // hasta 2 códigos
  priority: string | null;
  confirmed: boolean;
  revealed: boolean;   // ya se leyó en la ronda
  meaning: string;     // qué significaría cumplir la prioridad
  missing: string;     // solo en el piloto: una expectativa que no estaba
}

export type CriterionKind = 'coincidencias' | 'prioridades' | 'tensiones';

export interface Criterion {
  kind: CriterionKind;
  text: string;
  decisionId?: string;
}

export type DecisionContext =
  | 'objetivo' | 'impacto' | 'criterio-coincidencias' | 'criterio-prioridades' | 'criterio-tensiones'
  | 'funciones' | 'no-negociables' | 'cierre' | 'libre';

export interface VoteRound {
  votes: Record<string, number>;   // pid -> 0..5
  at: number;
}

export interface Objection {
  pid: string;
  change: string;      // qué cambio lo llevaría a 3
}

export type DecisionOutcome = 'abierta' | 'acuerdo' | 'decision-lider' | 'pendiente';

export interface Decision {
  id: string;
  step: number;
  context: DecisionContext;
  topic: string;
  proposal: string;
  adjustedProposal: string;
  rounds: VoteRound[];
  objections: Objection[];
  outcome: DecisionOutcome;
  leaderDecision: string;
  dissent: { pid: string; reason: string }[];
  pendingId?: string;
  startedAt: number;
  unblockStartedAt?: number;
  closedAt?: number;
}

export interface Pending {
  id: string;
  what: string;
  owner: string;       // quién decide (nombre)
  due: string;         // AAAA-MM-DD
  step: number;
  createdAt: number;
  decisionId?: string;
}

export type Dedication = 'baja' | 'media' | 'alta' | '';

export interface Commitment {
  action: string;
  date: string;
  criterion: string;
  dedication: Dedication;
  canDecide: string;
  needs: string;
  needsFrom: string;
}

export interface Signature {
  kind: 'trazo' | 'confirmacion';
  dataUrl?: string;
  at: number;
}

export interface TimerState {
  running: boolean;
  stepElapsed: Record<number, number>; // ms acumulados por paso
  sessionElapsed: number;              // ms acumulados de la partida
  since: number | null;                // marca de inicio del tramo en curso
  lastTick: number;
  overtimeNotified: Record<number, boolean>;
}

export interface Session {
  id: string;
  schema: 7;
  createdAt: number;
  updatedAt: number;
  isDemo: boolean;
  setup: Setup;
  participants: Participant[];
  activeStep: number;                  // 0 apertura … 7; 8 = partida firmada
  sub: Record<number, number>;         // etapa interna de cada paso
  opening: { context: boolean; constraints: boolean; purpose: boolean };
  objective: { O01: string; O02: string; O03: string; revealed: number };
  impact: { areas: AreaEntry[] };
  expectations: Record<string, ExpectationChoice>;
  turnOrder: string[];
  mapRevealed: boolean;
  criteria: Criterion[];
  functions: Record<string, string[]>;
  tandems: Record<string, string>;     // pid -> pid de quien lo cubre
  nonNegotiables: string[];
  prendas: Record<string, string>;
  commitments: Record<string, Commitment>;
  nnRecall: 'pendiente' | 'si' | 'con-ayuda';
  readDone: boolean;
  decisions: Decision[];
  pendings: Pending[];
  signatures: Record<string, Signature>;
  finishedAt?: number;
  timer: TimerState;
}
