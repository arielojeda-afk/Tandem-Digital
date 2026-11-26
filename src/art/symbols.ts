// Símbolos de categoría, de familia, marca y arte de las cartas guía. SVG en texto, para la interfaz y los PDF.
import type { CategoryId, FamilyId } from '../domain/types';

const K = '#141414', W = '#F7F5EF', Y = '#F4CE46', R = '#E75B60', B = '#527BEE', G = '#42B883', V = '#9C6CE0', O = '#EF9145', KR = '#D8C8A8';

const svg = (vb: string, inner: string, label?: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"${label ? ` role="img" aria-label="${label}"` : ' aria-hidden="true"'}>${inner}</svg>`;

// Trazo de 24×24 con currentColor (sirven sobre papel y sobre color).
const stroke = (d: string, w = 2) => `<g fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</g>`;

export const CATEGORY_GLYPH: Record<CategoryId, string> = {
  azul: stroke('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.1v.1h5v-.1c0-.8.4-1.6 1.1-2.1A6 6 0 0 0 12 3z"/>'),
  verde: stroke('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>'),
  amarillo: stroke('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>'),
  violeta: stroke('<circle cx="9" cy="12" r="5.5"/><circle cx="15" cy="12" r="5.5"/>'),
  naranja: stroke('<path d="M12 21V11"/><path d="M12 13c0-4 3-6.5 7-6.5 0 4-3 6.5-7 6.5z"/><path d="M12 11C12 7.5 9.5 5 5.5 5c0 3.5 2.5 6 6.5 6z"/>'),
  rojo: stroke('<path d="M12 4v16M8 20h8M4 7h16"/><path d="M6 7l-3 6a3 3 0 0 0 6 0zM18 7l-3 6a3 3 0 0 0 6 0z"/>')
};

export const FAMILY_GLYPH: Record<FamilyId, string> = {
  rumbo: stroke('<circle cx="12" cy="12" r="9"/><path d="M12 5.5l2.4 6.5-2.4 6.5-2.4-6.5z" fill="currentColor"/>'),
  obra: stroke('<path d="M14 9l-9 9a1.9 1.9 0 0 0 2.7 2.7l9-9"/><path d="M12.5 4.5l7 7 1.5-1.5-7-7z" fill="currentColor"/><path d="M14 3l2 0 5 5 0 2"/>'),
  saber: stroke('<path d="M9 4h6M12 2v2"/><rect x="7" y="6.5" width="10" height="12" rx="2"/><path d="M12 9.5c1.6 1.8 1.6 3.6 0 5.2-1.6-1.6-1.6-3.4 0-5.2z" fill="currentColor"/><path d="M6 21h12"/>'),
  lazos: stroke('<path d="M3 17c3-5 6-7.5 9-7.5s6 2.5 9 7.5"/><path d="M2 17h20M7 13.5V17M12 9.5V17M17 13.5V17"/>')
};

export const glyphSVG = (inner: string, size = 24) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true">${inner}</svg>`;

export const logoMark = (light = W, accent = R) =>
  svg('0 0 48 32', `<circle cx="16" cy="16" r="11" fill="none" stroke="${light}" stroke-width="5"/><circle cx="32" cy="16" r="11" fill="none" stroke="${accent}" stroke-width="5"/><path d="M21.5 6.47A11 11 0 0 1 26.5 12.1" fill="none" stroke="${light}" stroke-width="5"/>`, 'Tándem');

const star4 = (x: number, y: number, s: number, c: string) => `<path d="M${x} ${y - 4.6 * s} L${x + 1.3 * s} ${y - 1.3 * s} L${x + 4.6 * s} ${y} L${x + 1.3 * s} ${y + 1.3 * s} L${x} ${y + 4.6 * s} L${x - 1.3 * s} ${y + 1.3 * s} L${x - 4.6 * s} ${y} L${x - 1.3 * s} ${y - 1.3 * s} Z" fill="${c}"/>`;

// Arte de las cartas guía (120×120, sobre negro).
export const GUIDE_ART: Record<string, string> = {
  G0: svg('0 0 120 120', `<rect x="10" y="88" width="100" height="3" rx="1.5" fill="#3D3A36"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="${12 + i * 14}" y="${50 - (i % 2) * 3}" width="12" height="34" rx="2.5" fill="${i === 0 ? Y : '#2B2926'}" stroke="${i === 0 ? Y : '#57534D'}" stroke-width="1"/><circle cx="${18 + i * 14}" cy="${60 - (i % 2) * 3}" r="2" fill="${i === 0 ? K : '#57534D'}"/>`).join('')}${star4(18, 34, 1.4, Y)}`),
  G1: svg('0 0 120 120', `<circle cx="56" cy="64" r="38" fill="${R}"/><circle cx="56" cy="64" r="26" fill="${W}"/><circle cx="56" cy="64" r="14" fill="${R}"/><circle cx="56" cy="64" r="5" fill="${W}"/><path d="M58 62 L98 22" stroke="${Y}" stroke-width="6" stroke-linecap="round"/><path d="M86 18 L101 19 L102 34" fill="none" stroke="${Y}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`),
  G2: svg('0 0 120 120', `${[[0, 0, B], [1, 0, null], [2, 0, G], [0, 1, null], [1, 1, Y], [2, 1, null]].map(([cx, cy, c]) => `<rect x="${14 + (cx as number) * 32}" y="${30 + (cy as number) * 32}" width="26" height="26" rx="6" fill="${c ?? 'none'}" stroke="${c ?? '#57534D'}" stroke-width="2"/>`).join('')}<path d="M8 102 Q24 90 40 102 T72 102 T104 102" fill="none" stroke="${W}" stroke-width="4" stroke-linecap="round"/>`),
  G3: svg('0 0 120 120', [B, G, Y, V, O, R].map((c, i) => `<rect x="47" y="24" width="26" height="40" rx="4" fill="${c}" stroke="${K}" stroke-width="2" transform="rotate(${-45 + i * 18} 60 96)"/>`).join('')),
  G4: svg('0 0 120 120', [[B, 34], [G, 64], [Y, 22], [V, 48], [O, 0], [R, 40]].map(([c, h], i) => (h as number) > 0 ? `<rect x="${12 + i * 17}" y="${98 - (h as number)}" width="13" height="${h}" rx="3" fill="${c}"/>` : `<rect x="${12 + i * 17}" y="86" width="13" height="12" rx="3" fill="none" stroke="${O}" stroke-width="2" stroke-dasharray="3 3"/>`).join('') + `<rect x="8" y="100" width="104" height="3" rx="1.5" fill="#57534D"/>`),
  G5: svg('0 0 120 120', `<circle cx="44" cy="42" r="15" fill="${O}"/><path d="M18 100 V86 a26 26 0 0 1 52 0 V100 Z" fill="${O}"/><circle cx="76" cy="42" r="15" fill="${V}"/><path d="M50 100 V86 a26 26 0 0 1 52 0 V100 Z" fill="${V}"/><path d="M50 100 V86 a26 26 0 0 1 20 -25 a26 26 0 0 1 0 39 Z" fill="${K}" opacity=".35"/>`),
  G6: svg('0 0 120 120', [0, 1, 2].map(i => `<rect x="${8 + i * 36}" y="34" width="32" height="44" rx="4" fill="${KR}"/><circle cx="${24 + i * 36}" cy="70" r="10" fill="${R}"/><path d="M${19 + i * 36} 70 h10" stroke="#9E2E33" stroke-width="2.4" stroke-linecap="round"/><path d="M${14 + i * 36} 44 h20 M${14 + i * 36} 51 h14" stroke="#9C8A68" stroke-width="2.4" stroke-linecap="round"/>`).join('')),
  G7: svg('0 0 120 120', `<rect x="20" y="14" width="62" height="88" rx="5" fill="${W}"/><path d="M31 32 h40 M31 44 h40 M31 56 h28" stroke="#B9B19C" stroke-width="4" stroke-linecap="round"/><path d="M32 84 c8 -10 12 6 20 -3 c4 -4 6 2 10 0" fill="none" stroke="${B}" stroke-width="3.4" stroke-linecap="round"/><path d="M88 34 l14 14 l-34 34 l-17 3 l3 -17 z" fill="${O}"/><path d="M54 85 l3 -17 l14 14 z" fill="${W}"/><path d="M54 85 l1.5 -6 l4.5 4.5 z" fill="${K}"/>`),
  G8: svg('0 0 120 120', `<rect x="30" y="24" width="12" height="46" rx="6" fill="${Y}"/><rect x="45" y="14" width="12" height="54" rx="6" fill="${Y}"/><rect x="60" y="16" width="12" height="52" rx="6" fill="${Y}"/><rect x="75" y="26" width="12" height="44" rx="6" fill="${Y}"/><rect x="29" y="52" width="60" height="50" rx="22" fill="${Y}"/><rect x="8" y="62" width="36" height="13" rx="6.5" fill="${Y}" transform="rotate(32 26 68)"/>`)
};

// Ícono del objetivo: signo de pregunta tipográfico sobre negro.
export const QUESTION_ART = svg('0 0 120 120', `<circle cx="60" cy="60" r="44" fill="none" stroke="#3D3A36" stroke-width="2"/><text x="60" y="84" text-anchor="middle" font-family="Space Grotesk, sans-serif" font-weight="700" font-size="72" fill="${W}">?</text>`);

// Sello del no negociable.
export const SEAL_ART = (c = R) => svg('0 0 48 48', `<path d="M24 3 C30 3 32 8 37 9 C42 10 45 15 44 20 C43 25 46 29 43 34 C40 39 34 38 30 42 C26 46 20 45 16 42 C12 39 6 39 4 34 C2 29 6 25 5 20 C4 15 7 10 12 9 C17 8 18 3 24 3 Z" fill="${c}"/><circle cx="24" cy="24" r="12" fill="none" stroke="#9E2E33" stroke-width="2"/><path d="M18 24 l4 4 l8 -9" fill="none" stroke="#FBE3E2" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`);

// Textura editorial sutil (grano) como data URI.
export const GRAIN = `url("data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0"/></filter><rect width="160" height="160" filter="url(#n)"/></svg>')}")`;
