// Partida de demostración: datos ficticios, marcados como tales en toda la interfaz.
import { addDaysISO, createSession, reduce, todayISO, type Action } from './session';
import type { Session } from './types';

export function createDemo(now = Date.now()): Session {
  const today = todayISO();
  let s = createSession({
    project: 'Lanzamiento de un nuevo producto',
    organization: 'Organización de ejemplo',
    date: today,
    leaderName: 'Ana Benítez',
    others: ['Bruno Cáceres', 'Carla Duarte', 'Diego Estigarribia', 'Elena Franco'],
    notes: { 0: 'Líder de proyecto', 1: 'Estrategia', 2: 'Diseño', 3: 'Investigación', 4: 'Aprendiz' },
    modality: 'presencial', facilitation: 'lider', facilitatorName: '', choiceMode: 'turnos', isDemo: true
  }, now);
  const [ana, bruno, carla, diego, elena] = s.participants.map(p => p.id);
  const t = now - 40 * 60_000;
  const did = (k: string) => 'demo-' + k;
  const actions: Action[] = [
    { type: 'opening/toggle', key: 'context' }, { type: 'opening/toggle', key: 'constraints' }, { type: 'opening/toggle', key: 'purpose' },
    { type: 'objective/set', code: 'O01', text: 'Recuperar ventas en el público joven, donde perdimos lugar frente a marcas nuevas.' },
    { type: 'objective/set', code: 'O02', text: 'Lanzar en marzo una línea nueva y probarla en tres ciudades antes de escalar.' },
    { type: 'objective/set', code: 'O03', text: 'Que una de cada cuatro personas que compren en la prueba repita la compra en 60 días.' },
    { type: 'objective/reveal', count: 3 },
    { type: 'decision/start', id: did('obj'), context: 'objetivo', topic: 'Objetivo compartido', proposal: 'Necesidad, objetivo y señal de éxito tal como quedaron escritos.', now: t },
    ...[ana, bruno, carla, diego, elena].map((pid, i) => ({ type: 'decision/vote', id: did('obj'), pid, value: [5, 4, 4, 3, 5][i] }) as Action),
    { type: 'decision/close', id: did('obj'), outcome: 'acuerdo', now: t + 60_000 },
    { type: 'impact/toggle', area: 'comercial' }, { type: 'impact/toggle', area: 'marketing' }, { type: 'impact/toggle', area: 'operaciones' },
    { type: 'impact/field', area: 'comercial', field: 'changes', text: 'Se abre un canal con distribuidores que llegan al público joven.' },
    { type: 'impact/field', area: 'comercial', field: 'who', text: 'La gerencia comercial participa desde la prueba.' },
    { type: 'impact/field', area: 'marketing', field: 'changes', text: 'La campaña de lanzamiento se arma con lo que aprendamos en la prueba.' },
    { type: 'impact/field', area: 'marketing', field: 'who', text: 'La responsable de marca se entera cada semana.' },
    { type: 'impact/field', area: 'operaciones', field: 'changes', text: 'La planta produce lotes cortos para las tres ciudades.' },
    { type: 'impact/field', area: 'operaciones', field: 'who', text: 'El jefe de planta participa en la planificación.' },
    { type: 'exp/set', pid: ana, cards: ['E31', 'E07'], priority: 'E31', confirmed: true },
    { type: 'exp/set', pid: bruno, cards: ['E09', 'E07'], priority: 'E09', confirmed: true },
    { type: 'exp/set', pid: carla, cards: ['E14', 'E24'], priority: 'E14', confirmed: true },
    { type: 'exp/set', pid: diego, cards: ['E01', 'E24'], priority: 'E01', confirmed: true },
    { type: 'exp/set', pid: elena, cards: ['E06', 'E31'], priority: 'E06', confirmed: true },
    { type: 'exp/meaning', pid: ana, text: 'Que en dos semanas cualquiera del equipo pueda explicar el objetivo en una frase.' },
    { type: 'exp/meaning', pid: bruno, text: 'Llegar a la meta de ventas de la prueba y saber por qué funcionó.' },
    { type: 'exp/meaning', pid: carla, text: 'Probar una idea de envase que nunca hicimos.' },
    { type: 'exp/meaning', pid: diego, text: 'Entender cómo compra el público joven antes de diseñar la campaña.' },
    { type: 'exp/meaning', pid: elena, text: 'Aprender a armar y leer una prueba de mercado.' },
    ...[ana, bruno, carla, diego, elena].map(pid => ({ type: 'exp/reveal', pid, revealed: true }) as Action),
    { type: 'criterion/set', kind: 'coincidencias', text: 'Cada idea aprobada pasa a una prueba real en menos de dos semanas.' },
    { type: 'criterion/set', kind: 'prioridades', text: 'La meta de ventas se mide cada semana sin quitarle a Elena su hora de aprendizaje.' },
    { type: 'criterion/set', kind: 'tensiones', text: 'Los viernes se reservan para explorar; el resto de la semana manda el plan.' },
    { type: 'decision/start', id: did('c1'), context: 'criterio-coincidencias', topic: 'Criterio: coincidencias', proposal: 'Cada idea aprobada pasa a una prueba real en menos de dos semanas.', now: t + 20 * 60_000 },
    ...[ana, bruno, carla, diego, elena].map((pid, i) => ({ type: 'decision/vote', id: did('c1'), pid, value: [5, 5, 4, 4, 3][i] }) as Action),
    { type: 'decision/close', id: did('c1'), outcome: 'acuerdo', now: t + 21 * 60_000 },
    { type: 'decision/start', id: did('c2'), context: 'criterio-prioridades', topic: 'Criterio: prioridades', proposal: 'La meta de ventas se mide cada semana sin quitarle a Elena su hora de aprendizaje.', now: t + 22 * 60_000 },
    ...[ana, bruno, carla, diego, elena].map((pid, i) => ({ type: 'decision/vote', id: did('c2'), pid, value: [4, 3, 4, 5, 5][i] }) as Action),
    { type: 'decision/close', id: did('c2'), outcome: 'acuerdo', now: t + 23 * 60_000 },
    { type: 'decision/start', id: did('c3'), context: 'criterio-tensiones', topic: 'Criterio: tensiones', proposal: 'Los jueves y viernes se reservan para explorar.', now: t + 24 * 60_000 },
    ...[ana, bruno, carla, diego, elena].map((pid, i) => ({ type: 'decision/vote', id: did('c3'), pid, value: [4, 2, 5, 4, 4][i] }) as Action),
    { type: 'decision/objection', id: did('c3'), pid: bruno, change: 'Un solo día para explorar; dos días ponen en riesgo la fecha de marzo.' },
    { type: 'decision/update', id: did('c3'), patch: { adjustedProposal: 'Los viernes se reservan para explorar; el resto de la semana manda el plan.', unblockStartedAt: t + 24.5 * 60_000 } },
    { type: 'decision/newRound', id: did('c3'), now: t + 26 * 60_000 },
    ...[ana, bruno, carla, diego, elena].map((pid, i) => ({ type: 'decision/vote', id: did('c3'), pid, value: [4, 2, 4, 4, 3][i] }) as Action),
    { type: 'decision/update', id: did('c3'), patch: { leaderDecision: 'Los viernes se reservan para explorar; el resto de la semana manda el plan. Se revisa al terminar la prueba.' } },
    { type: 'decision/dissent', id: did('c3'), dissent: [{ pid: bruno, reason: 'Prefiere explorar solo hasta la primera prueba, para no arriesgar marzo.' }] },
    { type: 'decision/close', id: did('c3'), outcome: 'decision-lider', now: t + 28 * 60_000 },
    { type: 'place/set', pid: elena, place: 'aprendiz' },
    { type: 'fn/take', pid: ana, code: 'R01' },
    { type: 'fn/take', pid: bruno, code: 'R05' }, { type: 'fn/take', pid: bruno, code: 'R09' },
    { type: 'fn/take', pid: carla, code: 'R04' }, { type: 'fn/take', pid: carla, code: 'R12' },
    { type: 'fn/take', pid: diego, code: 'R11' },
    { type: 'fn/take', pid: elena, code: 'R16' }, { type: 'fn/take', pid: elena, code: 'R15' },
    { type: 'tandem/set', pid: ana, cover: bruno }, { type: 'tandem/set', pid: bruno, cover: ana },
    { type: 'tandem/set', pid: carla, cover: diego }, { type: 'tandem/set', pid: diego, cover: carla },
    { type: 'tandem/set', pid: elena, cover: diego },
    { type: 'nn/toggle', code: 'N01' }, { type: 'nn/toggle', code: 'N02' }, { type: 'nn/toggle', code: 'N04' },
    { type: 'prenda/set', pid: ana, text: 'Traigo el café de la próxima reunión.' },
    { type: 'prenda/set', pid: bruno, text: 'Llevo el acta de la próxima reunión.' },
    { type: 'prenda/set', pid: carla, text: 'Traigo chipa para todo el equipo.' },
    { type: 'prenda/set', pid: diego, text: 'Preparo el resumen de la semana.' },
    { type: 'prenda/set', pid: elena, text: 'Ordeno el tablero del proyecto el viernes.' },
    { type: 'decision/start', id: did('nn'), context: 'no-negociables', topic: 'Nuestros 3 no negociables', proposal: 'N01, N02 y N04.', now: t + 33 * 60_000 },
    ...[ana, bruno, carla, diego, elena].map((pid, i) => ({ type: 'decision/vote', id: did('nn'), pid, value: [5, 4, 5, 4, 5][i] }) as Action),
    { type: 'decision/close', id: did('nn'), outcome: 'acuerdo', now: t + 34 * 60_000 },
    { type: 'commitment/set', pid: ana, patch: { action: 'Presentar el plan de la prueba al directorio.', date: addDaysISO(today, 7), criterion: 'El directorio aprueba fechas y ciudades.', dedication: 'alta', canDecide: 'Prioridades del equipo y cambios de fecha de hasta una semana.', needs: 'El presupuesto aprobado de la prueba.', needsFrom: 'Gerencia de finanzas' } },
    { type: 'commitment/set', pid: bruno, patch: { action: 'Cerrar el acuerdo con dos distribuidores para la prueba.', date: addDaysISO(today, 14), criterion: 'Dos acuerdos firmados con volumen y precio.', dedication: 'media', canDecide: 'Condiciones comerciales dentro de la lista de precios.', needs: 'Las muestras del producto.', needsFrom: 'Operaciones' } },
    { type: 'commitment/set', pid: carla, patch: { action: 'Diseñar tres propuestas de envase para probar.', date: addDaysISO(today, 10), criterion: 'El equipo elige una con Cinco dedos.', dedication: 'alta', canDecide: 'El estilo visual de las propuestas.', needs: 'Los datos de la investigación de Diego.', needsFrom: 'Diego Estigarribia' } },
    { type: 'commitment/set', pid: diego, patch: { action: 'Entrevistar a 12 personas del público joven.', date: addDaysISO(today, 9), criterion: 'Informe con hallazgos compartido en el canal.', dedication: 'media', canDecide: 'A quién entrevistar y cómo.', needs: 'Contactos de clientes actuales.', needsFrom: 'Bruno Cáceres' } },
    { type: 'commitment/set', pid: elena, patch: { action: 'Armar el tablero de seguimiento de la prueba con Diego.', date: addDaysISO(today, 12), criterion: 'El tablero se usa en la reunión semanal.', dedication: 'media', canDecide: 'Cómo ordenar el tablero.', needs: 'Una hora por semana de revisión.', needsFrom: 'Diego Estigarribia' } },
    { type: 'pending/add', pending: { id: did('p1'), what: 'Aprobar el presupuesto de la prueba en tres ciudades.', owner: 'Ana Benítez', due: addDaysISO(today, 5), step: 1, createdAt: t } },
    { type: 'read/done', value: true },
    { type: 'recall/set', value: 'si' },
    { type: 'decision/start', id: did('fin'), context: 'cierre', topic: 'Cierre de la partida', proposal: 'Firmamos los acuerdos de esta ficha de juego.', now: t + 39 * 60_000 },
    ...[ana, bruno, carla, diego, elena].map((pid, i) => ({ type: 'decision/vote', id: did('fin'), pid, value: [5, 4, 5, 5, 5][i] }) as Action),
    { type: 'decision/close', id: did('fin'), outcome: 'acuerdo', now: t + 40 * 60_000 }
  ];
  for (const a of actions) s = reduce(s, a);
  s = { ...s, activeStep: 7, sub: { 3: 1, 5: 3, 6: 2, 7: 4 }, mapRevealed: false };
  return s;
}
