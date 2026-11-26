// Paso 3: cada persona elige en privado hasta 2 expectativas y marca su prioridad. Después, la ronda de lectura.
import { AnimatePresence, motion } from 'framer-motion';
import { Check, EyeOff, Lock, Maximize2, MessageSquareText, Send, Star, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CATEGORY_GLYPH, glyphSVG } from '../../art/symbols';
import { CATEGORIES, CATEGORY_BY_ID, EXP_BY_CODE, EXPECTATIONS } from '../../domain/catalog';
import { buildMap, canConfirmChoice, leaderOf, parseCodes } from '../../domain/rules';
import type { Participant, Session } from '../../domain/types';
import { useGame } from '../../store/game';
import { useUI } from '../../store/ui';
import { ExpectationCard, TandemBack, CardShell } from '../../ui/cards';
import { dropZone, useDrag } from '../../ui/drag';
import { Avatar, Button, ConfirmButton, cx, Eyebrow, Pill, Svg, TextArea, TextInput, toast } from '../../ui/kit';
import type { StepProps } from '../GameSession';

export function Step3({ s, sub, setSub }: StepProps) {
  const [turn, setTurn] = useState<string | null>(null);
  const dispatch = useGame(g => g.dispatch);
  const order = s.turnOrder.map(id => s.participants.find(p => p.id === id)!).filter(Boolean);
  const pending = order.filter(p => !s.expectations[p.id]?.confirmed);
  const codes = s.setup.choiceMode === 'codigos';
  return (
    <div>
      {sub === 0 && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone="paper"><EyeOff size={14} /> Elección en silencio · 5 min</Pill>
            <Pill>{order.length - pending.length} de {order.length} eligieron</Pill>
            <button onClick={() => dispatch({ type: 'setup/update', patch: { choiceMode: codes ? 'turnos' : 'codigos' } })} className="min-h-[36px] text-[13.5px] font-semibold text-mute-1 underline underline-offset-4 hover:text-paper">
              {codes ? 'Elegir pasando este dispositivo' : 'Cargar códigos del kit o del chat'}
            </button>
          </div>
          {codes ? <CodeEntry s={s} /> : (
            <>
              <p className="max-w-[62ch] text-[15.5px] text-mute-1">Cada persona elige en su turno, con la pantalla tapada para el resto. Nadie ve lo que eligió otra persona hasta la ronda.</p>
              {pending.length > 0 && (
                <div className="rounded-[24px] border border-carbon-300 bg-carbon-100 p-5 sm:flex sm:items-center sm:gap-5">
                  <Avatar p={pending[0]} s={s} size={64} showCharacter={false} />
                  <div className="mt-3 min-w-0 flex-1 sm:mt-0">
                    <div className="h-display text-[22px] font-bold">Ahora es el turno de {pending[0].name}</div>
                    <div className="text-[15px] text-mute-1">Pasale el dispositivo. Sus elecciones son personales.</div>
                  </div>
                  <Button variant="primary" size="lg" className="mt-4 w-full sm:mt-0 sm:w-auto" icon={<Lock size={18} />} onClick={() => setTurn(pending[0].id)}>Empezar su turno</Button>
                </div>
              )}
              {pending.length === 0 && (
                <div className="rounded-[24px] border border-[#24493F] bg-[#13261F] p-5">
                  <div className="h-display text-[22px] font-bold">Todas las elecciones están hechas</div>
                  <p className="mt-1 text-[15px] text-mute-1">Ahora la ronda: cada persona lee sus cartas y cuenta qué significaría cumplir su prioridad.</p>
                  <Button className="mt-4" variant="primary" icon={<MessageSquareText size={18} />} onClick={() => setSub(1)}>Empezar la ronda</Button>
                </div>
              )}
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {order.map(p => {
                  const ch = s.expectations[p.id];
                  return (
                    <li key={p.id} className="flex items-center gap-3 rounded-2xl bg-carbon-100 p-3">
                      <Avatar p={p} s={s} size={40} showCharacter={false} />
                      <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{p.name}</span><span className="text-[13px] text-mute-2">{ch?.confirmed ? 'Eligió · en privado' : ch?.cards.length ? 'Turno empezado' : 'Le falta elegir'}</span></span>
                      {ch?.confirmed ? (
                        <span className="flex items-center gap-1">
                          <span className="grid h-8 w-8 place-items-center rounded-full bg-verde text-carbon"><Check size={16} strokeWidth={3} /></span>
                          {!ch.revealed && <ConfirmButton label="Rehacer" confirmLabel="Rehacer" onConfirm={() => dispatch({ type: 'exp/reopen', pid: p.id })} />}
                        </span>
                      ) : <Button size="sm" variant="quiet" onClick={() => setTurn(p.id)}>Su turno</Button>}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      )}
      {sub === 1 && <Round s={s} order={order} onBack={() => setSub(0)} />}
      {turn && <ParticipantTurn s={s} pid={turn} onExit={() => setTurn(null)} onNext={id => setTurn(id)} />}
    </div>
  );
}

// ——— Turno privado ———

function TurnCard({ code, selected, priority, full, onToggle, onDropTray }: { code: string; selected: boolean; priority: boolean; full: boolean; onToggle: () => void; onDropTray: () => void }) {
  const drag = useDrag({ kind: 'exp', disabled: selected || full, onDrop: zone => { if (zone === 'tray') onDropTray(); } });
  const zoom = useUI(u => u.set);
  return (
    <div className="relative" onPointerDown={drag.onPointerDown} onClickCapture={drag.onClickCapture}>
      <ExpectationCard as="button" code={code} state={{ selected, priority }} onClick={onToggle} className="touch-pan-y" />
      <button onClick={() => zoom({ zoom: { code, actions: [{ label: selected ? 'Soltar esta carta' : 'Elegir esta carta', primary: true, onClick: onToggle, disabled: !selected && full }] } })}
        className="hit absolute bottom-1.5 right-1.5 grid h-9 w-9 place-items-center rounded-full bg-carbon/80 text-paper backdrop-blur hover:bg-carbon" aria-label={`Ampliar ${code} y ver el dorso`}>
        <Maximize2 size={15} />
      </button>
    </div>
  );
}

function ParticipantTurn({ s, pid, onExit, onNext }: { s: Session; pid: string; onExit: () => void; onNext: (id: string) => void }) {
  const dispatch = useGame(g => g.dispatch);
  const p = s.participants.find(x => x.id === pid)!;
  const ch = s.expectations[pid];
  const [phase, setPhase] = useState<'cover' | 'choose' | 'done'>(ch?.confirmed ? 'done' : 'cover');
  const scroller = useRef<HTMLDivElement>(null);
  const [activeCat, setActiveCat] = useState('azul');
  const next = s.turnOrder.map(id => s.participants.find(x => x.id === id)!).find(x => x.id !== pid && !s.expectations[x.id]?.confirmed);
  const leader = leaderOf(s);
  const cards = ch?.cards ?? [];

  useEffect(() => { setPhase(s.expectations[pid]?.confirmed ? 'done' : 'cover'); }, [pid]);
  useEffect(() => {
    // Mientras dura el turno, el resto de la app queda inerte: ni el foco ni el lector de pantalla salen del turno.
    const root = document.getElementById('root') as (HTMLElement & { inert?: boolean }) | null;
    document.body.style.overflow = 'hidden';
    if (root) root.inert = true;
    return () => { document.body.style.overflow = ''; if (root) root.inert = false; };
  }, []);

  const toggle = (code: string) => {
    if (!cards.includes(code) && cards.length >= 2) { toast('Ya elegiste 2 cartas. Soltá una para cambiarla.'); return; }
    dispatch({ type: 'exp/toggle', pid, code });
  };
  const confirm = () => {
    if (!canConfirmChoice(ch)) return;
    dispatch({ type: 'exp/confirm', pid });
    setPhase('done');
  };
  const jump = (cat: string) => {
    setActiveCat(cat);
    scroller.current?.querySelector<HTMLElement>('#cat-' + cat)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const onScroll = () => {
    const root = scroller.current;
    if (!root) return;
    const top = root.getBoundingClientRect().top + 130;
    let cur = 'azul';
    for (const c of CATEGORIES) { const el = root.querySelector<HTMLElement>('#cat-' + c.id); if (el && el.getBoundingClientRect().top <= top) cur = c.id; }
    if (cur !== activeCat) setActiveCat(cur);
  };

  return createPortal(
    <motion.div className="fixed inset-0 z-[55] flex flex-col bg-carbon" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label={`Turno de ${p.name}`}>
      <AnimatePresence mode="wait">
        {phase === 'cover' && (
          <motion.div key="cover" className="pad-x flex flex-1 flex-col items-center justify-center text-center" initial={{ opacity: 0, scale: .97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.02 }}>
            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: .1 }}><Avatar p={p} s={s} size={104} showCharacter={false} ring /></motion.div>
            <h2 className="h-display mt-6 text-[34px] font-bold leading-tight balance sm:text-[44px]">Ahora es el turno de {p.name}.</h2>
            <p className="mt-2 text-[18px] text-mute-1">Tus elecciones son personales.</p>
            <p className="mt-1 text-[15px] text-mute-2">Que el resto no mire la pantalla.</p>
            <Button variant="primary" size="lg" className="mt-8 min-w-[240px]" onClick={() => setPhase('choose')} data-autofocus>Soy {p.name.split(' ')[0]}, empezar</Button>
            <button onClick={onExit} className="mt-4 min-h-[44px] text-[14.5px] font-semibold text-mute-2 underline underline-offset-4 hover:text-paper">Volver a la mesa</button>
          </motion.div>
        )}
        {phase === 'choose' && (
          <motion.div key="choose" className="flex min-h-0 flex-1 flex-col" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="border-b border-carbon-300 bg-carbon/95 backdrop-blur" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
              <div className="pad-x mx-auto flex max-w-[1200px] items-center gap-3 py-2.5">
                <Avatar p={p} s={s} size={38} showCharacter={false} />
                <div className="min-w-0 flex-1 leading-tight">
                  <div className="truncate text-[15px] font-semibold">¿Qué esperás de este proyecto?</div>
                  <div className="text-[13px] text-mute-2" aria-live="polite">{cards.length} de 2 cartas seleccionadas</div>
                </div>
                <button onClick={() => setPhase('cover')} aria-label="Tapar la pantalla" className="grid h-11 w-11 place-items-center rounded-full hover:bg-carbon-200"><EyeOff size={20} /></button>
              </div>
              <div className="no-scrollbar pad-x mx-auto flex max-w-[1200px] gap-1.5 overflow-x-auto pb-2.5">
                {CATEGORIES.map(c => (
                  <button key={c.id} onClick={() => jump(c.id)} aria-current={activeCat === c.id ? 'true' : undefined}
                    className={cx('inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full pl-1.5 pr-3 text-[13.5px] font-semibold transition-colors', activeCat === c.id ? 'bg-paper text-carbon' : 'bg-carbon-200 text-mute-1 hover:text-paper')}>
                    <span className="grid h-7 w-7 place-items-center rounded-full text-carbon" style={{ background: c.hex }}><Svg html={glyphSVG(CATEGORY_GLYPH[c.id], 16)} className="h-4 w-4" /></span>{c.short}
                  </button>
                ))}
              </div>
            </div>
            <div ref={scroller} onScroll={onScroll} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <div className="pad-x mx-auto max-w-[1200px] pb-8 pt-4">
                <p className="mb-5 max-w-[60ch] text-[15px] text-mute-1">Elegí lo que realmente importa para vos: hasta 2 cartas. Marcá con una estrella la que más te importa. Tocá <Maximize2 size={13} className="inline" /> para leer una carta en grande y ver su dorso.</p>
                {CATEGORIES.map(c => (
                  <section key={c.id} id={'cat-' + c.id} className="scroll-mt-4 pb-7">
                    <div className="mb-3 flex items-center gap-2.5">
                      <span className="grid h-8 w-8 place-items-center rounded-full text-carbon" style={{ background: c.hex }}><Svg html={glyphSVG(CATEGORY_GLYPH[c.id], 18)} className="h-[18px] w-[18px]" /></span>
                      <h3 className="h-display text-[19px] font-bold">{c.label}</h3>
                      <span className="text-[13px] text-mute-2">{c.name}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 xs:gap-4 sm:grid-cols-3 lg:grid-cols-6">
                      {EXPECTATIONS.filter(e => e.category === c.id).map(e => (
                        <TurnCard key={e.code} code={e.code} selected={cards.includes(e.code)} priority={ch?.priority === e.code && cards.length > 1} full={cards.length >= 2}
                          onToggle={() => toggle(e.code)} onDropTray={() => { if (!cards.includes(e.code)) toggle(e.code); }} />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </div>
            <Tray s={s} pid={pid} onConfirm={confirm} />
          </motion.div>
        )}
        {phase === 'done' && (
          <motion.div key="done" className="pad-x flex flex-1 flex-col items-center justify-center text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="relative flex h-[190px] w-[240px] items-end justify-center">
              {cards.map((c, i) => (
                <motion.div key={c} className="absolute bottom-6 w-[104px]" initial={{ y: 0, rotate: 0, x: (i - (cards.length - 1) / 2) * 112 }} animate={{ y: 18, rotate: i ? 6 : -6, x: (i - (cards.length - 1) / 2) * 22 }} transition={{ delay: .15, type: 'spring', damping: 16 }}>
                  <CardShell label="Carta elegida, boca abajo" state={{ flipped: true }} front={<div className="absolute inset-0 bg-paper" />} back={<TandemBack tone="paper" label="Privada" />} />
                </motion.div>
              ))}
              <motion.div className="absolute bottom-0 z-10 h-[86px] w-[240px] rounded-[18px] bg-carbon-300 shadow-lift" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: .45 }}>
                <svg viewBox="0 0 240 86" className="absolute inset-0" aria-hidden><path d="M0 18 L120 58 L240 18" fill="none" stroke="#57534D" strokeWidth="2" /></svg>
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: .75, type: 'spring', damping: 10 }} className="absolute left-1/2 top-[38px] grid h-10 w-10 -translate-x-1/2 place-items-center rounded-full bg-verde text-carbon"><Check size={22} strokeWidth={3} /></motion.span>
              </motion.div>
            </div>
            <h2 className="h-display mt-6 text-[32px] font-bold leading-tight">Listo, {p.name.split(' ')[0]}.</h2>
            <p className="mt-1 text-[16px] text-mute-1">Tus cartas quedaron guardadas en privado hasta la ronda.</p>
            {next ? (
              <>
                <p className="mt-6 text-[18px]">Pasale el dispositivo a <b>{next.name}</b>.</p>
                <Button variant="primary" size="lg" className="mt-4 min-w-[240px]" onClick={() => onNext(next.id)} data-autofocus>Soy {next.name.split(' ')[0]}, seguir</Button>
                <button onClick={onExit} className="mt-4 min-h-[44px] text-[14.5px] font-semibold text-mute-2 underline underline-offset-4 hover:text-paper">Volver a la mesa</button>
              </>
            ) : (
              <>
                <p className="mt-6 text-[18px]">Todos eligieron. Devolvele el dispositivo a <b>{leader.name}</b>.</p>
                <Button variant="primary" size="lg" className="mt-4 min-w-[240px]" onClick={onExit} data-autofocus>Volver a la mesa</Button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>,
    document.body
  );
}

function Tray({ s, pid, onConfirm }: { s: Session; pid: string; onConfirm: () => void }) {
  const dispatch = useGame(g => g.dispatch);
  const ch = s.expectations[pid];
  const cards = ch?.cards ?? [];
  const ok = canConfirmChoice(ch);
  return (
    <div className="border-t border-carbon-300 bg-carbon-50/95 backdrop-blur" {...dropZone('tray', ['exp'])}>
      <div className="pad-x mx-auto flex max-w-[1200px] flex-col gap-2.5 pt-3 safe-bottom sm:flex-row sm:items-center">
        <div className="grid min-w-0 flex-1 grid-cols-2 gap-2">
          {[0, 1].map(i => {
            const code = cards[i];
            if (!code) return <div key={i} className="grid min-h-[64px] place-items-center rounded-2xl border-2 border-dashed border-carbon-400 px-2 text-center text-[13px] text-mute-2">{i === 0 ? 'Elegí una carta' : 'Opcional: otra carta'}</div>;
            const e = EXP_BY_CODE[code];
            const c = CATEGORY_BY_ID[e.category];
            const isP = ch.priority === code;
            return (
              <motion.div key={code} layout initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="relative flex min-h-[64px] items-stretch overflow-hidden rounded-2xl bg-paper text-carbon">
                <span className="w-2 shrink-0" style={{ background: c.hex }} />
                <div className="min-w-0 flex-1 py-2 pl-2.5 pr-1">
                  <div className="h-display text-[12.5px] font-bold">{code}</div>
                  <div className="line-clamp-2 text-[12.5px] font-semibold leading-tight">{e.text}</div>
                </div>
                <div className="flex flex-col">
                  <button onClick={() => dispatch({ type: 'exp/priority', pid, code })} aria-pressed={isP} aria-label={isP ? `${code} es tu prioridad` : `Marcar ${code} como prioridad`}
                    className={cx('grid h-8 w-10 place-items-center', isP ? 'text-amarillo-ink' : 'text-carbon/35 hover:text-carbon')}><Star size={19} fill={isP ? '#F4CE46' : 'none'} stroke={isP ? '#7D5F00' : 'currentColor'} /></button>
                  <button onClick={() => dispatch({ type: 'exp/toggle', pid, code })} aria-label={'Soltar ' + code} className="grid h-8 w-10 place-items-center text-carbon/45 hover:text-carbon"><X size={17} /></button>
                </div>
              </motion.div>
            );
          })}
        </div>
        <Button variant="primary" size="lg" className="sm:min-w-[230px]" disabled={!ok} onClick={onConfirm} icon={<Check size={19} />}>Confirmar mi elección</Button>
      </div>
      {cards.length === 2 && <div className="pad-x mx-auto max-w-[1200px] pb-1 text-[12.5px] text-mute-2"><Star size={11} className="inline" fill="currentColor" /> marca tu prioridad: tocá la estrella de la carta que más te importa.</div>}
    </div>
  );
}

// ——— Modo códigos (remoto o con el kit) ———

function CodeEntry({ s }: { s: Session }) {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    if (count == null) return;
    if (count === 0) { const t = setTimeout(() => setCount(null), 1600); return () => clearTimeout(t); }
    const t = setTimeout(() => setCount(count - 1), 800);
    return () => clearTimeout(t);
  }, [count]);
  return (
    <div className="space-y-5">
      <div className="rounded-[24px] border border-carbon-300 bg-carbon-100 p-5">
        <div className="sm:flex sm:items-center sm:gap-5">
          <div className="min-w-0 flex-1">
            <div className="h-display text-[20px] font-bold">{s.setup.modality === 'remota' ? 'Códigos por el chat de la videollamada' : 'Códigos del kit'}</div>
            <p className="mt-1 text-[15px] text-mute-1">{s.setup.modality === 'remota'
              ? 'Cada persona elige en silencio y escribe sus códigos en el chat. Todos los envían a la vez, a la cuenta de tres. Con una estrella marcan la prioridad: E07 E24*.'
              : 'Cada persona anota en su ficha hasta 2 códigos y marca su prioridad. Nadie toca las cartas. Después, el líder los carga acá.'}</p>
          </div>
          <Button className="mt-4 w-full sm:mt-0 sm:w-auto" variant="primary" size="lg" icon={<Send size={18} />} onClick={() => setCount(3)}>Cuenta de tres</Button>
        </div>
        <AnimatePresence>
          {count != null && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden" aria-live="assertive">
              <motion.div key={count} initial={{ scale: .5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="h-display py-6 text-center text-[64px] font-bold leading-none">{count > 0 ? count : '¡Envíen!'}</motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {s.participants.map(p => <CodeRow key={p.id} s={s} p={p} />)}
      </div>
    </div>
  );
}

function CodeRow({ s, p }: { s: Session; p: Participant }) {
  const dispatch = useGame(g => g.dispatch);
  const ch = s.expectations[p.id];
  const [raw, setRaw] = useState(() => ch?.confirmed ? ch.cards.map(c => c + (c === ch.priority && ch.cards.length > 1 ? '*' : '')).join(' ') : '');
  const parsed = useMemo(() => parseCodes(raw), [raw]);
  const save = () => {
    if (!parsed.cards.length || parsed.invalid.length) return;
    dispatch({ type: 'exp/set', pid: p.id, cards: parsed.cards, priority: parsed.priority, confirmed: true });
    toast(`Códigos de ${p.name} cargados.`, 'ok');
  };
  const saved = ch?.confirmed && ch.cards.join() === parsed.cards.join() && ch.priority === parsed.priority;
  return (
    <div className={cx('rounded-2xl border p-3', saved ? 'border-[#24493F] bg-[#13261F]' : 'border-carbon-300 bg-carbon-100')}>
      <div className="mb-2 flex items-center gap-2.5"><Avatar p={p} s={s} size={34} showCharacter={false} /><span className="min-w-0 flex-1 truncate font-semibold">{p.name}</span>{saved && <Check size={18} className="text-verde" />}</div>
      <form className="flex gap-2" onSubmit={e => { e.preventDefault(); save(); }}>
        <TextInput value={raw} onChange={setRaw} placeholder="Ej.: E07 E24*" aria-label={'Códigos de ' + p.name} autoCapitalize="characters" autoComplete="off" spellCheck={false} />
        <Button type="submit" variant={saved ? 'quiet' : 'primary'} disabled={!parsed.cards.length || parsed.invalid.length > 0}>{saved ? 'Guardado' : 'Cargar'}</Button>
      </form>
      <div className="mt-2 flex min-h-[32px] flex-wrap items-center gap-1.5">
        {parsed.cards.map(code => {
          const e = EXP_BY_CODE[code]; const c = CATEGORY_BY_ID[e.category];
          const isP = parsed.priority === code;
          return (
            <button key={code} type="button" onClick={() => setRaw(parsed.cards.map(x => x + (x === code && parsed.cards.length > 1 ? '*' : '')).join(' '))} title={e.text}
              className="inline-flex items-center gap-1.5 rounded-full py-1 pl-1 pr-2.5 text-[12.5px] font-bold text-carbon" style={{ background: c.hex }} aria-label={`${code}: ${e.text}${isP ? ', prioridad' : '. Tocá para marcarla como prioridad'}`}>
              <span className="grid h-5 w-5 place-items-center rounded-full bg-carbon/15">{isP ? <Star size={11} fill="currentColor" /> : null}</span>{code}
            </button>
          );
        })}
        {parsed.invalid.length > 0 && <span className="text-[13px] text-[#F29A9D]">{parsed.invalid.join(', ')} no {parsed.invalid.length > 1 ? 'son códigos válidos' : 'es un código válido'}: van de E01 a E36, hasta 2.</span>}
      </div>
    </div>
  );
}

// ——— Ronda ———

function Round({ s, order, onBack }: { s: Session; order: Participant[]; onBack: () => void }) {
  const dispatch = useGame(g => g.dispatch);
  const missing = order.filter(p => !s.expectations[p.id]?.confirmed);
  const allRevealed = order.every(p => s.expectations[p.id]?.revealed);
  const map = buildMap(s, { onlyRevealed: true });
  if (missing.length) {
    return (
      <div className="rounded-[24px] border border-carbon-300 bg-carbon-100 p-5">
        <div className="h-display text-[20px] font-bold">La ronda empieza cuando todos eligieron</div>
        <p className="mt-1 text-[15px] text-mute-1">Falta la elección de {missing.map(p => p.name).join(', ')}.</p>
        <Button className="mt-4" variant="primary" onClick={onBack}>Volver a la elección</Button>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <p className="max-w-[64ch] text-[15.5px] text-mute-1">Un minuto por persona: lee sus cartas y cuenta qué significaría cumplir su prioridad en este proyecto. Lo que diga queda en su ficha individual.</p>
      {order.map((p, i) => {
        const ch = s.expectations[p.id];
        const turn = !ch.revealed && order.slice(0, i).every(x => s.expectations[x.id].revealed);
        return (
          <motion.div key={p.id} layout className={cx('rounded-[24px] border p-4 sm:p-5', ch.revealed ? 'border-carbon-300 bg-carbon-100' : turn ? 'border-paper/40 bg-carbon-100' : 'border-carbon-300/60 bg-carbon-50')}>
            <div className="flex flex-wrap items-center gap-3">
              <Avatar p={p} s={s} size={44} showCharacter={false} />
              <div className="min-w-0 flex-1"><div className="h-display text-[19px] font-bold">{p.name}</div><div className="text-[13.5px] text-mute-2">{ch.revealed ? 'Leyó sus cartas' : turn ? 'Le toca leer' : 'Espera su turno'}</div></div>
              {!ch.revealed && <Button variant={turn ? 'primary' : 'secondary'} onClick={() => dispatch({ type: 'exp/reveal', pid: p.id, revealed: true })}>Revelar sus cartas</Button>}
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-[auto_1fr]">
              <div className="flex gap-3">
                {ch.cards.map(code => (
                  <div key={code} className="w-[118px] sm:w-[132px]">
                    <ExpectationCard code={code} state={{ flipped: !ch.revealed, priority: ch.revealed && ch.priority === code && ch.cards.length > 1 }} />
                  </div>
                ))}
              </div>
              {ch.revealed && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .3 }} className="min-w-0 space-y-3">
                  <div>
                    <label className="mb-1.5 block text-[14px] font-semibold" htmlFor={'m-' + p.id}>¿Qué significaría cumplir {ch.priority} en este proyecto?</label>
                    <TextArea id={'m-' + p.id} value={ch.meaning} onChange={v => dispatch({ type: 'exp/meaning', pid: p.id, text: v })} rows={2} placeholder="En sus palabras" />
                  </div>
                  <details className="text-[14px] text-mute-1">
                    <summary className="min-h-[36px] cursor-pointer font-semibold">Solo en el piloto: una expectativa que no estaba en el mazo</summary>
                    <TextInput className="mt-2" value={ch.missing} onChange={v => dispatch({ type: 'exp/missing', pid: p.id, text: v })} placeholder="Opcional" aria-label={'Expectativa que faltó, de ' + p.name} />
                  </details>
                </motion.div>
              )}
            </div>
          </motion.div>
        );
      })}
      {allRevealed && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-[24px] bg-paper p-5 text-carbon">
          <Eyebrow className="!text-carbon/50">Terminó la ronda</Eyebrow>
          <div className="h-display mt-1 text-[24px] font-bold">{map.coincidences.length > 0 ? 'Hay más cosas que nos unen de las que imaginábamos.' : 'Cada persona trae algo distinto.'}</div>
          <p className="mt-1 text-[15px] text-carbon/70">{map.coincidences.length > 0 ? `${map.coincidences.length} ${map.coincidences.length === 1 ? 'carta la eligió' : 'cartas las eligió'} más de una persona.` : 'No hubo cartas repetidas: el mapa va a mostrar hacia dónde va cada una.'} Sigan al paso 4 para armar el mapa.</p>
        </motion.div>
      )}
    </div>
  );
}

export { ParticipantTurn };
