// Sistema de cartas: un componente base con frente, dorso y estados, y las cinco familias de cartas del mazo.
import { motion, type MotionStyle } from 'framer-motion';
import { Check, Star } from 'lucide-react';
import React from 'react';
import { avatarSVG, characterSVG, FAMILY_TONES } from '../art/characters';
import { CATEGORY_GLYPH, FAMILY_GLYPH, GUIDE_ART, QUESTION_ART, SEAL_ART, glyphSVG, logoMark } from '../art/symbols';
import { CATEGORY_BY_ID, EXP_BY_CODE, FAMILY_BY_ID, FN_BY_CODE, GUIDE_BY_CODE, NN_BY_CODE, OBJ_BY_CODE } from '../domain/catalog';
import { cx, Svg } from './kit';

export type CardState = {
  selected?: boolean; priority?: boolean; confirmed?: boolean; assigned?: React.ReactNode;
  unavailable?: boolean; coincidence?: number; flipped?: boolean;
};

const FRAME_DARK = { boxShadow: 'inset 0 0 0 1px rgba(247,245,239,.14)' };
const FRAME_LIGHT = { boxShadow: 'inset 0 0 0 1px rgba(20,20,20,.12)' };

export function CardShell({ front, back, state = {}, className, style, label, onClick, as = 'div', lift = true, children, dataAttrs }: {
  front: React.ReactNode; back?: React.ReactNode; state?: CardState; className?: string; style?: React.CSSProperties; label: string;
  onClick?: (e: React.MouseEvent) => void; as?: 'div' | 'button'; lift?: boolean; children?: React.ReactNode; dataAttrs?: Record<string, string>;
}) {
  const inner = (
    <>
      <motion.div className="tcard-flip" initial={false} animate={{ rotateY: state.flipped ? 180 : 0 }} transition={{ duration: .5, ease: [.2, .8, .2, 1] }}>
        <div className="tcard-face" aria-hidden={state.flipped ? true : undefined}>{front}</div>
        {back && <div className="tcard-face back" aria-hidden={state.flipped ? undefined : true}>{back}</div>}
      </motion.div>
      {state.selected && !state.flipped && (
        <span className="badge-round right-[-6px] top-[-6px] h-7 w-7 bg-paper text-carbon" aria-hidden><Check size={16} strokeWidth={3} /></span>
      )}
      {state.priority && !state.flipped && (
        <span className="badge-round left-[-6px] top-[-6px] h-7 w-7 bg-amarillo text-carbon" aria-hidden><Star size={15} fill="currentColor" strokeWidth={2} /></span>
      )}
      {!!state.coincidence && state.coincidence > 1 && !state.flipped && (
        <span className="badge-round right-[-6px] top-[-6px] h-7 min-w-7 px-1.5 bg-amarillo text-carbon text-[13px]" aria-hidden>×{state.coincidence}</span>
      )}
      {state.assigned && <span className="absolute -bottom-2 left-1/2 -translate-x-1/2">{state.assigned}</span>}
      {children}
    </>
  );
  const cls = cx('tcard', state.selected && 'is-selected', (state.coincidence ?? 0) > 1 && 'is-coincidence', state.unavailable && 'is-unavailable', className);
  const motionProps = { animate: { y: state.selected && lift ? -6 : 0, scale: state.selected && lift ? 1.015 : 1 }, transition: { type: 'spring' as const, damping: 22, stiffness: 380 } };
  if (as === 'button') {
    return (
      <motion.button type="button" className={cx(cls, 'block text-left')} style={style as MotionStyle} aria-label={label} aria-pressed={state.selected ?? undefined} onClick={onClick} {...motionProps} {...dataAttrs}>
        {inner}
      </motion.button>
    );
  }
  return <motion.div className={cls} style={style as MotionStyle} role="img" aria-label={label} {...motionProps} {...dataAttrs}>{inner}</motion.div>;
}

// ——— dorsos genéricos ———
export function TandemBack({ tone = 'dark', label }: { tone?: 'dark' | 'kraft' | 'paper'; label?: string }) {
  const bg = tone === 'kraft' ? '#CDBB97' : tone === 'paper' ? '#EFEBE1' : '#141414';
  const line = tone === 'dark' ? 'rgba(247,245,239,.12)' : 'rgba(20,20,20,.14)';
  return (
    <div className="absolute inset-0 grid place-items-center" style={{ background: bg }}>
      <div className="absolute inset-[6cqw] rounded-[5cqw]" style={{ boxShadow: `inset 0 0 0 1px ${line}` }} />
      <div className="absolute inset-[12cqw] rounded-[4cqw]" style={{ boxShadow: `inset 0 0 0 1px ${line}` }} />
      <div className="flex flex-col items-center gap-[3cqw]">
        <Svg html={tone === 'dark' ? logoMark() : logoMark('#141414', '#E75B60')} className="w-[34cqw]" />
        <span className="micro" style={{ color: tone === 'dark' ? '#B9B4A8' : '#3B2F1E' }}>{label ?? 'Tándem'}</span>
      </div>
    </div>
  );
}

// ——— Guía ———
export function GuideFace({ code }: { code: string }) {
  // La apertura no tiene carta en el mazo: se muestra como un lugar en la mesa, sin código.
  const g = code === 'G0' ? null : GUIDE_BY_CODE[code];
  const title = g ? g.title : 'Apertura';
  const time = g ? g.time : '5 min';
  return (
    <div className={cx('absolute inset-0 flex flex-col text-paper', g ? 'bg-carbon' : 'bg-[#1B1A18]')}>
      <div className="frame" style={g ? FRAME_DARK : { boxShadow: 'none', border: '1px dashed rgba(247,245,239,.28)' }} />
      <div className="flex items-start justify-between px-[8cqw] pt-[8cqw]">
        <span className={cx('code', g ? 'text-amarillo' : 'text-mute-2')}>{g ? code : '—'}</span>
        <span className="micro text-mute-1 text-right max-w-[50cqw]">{time}</span>
      </div>
      <div className="flex flex-1 items-center justify-center px-[14cqw]"><Svg html={GUIDE_ART[code]} className="w-full" /></div>
      <div className="px-[8cqw] pb-[9cqw]"><div className="title balance">{title}</div></div>
    </div>
  );
}
export function GuideBack({ code }: { code: string }) {
  const g = GUIDE_BY_CODE[code];
  return (
    <div className="absolute inset-0 flex flex-col bg-carbon text-paper">
      <div className="frame" style={FRAME_DARK} />
      <div className="flex items-center justify-between px-[8cqw] pt-[8cqw]"><span className="code text-amarillo">{code}</span><span className="micro text-mute-1">{g?.time}</span></div>
      <div className="flex-1 px-[8cqw] pt-[5cqw] body-sm text-paper/90 pretty overflow-hidden">{g?.text}</div>
    </div>
  );
}
export function GuideCard({ code, flipped, className, style, onClick, as }: { code: string; flipped?: boolean; className?: string; style?: React.CSSProperties; onClick?: () => void; as?: 'div' | 'button' }) {
  const g = GUIDE_BY_CODE[code];
  return <CardShell as={as} onClick={onClick} className={className} style={style} label={g ? `Carta guía ${code}: ${g.title}` : 'Apertura (sin carta)'} state={{ flipped }} front={<GuideFace code={code} />} back={code !== 'G0' ? <GuideBack code={code} /> : <TandemBack />} />;
}

// ——— Objetivo ———
export function ObjectiveFace({ code }: { code: string }) {
  const o = OBJ_BY_CODE[code];
  return (
    <div className="absolute inset-0 flex flex-col bg-carbon text-paper">
      <div className="frame" style={FRAME_DARK} />
      <Svg html={QUESTION_ART} className="absolute right-[-10cqw] top-[18cqw] w-[78cqw] opacity-[.14]" />
      <div className="flex items-center justify-between px-[8cqw] pt-[8cqw]"><span className="code text-amarillo">{code}</span></div>
      <div className="relative flex flex-1 items-center px-[8cqw]"><div className="body-lg balance">{o.question}</div></div>
      <div className="px-[8cqw] pb-[8cqw]"><span className="micro text-amarillo">{o.label}</span></div>
    </div>
  );
}
export function ObjectiveCard({ code, flipped, className, style }: { code: string; flipped?: boolean; className?: string; style?: React.CSSProperties }) {
  return <CardShell className={className} style={style} label={`Carta de objetivo ${code}: ${OBJ_BY_CODE[code].question}`} state={{ flipped }} front={<ObjectiveFace code={code} />} back={<TandemBack label="Objetivo" />} />;
}

// ——— Expectativa ———
export function ExpectationFace({ code }: { code: string }) {
  const e = EXP_BY_CODE[code];
  const c = CATEGORY_BY_ID[e.category];
  return (
    <div className="absolute inset-0 flex flex-col paper-tex text-carbon">
      <div className="flex h-[25%] items-center justify-between px-[7cqw]" style={{ background: c.hex }}>
        <span className="glyph text-carbon"><Svg html={glyphSVG(CATEGORY_GLYPH[c.id])} className="h-full w-full" /></span>
        <span className="code text-carbon">{code}</span>
      </div>
      <div className="flex-1 overflow-hidden px-[7cqw] pt-[6cqw]"><div className="body pretty">{e.text}</div></div>
      <div className="flex items-center justify-between gap-1 px-[7cqw] pb-[6.5cqw]">
        <span className="micro truncate" style={{ color: c.ink }}>{c.short}</span>
      </div>
      <div className="frame" style={FRAME_LIGHT} />
    </div>
  );
}
export function ExpectationBack({ code }: { code: string }) {
  const e = EXP_BY_CODE[code];
  const c = CATEGORY_BY_ID[e.category];
  const fn = FN_BY_CODE[e.guardian];
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center px-[8cqw] text-carbon" style={{ background: c.hex }}>
      <div className="frame" style={FRAME_LIGHT} />
      <span className="code absolute left-[8cqw] top-[8cqw]">{code}</span>
      <span className="micro opacity-70">La cuida</span>
      <span className="mt-[3cqw] block h-[40cqw] w-[40cqw] overflow-hidden rounded-full bg-carbon ring-[1.2cqw] ring-carbon/20"><Svg html={avatarSVG(e.guardian)} className="h-full w-full" /></span>
      <span className="title mt-[4cqw] text-center">{fn.character}</span>
      <span className="sub mt-[1.5cqw] text-center opacity-80">{fn.code} · {fn.role}</span>
    </div>
  );
}
export function ExpectationCard({ code, state, className, style, onClick, as, children, dataAttrs }: { code: string; state?: CardState; className?: string; style?: React.CSSProperties; onClick?: (e: React.MouseEvent) => void; as?: 'div' | 'button'; children?: React.ReactNode; dataAttrs?: Record<string, string> }) {
  const e = EXP_BY_CODE[code];
  const label = `${code}, ${CATEGORY_BY_ID[e.category].label}: ${e.text}${state?.selected ? '. Elegida' : ''}${state?.priority ? ', prioridad' : ''}`;
  return <CardShell as={as} onClick={onClick} className={className} style={style} label={label} state={state} front={<ExpectationFace code={code} />} back={<ExpectationBack code={code} />} dataAttrs={dataAttrs}>{children}</CardShell>;
}

// ——— Función (personaje) ———
export function CharacterFace({ code }: { code: string }) {
  const f = FN_BY_CODE[code];
  const tone = FAMILY_TONES[f.family];
  return (
    <div className="absolute inset-0 flex flex-col bg-carbon text-paper">
      <div className="relative mx-[4.5cqw] mt-[4.5cqw] aspect-square overflow-hidden rounded-[4.5cqw] bg-[#101010]">
        <Svg html={characterSVG(code)} className="h-full w-full" />
        <span className="code absolute left-[4cqw] top-[4cqw] rounded-[2cqw] bg-carbon/75 px-[2cqw] py-[1.4cqw] text-paper">{code}</span>
      </div>
      <div className="flex flex-1 flex-col justify-between px-[7cqw] pb-[6cqw] pt-[3.5cqw]">
        <div>
          <div className="title">{f.character}</div>
          <div className="sub mt-[1.2cqw] text-mute-1">{f.role}</div>
        </div>
        <div className="flex items-center gap-[2cqw]" style={{ color: tone.bright }}>
          <span className="block h-[8cqw] w-[8cqw]"><Svg html={glyphSVG(FAMILY_GLYPH[f.family])} className="h-full w-full" /></span>
          <span className="micro">{FAMILY_BY_ID[f.family].name}</span>
        </div>
      </div>
      <div className="frame" style={FRAME_DARK} />
    </div>
  );
}
export function CharacterBack({ code }: { code: string }) {
  const f = FN_BY_CODE[code];
  const tone = FAMILY_TONES[f.family];
  const pair = FN_BY_CODE[f.naturalTandem];
  return (
    <div className="absolute inset-0 flex flex-col text-paper" style={{ background: tone.deep }}>
      <div className="frame" style={FRAME_DARK} />
      <div className="flex items-center justify-between px-[8cqw] pt-[8cqw]">
        <span className="code" style={{ color: tone.bright }}>{code}</span>
        <span className="block h-[9cqw] w-[9cqw]" style={{ color: tone.bright }}><Svg html={glyphSVG(FAMILY_GLYPH[f.family])} className="h-full w-full" /></span>
      </div>
      <div className="px-[8cqw] pt-[5cqw]"><div className="sub" style={{ color: tone.bright }}>{f.role}</div><div className="body mt-[3cqw] pretty">«{f.text}»</div></div>
      <div className="mt-auto flex items-center gap-[3cqw] px-[8cqw] pb-[8cqw]">
        <span className="block h-[17cqw] w-[17cqw] shrink-0 overflow-hidden rounded-full bg-carbon"><Svg html={avatarSVG(pair.code)} className="h-full w-full" /></span>
        <span className="min-w-0"><span className="micro block opacity-70">Tándem natural</span><span className="sub block font-semibold">{pair.character}</span></span>
      </div>
    </div>
  );
}
export function CharacterCard({ code, state, className, style, onClick, as, children, dataAttrs }: { code: string; state?: CardState; className?: string; style?: React.CSSProperties; onClick?: (e: React.MouseEvent) => void; as?: 'div' | 'button'; children?: React.ReactNode; dataAttrs?: Record<string, string> }) {
  const f = FN_BY_CODE[code];
  return <CardShell as={as} onClick={onClick} className={className} style={style} label={`${code}, ${f.character}: ${f.role}`} state={state} front={<CharacterFace code={code} />} back={<CharacterBack code={code} />} dataAttrs={dataAttrs}>{children}</CardShell>;
}

// ——— No negociable ———
export function NNFace({ code }: { code: string }) {
  const n = NN_BY_CODE[code];
  return (
    <div className="absolute inset-0 flex flex-col text-kraft-ink" style={{ background: '#D8C8A8' }}>
      <div className="frame" style={FRAME_LIGHT} />
      <div className="flex items-start justify-between px-[8cqw] pt-[8cqw]">
        <span className="code">{code}</span>
        <Svg html={SEAL_ART()} className="w-[20cqw]" />
      </div>
      <div className="flex flex-1 items-center px-[8cqw]"><div className="body-lg balance">{n.text}</div></div>
      <div className="px-[8cqw] pb-[8cqw]"><span className="micro opacity-70">No negociable</span></div>
    </div>
  );
}
export function NNBack({ code }: { code: string }) {
  const n = NN_BY_CODE[code];
  return (
    <div className="absolute inset-0 flex flex-col bg-[#2A241B] text-paper">
      <div className="frame" style={FRAME_DARK} />
      <div className="flex items-center justify-between px-[8cqw] pt-[8cqw]"><span className="code text-kraft">{code}</span><span className="micro text-kraft">Dato</span></div>
      <div className="flex flex-1 items-center px-[8cqw]"><div className="body pretty">{n.fact}</div></div>
      <div className="px-[8cqw] pb-[8cqw]"><span className="sub block text-kraft">Fuente: {n.source}</span></div>
    </div>
  );
}
export function NNCard({ code, state, className, style, onClick, as, children, dataAttrs }: { code: string; state?: CardState; className?: string; style?: React.CSSProperties; onClick?: (e: React.MouseEvent) => void; as?: 'div' | 'button'; children?: React.ReactNode; dataAttrs?: Record<string, string> }) {
  const n = NN_BY_CODE[code];
  return <CardShell as={as} onClick={onClick} className={className} style={style} label={`${code}, no negociable: ${n.text}${state?.selected ? '. Elegido' : ''}`} state={state} front={<NNFace code={code} />} back={<NNBack code={code} />} dataAttrs={dataAttrs}>{children}</CardShell>;
}

// ——— Carta por código ———
export function AnyCard({ code, state, className, style }: { code: string; state?: CardState; className?: string; style?: React.CSSProperties }) {
  if (code.startsWith('G')) return <GuideCard code={code} flipped={state?.flipped} className={className} style={style} />;
  if (code.startsWith('O')) return <ObjectiveCard code={code} flipped={state?.flipped} className={className} style={style} />;
  if (code.startsWith('E')) return <ExpectationCard code={code} state={state} className={className} style={style} />;
  if (code.startsWith('R')) return <CharacterCard code={code} state={state} className={className} style={style} />;
  return <NNCard code={code} state={state} className={className} style={style} />;
}

export const hasBack = (code: string) => !code.startsWith('O') && code !== 'G0';

// Nombres del sistema de componentes del brief
export const NonNegotiableCard = NNCard;
