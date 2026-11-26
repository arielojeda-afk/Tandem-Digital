// Catálogo de las 73 cartas, copiado del anexo de «Tándem · Metodología única de onboarding».
// Los códigos son estables: la app, el kit y las fichas usan los mismos.
import type {
  Category, CategoryId, ExpectationCardDef, Family, FamilyId, FunctionCardDef,
  GuideCardDef, NonNegotiableCardDef, ObjectiveCardDef, AnyCard, AreaId
} from './types';

export const CATEGORIES: Category[] = [
  { id: 'azul', name: 'Azul', label: 'Aprender y descubrir', short: 'Aprender', hex: '#527BEE', ink: '#2F55C4' },
  { id: 'verde', name: 'Verde', label: 'Conseguir resultados', short: 'Resultados', hex: '#42B883', ink: '#1C7A52' },
  { id: 'amarillo', name: 'Amarillo', label: 'Disfrutar la experiencia', short: 'Disfrutar', hex: '#F4CE46', ink: '#7D5F00' },
  { id: 'violeta', name: 'Violeta', label: 'Construir vínculos y pertenencia', short: 'Vínculos', hex: '#9C6CE0', ink: '#6B3FB8' },
  { id: 'naranja', name: 'Naranja', label: 'Crecer y obtener reconocimiento', short: 'Reconocimiento', hex: '#EF9145', ink: '#A8520F' },
  { id: 'rojo', name: 'Rojo', label: 'Trabajar con claridad y equilibrio', short: 'Claridad', hex: '#E75B60', ink: '#B3313A' }
];

export const FAMILIES: Family[] = [
  { id: 'rumbo', name: 'Rumbo', symbol: 'brújula', codes: ['R01', 'R02', 'R14', 'R15'] },
  { id: 'obra', name: 'Obra', symbol: 'martillo', codes: ['R04', 'R05', 'R07', 'R08'] },
  { id: 'saber', name: 'Saber', symbol: 'farol', codes: ['R06', 'R09', 'R11', 'R16'] },
  { id: 'lazos', name: 'Lazos', symbol: 'puente', codes: ['R10', 'R03', 'R12', 'R13'] }
];

export const GUIDES: GuideCardDef[] = [
  { kind: 'guia', code: 'G1', step: 1, title: 'Definir el objetivo', time: '15 min', text: 'Respondan juntos O01, O02 y O03, en ese orden. Escriban una frase por carta en la ficha de juego.' },
  { kind: 'guia', code: 'G2', step: 2, title: 'Identificar el impacto', time: '10 min', text: 'Marquen las áreas que cambian con el proyecto: Comercial, Marketing, Operaciones, Finanzas, Personas u Otra área. Para cada una: ¿qué cambia cuando el proyecto termine? ¿Quién de esa área tiene que participar o enterarse?' },
  { kind: 'guia', code: 'G3', step: 3, title: 'Expresar expectativas', time: '5 min + 1 por persona', text: 'En silencio, anoten en su ficha hasta 2 códigos y marquen su prioridad con una estrella. Después, cada persona lee sus cartas y cuenta qué significaría cumplir su prioridad.' },
  { kind: 'guia', code: 'G4', step: 4, title: 'Alinear expectativas', time: '15 min + 1 por persona', text: 'Pongan cada carta elegida en la columna de su color y anoten las iniciales en la ficha. Lean coincidencias, prioridades, tensiones y colores vacíos. Escriban 3 criterios compartidos.' },
  { kind: 'guia', code: 'G5', step: 5, title: 'Definir funciones', time: '10 min + 1 por persona', text: 'Marquen su lugar y tomen la función que van a cumplir. Revisen: ¿están la Capitana, el Herrero y el Cronista? ¿Hay una carta de cada familia? ¿Quién enseña a cada aprendiz? ¿Cada coincidencia tiene quien la cuide? Escriban su tándem.' },
  { kind: 'guia', code: 'G6', step: 6, title: 'Fijar no negociables', time: '10 min', text: 'Elijan 3. Valen para todos, también para el líder. No se agregan otros. Cada persona escribe su prenda.' },
  { kind: 'guia', code: 'G7', step: 7, title: 'Registrar los acuerdos', time: '10 min + ½ por persona', text: 'Cada persona escribe su compromiso: acción, fecha y cómo sabremos que se cumplió. El líder lee la ficha de juego, cada persona dice los 3 no negociables y todos firman.' },
  { kind: 'guia', code: 'G8', step: null, title: 'Cinco dedos', time: '5 min como máximo', text: 'A la cuenta de tres, de 0 a 5 dedos. Si todos muestran 3 o más, hay acuerdo. Quien muestra 2 o menos tiene 1 minuto para decir qué cambio lo lleva a 3, y se vota otra vez. Si sigue trabado, decide el líder y se anota quién no estuvo de acuerdo. Si falta información, se anota un pendiente con responsable y fecha.' }
];

export const OBJECTIVES: ObjectiveCardDef[] = [
  { kind: 'objetivo', code: 'O01', label: 'Necesidad', question: '¿Qué necesidad del negocio buscamos resolver?' },
  { kind: 'objetivo', code: 'O02', label: 'Objetivo', question: '¿Qué buscamos lograr con este proyecto?' },
  { kind: 'objetivo', code: 'O03', label: 'Señal de éxito', question: '¿Cómo reconoceremos un resultado satisfactorio?' }
];

// [texto, función que la cuida, nueva]
const EXP_RAW: Record<CategoryId, [string, string, boolean?][]> = {
  azul: [
    ['Conocer mejor un rubro o un mercado', 'R06'],
    ['Entender cómo trabaja otra disciplina', 'R10'],
    ['Aprender a usar una herramienta nueva', 'R11'],
    ['Aprender a coordinar o liderar un proyecto', 'R11'],
    ['Aprender de la experiencia de mis compañeros', 'R14'],
    ['Desarrollar una habilidad que me sirva en otros proyectos', 'R11', true]
  ],
  verde: [
    ['Ver nuestras ideas puestas en práctica', 'R05'],
    ['Resolver un problema que venimos arrastrando', 'R03'],
    ['Alcanzar los objetivos comerciales del proyecto', 'R09'],
    ['Crear algo útil para otras personas', 'R07'],
    ['Conseguir resultados que nos permitan seguir creciendo', 'R09'],
    ['Terminar en el plazo y el presupuesto acordados', 'R02', true]
  ],
  amarillo: [
    ['Divertirme durante el proceso', 'R13'],
    ['Salir de la rutina y hacer algo diferente', 'R04'],
    ['Disfrutar la búsqueda y la experimentación', 'R07'],
    ['Crear buenos recuerdos con el equipo', 'R13'],
    ['Vivir un proceso que me entusiasme', 'R01'],
    ['Tener libertad para proponer ideas', 'R14', true]
  ],
  violeta: [
    ['Conocer mejor a las personas del equipo', 'R14'],
    ['Trabajar con mayor confianza entre nosotros', 'R12'],
    ['Colaborar con personas de otras áreas', 'R10'],
    ['Sentirme parte de lo que construimos', 'R13'],
    ['Que todos podamos participar y ser escuchados', 'R14'],
    ['Poder decir que algo está mal sin miedo', 'R12', true]
  ],
  naranja: [
    ['Crear un trabajo del que sienta orgullo', 'R08'],
    ['Sumar un proyecto valioso a mi portfolio', 'R15'],
    ['Lograr un trabajo que pueda competir por premios', 'R04'],
    ['Ganar la confianza y el reconocimiento del cliente', 'R10'],
    ['Que nuestro equipo sea reconocido por este trabajo', 'R15'],
    ['Recibir feedback frecuente sobre mi trabajo', 'R11', true]
  ],
  rojo: [
    ['Tener claros el objetivo y lo que se espera de mí', 'R01'],
    ['Trabajar con una organización que nos ayude', 'R02'],
    ['Llegar a las entregas sin resolver todo a último momento', 'R03'],
    ['Compatibilizar este proyecto con mis otras tareas', 'R02'],
    ['Sostener un ritmo de trabajo que podamos disfrutar', 'R12'],
    ['Saber quién decide qué y cuándo', 'R01', true]
  ]
};

export const EXPECTATIONS: ExpectationCardDef[] = CATEGORIES.flatMap((c, ci) =>
  EXP_RAW[c.id].map(([text, guardian, isNew], i) => ({
    kind: 'expectativa' as const,
    code: 'E' + String(ci * 6 + i + 1).padStart(2, '0'),
    category: c.id,
    text,
    guardian,
    isNew: !!isNew
  }))
);

export const FUNCTIONS: FunctionCardDef[] = ([
  ['R01', 'La Capitana', 'Quien mantiene el foco', 'Mantengo visibles el objetivo, las prioridades y los criterios para decidir.', 'rumbo', 'R02', 'Brújula y bandera'],
  ['R02', 'El Cartógrafo', 'Quien organiza', 'Mantengo un plan compartido que permita coordinar el trabajo.', 'rumbo', 'R01', 'Mapa desplegado y regla'],
  ['R03', 'El Cerrajero', 'Quien destraba', 'Persigo lo que frena el trabajo, sea una respuesta, una aprobación o un dato, hasta conseguirlo.', 'lazos', 'R10', 'Manojo de llaves'],
  ['R04', 'La Inventora', 'Quien desarrolla propuestas', 'Transformo el desafío en alternativas fundamentadas que el equipo pueda evaluar.', 'obra', 'R07', 'Planos y engranajes'],
  ['R05', 'El Herrero', 'Quien lleva a la práctica', 'Convierto una propuesta acordada en un entregable o una acción terminada.', 'obra', 'R08', 'Martillo y yunque'],
  ['R06', 'La Exploradora', 'Quien investiga', 'Traigo información útil para las decisiones del equipo.', 'saber', 'R09', 'Mochila y libreta de campo'],
  ['R07', 'La Alquimista', 'Quien pone a prueba', 'Ayudo a comprobar los supuestos de una propuesta antes de avanzar.', 'obra', 'R04', 'Frascos y balanza'],
  ['R08', 'El Relojero', 'Quien cuida la calidad', 'Antes de cada entrega, compruebo que cumpla los criterios acordados.', 'obra', 'R05', 'Lupa y engranaje fino'],
  ['R09', 'El Astrónomo', 'Quien mira los resultados', 'Convierto la información de resultados en aprendizajes y ajustes.', 'saber', 'R06', 'Telescopio y cuaderno de mediciones'],
  ['R10', 'La Mensajera', 'Quien conecta', 'Mantengo el intercambio necesario con personas o equipos clave.', 'lazos', 'R03', 'Bolso con cartas lacradas'],
  ['R11', 'La Maga', 'Quien enseña', 'Acompaño un aprendizaje para que otra persona pueda aplicar lo aprendido.', 'saber', 'R16', 'Farol encendido y libro'],
  ['R12', 'La Sanadora', 'Quien acompaña', 'Ayudo a que nadie se quede solo con una dificultad: la hago visible y busco quién puede ayudar.', 'lazos', 'R13', 'Bolsa de hierbas y vendas'],
  ['R13', 'El Juglar', 'Quien sostiene el ánimo', 'Ayudo al equipo a recuperar perspectiva y encontrar posibilidades para continuar.', 'lazos', 'R12', 'Laúd'],
  ['R14', 'La Anfitriona', 'Quien facilita', 'Ayudo a que los encuentros de trabajo terminen con participación y acuerdos.', 'rumbo', 'R15', 'Mesa redonda y reloj de arena'],
  ['R15', 'El Cronista', 'Quien registra', 'Mantengo accesible la memoria de las decisiones y los compromisos.', 'rumbo', 'R14', 'Libro abierto y pluma'],
  ['R16', 'El Aprendiz', 'Quien aprende haciendo', 'Asumo una tarea nueva para mí y la completo con el acompañamiento acordado. Cualquiera puede tomar esta carta, también el líder.', 'saber', 'R11', 'Delantal nuevo y caja de herramientas chica']
] as [string, string, string, string, FamilyId, string, string][]).map(([code, character, role, text, family, naturalTandem, objects]) => ({
  kind: 'funcion' as const, code, character, role, text, family, naturalTandem, objects
}));

export const NON_NEGOTIABLES: NonNegotiableCardDef[] = ([
  ['N01', 'Las malas noticias se dan temprano', 'La seguridad psicológica es el factor número 1 de los equipos efectivos en Google, según su estudio de 180 equipos.', 'Google, Project Aristotle', 'https://rework.withgoogle.com/intl/en/guides/understand-team-effectiveness'],
  ['N02', 'Si algo se atrasa, se avisa apenas se sabe', 'El 48 % de los proyectos no termina en el plazo previsto.', 'PMI, Pulse of the Profession 2018', 'https://www.pmi.org/-/media/pmi/documents/public/pdf/learning/thought-leadership/pulse/pulse-of-the-profession-2018.pdf'],
  ['N03', 'Ningún cambio de alcance se hace sin aprobación', 'El 52 % de los proyectos sufre cambios de alcance que nadie controló.', 'PMI, Pulse of the Profession 2018', 'https://www.pmi.org/-/media/pmi/documents/public/pdf/learning/thought-leadership/pulse/pulse-of-the-profession-2018.pdf'],
  ['N04', 'Toda decisión queda escrita en el canal del proyecto', 'El 25 % del tiempo de los equipos se va en buscar respuestas.', 'Atlassian, State of Teams 2025', 'https://www.atlassian.com/blog/state-of-teams-2025'],
  ['N05', 'Respondemos los mensajes del proyecto en menos de un día hábil', 'El 56 % del dinero en riesgo en un proyecto se explica por comunicación ineficaz.', 'PMI, The Essential Role of Communications 2013', 'https://businesswire.com/news/home/20130522006700/en/PMI-Project-Budget-Risk-Due-Ineffective-Communications'],
  ['N06', 'Cada reunión tiene agenda y termina con próximos pasos', 'Cada persona pierde 257 horas al año en trabajo duplicado y reuniones innecesarias.', 'Asana, Anatomy of Work 2022', 'https://www.businesswire.com/news/home/20220405005399/en/Asana-Anatomy-of-Work-Index-2022-Work-About-Work-Hampering-Organization'],
  ['N07', 'Criticamos ideas, no personas', 'En un estudio de 51 equipos de trabajo, la seguridad psicológica se asoció con más aprendizaje y mejor desempeño.', 'Edmondson, 1999', 'https://web.mit.edu/curhan/www/docs/Articles/15341_Readings/Group_Performance/Edmondson%20Psychological%20safety.pdf'],
  ['N08', 'Una sola voz aprueba con el cliente', 'El 73 % de las agencias dice que los re-briefs pasan demasiado seguido.', 'BetterBriefs Project, 2021', 'https://ipa.co.uk/news/betterbriefs'],
  ['N09', 'Hacemos lo que decimos que vamos a hacer', 'La confiabilidad es la segunda de las cinco dinámicas de los equipos efectivos que identificó Google.', 'Google, Project Aristotle', 'https://rework.withgoogle.com/intl/en/guides/understand-team-effectiveness'],
  ['N10', 'Reconocemos en público, corregimos en privado', 'Las personas bien reconocidas tienen 45 % menos probabilidad de dejar la empresa.', 'Gallup y Workhuman, 2024', 'https://www.gallup.com/workplace/650174/employee-recognition-quality-drives-retention.aspx']
] as [string, string, string, string, string][]).map(([code, text, fact, source, url]) => ({
  kind: 'no-negociable' as const, code, text, fact, source, url
}));

export const ALL_CARDS: AnyCard[] = [...GUIDES, ...OBJECTIVES, ...EXPECTATIONS, ...FUNCTIONS, ...NON_NEGOTIABLES];

export const AREAS: { id: AreaId; label: string }[] = [
  { id: 'comercial', label: 'Comercial' },
  { id: 'marketing', label: 'Marketing' },
  { id: 'operaciones', label: 'Operaciones' },
  { id: 'finanzas', label: 'Finanzas' },
  { id: 'personas', label: 'Personas' },
  { id: 'otra', label: 'Otra área' }
];

// Tres tensiones frecuentes que trae la carta G4 (a validar en el piloto).
export const TENSIONS: { a: CategoryId; b: CategoryId; text: string }[] = [
  { a: 'azul', b: 'verde', text: 'Tiempo para aprender contra velocidad de entrega' },
  { a: 'naranja', b: 'rojo', text: 'Competir por premios contra un ritmo sostenible' },
  { a: 'amarillo', b: 'verde', text: 'Experimentar contra cumplir el plan' }
];

// Las cuatro preguntas de la carta G4.
export const MAP_QUESTIONS = [
  { id: 'coincidencias', title: 'Coincidencias', text: '¿Qué cartas eligió más de una persona? ¿Qué tiene que pasar en el proyecto para que se cumplan?' },
  { id: 'prioridades', title: 'Prioridades', text: '¿Alguna prioridad choca con otra o con el objetivo? ¿Cómo hacemos lugar para las dos?' },
  { id: 'tensiones', title: 'Tensiones', text: '¿Hay cartas de colores que tiran para lados opuestos?' },
  { id: 'vacios', title: 'Colores vacíos', text: '¿Qué color no eligió nadie? ¿Nadie lo espera o nadie lo dijo?' }
] as const;

// Índices de búsqueda
export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map(c => [c.id, c])) as Record<CategoryId, Category>;
export const FAMILY_BY_ID = Object.fromEntries(FAMILIES.map(f => [f.id, f])) as Record<FamilyId, Family>;
export const EXP_BY_CODE = Object.fromEntries(EXPECTATIONS.map(e => [e.code, e])) as Record<string, ExpectationCardDef>;
export const FN_BY_CODE = Object.fromEntries(FUNCTIONS.map(f => [f.code, f])) as Record<string, FunctionCardDef>;
export const NN_BY_CODE = Object.fromEntries(NON_NEGOTIABLES.map(n => [n.code, n])) as Record<string, NonNegotiableCardDef>;
export const GUIDE_BY_CODE = Object.fromEntries(GUIDES.map(g => [g.code, g])) as Record<string, GuideCardDef>;
export const OBJ_BY_CODE = Object.fromEntries(OBJECTIVES.map(o => [o.code, o])) as Record<string, ObjectiveCardDef>;

export const isExpCode = (c: string) => /^E(0[1-9]|[12][0-9]|3[0-6])$/.test(c);
export const normalizeCode = (raw: string) => {
  const m = raw.trim().toUpperCase().match(/^([EGORN])\s*0*(\d{1,2})$/);
  if (!m) return raw.trim().toUpperCase();
  const [, l, n] = m;
  return l === 'G' ? 'G' + Number(n) : l + String(Number(n)).padStart(2, '0');
};
