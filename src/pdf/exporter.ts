// PDFExporter: genera la ficha de juego y las fichas individuales con los datos reales de la partida.
// Usa jsPDF (cargado bajo demanda) con Inter y Space Grotesk embebidas, y los personajes rasterizados.
import { avatarSVG } from '../art/characters';
import { CATEGORIES, CATEGORY_BY_ID, EXP_BY_CODE, FN_BY_CODE, NN_BY_CODE, OBJECTIVES } from '../domain/catalog';
import { buildMap, leaderOf } from '../domain/rules';
import type { Participant, Session } from '../domain/types';
import { toast } from '../ui/kit';
import { Inter_Regular, Inter_SemiBold, SpaceGrotesk_Bold, SpaceGrotesk_Medium } from './fonts';

type RGB = [number, number, number];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const K: RGB = [20, 20, 20], PAPER: RGB = [247, 245, 239], MUTE: RGB = [110, 106, 98], LINE: RGB = [222, 216, 202], KRAFT: RGB = hex('#D8C8A8');

/* eslint-disable @typescript-eslint/no-explicit-any */
let jsPDFCtor: any = null;
async function loadJsPDF() {
  if (jsPDFCtor) return jsPDFCtor;
  const w = window as any;
  if (!w.jspdf) {
    await new Promise<void>((res, rej) => {
      const sc = document.createElement('script');
      sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
      sc.onload = () => res(); sc.onerror = () => rej(new Error('No se pudo cargar el generador de PDF'));
      document.head.appendChild(sc);
    });
  }
  jsPDFCtor = w.jspdf.jsPDF;
  return jsPDFCtor;
}

async function svgToPng(svg: string, px = 256): Promise<string> {
  const src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', `<svg width="${px}" height="${px}" `));
  const img = new Image();
  img.decoding = 'async';
  await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(new Error('imagen')); img.src = src; });
  const c = document.createElement('canvas'); c.width = px; c.height = px;
  const ctx = c.getContext('2d')!;
  ctx.beginPath(); ctx.arc(px / 2, px / 2, px / 2, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#141414'; ctx.fillRect(0, 0, px, px);
  ctx.drawImage(img, 0, 0, px, px);
  return c.toDataURL('image/png');
}

const slug = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'partida';
const fmtDate = (iso: string) => { if (!iso) return '—'; const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('es-PY', { day: 'numeric', month: 'long', year: 'numeric' }); };
const placeLabel = (p: Participant) => (p.place === 'lider' ? 'Líder' : p.place === 'aprendiz' ? 'Aprendiz' : 'Participante');

class Doc {
  d: any; y = 0; page = 1;
  readonly W = 210; readonly H = 297; readonly M = 16;
  title: string;
  constructor(d: any, title: string) { this.d = d; this.title = title; }
  get CW() { return this.W - this.M * 2; }
  font(kind: 'body' | 'semi' | 'head' | 'code', size: number, color: RGB = K) {
    const map = { body: ['Inter', 'normal'], semi: ['Inter', 'bold'], head: ['SpaceGrotesk', 'bold'], code: ['SpaceGrotesk', 'normal'] } as const;
    this.d.setFont(map[kind][0], map[kind][1]); this.d.setFontSize(size); this.d.setTextColor(...color);
  }
  ensure(h: number) { if (this.y + h > this.H - 18) { this.d.addPage(); this.page++; this.y = 18; } }
  lines(text: string, w: number) { return this.d.splitTextToSize(text || '—', w) as string[]; }
  text(t: string | string[], x: number, y: number, opts?: any) { this.d.text(t, x, y, opts); }
  section(label: string, need = 24) {
    this.ensure(need);
    this.y += 4;
    this.font('head', 9.5, MUTE);
    this.d.setCharSpace(0.6);
    this.text(label.toUpperCase(), this.M, this.y);
    this.d.setCharSpace(0);
    this.d.setDrawColor(...LINE); this.d.setLineWidth(0.3);
    this.d.line(this.M, this.y + 2, this.W - this.M, this.y + 2);
    this.y += 8;
  }
  para(t: string, x: number, w: number, size = 10.5, kind: 'body' | 'semi' | 'head' = 'body', color: RGB = K, lh = 1.38) {
    this.font(kind, size, color);
    const ls = this.lines(t, w);
    const step = size * 0.3528 * lh;
    for (const l of ls) { this.ensure(step); this.text(l, x, this.y); this.y += step; }
    return ls.length * step;
  }
  star(x: number, y: number, r: number, color: RGB = hex('#E0A800')) {
    const pts: [number, number][] = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5; const rr = i % 2 ? r * 0.45 : r; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
    const segs = pts.slice(1).map((p, i) => [p[0] - pts[i][0], p[1] - pts[i][1]]);
    this.d.setFillColor(...color);
    this.d.lines(segs, pts[0][0], pts[0][1], [1, 1], 'F', true);
  }
  logo(x: number, y: number, s = 1, light: RGB = PAPER) {
    this.d.setLineWidth(1.5 * s);
    this.d.setDrawColor(...light); this.d.circle(x, y, 3.4 * s, 'S');
    this.d.setDrawColor(...hex('#E75B60')); this.d.circle(x + 5 * s, y, 3.4 * s, 'S');
  }
  footers(label: string) {
    const n = this.d.getNumberOfPages();
    for (let i = 1; i <= n; i++) {
      this.d.setPage(i);
      this.font('body', 7.8, MUTE);
      this.text(`Tándem · ${label} · ${this.title}`, this.M, this.H - 9);
      this.text(`${i} / ${n}`, this.W - this.M, this.H - 9, { align: 'right' });
    }
  }
}

async function newDoc(title: string) {
  const JsPDF = await loadJsPDF();
  const d = new JsPDF({ unit: 'mm', format: 'a4', compress: true });
  d.addFileToVFS('Inter-Regular.ttf', Inter_Regular); d.addFont('Inter-Regular.ttf', 'Inter', 'normal');
  d.addFileToVFS('Inter-SemiBold.ttf', Inter_SemiBold); d.addFont('Inter-SemiBold.ttf', 'Inter', 'bold');
  d.addFileToVFS('SpaceGrotesk-Bold.ttf', SpaceGrotesk_Bold); d.addFont('SpaceGrotesk-Bold.ttf', 'SpaceGrotesk', 'bold');
  d.addFileToVFS('SpaceGrotesk-Medium.ttf', SpaceGrotesk_Medium); d.addFont('SpaceGrotesk-Medium.ttf', 'SpaceGrotesk', 'normal');
  d.setProperties({ title: 'Tándem · ' + title, subject: 'Ficha de Tándem', creator: 'Tándem · LUPE', author: 'Tándem' });
  return new Doc(d, title);
}

async function avatars(s: Session) {
  const codes = new Set<string>();
  s.participants.forEach(p => (s.functions[p.id] ?? []).forEach(c => codes.add(c)));
  s.participants.forEach(p => { const pair = (s.functions[p.id] ?? [])[0]; if (pair) codes.add(FN_BY_CODE[pair].naturalTandem); });
  const out: Record<string, string> = {};
  await Promise.all([...codes].map(async c => { try { out[c] = await svgToPng(avatarSVG(c)); } catch { /* sin imagen */ } }));
  return out;
}

function header(doc: Doc, s: Session, kicker: string, title: string, sub: string, img?: string) {
  const d = doc.d;
  d.setFillColor(...K); d.rect(0, 0, doc.W, 50, 'F');
  doc.logo(doc.M + 3.4, 13, 1);
  doc.font('head', 11, PAPER); doc.text('TÁNDEM', doc.M + 13, 14.4);
  doc.font('body', 8.5, hex('#B9B4A8')); doc.text(kicker, doc.W - doc.M, 14.4, { align: 'right' });
  const tx = img ? doc.M + 30 : doc.M;
  if (img) { d.setFillColor(...PAPER); d.circle(doc.M + 12, 34, 12.6, 'F'); d.addImage(img, 'PNG', doc.M, 22, 24, 24); }
  doc.font('head', 20, PAPER);
  const tl = doc.lines(title, doc.W - tx - doc.M).slice(0, 2);
  doc.text(tl, tx, 30);
  doc.font('body', 9.5, hex('#D9D4C8')); doc.text(sub, tx, 30 + tl.length * 7.4);
  if (s.isDemo) { d.setFillColor(...hex('#F4CE46')); d.roundedRect(doc.W - doc.M - 24, 38, 24, 6, 3, 3, 'F'); doc.font('head', 7.5, K); doc.text('DEMOSTRACIÓN', doc.W - doc.M - 12, 42, { align: 'center' }); }
  doc.y = 62;
}

// ——— Ficha de juego ———
async function fichaJuego(s: Session) {
  const doc = await newDoc(s.setup.project);
  const d = doc.d; const M = doc.M; const CW = doc.CW;
  const imgs = await avatars(s);
  const leader = leaderOf(s);
  header(doc, s, 'Ficha de juego', s.setup.project, [s.setup.organization, fmtDate(s.setup.date), 'Líder: ' + leader.name].filter(Boolean).join(' · '));

  // Equipo
  doc.section('Equipo');
  const cols = 5; const cw = CW / cols;
  s.participants.forEach((p, i) => {
    const col = i % cols; if (col === 0 && i > 0) doc.y += 22;
    doc.ensure(22);
    const x = M + col * cw; const code = (s.functions[p.id] ?? [])[0];
    if (code && imgs[code]) d.addImage(imgs[code], 'PNG', x, doc.y - 2, 11, 11);
    else { d.setFillColor(...hex('#3D3A36')); d.circle(x + 5.5, doc.y + 3.5, 5.5, 'F'); doc.font('head', 8, PAPER); doc.text(p.initials, x + 5.5, doc.y + 4.8, { align: 'center' }); }
    doc.font('semi', 8.8); doc.text(doc.lines(p.name, cw - 14).slice(0, 2), x + 13, doc.y + 1.5);
    doc.font('body', 7.6, MUTE); doc.text(placeLabel(p), x + 13, doc.y + 9.6);
  });
  doc.y += 18;

  // Objetivo
  doc.section('Objetivo', 30);
  for (const o of OBJECTIVES) {
    doc.ensure(12);
    d.setFillColor(...K); d.roundedRect(M, doc.y - 4.2, 12, 6, 1.6, 1.6, 'F');
    doc.font('head', 8, PAPER); doc.text(o.code, M + 6, doc.y - 0.2, { align: 'center' });
    doc.font('semi', 8.5, MUTE); doc.text(o.label.toUpperCase(), M + 16, doc.y);
    doc.y += 4.6;
    doc.para(s.objective[o.code] || '—', M + 16, CW - 16, 11, 'body');
    doc.y += 2.4;
  }

  // Impacto
  doc.section('Impacto', 26);
  if (!s.impact.areas.length) doc.para('Sin áreas marcadas.', M, CW, 10, 'body', MUTE);
  for (const a of s.impact.areas) {
    const w1 = 34, w2 = (CW - w1) / 2;
    doc.font('body', 9.6);
    const l1 = doc.lines(a.changes || '—', w2 - 4), l2 = doc.lines(a.who || '—', w2 - 4);
    const h = Math.max(l1.length, l2.length) * 4.6 + 6;
    doc.ensure(h);
    d.setFillColor(...hex('#F4F1EA')); d.roundedRect(M, doc.y - 4, CW, h, 2, 2, 'F');
    doc.font('semi', 9.6); doc.text(a.label || 'Otra área', M + 3, doc.y + 0.6);
    doc.font('body', 9.6); doc.text(l1, M + w1, doc.y + 0.6); doc.text(l2, M + w1 + w2, doc.y + 0.6);
    doc.y += h + 1.5;
  }
  if (s.impact.areas.length) { doc.font('body', 7.6, MUTE); doc.text('Área · Qué cambia cuando el proyecto termine · Quién participa o se entera', M, doc.y + 1); doc.y += 5; }

  // Mapa
  const map = buildMap(s);
  const maxRows = Math.max(1, ...map.columns.map(c => c.entries.length));
  doc.section('Mapa de coincidencias', 30 + maxRows * 11);
  const mw = (CW - 5 * 2.5) / 6;
  const top = doc.y;
  map.columns.forEach((col, i) => {
    const x = M + i * (mw + 2.5);
    d.setFillColor(...hex(col.category.hex)); d.roundedRect(x, top - 4, mw, 12, 1.8, 1.8, 'F');
    doc.font('head', 8, K); doc.text(col.category.name.toUpperCase(), x + 2.2, top + 0.4);
    doc.font('body', 6.6, K); doc.text(doc.lines(col.category.short, mw - 9)[0], x + 2.2, top + 5);
    doc.font('head', 9, K); doc.text(String(col.choices), x + mw - 2.2, top + 0.6, { align: 'right' });
    let yy = top + 12;
    if (col.empty) { d.setDrawColor(...LINE); d.setLineDashPattern([1, 1], 0); d.roundedRect(x, yy - 3, mw, 9, 1.6, 1.6, 'S'); d.setLineDashPattern([], 0); doc.font('body', 7.4, MUTE); doc.text('Vacío', x + mw / 2, yy + 2.6, { align: 'center' }); }
    for (const e of col.entries) {
      d.setFillColor(...(e.coincidence ? hex('#FFF4CC') : hex('#F4F1EA'))); d.roundedRect(x, yy - 3, mw, 9.5, 1.6, 1.6, 'F');
      if (e.coincidence) { d.setDrawColor(...hex('#E0A800')); d.setLineWidth(0.4); d.roundedRect(x, yy - 3, mw, 9.5, 1.6, 1.6, 'S'); }
      doc.font('head', 8.4, K); doc.text(e.code, x + 2, yy + 0.8);
      if (e.count > 1) { doc.font('head', 7.4, hex('#9C7500')); doc.text('×' + e.count, x + mw - 2, yy + 0.8, { align: 'right' }); }
      let ix = x + 2;
      for (const h of e.holders) {
        doc.font('semi', 6.8, K); doc.text(h.initials, ix, yy + 4.9);
        ix += d.getTextWidth(h.initials) + 0.6;
        if (h.priority) { doc.star(ix + 1, yy + 3.9, 1.25); ix += 2.8; }
        ix += 1.2;
      }
      yy += 11;
    }
  });
  doc.y = top + 12 + maxRows * 11 + 2;
  doc.font('body', 7.6, MUTE); d.text('Cada carta aparece una vez, con las iniciales de quienes la eligieron. La estrella marca la prioridad. Las cartas con borde son coincidencias.', M, doc.y); doc.y += 4;
  const act = map.tensions.filter(t => t.active);
  if (act.length) { doc.y += 1; doc.para('Tensiones para conversar: ' + act.map(t => `${CATEGORY_BY_ID[t.a].label} con ${CATEGORY_BY_ID[t.b].label} (${t.text.toLowerCase()})`).join('; ') + '.', M, CW, 8.4, 'body', MUTE); }

  // Criterios
  doc.section('Criterios compartidos', 30);
  s.criteria.forEach((c, i) => {
    doc.ensure(12);
    d.setFillColor(...K); d.circle(M + 3, doc.y - 1.2, 3, 'F'); doc.font('head', 8.5, PAPER); doc.text(String(i + 1), M + 3, doc.y + 0.1, { align: 'center' });
    doc.font('semi', 8, MUTE); doc.text(c.kind.toUpperCase(), M + 9, doc.y - 0.3); doc.y += 4.4;
    doc.para(c.text || '—', M + 9, CW - 9, 10.5); doc.y += 2;
  });

  // Funciones y tándems
  doc.section('Funciones y tándems', 30);
  for (const p of s.participants) {
    const codes = s.functions[p.id] ?? [];
    const cover = s.participants.find(x => x.id === s.tandems[p.id]);
    doc.ensure(13);
    codes.slice(0, 2).forEach((c, j) => { if (imgs[c]) d.addImage(imgs[c], 'PNG', M + j * 6, doc.y - 4.5, 9.5, 9.5); });
    doc.font('semi', 10); doc.text(p.name, M + 20, doc.y - 0.2);
    doc.font('body', 8.6, MUTE); doc.text(codes.map(c => `${FN_BY_CODE[c].character} (${c}) · ${FN_BY_CODE[c].role}`).join('  ·  ') || 'Sin función', M + 20, doc.y + 4);
    doc.font('body', 9); doc.text('Lo cubre: ' + (cover?.name ?? '—'), doc.W - M, doc.y - 0.2, { align: 'right' });
    doc.y += 12;
  }

  // No negociables
  doc.section('No negociables', 34);
  const nw = (CW - 2 * 4) / 3;
  doc.ensure(28);
  s.nonNegotiables.forEach((c, i) => {
    const x = M + i * (nw + 4);
    d.setFillColor(...KRAFT); d.roundedRect(x, doc.y - 4, nw, 24, 2.4, 2.4, 'F');
    doc.font('head', 8.5, hex('#3B2F1E')); doc.text(c, x + 3.5, doc.y + 1);
    doc.font('head', 10, hex('#3B2F1E')); doc.text(doc.lines(NN_BY_CODE[c].text, nw - 7).slice(0, 3), x + 3.5, doc.y + 6.5);
  });
  if (!s.nonNegotiables.length) doc.para('Sin elegir.', M, CW, 10, 'body', MUTE); else doc.y += 25;

  // Pendientes
  doc.section('Pendientes', 20);
  if (!s.pendings.length) doc.para('No quedaron pendientes.', M, CW, 10, 'body', MUTE);
  for (const p of s.pendings) { doc.para(`${p.what}`, M, CW - 60, 10.2, 'semi'); doc.y -= 4.9; doc.font('body', 9, MUTE); doc.text(`Decide ${p.owner || '—'}${p.due ? ' · ' + fmtDate(p.due) : ''}`, doc.W - M, doc.y, { align: 'right' }); doc.y += 7; }

  // Desacuerdos
  const dis = s.decisions.filter(x => x.outcome === 'decision-lider');
  doc.section('Desacuerdos', 20);
  if (!dis.length) doc.para('No hubo decisiones del líder con desacuerdo.', M, CW, 10, 'body', MUTE);
  for (const x of dis) {
    doc.para(x.topic, M, CW, 8.4, 'semi', MUTE);
    doc.para('Decisión del líder: ' + x.leaderDecision, M, CW, 10);
    for (const ds of x.dissent) doc.para(`No estuvo de acuerdo ${s.participants.find(p => p.id === ds.pid)?.name}: ${(ds.reason || 'sin motivo escrito').replace(/[.\s]+$/, '')}.`, M, CW, 9.6, 'body', hex('#4A4640'));
    doc.y += 2;
  }

  // Cierre
  doc.section('Cierre', 50);
  const fin = [...s.decisions].reverse().find(x => x.context === 'cierre' && x.outcome !== 'abierta');
  doc.para(fin ? `Cinco dedos final: ${fin.outcome === 'acuerdo' ? 'acuerdo' : fin.outcome === 'decision-lider' ? 'decidió el líder' : 'pendiente'} (${s.participants.map(p => `${p.initials} ${fin.rounds[fin.rounds.length - 1].votes[p.id] ?? '—'}`).join(' · ')}).` : 'Cinco dedos final: sin registrar.', M, CW, 10);
  doc.y += 3;
  const sw = (CW - 4 * 3) / 5;
  s.participants.forEach((p, i) => {
    const col = i % 5; if (col === 0 && i > 0) doc.y += 26;
    doc.ensure(26);
    const x = M + col * (sw + 3);
    d.setFillColor(...hex('#FAF9F5')); d.setDrawColor(...LINE); d.roundedRect(x, doc.y, sw, 22, 2, 2, 'FD');
    const sig = s.signatures[p.id];
    if (sig?.dataUrl) d.addImage(sig.dataUrl, 'PNG', x + 2, doc.y + 1.5, sw - 4, (sw - 4) / 3);
    else { doc.font('semi', 8.5, sig ? hex('#1C7A52') : MUTE); doc.text(sig ? 'Conforme' : 'Sin firmar', x + sw / 2, doc.y + 9, { align: 'center' }); }
    d.setDrawColor(...LINE); d.line(x + 2, doc.y + 15.5, x + sw - 2, doc.y + 15.5);
    doc.font('semi', 7.8); doc.text(doc.lines(p.name, sw - 4)[0], x + sw / 2, doc.y + 19.5, { align: 'center' });
  });
  doc.y += 28;
  doc.para('Las firmas registran los acuerdos de la sesión. No son firmas electrónicas certificadas.', M, CW, 8, 'body', MUTE);
  doc.footers('Ficha de juego');
  return doc.d;
}

// ——— Ficha individual ———
const clampLines = (doc: Doc, t: string, w: number, max: number) => {
  const ls = doc.lines(t || '—', w);
  return ls.length > max ? [...ls.slice(0, max - 1), ls[max - 1].replace(/\s*\S*$/, '') + '…'] : ls;
};

function sectionAt(doc: Doc, label: string, x: number, w: number) {
  doc.y += 3;
  doc.font('head', 9, MUTE); doc.d.setCharSpace(0.6); doc.text(label.toUpperCase(), x, doc.y); doc.d.setCharSpace(0);
  doc.d.setDrawColor(...LINE); doc.d.setLineWidth(0.3); doc.d.line(x, doc.y + 2, x + w, doc.y + 2);
  doc.y += 7.5;
}

function kvAt(doc: Doc, k: string, v: string, x: number, w: number, max = 3) {
  doc.font('semi', 8, MUTE); doc.text(k, x, doc.y); doc.y += 4.2;
  doc.font('body', 10);
  const ls = clampLines(doc, v, w, max);
  doc.text(ls, x, doc.y); doc.y += ls.length * 4.6 + 2.2;
}

async function fichaIndividual(doc: Doc, s: Session, p: Participant, imgs: Record<string, string>, first: boolean) {
  const d = doc.d; const M = doc.M; const CW = doc.CW;
  if (!first) { d.addPage(); doc.page++; }
  const codes = s.functions[p.id] ?? [];
  header(doc, s, 'Ficha individual', p.name, `${placeLabel(p)} · ${s.setup.project} · ${fmtDate(s.setup.date)}`, codes[0] ? imgs[codes[0]] : undefined);
  const ch = s.expectations[p.id];

  // Expectativas
  doc.section('Expectativas', 40);
  const ew = (CW - 6) / 2;
  const top = doc.y;
  (ch?.cards ?? []).forEach((code, i) => {
    const e = EXP_BY_CODE[code]; const cat = CATEGORY_BY_ID[e.category];
    const x = M + i * (ew + 6);
    d.setFillColor(...hex('#F4F1EA')); d.roundedRect(x, top - 4, ew, 24, 2.4, 2.4, 'F');
    d.setFillColor(...hex(cat.hex)); d.roundedRect(x, top - 4, 4, 24, 2, 2, 'F'); d.rect(x + 2, top - 4, 2, 24, 'F');
    doc.font('head', 9, K); doc.text(code, x + 8, top + 1.2);
    doc.font('semi', 7.2, hex(cat.ink)); doc.text(cat.label.toUpperCase(), x + 19, top + 1.2);
    if (ch.priority === code) doc.star(x + ew - 5, top, 2.2);
    doc.font('semi', 10.2, K); doc.text(clampLines(doc, e.text, ew - 12, 3), x + 8, top + 7.2);
  });
  if (!ch?.cards.length) { doc.font('body', 10, MUTE); doc.text('Sin elegir.', M, doc.y); doc.y += 6; } else doc.y = top + 24;
  doc.font('semi', 8, MUTE); doc.text('Qué significaría cumplir mi prioridad', M, doc.y); doc.font('body', 7.6, MUTE); doc.text('La estrella marca la prioridad.', doc.W - M, doc.y, { align: 'right' }); doc.y += 4.4;
  doc.font('body', 10.4); const ml = clampLines(doc, ch?.meaning || '—', CW, 3); doc.text(ml, M, doc.y); doc.y += ml.length * 4.8 + 1;

  const colW = (CW - 10) / 2; const L = M, R = M + colW + 10;
  const c = s.commitments[p.id];
  const cover = s.participants.find(x => x.id === s.tandems[p.id]);

  // Función y tándem | Compromiso
  let yTop = doc.y;
  doc.y = yTop; sectionAt(doc, 'Función y tándem', L, colW);
  for (const code of codes.slice(0, 2)) {
    const f = FN_BY_CODE[code];
    if (imgs[code]) d.addImage(imgs[code], 'PNG', L, doc.y - 4, 13, 13);
    doc.font('head', 11); doc.text(`${f.character} · ${code}`, L + 16, doc.y);
    doc.font('body', 8.4, MUTE); doc.text(f.role, L + 16, doc.y + 4.4);
    doc.y += 8.6;
    doc.font('body', 8.8, hex('#4A4640')); const fl = clampLines(doc, '«' + f.text + '»', colW - 16, 3); doc.text(fl, L + 16, doc.y); doc.y += fl.length * 4 + 3;
  }
  if (!codes.length) { doc.font('body', 10, MUTE); doc.text('Sin función.', L, doc.y); doc.y += 6; }
  doc.font('semi', 9.8); doc.text(clampLines(doc, 'Mi tándem: ' + (cover ? cover.name + ' me cubre si me freno.' : '—'), colW, 2), L, doc.y); doc.y += 5;
  if (codes[0]) { const pair = FN_BY_CODE[FN_BY_CODE[codes[0]].naturalTandem]; doc.font('body', 8.4, MUTE); doc.text(`Tándem natural de mi carta: ${pair.character} (${pair.code}).`, L, doc.y); doc.y += 4; }
  const yLeft = doc.y;
  doc.y = yTop; sectionAt(doc, 'Compromiso', R, colW);
  kvAt(doc, 'Acción concreta', c?.action ?? '', R, colW, 3);
  kvAt(doc, 'Fecha', c?.date ? fmtDate(c.date) : '', R, colW, 1);
  kvAt(doc, 'Cómo sabremos que se cumplió', c?.criterion ?? '', R, colW, 3);
  doc.y = Math.max(yLeft, doc.y);

  // Alcance | Prenda y no negociables
  yTop = doc.y;
  doc.y = yTop; sectionAt(doc, 'Alcance', L, colW);
  kvAt(doc, 'Dedicación', c?.dedication ? c.dedication.charAt(0).toUpperCase() + c.dedication.slice(1) : '', L, colW, 1);
  kvAt(doc, 'Qué puedo decidir solo', c?.canDecide ?? '', L, colW, 3);
  kvAt(doc, 'Qué necesito y de quién', [c?.needs, c?.needsFrom && 'De: ' + c.needsFrom].filter(Boolean).join(' · '), L, colW, 3);
  const yL2 = doc.y;
  doc.y = yTop; sectionAt(doc, 'Prenda', R, colW);
  doc.font('body', 10); const pl = clampLines(doc, s.prendas[p.id] || '—', colW, 3); doc.text(pl, R, doc.y); doc.y += pl.length * 4.6 + 2;
  doc.font('semi', 8, MUTE); doc.text('Si rompo uno de nuestros no negociables:', R, doc.y); doc.y += 4.2;
  for (const x of s.nonNegotiables) { doc.font('body', 8.6); const nl = clampLines(doc, `${x} · ${NN_BY_CODE[x].text}`, colW - 3, 2); d.setFillColor(...KRAFT); d.circle(R + 1, doc.y - 1, 0.9, 'F'); doc.text(nl, R + 3, doc.y); doc.y += nl.length * 3.9 + 0.8; }
  doc.y = Math.max(yL2, doc.y);

  if (ch?.missing) { sectionAt(doc, 'Solo en el piloto', M, CW); doc.font('body', 9.6); const ms = clampLines(doc, 'Una expectativa que no estaba en el mazo: ' + ch.missing, CW, 2); doc.text(ms, M, doc.y); doc.y += ms.length * 4.4 + 1; }

  // Firma
  doc.ensure(34);
  sectionAt(doc, 'Firma', M, CW);
  const sig = s.signatures[p.id];
  d.setFillColor(...hex('#FAF9F5')); d.setDrawColor(...LINE); d.roundedRect(M, doc.y, 70, 24, 2, 2, 'FD');
  if (sig?.dataUrl) d.addImage(sig.dataUrl, 'PNG', M + 4, doc.y + 1.5, 62, 62 / 3);
  else { doc.font('semi', 9.5, sig ? hex('#1C7A52') : MUTE); doc.text(sig ? 'Conforme' : 'Sin firmar', M + 35, doc.y + 13, { align: 'center' }); }
  doc.font('body', 8, MUTE);
  const note = (sig ? `${sig.kind === 'trazo' ? 'Firmó' : 'Confirmó su conformidad'} el ${new Date(sig.at).toLocaleString('es-PY', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}. ` : '') + 'Registro de los acuerdos de la sesión; no es una firma electrónica certificada.';
  doc.text(doc.lines(note, CW - 78), M + 76, doc.y + 8);
  doc.y += 28;
}

async function fichasIndividuales(s: Session, only?: string) {
  const people = only ? s.participants.filter(p => p.id === only) : s.participants;
  const doc = await newDoc(only ? people[0].name : s.setup.project);
  doc.title = s.setup.project;
  const imgs = await avatars(s);
  for (let i = 0; i < people.length; i++) await fichaIndividual(doc, s, people[i], imgs, i === 0);
  doc.footers(only ? 'Ficha individual' : 'Fichas individuales');
  return doc.d;
}

async function save(blob: Blob, filename: string) {
  const w = window as any;
  if (w.claude?.use) {
    const dl = await w.claude.use('downloads');
    if (dl) {
      try { await dl.save({ filename, data: blob }); toast('Listo: ' + filename, 'ok'); return; }
      catch (e: any) { if (e?.code === 'declined') return; if (e?.code === 'rate_limited') { toast('Esperá unos segundos y probá de nuevo.', 'warn'); return; } throw e; }
    }
    toast('Las descargas no están disponibles en esta vista.', 'warn');
    return;
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  toast('Listo: ' + filename, 'ok');
}

export async function buildPDF(kind: 'juego' | 'individual' | 'individuales', s: Session, pid?: string): Promise<{ blob: Blob; filename: string }> {
  const base = slug(s.setup.project);
  if (kind === 'juego') {
    const d = await fichaJuego(s);
    return { blob: d.output('blob'), filename: `Tandem_Ficha-de-juego_${base}.pdf` };
  }
  if (kind === 'individual' && pid) {
    const p = s.participants.find(x => x.id === pid)!;
    const d = await fichasIndividuales(s, pid);
    return { blob: d.output('blob'), filename: `Tandem_Ficha-individual_${slug(p.name)}_${base}.pdf` };
  }
  const d = await fichasIndividuales(s);
  return { blob: d.output('blob'), filename: `Tandem_Fichas-individuales_${base}.pdf` };
}

export async function exportPDF(kind: 'juego' | 'individual' | 'individuales', s: Session, pid?: string) {
  const { blob, filename } = await buildPDF(kind, s, pid);
  await save(blob, filename);
}

export const _cats = CATEGORIES;
