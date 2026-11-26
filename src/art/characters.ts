// Ilustraciones originales de los 16 personajes del taller de oficios.
// Estilo plano y geométrico, sobre fondo negro como las cartas guía. Cada función devuelve un SVG (string),
// así la misma pieza sirve en la interfaz, como avatar y en los PDF.
import type { FamilyId } from '../domain/types';

export const FAMILY_TONES: Record<FamilyId, { deep: string; mid: string; bright: string }> = {
  rumbo: { deep: '#163632', mid: '#2C6B64', bright: '#5FB3A8' },
  obra: { deep: '#3B1F15', mid: '#8A4329', bright: '#E0825A' },
  saber: { deep: '#352B10', mid: '#7D6422', bright: '#E2BC54' },
  lazos: { deep: '#371B2D', mid: '#7E3E66', bright: '#D486B0' }
};

type Tone = { base: string; shade: string };
const SK: Record<'s1' | 's2' | 's3' | 's4' | 's5', Tone> = {
  s1: { base: '#F3D5BC', shade: '#DDB497' },
  s2: { base: '#E6B48C', shade: '#CF986F' },
  s3: { base: '#C68A5C', shade: '#AC7146' },
  s4: { base: '#97603F', shade: '#7E4D31' },
  s5: { base: '#6A3F28', shade: '#55311E' }
};
const INK = '#1B1714';
const PAPER = '#F7F5EF';
const PAPER2 = '#E9E1CF';
const BRASS = '#D2A75A';
const BRASS_D = '#9C7536';
const STEEL = '#9DA6B0';
const STEEL_D = '#6B747E';
const WOOD = '#8E5B36';
const WOOD_D = '#6A4226';
const GLOW = '#FFD86B';

const f = (n: number) => +n.toFixed(1);

// ——— piezas comunes ———
const arch = (fam: FamilyId) => {
  const t = FAMILY_TONES[fam];
  return `<path d="M26 200 V88 A74 74 0 0 1 174 88 V200 Z" fill="${t.deep}"/><path d="M34 200 V90 A66 66 0 0 1 166 90 V200" fill="none" stroke="${t.mid}" stroke-width="1.2" stroke-opacity=".7"/>`;
};

const torso = (fill: string, w = 1, y = 131) => {
  const L = 100 - 54 * w, R = 100 + 54 * w;
  return `<path d="M${f(L)} 200 L${f(L)} ${y + 40} C${f(L)} ${y + 15} ${f(L + 16 * w)} ${y + 3} ${f(100 - 24 * w)} ${y} L${f(100 + 24 * w)} ${y} C${f(R - 16 * w)} ${y + 3} ${f(R)} ${y + 15} ${f(R)} ${y + 40} L${f(R)} 200 Z" fill="${fill}"/>`;
};

const neck = (t: Tone, w = 9) => `<path d="M${100 - w} 96 L${100 - w} 136 L${100 + w} 136 L${100 + w} 96 Z" fill="${t.shade}"/>`;

const head = (t: Tone, o: { rx?: number; ry?: number; cy?: number; ears?: boolean } = {}) => {
  const rx = o.rx ?? 25, ry = o.ry ?? 28, cy = o.cy ?? 80;
  const ears = o.ears === false ? '' : `<ellipse cx="${100 - rx + 1}" cy="${cy + 5}" rx="5.5" ry="7" fill="${t.shade}"/><ellipse cx="${100 + rx - 1}" cy="${cy + 5}" rx="5.5" ry="7" fill="${t.shade}"/>`;
  return `${ears}<ellipse cx="100" cy="${cy}" rx="${rx}" ry="${ry}" fill="${t.base}"/>`;
};

type Eyes = 'dot' | 'happy' | 'wide' | 'soft' | 'focus' | 'lit';
const eyes = (k: Eyes, y = 82, dx = 9.5) => {
  const L = 100 - dx, R = 100 + dx;
  switch (k) {
    case 'happy': return `<path d="M${L - 4} ${y + 1} Q${L} ${y - 4} ${L + 4} ${y + 1}M${R - 4} ${y + 1} Q${R} ${y - 4} ${R + 4} ${y + 1}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
    case 'wide': return `<ellipse cx="${L}" cy="${y}" rx="3" ry="3.6" fill="${INK}"/><ellipse cx="${R}" cy="${y}" rx="3" ry="3.6" fill="${INK}"/><circle cx="${L + 1}" cy="${y - 1.2}" r="1" fill="#fff"/><circle cx="${R + 1}" cy="${y - 1.2}" r="1" fill="#fff"/>`;
    case 'soft': return `<path d="M${L - 3.5} ${y} Q${L} ${y + 3} ${L + 3.5} ${y}M${R - 3.5} ${y} Q${R} ${y + 3} ${R + 3.5} ${y}" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>`;
    case 'lit': return `<ellipse cx="${L}" cy="${y}" rx="2.8" ry="3.3" fill="${INK}"/><ellipse cx="${R}" cy="${y}" rx="2.8" ry="3.3" fill="${INK}"/><circle cx="${L + 0.9}" cy="${y - 1.1}" r="0.9" fill="#fff" opacity=".9"/><circle cx="${R + 0.9}" cy="${y - 1.1}" r="0.9" fill="#fff" opacity=".9"/>`;
    case 'focus': return `<ellipse cx="${L}" cy="${y}" rx="2.6" ry="2.2" fill="${INK}"/><ellipse cx="${R}" cy="${y}" rx="2.6" ry="2.2" fill="${INK}"/>`;
    default: return `<ellipse cx="${L}" cy="${y}" rx="2.5" ry="3.1" fill="${INK}"/><ellipse cx="${R}" cy="${y}" rx="2.5" ry="3.1" fill="${INK}"/>`;
  }
};

type Brows = 'flat' | 'up' | 'firm' | 'kind' | 'bushy';
const brows = (k: Brows, color: string, y = 74, dx = 9.5) => {
  const L = 100 - dx, R = 100 + dx;
  const sw = k === 'bushy' ? 4.2 : 2.4;
  const d = {
    flat: `M${L - 5} ${y} L${L + 4} ${y}M${R - 4} ${y} L${R + 5} ${y}`,
    up: `M${L - 5} ${y + 1} Q${L} ${y - 3} ${L + 4} ${y}M${R - 4} ${y} Q${R} ${y - 3} ${R + 5} ${y + 1}`,
    firm: `M${L - 5} ${y - 1} L${L + 4} ${y + 1.5}M${R - 4} ${y + 1.5} L${R + 5} ${y - 1}`,
    kind: `M${L - 5} ${y + 1.5} Q${L} ${y - 1.5} ${L + 4} ${y - 0.5}M${R - 4} ${y - 0.5} Q${R} ${y - 1.5} ${R + 5} ${y + 1.5}`,
    bushy: `M${L - 6} ${y} Q${L} ${y - 3} ${L + 5} ${y}M${R - 5} ${y} Q${R} ${y - 3} ${R + 6} ${y}`
  }[k];
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"/>`;
};

type Mouth = 'smile' | 'grin' | 'open' | 'gentle' | 'firm';
const mouth = (k: Mouth, y = 97) => {
  switch (k) {
    case 'grin': return `<path d="M91 ${y - 1} Q100 ${y + 10} 109 ${y - 1} Z" fill="${INK}"/><path d="M94 ${y + 3} Q100 ${y + 7} 106 ${y + 3}" fill="#C8574F"/>`;
    case 'open': return `<path d="M93 ${y - 1} Q100 ${y + 11} 107 ${y - 1} Z" fill="${INK}"/><ellipse cx="100" cy="${y + 4.5}" rx="3.6" ry="2.2" fill="#C8574F"/>`;
    case 'gentle': return `<path d="M95 ${y} Q100 ${y + 3.5} 105 ${y}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`;
    case 'firm': return `<path d="M94 ${y + 1} Q100 ${y + 3} 106 ${y + 1}" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>`;
    default: return `<path d="M92.5 ${y - 0.5} Q100 ${y + 7} 107.5 ${y - 0.5}" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>`;
  }
};

const nose = (t: Tone, y = 88) => `<path d="M100.5 ${y - 4} Q97 ${y + 3} 101 ${y + 4}" fill="none" stroke="${t.shade}" stroke-width="2.2" stroke-linecap="round"/>`;
const cheeks = (y = 93, op = 0.32) => `<circle cx="85" cy="${y}" r="4.6" fill="#E0806E" opacity="${op}"/><circle cx="115" cy="${y}" r="4.6" fill="#E0806E" opacity="${op}"/>`;
const hand = (x: number, y: number, t: Tone, r = 7.5) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.92}" fill="${t.base}"/><path d="M${x - r * 0.55} ${y + r * 0.15} q${r * 0.55} ${r * 0.45} ${r * 1.1} 0" fill="none" stroke="${t.shade}" stroke-width="1.4" stroke-linecap="round"/>`;
const star4 = (x: number, y: number, s: number, c: string) => `<path d="M${x} ${f(y - 4.6 * s)} L${f(x + 1.3 * s)} ${f(y - 1.3 * s)} L${f(x + 4.6 * s)} ${y} L${f(x + 1.3 * s)} ${f(y + 1.3 * s)} L${x} ${f(y + 4.6 * s)} L${f(x - 1.3 * s)} ${f(y + 1.3 * s)} L${f(x - 4.6 * s)} ${y} L${f(x - 1.3 * s)} ${f(y - 1.3 * s)} Z" fill="${c}"/>`;
const dot = (x: number, y: number, r: number, c: string, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"${op < 1 ? ` opacity="${op}"` : ''}/>`;

export function gear(cx: number, cy: number, r: number, teeth: number, c: string, hole = PAPER, rot = 0) {
  const pts: string[] = [];
  const ro = r, ri = r * 0.78;
  for (let i = 0; i < teeth * 2; i++) {
    const a1 = ((i / (teeth * 2)) * Math.PI * 2) + rot;
    const a2 = (((i + 1) / (teeth * 2)) * Math.PI * 2) + rot;
    const rr = i % 2 === 0 ? ro : ri;
    pts.push(`${f(cx + Math.cos(a1) * rr)},${f(cy + Math.sin(a1) * rr)}`, `${f(cx + Math.cos(a2) * rr)},${f(cy + Math.sin(a2) * rr)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${c}"/><circle cx="${cx}" cy="${cy}" r="${f(r * 0.32)}" fill="${hole}"/>`;
}

const wrap = (inner: string, label: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="${label}"><title>${label}</title>${inner}</svg>`;

// ——— personajes ———

function capitana() {
  const t = SK.s4, fam: FamilyId = 'rumbo';
  const jacket = '#2E4778', jacketD = '#223660';
  return wrap([
    arch(fam),
    // asta y bandera
    `<rect x="149" y="30" width="4" height="170" rx="2" fill="${WOOD}"/>`,
    `<path d="M153 34 Q166 28 182 36 Q176 46 183 58 Q168 51 153 58 Z" fill="${PAPER}"/>`,
    star4(167, 45, 1.25, FAMILY_TONES.rumbo.bright),
    neck(t),
    torso(jacket, 1.02),
    // faja y solapas
    `<path d="M70 134 L130 200 L116 200 L60 140 Z" fill="${BRASS}"/>`,
    `<path d="M88 131 L100 152 L112 131 L106 131 L100 141 L94 131 Z" fill="${jacketD}"/>`,
    `<circle cx="132" cy="168" r="2.6" fill="${BRASS}"/><circle cx="132" cy="182" r="2.6" fill="${BRASS}"/>`,
    // pelo rizado
    `<g fill="#1E1A17"><circle cx="100" cy="57" r="22"/><circle cx="80" cy="64" r="13"/><circle cx="120" cy="64" r="13"/><circle cx="88" cy="50" r="12"/><circle cx="112" cy="50" r="12"/><circle cx="74" cy="76" r="9"/><circle cx="126" cy="76" r="9"/></g>`,
    head(t, { ry: 27, cy: 82 }),
    `<path d="M76 66 Q100 56 124 66 L124 71 Q100 61 76 71 Z" fill="${FAMILY_TONES.rumbo.bright}"/>`,
    brows('firm', '#1E1A17', 76), eyes('lit', 84), nose(t, 90), mouth('smile', 98), cheeks(95, 0.22),
    `<circle cx="76" cy="94" r="2.4" fill="${BRASS}"/><circle cx="124" cy="94" r="2.4" fill="${BRASS}"/>`,
    // brújula en la mano
    hand(72, 178, t, 9),
    `<circle cx="74" cy="164" r="17" fill="${BRASS}"/><circle cx="74" cy="164" r="13" fill="${PAPER}"/>`,
    `<path d="M74 152 L78 164 L74 176 L70 164 Z" fill="#D9534F"/><path d="M74 164 L78 164 L74 176 L70 164 Z" fill="${STEEL_D}"/><circle cx="74" cy="164" r="2" fill="${INK}"/>`,
    `<rect x="71" y="144" width="6" height="5" rx="1.5" fill="${BRASS_D}"/>`,
    hand(151, 150, t, 8)
  ].join(''), 'La Capitana, con brújula y bandera');
}

function cartografo() {
  const t = SK.s2, fam: FamilyId = 'rumbo';
  const vest = '#5E6B37', shirt = '#E8DCC4';
  return wrap([
    arch(fam),
    neck(t),
    torso(shirt, 0.96),
    `<path d="M50 200 L50 168 C50 150 60 138 76 134 L92 200 Z M150 200 L150 168 C150 150 140 138 124 134 L108 200 Z" fill="${vest}"/>`,
    `<path d="M91 131 L100 143 L109 131 Z" fill="#CFC2A6"/>`,
    // regla
    `<g transform="rotate(-28 150 150)"><rect x="118" y="142" width="72" height="12" rx="2" fill="${BRASS}"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<rect x="${122 + i * 7.6}" y="142" width="1.6" height="${i % 2 ? 4 : 7}" fill="${BRASS_D}"/>`).join('')}</g>`,
    // pelo ondulado
    `<path d="M74 78 C70 52 88 44 102 46 C120 46 132 58 126 80 C122 70 116 64 108 62 C100 68 88 70 78 68 Z" fill="#6E4B30"/>`,
    head(t, { cy: 81 }),
    `<path d="M75 74 C74 56 92 48 104 50 C118 50 128 60 125 74 C120 64 112 60 104 60 C96 64 86 66 75 74 Z" fill="#6E4B30"/>`,
    // anteojos redondos
    `<circle cx="90.5" cy="84" r="7" fill="none" stroke="${INK}" stroke-width="2"/><circle cx="109.5" cy="84" r="7" fill="none" stroke="${INK}" stroke-width="2"/><path d="M97.5 84 H102.5" stroke="${INK}" stroke-width="2"/>`,
    brows('up', '#4E3422', 73), eyes('dot', 84), nose(t, 91),
    `<path d="M80 96 C84 110 116 110 120 96 C114 104 86 104 80 96 Z" fill="#6E4B30" opacity=".55"/>`,
    mouth('smile', 99),
    // mapa desplegado
    hand(46, 162, t, 8), hand(154, 160, t, 8),
    `<path d="M44 152 L76 144 L108 152 L140 144 L158 150 L158 198 L140 192 L108 198 L76 192 L44 198 Z" fill="${PAPER}"/>`,
    `<path d="M76 144 L76 192 L108 198 L108 152 Z" fill="${PAPER2}"/><path d="M140 144 L140 192 L158 198 L158 150 Z" fill="${PAPER2}"/>`,
    `<path d="M54 186 C64 176 70 182 80 172 S98 166 104 176 S124 168 132 160" fill="none" stroke="#D9534F" stroke-width="2.2" stroke-dasharray="4 3" stroke-linecap="round"/>`,
    `<path d="M136 154 l7 7 M143 154 l-7 7" stroke="#D9534F" stroke-width="2.6" stroke-linecap="round"/>`,
    `<path d="M58 170 l6 -9 l6 9 Z M66 170 l5 -7 l5 7 Z" fill="${FAMILY_TONES.rumbo.mid}"/>`,
    `<path d="M112 186 q6 -6 12 0 q6 6 12 0" fill="none" stroke="#527BEE" stroke-width="2" stroke-linecap="round"/>`
  ].join(''), 'El Cartógrafo, con mapa desplegado y regla');
}

function anfitriona() {
  const t = SK.s3, fam: FamilyId = 'rumbo';
  const cardigan = '#7A3E6E', top = '#E8B04A', scarfC = '#D8643C', scarfD = '#B44E2C';
  return wrap([
    arch(fam),
    neck(t, 10),
    torso(cardigan, 1.12),
    `<path d="M84 131 L100 160 L116 131 Z" fill="${top}"/>`,
    // pañuelo en la cabeza
    `<path d="M72 74 C68 44 92 34 104 36 C124 36 136 50 130 76 Z" fill="${scarfC}"/>`,
    `<circle cx="121" cy="40" r="9" fill="${scarfC}"/><path d="M113 40 Q121 30 129 40" fill="none" stroke="${scarfD}" stroke-width="2"/>`,
    `<g fill="${GLOW}" opacity=".85"><circle cx="86" cy="48" r="1.8"/><circle cx="98" cy="42" r="1.8"/><circle cx="110" cy="46" r="1.8"/><circle cx="80" cy="60" r="1.8"/><circle cx="122" cy="56" r="1.8"/><circle cx="121" cy="38" r="1.6"/></g>`,
    head(t, { rx: 27, ry: 28, cy: 84 }),
    `<path d="M73 74 C76 58 92 52 100 54 C112 52 126 58 128 74 C118 66 82 66 73 74 Z" fill="${scarfC}"/>`,
    `<path d="M76 72 Q100 62 124 72" fill="none" stroke="${scarfD}" stroke-width="2.2"/>`,
    `<path d="M74 82 Q73 90 76 96" stroke="#A7A39B" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M126 82 Q127 90 124 96" stroke="#A7A39B" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
    brows('kind', '#5B4636', 77), eyes('happy', 86), nose(t, 93), mouth('grin', 100), cheeks(97, 0.3),
    `<circle cx="74" cy="98" r="3" fill="${FAMILY_TONES.rumbo.bright}"/><circle cx="126" cy="98" r="3" fill="${FAMILY_TONES.rumbo.bright}"/>`,
    // mesa redonda con reloj de arena
    `<ellipse cx="100" cy="182" rx="70" ry="15" fill="${WOOD}"/><ellipse cx="100" cy="179" rx="70" ry="13" fill="#A8703F"/>`,
    hand(66, 172, t, 8), hand(82, 176, t, 7.5),
    `<g><rect x="117" y="140" width="24" height="5" rx="2" fill="${WOOD_D}"/><rect x="117" y="171" width="24" height="5" rx="2" fill="${WOOD_D}"/><path d="M121 145 H137 C137 153 131 155 131 158 C131 161 137 163 137 171 H121 C121 163 127 161 127 158 C127 155 121 153 121 145 Z" fill="${PAPER}" opacity=".9"/><path d="M123 168 C125 164 133 164 135 168 V170 H123 Z" fill="${GLOW}"/><path d="M124 148 H134 C133 151 130 153 129 155 C128 153 125 151 124 148 Z" fill="${GLOW}"/><rect x="128.4" y="155" width="1.4" height="10" fill="${GLOW}"/></g>`,
    `<path d="M88 170 h12 v6 a6 6 0 0 1 -12 0 Z" fill="${PAPER}"/><path d="M100 171 a3 3 0 0 1 0 5" fill="none" stroke="${PAPER}" stroke-width="1.6"/>`,
    `<path d="M92 166 q2 -4 0 -7 M96 166 q2 -4 0 -7" fill="none" stroke="${PAPER}" stroke-width="1.2" stroke-linecap="round" opacity=".6"/>`
  ].join(''), 'La Anfitriona, con mesa redonda y reloj de arena');
}

function cronista() {
  const t = SK.s1, fam: FamilyId = 'rumbo';
  const tunic = '#7A2E3A', tunicD = '#5E2230';
  return wrap([
    arch(fam),
    // cola de caballo detrás
    `<path d="M82 78 C66 88 64 112 72 128 C76 114 82 100 88 92 Z" fill="#3B2A20"/><path d="M72 104 l8 2" stroke="#7A2E3A" stroke-width="3" stroke-linecap="round"/>`,
    neck(t, 8),
    torso(tunic, 0.9),
    `<path d="M86 131 Q100 138 114 131 L112 142 Q100 147 88 142 Z" fill="${tunicD}"/>`,
    `<path d="M100 146 V200" stroke="${tunicD}" stroke-width="2"/>`,
    head(t, { rx: 24, ry: 29, cy: 81 }),
    `<path d="M75 80 C72 54 90 46 102 47 C118 47 128 58 125 80 C121 66 112 60 102 60 C92 62 82 68 75 80 Z" fill="#3B2A20"/>`,
    `<path d="M76 70 Q90 56 110 58" fill="none" stroke="#2A1E17" stroke-width="2"/>`,
    brows('flat', '#2A1E17', 74), eyes('dot', 83), nose(t, 90),
    `<path d="M90 95 Q95 92 100 95 Q105 92 110 95 Q105 99 100 97 Q95 99 90 95 Z" fill="#3B2A20"/>`,
    mouth('gentle', 100),
    // libro abierto
    `<path d="M54 158 Q77 147 100 158 Q123 147 146 158 L146 198 Q123 188 100 198 Q77 188 54 198 Z" fill="${PAPER}"/>`,
    `<path d="M100 158 V198" stroke="${PAPER2}" stroke-width="2"/>`,
    `<path d="M62 166 Q78 160 94 166 M62 173 Q78 167 94 173 M62 180 Q76 175 88 180 M106 166 Q122 160 138 166 M106 173 Q122 167 138 173" fill="none" stroke="#B9B19C" stroke-width="1.6"/>`,
    hand(52, 180, t, 8),
    // pluma
    `<path d="M150 104 C134 116 126 138 126 158 C138 146 152 124 150 104 Z" fill="${PAPER}"/>`,
    `<path d="M150 104 C142 120 134 138 126 158" fill="none" stroke="#B9B19C" stroke-width="1.4"/>`,
    `<path d="M126 158 L122 170" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`,
    hand(130, 160, t, 7.5),
    dot(122, 176, 2, FAMILY_TONES.rumbo.bright)
  ].join(''), 'El Cronista, con libro abierto y pluma');
}

function inventora() {
  const t = SK.s5, fam: FamilyId = 'obra';
  const overall = '#D9A33A', shirt = '#2F5E7A';
  return wrap([
    arch(fam),
    gear(48, 62, 13, 9, BRASS, FAMILY_TONES.obra.deep, 0.2), gear(150, 48, 9, 8, FAMILY_TONES.obra.bright, FAMILY_TONES.obra.deep), gear(160, 74, 6, 7, BRASS, FAMILY_TONES.obra.deep, 0.4),
    // pelo: dos rodetes
    `<circle cx="72" cy="56" r="15" fill="#1E1A17"/><circle cx="128" cy="56" r="15" fill="#1E1A17"/><path d="M75 80 C72 56 88 48 100 48 C112 48 128 56 125 80 Z" fill="#1E1A17"/>`,
    neck(t, 8.5),
    torso(shirt, 0.98),
    `<path d="M66 200 L66 150 L80 150 L80 138 L120 138 L120 150 L134 150 L134 200 Z" fill="${overall}"/>`,
    `<rect x="92" y="152" width="16" height="12" rx="2" fill="#C18C2A"/><circle cx="74" cy="152" r="2.6" fill="${PAPER}"/><circle cx="126" cy="152" r="2.6" fill="${PAPER}"/>`,
    head(t, { cy: 82 }),
    `<path d="M76 74 C78 58 92 54 100 55 C110 54 122 58 124 74 C116 66 84 66 76 74 Z" fill="#1E1A17"/>`,
    // antiparras en la frente
    `<path d="M74 68 Q100 60 126 68" fill="none" stroke="#5A3B28" stroke-width="4"/><circle cx="90" cy="66" r="8" fill="#5A3B28"/><circle cx="110" cy="66" r="8" fill="#5A3B28"/><circle cx="90" cy="66" r="5.5" fill="#8FC1D9"/><circle cx="110" cy="66" r="5.5" fill="#8FC1D9"/><circle cx="88" cy="64" r="1.6" fill="#fff" opacity=".8"/><circle cx="108" cy="64" r="1.6" fill="#fff" opacity=".8"/>`,
    brows('up', '#1E1A17', 77), eyes('wide', 85), nose(t, 92), mouth('open', 99), cheeks(96, 0.18),
    // planos
    `<g transform="rotate(-8 92 176)"><rect x="46" y="154" width="86" height="42" rx="2" fill="#2F55C4"/><path d="M52 162 H126 M52 172 H126 M52 182 H126 M62 156 V194 M82 156 V194 M102 156 V194 M122 156 V194" stroke="#7FA0EE" stroke-width=".8"/><circle cx="92" cy="174" r="11" fill="none" stroke="${PAPER}" stroke-width="1.8"/><path d="M81 174 H103 M92 163 V185" stroke="${PAPER}" stroke-width="1.2"/><rect x="40" y="150" width="9" height="50" rx="4.5" fill="#24459F"/></g>`,
    hand(140, 170, t, 8), `<path d="M136 164 L150 150" stroke="${STEEL}" stroke-width="3.2" stroke-linecap="round"/>`
  ].join(''), 'La Inventora, con planos y engranajes');
}

function herrero() {
  const t = SK.s4, fam: FamilyId = 'obra';
  const shirt = '#33302C', apron = '#7A4A2C', apronD = '#5F3820';
  return wrap([
    arch(fam),
    // martillo al hombro
    `<g transform="rotate(28 150 110)"><rect x="146" y="70" width="8" height="74" rx="3" fill="${WOOD}"/><rect x="132" y="58" width="36" height="18" rx="3" fill="${STEEL}"/><rect x="132" y="58" width="36" height="6" rx="3" fill="#BCC4CC"/></g>`,
    neck(t, 11),
    torso(shirt, 1.18, 129),
    `<path d="M72 200 L72 146 Q100 140 128 146 L128 200 Z" fill="${apron}"/>`,
    `<path d="M80 146 L66 130 M120 146 L134 130" stroke="${apronD}" stroke-width="4" stroke-linecap="round"/>`,
    `<rect x="88" y="160" width="24" height="16" rx="3" fill="${apronD}"/>`,
    head(t, { rx: 26, ry: 27, cy: 80 }),
    `<path d="M77 84 C78 116 122 116 123 84 C118 92 110 96 100 96 C90 96 82 92 77 84 Z" fill="#1E1A17"/>`,
    `<path d="M76 70 Q100 54 124 70 Q112 62 100 62 Q88 62 76 70 Z" fill="#7E4D31" opacity=".6"/>`,
    brows('bushy', '#1E1A17', 74), eyes('lit', 82),
    `<path d="M100 84 Q95 92 101 93" fill="none" stroke="${t.shade}" stroke-width="2.4" stroke-linecap="round"/>`,
    `<path d="M92 99 Q100 105 108 99" fill="none" stroke="#97603F" stroke-width="2.4" stroke-linecap="round"/>`,
    hand(150, 132, t, 9),
    // yunque
    `<path d="M48 166 H132 C132 172 124 176 116 176 H110 V184 H124 V196 H64 V184 H78 V176 C62 176 52 172 48 166 Z" fill="#5E666F"/><path d="M48 166 H132 V171 H51 Z" fill="#B8C1CA"/><path d="M110 176 V184 M78 176 V184" stroke="#4A5058" stroke-width="2"/>`,
    star4(140, 160, 1.1, GLOW), star4(150, 176, 0.8, GLOW), star4(36, 150, 0.9, FAMILY_TONES.obra.bright)
  ].join(''), 'El Herrero, con martillo y yunque');
}

function alquimista() {
  const t = SK.s1, fam: FamilyId = 'obra';
  const coat = '#2F7A74', coatD = '#245F5A';
  return wrap([
    arch(fam),
    `<circle cx="54" cy="70" r="4" fill="none" stroke="#7DD3A8" stroke-width="1.6"/><circle cx="62" cy="54" r="2.6" fill="none" stroke="#7DD3A8" stroke-width="1.4"/><circle cx="46" cy="46" r="3.2" fill="none" stroke="#7DD3A8" stroke-width="1.4"/>`,
    neck(t, 8),
    torso(coat, 0.98),
    `<path d="M86 131 L100 156 L114 131 L108 131 L100 144 L92 131 Z" fill="${coatD}"/>`,
    head(t, { rx: 24, ry: 28, cy: 81 }),
    `<path d="M75 82 C70 52 92 44 104 47 C120 48 130 60 125 82 C120 66 110 62 100 62 C90 62 80 70 75 82 Z" fill="#ECE8DE"/>`,
    // trenza sobre el hombro
    `<path d="M120 86 C130 100 130 120 124 140" fill="none" stroke="#ECE8DE" stroke-width="9" stroke-linecap="round"/><path d="M118 98 l10 4 M119 110 l10 3 M118 122 l9 3" stroke="#C9C3B6" stroke-width="2"/><circle cx="124" cy="143" r="4" fill="${FAMILY_TONES.obra.bright}"/>`,
    `<circle cx="90.5" cy="84" r="7.5" fill="${PAPER}" opacity=".25" stroke="${BRASS_D}" stroke-width="2"/><circle cx="109.5" cy="84" r="7.5" fill="${PAPER}" opacity=".25" stroke="${BRASS_D}" stroke-width="2"/><path d="M98 84 H102" stroke="${BRASS_D}" stroke-width="2"/>`,
    brows('kind', '#C9C3B6', 73), eyes('focus', 84), nose(t, 91), mouth('smile', 99),
    `<path d="M84 92 q2 2 4 0 M112 92 q2 2 4 0" stroke="${t.shade}" stroke-width="1.2" fill="none"/>`,
    // frasco
    `<path d="M58 132 H72 V140 H70 V150 L84 176 A6 6 0 0 1 79 185 H51 A6 6 0 0 1 46 176 L60 150 V140 H58 Z" fill="${PAPER}" opacity=".95"/>`,
    `<path d="M53 165 H77 L83 176 A5 5 0 0 1 79 182 H51 A5 5 0 0 1 47 176 Z" fill="#42B883"/>`,
    `<circle cx="60" cy="172" r="2" fill="#B9F0D4"/><circle cx="68" cy="160" r="1.6" fill="#B9F0D4"/><circle cx="64" cy="126" r="2.4" fill="none" stroke="#7DD3A8" stroke-width="1.4"/>`,
    hand(54, 188, t, 8),
    // balanza
    `<rect x="137" y="128" width="4" height="56" fill="${BRASS}"/><rect x="124" y="184" width="30" height="6" rx="2" fill="${BRASS_D}"/><path d="M114 136 L164 128" stroke="${BRASS}" stroke-width="3.4" stroke-linecap="round"/><circle cx="139" cy="132" r="4" fill="${BRASS_D}"/>`,
    `<path d="M114 136 L106 156 M114 136 L122 156 M164 128 L156 148 M164 128 L172 148" stroke="${BRASS_D}" stroke-width="1.2"/>`,
    `<path d="M104 156 H124 A10 6 0 0 1 104 156 Z" fill="${BRASS}"/><path d="M154 148 H174 A10 6 0 0 1 154 148 Z" fill="${BRASS}"/>`,
    `<circle cx="160" cy="145" r="3.2" fill="#9C6CE0"/><circle cx="167" cy="145.5" r="2.6" fill="#F4CE46"/>`
  ].join(''), 'La Alquimista, con frascos y balanza');
}

function relojero() {
  const t = SK.s3, fam: FamilyId = 'obra';
  const vest = '#CDB892', shirt = '#F0E8D8', vestD = '#B49D72';
  return wrap([
    arch(fam),
    neck(t, 8.5),
    torso(shirt, 0.94),
    `<path d="M52 200 L52 166 C52 148 62 138 78 134 L94 200 Z M148 200 L148 166 C148 148 138 138 122 134 L106 200 Z" fill="${vest}"/>`,
    `<path d="M92 131 L100 140 L108 131 Z" fill="${vestD}"/><circle cx="84" cy="164" r="2" fill="${vestD}"/><circle cx="86" cy="178" r="2" fill="${vestD}"/>`,
    `<path d="M80 150 Q90 160 82 170" fill="none" stroke="${BRASS}" stroke-width="1.6"/>`,
    head(t, { rx: 24, ry: 27, cy: 82 }),
    `<path d="M76 88 C70 70 74 62 80 60 C80 70 82 78 84 82 Z M124 88 C130 70 126 62 120 60 C120 70 118 78 116 82 Z" fill="#ECE8DE"/>`,
    `<path d="M86 60 Q100 54 114 60" fill="none" stroke="#ECE8DE" stroke-width="3" stroke-linecap="round" opacity=".7"/>`,
    brows('bushy', '#ECE8DE', 76), eyes('dot', 85),
    // lupa de relojero en el ojo
    `<rect x="102" y="78" width="15" height="13" rx="3" fill="${INK}"/><circle cx="109.5" cy="84.5" r="4.2" fill="#8FC1D9"/><path d="M117 82 Q128 74 128 64" fill="none" stroke="${INK}" stroke-width="1.4"/>`,
    nose(t, 92),
    `<path d="M86 98 Q93 94 100 97 Q107 94 114 98 Q110 104 100 101 Q90 104 86 98 Z" fill="#ECE8DE"/>`,
    `<path d="M95 104 Q100 106 105 104" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`,
    // lupa grande con engranaje fino
    `<path d="M140 176 L156 196" stroke="${WOOD_D}" stroke-width="7" stroke-linecap="round"/>`,
    `<circle cx="128" cy="160" r="22" fill="${BRASS}"/><circle cx="128" cy="160" r="18" fill="#CFE4EE"/>`,
    gear(128, 160, 11, 12, BRASS_D, '#CFE4EE', 0.1),
    `<path d="M116 150 A16 16 0 0 1 126 144" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`,
    hand(150, 188, t, 8),
    hand(62, 182, t, 8), `<path d="M68 176 L86 158 M70 180 L88 162" stroke="${STEEL}" stroke-width="1.8" stroke-linecap="round"/>`,
    gear(90, 156, 4.2, 8, BRASS, FAMILY_TONES.obra.deep)
  ].join(''), 'El Relojero, con lupa y engranaje fino');
}

function exploradora() {
  const t = SK.s3, fam: FamilyId = 'saber';
  const jacket = '#7A7A3E', jacketD = '#5F5F2E', pack = '#B4553A';
  return wrap([
    arch(fam),
    // mochila detrás de los hombros
    `<rect x="116" y="102" width="34" height="44" rx="11" fill="${pack}"/><rect x="112" y="96" width="42" height="12" rx="6" fill="#5F5F2E"/><rect x="124" y="114" width="18" height="10" rx="3" fill="#93432C"/>`,
    // cola de caballo
    `<path d="M120 66 C142 70 146 96 136 112 C134 98 128 86 118 80 Z" fill="#3B2A20"/>`,
    neck(t, 8),
    torso(jacket, 0.98),
    `<path d="M74 134 L80 200 M126 134 L120 200" stroke="#5A2E1E" stroke-width="7"/>`,
    `<path d="M92 131 L100 146 L108 131 Z" fill="${jacketD}"/>`,
    head(t, { cy: 82 }),
    `<path d="M75 80 C72 58 88 50 102 50 C118 50 128 60 125 80 C120 68 112 62 102 62 C92 64 82 70 75 80 Z" fill="#3B2A20"/>`,
    // sombrero de ala ancha
    `<ellipse cx="100" cy="60" rx="44" ry="8" fill="#B08A52"/><path d="M76 58 C76 38 124 38 124 58 Z" fill="#C49A5E"/><path d="M77 54 H123" stroke="#7A5A30" stroke-width="4"/>`,
    brows('up', '#3B2A20', 74), eyes('wide', 84), nose(t, 91), mouth('smile', 99),
    `<g fill="#8A5A36" opacity=".6"><circle cx="85" cy="92" r="1"/><circle cx="88" cy="95" r="1"/><circle cx="83" cy="96" r="1"/><circle cx="115" cy="92" r="1"/><circle cx="112" cy="95" r="1"/><circle cx="117" cy="96" r="1"/></g>`,
    // libreta de campo
    `<g transform="rotate(-6 100 172)"><rect x="66" y="150" width="68" height="44" rx="3" fill="${PAPER}"/><rect x="66" y="150" width="68" height="7" fill="#2C6B64"/><path d="M100 157 V194" stroke="${PAPER2}" stroke-width="1.6"/><path d="M76 184 C76 170 86 164 92 164 C92 176 86 184 76 184 Z" fill="#42B883"/><path d="M76 184 L90 168" stroke="#1C7A52" stroke-width="1.2"/><path d="M106 186 l7 -12 l6 8 l4 -5 l6 9 Z" fill="${FAMILY_TONES.saber.mid}"/><circle cx="124" cy="166" r="3" fill="${GLOW}"/></g>`,
    hand(62, 178, t, 8), hand(138, 172, t, 8)
  ].join(''), 'La Exploradora, con mochila y libreta de campo');
}

function astronomo() {
  const t = SK.s5, fam: FamilyId = 'saber';
  const coat = '#263559', coatD = '#1C2846';
  return wrap([
    arch(fam),
    `<path d="M54 64 A16 16 0 1 0 66 44 A12 12 0 1 1 54 64 Z" fill="${GLOW}"/>`,
    star4(76, 40, 0.8, PAPER), star4(46, 96, 0.6, PAPER), star4(160, 104, 0.7, PAPER),
    // telescopio
    `<g transform="rotate(-38 140 110)"><rect x="112" y="98" width="70" height="16" rx="4" fill="${BRASS}"/><rect x="176" y="94" width="10" height="24" rx="3" fill="${BRASS_D}"/><rect x="104" y="101" width="10" height="10" rx="2" fill="${BRASS_D}"/><rect x="130" y="98" width="4" height="16" fill="${BRASS_D}"/></g>`,
    neck(t, 9),
    torso(coat, 1.06),
    `<path d="M84 131 L100 166 L116 131 L110 131 L100 152 L90 131 Z" fill="${coatD}"/>`,
    `<path d="M92 131 L100 146 L108 131 Z" fill="${PAPER2}"/>`,
    star4(70, 160, 0.7, BRASS), star4(132, 176, 0.6, BRASS),
    head(t, { rx: 24, ry: 28, cy: 82 }),
    `<path d="M76 74 C76 54 90 50 100 50 C112 50 124 54 124 74 C120 64 112 60 100 60 C88 60 80 64 76 74 Z" fill="#2A2420"/>`,
    `<g fill="#2A2420"><circle cx="82" cy="60" r="6"/><circle cx="92" cy="54" r="6"/><circle cx="104" cy="53" r="6"/><circle cx="116" cy="58" r="6"/></g><g fill="#A7A39B"><circle cx="78" cy="68" r="3"/><circle cx="122" cy="68" r="3"/></g>`,
    brows('up', '#2A2420', 75), eyes('lit', 84), nose(t, 91), mouth('smile', 98),
    `<path d="M94 104 Q100 112 106 104 L104 102 Q100 106 96 102 Z" fill="#2A2420"/>`,
    // cuaderno de mediciones
    `<rect x="60" y="156" width="64" height="40" rx="3" fill="${PAPER}"/><path d="M66 166 H118 M66 176 H118 M66 186 H118" stroke="#D8D0BD" stroke-width="1"/><path d="M68 188 L80 178 L92 182 L104 166 L116 170" fill="none" stroke="#527BEE" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="104" cy="166" r="2.6" fill="#E75B60"/>`,
    hand(56, 178, t, 8), hand(128, 174, t, 8)
  ].join(''), 'El Astrónomo, con telescopio y cuaderno de mediciones');
}

function maga() {
  const t = SK.s4, fam: FamilyId = 'saber';
  const shawl = '#4E2E5E', dress = '#2C6B64';
  return wrap([
    arch(fam),
    `<circle cx="150" cy="112" r="38" fill="${GLOW}" opacity=".10"/><circle cx="150" cy="112" r="24" fill="${GLOW}" opacity=".14"/>`,
    neck(t, 8.5),
    torso(dress, 1.0),
    `<path d="M46 200 L46 170 C46 146 64 134 84 132 L100 176 L116 132 C136 134 154 146 154 170 L154 200 L130 200 L100 186 L70 200 Z" fill="${shawl}"/>`,
    star4(66, 170, 0.8, GLOW), star4(136, 178, 0.6, GLOW), star4(80, 192, 0.5, GLOW), dot(122, 160, 1.6, GLOW),
    // rodete
    `<circle cx="100" cy="48" r="13" fill="#A7A39B"/><path d="M90 44 L112 40" stroke="${BRASS}" stroke-width="2.4" stroke-linecap="round"/><circle cx="113" cy="40" r="2.4" fill="${GLOW}"/>`,
    head(t, { rx: 25, ry: 28, cy: 82 }),
    `<path d="M75 82 C72 60 86 52 100 52 C114 52 128 60 125 82 C122 70 112 64 100 64 C88 64 78 70 75 82 Z" fill="#A7A39B"/>`,
    brows('kind', '#C9C3B6', 75), eyes('soft', 84), nose(t, 91), mouth('smile', 99), cheeks(96, 0.2),
    `<path d="M84 90 q3 2 6 0 M110 90 q3 2 6 0" stroke="${t.shade}" stroke-width="1.2" fill="none"/>`,
    // libro contra el pecho
    `<rect x="56" y="150" width="36" height="46" rx="3" fill="#B3313A"/><rect x="60" y="150" width="32" height="46" rx="2" fill="#D24A50"/><path d="M66 150 V172 L70 168 L74 172 V150" fill="${GLOW}"/>`,
    hand(64, 186, t, 8),
    // farol encendido
    `<path d="M150 74 C142 74 142 84 150 84 C158 84 158 74 150 74 Z" fill="none" stroke="${BRASS_D}" stroke-width="2.4"/>`,
    `<path d="M140 88 H160 L156 82 H144 Z" fill="${BRASS_D}"/>`,
    `<rect x="141" y="88" width="18" height="30" rx="3" fill="${GLOW}" opacity=".9"/><path d="M141 88 H159 M141 118 H159 M150 88 V118" stroke="${BRASS}" stroke-width="2"/>`,
    `<path d="M150 96 C155 102 154 108 150 112 C146 108 145 102 150 96 Z" fill="#FF9F43"/>`,
    `<rect x="139" y="118" width="22" height="5" rx="2" fill="${BRASS_D}"/>`,
    hand(150, 132, t, 8), `<path d="M150 124 V128" stroke="${BRASS_D}" stroke-width="3"/>`
  ].join(''), 'La Maga, con farol encendido y libro');
}

function aprendiz() {
  const t = SK.s2, fam: FamilyId = 'saber';
  const tee = '#527BEE', apron = '#F2EBDD', apronD = '#DCD2BE';
  return wrap([
    arch(fam),
    neck(t, 8),
    torso(tee, 0.92),
    `<path d="M70 200 L70 150 Q100 144 130 150 L130 200 Z" fill="${apron}"/>`,
    `<path d="M78 150 L88 132 M122 150 L112 132" stroke="${apronD}" stroke-width="3.4" stroke-linecap="round"/>`,
    `<rect x="86" y="162" width="28" height="18" rx="3" fill="${apronD}"/><path d="M92 160 V156 M96 160 V154" stroke="#E75B60" stroke-width="2.6" stroke-linecap="round"/>`,
    star4(128, 156, 0.9, GLOW), star4(64, 140, 0.6, FAMILY_TONES.saber.bright),
    head(t, { rx: 24, ry: 27, cy: 83 }),
    `<path d="M76 78 C72 56 90 50 102 52 C116 52 128 60 124 80 L118 70 L112 76 L106 66 L98 74 L92 64 L84 74 Z" fill="#A0482A"/>`,
    `<path d="M90 56 L84 46 M104 54 L106 44 M116 58 L124 50" stroke="#A0482A" stroke-width="5" stroke-linecap="round"/>`,
    // lápiz detrás de la oreja
    `<g transform="rotate(-62 128 80)"><rect x="112" y="77" width="30" height="6" rx="1" fill="${GLOW}"/><path d="M142 77 L150 80 L142 83 Z" fill="${PAPER}"/><rect x="108" y="77" width="5" height="6" fill="#E75B60"/></g>`,
    brows('up', '#7A3520', 75), eyes('wide', 85), nose(t, 92), mouth('open', 99), cheeks(96, 0.35),
    // caja de herramientas chica
    `<path d="M84 170 V164 a4 4 0 0 1 4 -4 H112 a4 4 0 0 1 4 4 V170" fill="none" stroke="${INK}" stroke-width="3"/>`,
    `<rect x="70" y="170" width="60" height="28" rx="4" fill="#D24A50"/><rect x="70" y="178" width="60" height="4" fill="#B3313A"/><rect x="96" y="176" width="8" height="8" rx="1.5" fill="${BRASS}"/>`,
    `<path d="M78 170 L74 156 M122 170 L130 154" stroke="${STEEL}" stroke-width="3" stroke-linecap="round"/><rect x="126" y="148" width="8" height="8" rx="1.5" fill="${STEEL_D}" transform="rotate(20 130 152)"/>`,
    hand(66, 186, t, 8), hand(134, 186, t, 8)
  ].join(''), 'El Aprendiz, con delantal nuevo y caja de herramientas chica');
}

function mensajera() {
  const t = SK.s2, fam: FamilyId = 'lazos';
  const jacket = '#2F5E4A', scarf = '#E75B60';
  return wrap([
    arch(fam),
    // carta con alas
    `<g transform="rotate(-12 52 58)"><path d="M36 56 Q28 44 22 50 Q30 52 32 60 Z M68 56 Q76 44 82 50 Q74 52 72 60 Z" fill="${PAPER2}"/><rect x="36" y="50" width="32" height="22" rx="2" fill="${PAPER}"/><path d="M36 52 L52 63 L68 52" fill="none" stroke="#C9C0AC" stroke-width="1.4"/><circle cx="52" cy="63" r="3.6" fill="#B3313A"/></g>`,
    neck(t, 8),
    torso(jacket, 0.94),
    // bufanda al viento
    `<path d="M80 128 Q100 142 120 128 L122 136 Q100 150 78 136 Z" fill="${scarf}"/><path d="M120 132 C136 134 150 126 162 116 C156 132 140 142 122 140 Z" fill="${scarf}"/>`,
    // correa cruzada
    `<path d="M70 140 L136 200" stroke="#6A4226" stroke-width="7"/>`,
    head(t, { rx: 24, ry: 27, cy: 81 }),
    `<path d="M74 82 C70 54 90 46 104 48 C122 50 130 62 126 82 C126 66 112 58 98 60 C90 60 80 68 74 82 Z" fill="#1E1A17"/>`,
    `<path d="M80 62 C92 50 116 52 124 66 C110 60 94 62 80 72 Z" fill="#1E1A17"/>`,
    brows('flat', '#1E1A17', 74), eyes('dot', 83), nose(t, 90), mouth('smile', 98), cheeks(95, 0.28),
    `<circle cx="76" cy="90" r="2.4" fill="${PAPER}"/>`,
    // bolso con cartas lacradas
    `<rect x="104" y="160" width="58" height="38" rx="5" fill="#8E5B36"/>`,
    `<rect x="110" y="148" width="24" height="18" rx="1.5" fill="${PAPER}" transform="rotate(-10 122 157)"/><rect x="126" y="146" width="24" height="18" rx="1.5" fill="${PAPER2}" transform="rotate(8 138 155)"/>`,
    `<circle cx="123" cy="160" r="3.6" fill="#B3313A"/><circle cx="139" cy="158" r="3.6" fill="#B3313A"/>`,
    `<path d="M104 166 H162 V176 Q133 184 104 176 Z" fill="#6A4226"/><rect x="129" y="172" width="8" height="8" rx="1.5" fill="${BRASS}"/>`,
    hand(98, 182, t, 8)
  ].join(''), 'La Mensajera, con bolso de cartas lacradas');
}

function cerrajero() {
  const t = SK.s3, fam: FamilyId = 'lazos';
  const shirt = '#2E3F66', shirtD = '#22304F', cap = '#5A4A3A';
  return wrap([
    arch(fam),
    // candado abierto
    `<g transform="rotate(12 48 62)"><path d="M40 58 V48 a9 9 0 0 1 18 0" fill="none" stroke="${STEEL}" stroke-width="4"/><rect x="36" y="58" width="26" height="22" rx="4" fill="${BRASS}"/><circle cx="49" cy="67" r="2.6" fill="${BRASS_D}"/><rect x="48" y="68" width="2" height="6" fill="${BRASS_D}"/></g>`,
    neck(t, 10),
    torso(shirt, 1.14),
    `<path d="M86 131 L100 146 L114 131 Z" fill="${shirtD}"/><path d="M100 146 V200" stroke="${shirtD}" stroke-width="2"/><circle cx="100" cy="164" r="2" fill="${shirtD}"/><circle cx="100" cy="182" r="2" fill="${shirtD}"/>`,
    `<rect x="62" y="150" width="20" height="16" rx="2" fill="${shirtD}"/>`,
    head(t, { rx: 26, ry: 27, cy: 82 }),
    // gorra
    `<path d="M73 74 C72 52 92 46 102 46 C120 46 130 56 128 72 Z" fill="${cap}"/><path d="M70 74 Q100 64 136 72 Q132 78 120 78 Q100 72 72 80 Z" fill="#46392C"/><circle cx="102" cy="48" r="2.6" fill="#46392C"/>`,
    brows('kind', '#3B2A20', 79), eyes('happy', 87), nose(t, 93),
    `<path d="M84 100 Q92 94 100 98 Q108 94 116 100 Q110 106 100 103 Q90 106 84 100 Z" fill="#3B2A20"/>`,
    mouth('gentle', 106), cheeks(97, 0.25),
    // manojo de llaves
    hand(144, 136, t, 9),
    `<circle cx="140" cy="148" r="11" fill="none" stroke="${BRASS}" stroke-width="3"/>`,
    `<g fill="${BRASS}"><g transform="rotate(10 132 158)"><circle cx="132" cy="164" r="5.5"/><rect x="130.5" y="168" width="3" height="20"/><rect x="133" y="181" width="5" height="3"/><rect x="133" y="185" width="4" height="3"/></g></g>`,
    `<g fill="${STEEL}"><g transform="rotate(-14 146 158)"><circle cx="146" cy="165" r="5.5"/><rect x="144.5" y="169" width="3" height="22"/><rect x="147" y="184" width="5" height="3"/><rect x="147" y="188" width="6" height="3"/></g></g>`,
    `<g fill="${BRASS_D}"><g transform="rotate(-34 152 152)"><circle cx="156" cy="158" r="4.6"/><rect x="154.8" y="161" width="2.6" height="16"/><rect x="157" y="172" width="4" height="2.6"/></g></g>`,
    star4(166, 142, 0.7, GLOW)
  ].join(''), 'El Cerrajero, con manojo de llaves');
}

function sanadora() {
  const t = SK.s5, fam: FamilyId = 'lazos';
  const coat = '#6E8F6A', coatD = '#587555';
  return wrap([
    arch(fam),
    `<path d="M44 60 C44 48 54 42 62 42 C62 54 54 60 44 60 Z" fill="#7DBE7A"/><path d="M44 60 L60 44" stroke="#4E8A4B" stroke-width="1.2"/>`,
    `<path d="M150 50 C150 40 158 34 164 34 C164 44 158 50 150 50 Z" fill="#9BCF8F"/><path d="M156 84 C156 76 162 72 168 72 C168 80 162 84 156 84 Z" fill="#7DBE7A"/>`,
    // rodete con mechón gris
    `<circle cx="100" cy="50" r="14" fill="#2A2420"/><path d="M92 42 Q100 36 108 42" fill="none" stroke="#A7A39B" stroke-width="3" stroke-linecap="round"/>`,
    neck(t, 9),
    torso(coat, 1.04),
    `<path d="M84 131 L100 152 L116 131 Z" fill="${PAPER2}"/><path d="M100 152 V200" stroke="${coatD}" stroke-width="2"/>`,
    `<rect x="112" y="160" width="22" height="18" rx="3" fill="${coatD}"/><path d="M123 163 V175 M117 169 H129" stroke="${PAPER}" stroke-width="2.6" stroke-linecap="round"/>`,
    head(t, { rx: 25, ry: 28, cy: 82 }),
    `<path d="M75 82 C70 58 88 52 100 52 C114 52 130 58 125 82 C122 70 110 64 100 64 C90 64 78 70 75 82 Z" fill="#2A2420"/>`,
    `<path d="M80 66 C88 58 98 58 104 62" fill="none" stroke="#A7A39B" stroke-width="3" stroke-linecap="round"/>`,
    brows('kind', '#2A2420', 75), eyes('lit', 84), nose(t, 91), mouth('smile', 99), cheeks(96, 0.18),
    `<circle cx="76" cy="92" r="3" fill="#42B883"/><circle cx="124" cy="92" r="3" fill="#42B883"/>`,
    // bolsa de hierbas
    `<path d="M50 164 C48 184 58 196 76 196 C94 196 102 184 98 164 Z" fill="#C9B48D"/><path d="M52 164 H96" stroke="#A58E63" stroke-width="4" stroke-linecap="round"/>`,
    `<path d="M60 162 C56 148 64 140 70 138 C72 150 68 158 60 162 Z" fill="#42B883"/><path d="M76 160 C76 144 86 138 92 138 C92 150 86 158 76 160 Z" fill="#7DBE7A"/><path d="M68 162 L72 140 M84 160 L90 142" stroke="#1C7A52" stroke-width="1.2"/>`,
    `<path d="M68 172 Q74 178 80 172" fill="none" stroke="#A58E63" stroke-width="1.6"/>`,
    // vendas
    `<rect x="132" y="172" width="26" height="22" rx="11" fill="${PAPER}"/><circle cx="145" cy="183" r="4.6" fill="${PAPER2}"/><path d="M158 186 C168 188 170 196 176 198" fill="none" stroke="${PAPER}" stroke-width="7" stroke-linecap="round"/>`,
    hand(104, 184, t, 8), hand(130, 192, t, 7.5)
  ].join(''), 'La Sanadora, con bolsa de hierbas y vendas');
}

function juglar() {
  const t = SK.s1, fam: FamilyId = 'lazos';
  const shirt = '#E8B04A', scarf1 = '#527BEE', scarf2 = '#F4CE46', beret = '#B3313A';
  return wrap([
    arch(fam),
    `<g fill="${PAPER}"><path d="M44 66 V48 l12 -3 V62" fill="none" stroke="${PAPER}" stroke-width="2"/><ellipse cx="41" cy="66" rx="5" ry="3.6"/><ellipse cx="53" cy="62" rx="5" ry="3.6"/></g>`,
    `<g fill="${FAMILY_TONES.lazos.bright}"><path d="M152 50 V36" stroke="${FAMILY_TONES.lazos.bright}" stroke-width="2"/><ellipse cx="149" cy="50" rx="4.6" ry="3.4"/></g>`,
    neck(t, 8.5),
    torso(shirt, 0.98),
    // bufanda a rayas
    `<path d="M78 130 Q100 144 122 130 L124 140 Q100 154 76 140 Z" fill="${scarf1}"/><path d="M80 134 Q100 146 120 134" fill="none" stroke="${scarf2}" stroke-width="3"/>`,
    `<path d="M112 140 L120 176 L108 178 L104 142 Z" fill="${scarf1}"/><path d="M110 150 L116 150 M112 162 L118 162" stroke="${scarf2}" stroke-width="3"/>`,
    head(t, { rx: 25, ry: 28, cy: 82 }),
    `<g fill="#D9B36C"><circle cx="78" cy="74" r="7"/><circle cx="122" cy="74" r="7"/><circle cx="76" cy="86" r="5.5"/><circle cx="124" cy="86" r="5.5"/></g>`,
    // boina con pluma
    `<path d="M70 66 C68 50 88 42 104 44 C122 46 134 54 132 64 C120 70 82 72 70 66 Z" fill="${beret}"/><circle cx="104" cy="44" r="3" fill="#8E2730"/>`,
    `<path d="M120 52 C132 36 148 30 160 32 C150 40 136 50 122 56 Z" fill="${GLOW}"/><path d="M122 54 L156 34" stroke="#C99A2E" stroke-width="1.2"/>`,
    brows('up', '#B08A42', 75), eyes('happy', 84), nose(t, 91), mouth('grin', 98), cheeks(95, 0.4),
    // laúd
    `<g transform="rotate(-36 92 168)"><rect x="96" y="160" width="62" height="9" rx="2" fill="${WOOD_D}"/><path d="M156 158 L170 152 L172 160 L158 170 Z" fill="${WOOD_D}"/><ellipse cx="80" cy="164.5" rx="30" ry="24" fill="#C07A3E"/><ellipse cx="80" cy="164.5" rx="30" ry="24" fill="none" stroke="#9A5A26" stroke-width="2"/><circle cx="84" cy="164.5" r="7" fill="#3A2416"/><circle cx="84" cy="164.5" r="9.5" fill="none" stroke="${BRASS}" stroke-width="1.4"/><path d="M60 162 H158 M60 165 H158 M60 168 H158" stroke="${PAPER}" stroke-width=".7" opacity=".9"/><rect x="58" y="158" width="5" height="13" rx="1.5" fill="#3A2416"/></g>`,
    hand(132, 140, t, 7.5), hand(84, 186, t, 8)
  ].join(''), 'El Juglar, con laúd');
}

const BUILDERS: Record<string, () => string> = {
  R01: capitana, R02: cartografo, R14: anfitriona, R15: cronista,
  R04: inventora, R05: herrero, R07: alquimista, R08: relojero,
  R06: exploradora, R09: astronomo, R11: maga, R16: aprendiz,
  R10: mensajera, R03: cerrajero, R12: sanadora, R13: juglar
};

const cache = new Map<string, string>();
export function characterSVG(code: string): string {
  if (!cache.has(code)) cache.set(code, BUILDERS[code]?.() ?? '');
  return cache.get(code)!;
}

/** Recorte para avatar: la cabeza con un poco de hombros. */
export function avatarSVG(code: string): string {
  return characterSVG(code).replace('viewBox="0 0 200 200"', 'viewBox="52 30 96 96"');
}

export const CHARACTER_CODES = Object.keys(BUILDERS);
