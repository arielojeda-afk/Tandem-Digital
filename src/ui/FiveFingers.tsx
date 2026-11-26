// Cinco dedos: el protocolo de la carta G8 para cerrar acuerdos y desbloquear desacuerdos.
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CalendarClock, Check, Gavel, Hand, RotateCcw, Timer } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { evaluateVotes, FIVE_LABELS, leaderOf } from '../domain/rules';
import { uid } from '../domain/session';
import { OBJECTION_MS, UNBLOCK_MAX_MS, formatClock } from '../domain/timing';
import type { Decision, Session } from '../domain/types';
import { useGame, useSession } from '../store/game';
import { useUI } from '../store/ui';
import { Avatar, Button, cx, Eyebrow, Pill, Sheet, TextArea, TextInput, toast, useNow } from './kit';

export function HandGlyph({ n, size = 40, className, color = 'currentColor' }: { n: number; size?: number; className?: string; color?: string }) {
  // Cuatro dedos y el pulgar: los que están arriba son largos, los demás se pliegan.
  const fingers = [0, 1, 2, 3].map(i => ({ x: 9 + i * 7.6, up: i < Math.min(4, n) }));
  const thumbUp = n >= 5;
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} className={className} aria-hidden>
      {fingers.map((f, i) => <rect key={i} x={f.x} y={f.up ? 4 + (i === 1 || i === 2 ? 0 : 3) : 20} width="6.4" height={f.up ? 26 : 10} rx="3.2" fill={color} />)}
      <rect x="8" y="22" width="31" height="22" rx="9" fill={color} />
      <rect x={thumbUp ? 0 : 4} y={thumbUp ? 22 : 28} width={thumbUp ? 16 : 12} height="7" rx="3.5" fill={color} transform={thumbUp ? 'rotate(-35 8 26)' : undefined} />
    </svg>
  );
}

const voteTone = (v: number) => (v <= 2 ? 'bg-rojo text-carbon' : v === 5 ? 'bg-verde text-carbon' : 'bg-paper text-carbon');

function VoteRow({ s, pid, value, onVote }: { s: Session; pid: string; value?: number; onVote: (v: number | null) => void }) {
  const p = s.participants.find(x => x.id === pid)!;
  return (
    <div className="rounded-2xl border border-carbon-300 bg-carbon-50 p-3">
      <div className="flex items-center gap-3">
        <Avatar p={p} s={s} size={36} />
        <div className="min-w-0 flex-1">
          <div className="truncate font-semibold">{p.name}</div>
          <div className={cx('text-[13px]', value == null ? 'text-mute-2' : value <= 2 ? 'text-[#F29A9D]' : 'text-mute-1')}>{value == null ? 'Sin registrar' : FIVE_LABELS[value]}</div>
        </div>
        <AnimatePresence mode="popLayout">
          {value != null && (
            <motion.span key={value} initial={{ scale: .6, opacity: 0, rotate: -10 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} exit={{ scale: .6, opacity: 0 }} className={cx('grid h-11 w-11 place-items-center rounded-full', voteTone(value))}>
              <HandGlyph n={value} size={30} />
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <div role="radiogroup" aria-label={'Dedos de ' + p.name} className="mt-2.5 grid grid-cols-6 gap-1.5">
        {[0, 1, 2, 3, 4, 5].map(v => (
          <button key={v} role="radio" aria-checked={value === v} aria-label={`${v} dedos: ${FIVE_LABELS[v]}`} onClick={() => onVote(value === v ? null : v)}
            className={cx('h-11 rounded-xl text-[17px] font-bold h-display tabular transition-colors', value === v ? voteTone(v) : v <= 2 ? 'bg-carbon-200 text-[#F29A9D] hover:bg-carbon-300' : 'bg-carbon-200 text-paper hover:bg-carbon-300')}>{v}</button>
        ))}
      </div>
    </div>
  );
}

function Countdown({ onDone }: { onDone: () => void }) {
  const [n, setN] = useState(3);
  useEffect(() => {
    if (n === 0) { const t = setTimeout(onDone, 650); return () => clearTimeout(t); }
    const t = setTimeout(() => setN(n - 1), 700);
    return () => clearTimeout(t);
  }, [n]);
  return (
    <div className="grid place-items-center py-10" aria-live="assertive">
      <AnimatePresence mode="wait">
        <motion.div key={n} initial={{ scale: .4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 1.6, opacity: 0 }} transition={{ duration: .3 }} className="h-display text-[96px] font-bold leading-none">
          {n > 0 ? n : <span className="flex items-center gap-3 text-[56px]"><Hand size={56} /> ¡Manos!</span>}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function ObjectionTimer({ label }: { label: string }) {
  const [start, setStart] = useState<number | null>(null);
  const now = useNow(start != null, 250);
  const left = start ? Math.max(0, OBJECTION_MS - (now - start)) : OBJECTION_MS;
  return (
    <button onClick={() => setStart(start ? null : Date.now())} className={cx('inline-flex min-h-[40px] items-center gap-2 rounded-full px-3.5 text-[14px] font-semibold', start && left === 0 ? 'bg-rojo text-carbon' : 'bg-carbon-200 text-paper hover:bg-carbon-300')} aria-label={`Minuto de ${label}`}>
      <Timer size={16} /> {start ? (left === 0 ? 'Terminó el minuto' : formatClock(left)) : 'Empezar su minuto'}
    </button>
  );
}

function outcomeLabel(d: Decision) {
  return d.outcome === 'acuerdo' ? 'Hay acuerdo' : d.outcome === 'decision-lider' ? 'Decidió el líder' : d.outcome === 'pendiente' ? 'Quedó como pendiente' : 'En votación';
}

export function DecisionSummary({ s, d, compact }: { s: Session; d: Decision; compact?: boolean }) {
  const last = d.rounds[d.rounds.length - 1];
  return (
    <div className={cx('rounded-2xl border p-4', d.outcome === 'acuerdo' ? 'border-[#24493F] bg-[#13261F]' : d.outcome === 'decision-lider' ? 'border-[#5A3A20] bg-[#2A1C12]' : 'border-carbon-300 bg-carbon-50')}>
      <div className="flex items-center gap-2">
        {d.outcome === 'acuerdo' ? <Check size={18} className="text-verde" /> : d.outcome === 'decision-lider' ? <Gavel size={18} className="text-naranja" /> : <CalendarClock size={18} className="text-mute-1" />}
        <span className="font-semibold">{outcomeLabel(d)}</span>
        <span className="ml-auto text-[13px] text-mute-2">{d.rounds.length === 2 ? 'Dos votaciones' : 'Una votación'}</span>
      </div>
      {!compact && <div className="mt-2 text-[14.5px] text-mute-1">{d.outcome === 'decision-lider' ? d.leaderDecision : d.adjustedProposal || d.proposal}</div>}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {s.participants.map(p => last.votes[p.id] != null && (
          <span key={p.id} className={cx('inline-flex items-center gap-1 rounded-full py-0.5 pl-0.5 pr-2 text-[12.5px] font-semibold', voteTone(last.votes[p.id]))}>
            <span className="grid h-6 w-6 place-items-center rounded-full bg-carbon/15 text-[11px]">{p.initials}</span>{last.votes[p.id]}
          </span>
        ))}
      </div>
      {d.dissent.length > 0 && (
        <div className="mt-3 space-y-1 text-[14px]">
          {d.dissent.map(x => <div key={x.pid}><span className="font-semibold">No estuvo de acuerdo: {s.participants.find(p => p.id === x.pid)?.name}.</span> <span className="text-mute-1">{x.reason}</span></div>)}
        </div>
      )}
    </div>
  );
}

export function FiveFingersSheet() {
  const req = useUI(u => u.five);
  const close = useUI(u => u.closeFive);
  const s = useSession();
  const dispatch = useGame(g => g.dispatch);
  const [decisionId, setDecisionId] = useState<string | null>(null);
  const [phase, setPhase] = useState<'propuesta' | 'cuenta' | 'votos' | 'objecion' | 'bloqueo' | 'pendiente' | 'resultado'>('propuesta');
  const [topic, setTopic] = useState('');
  const [proposal, setProposal] = useState('');
  const [pend, setPend] = useState({ what: '', owner: '', due: '' });
  const now = useNow(phase === 'objecion' || phase === 'bloqueo', 500);

  useEffect(() => {
    if (!req || !s) return;
    setTopic(req.topic); setProposal(req.proposal);
    const open = [...s.decisions].reverse().find(d => d.context === req.context && d.outcome === 'abierta' && req.context !== 'libre');
    if (open) {
      setDecisionId(open.id);
      const lastR = open.rounds[open.rounds.length - 1];
      const ev = evaluateVotes(lastR.votes, s.participants.map(p => p.id));
      setPhase(!ev.complete ? 'votos' : open.rounds.length === 1 ? 'objecion' : 'bloqueo');
      setProposal(open.proposal);
    } else { setDecisionId(null); setPhase('propuesta'); }
    setPend({ what: '', owner: s ? leaderOf(s).name : '', due: '' });
  }, [req]);

  const d = s?.decisions.find(x => x.id === decisionId);
  const pids = s?.participants.map(p => p.id) ?? [];
  const round = d ? d.rounds[d.rounds.length - 1] : undefined;
  const ev = round ? evaluateVotes(round.votes, pids) : undefined;
  const leader = s ? leaderOf(s) : undefined;
  const unblockLeft = d?.unblockStartedAt ? UNBLOCK_MAX_MS - (now - d.unblockStartedAt) : UNBLOCK_MAX_MS;

  const blockers = useMemo(() => (ev?.blockers ?? []).map(id => s!.participants.find(p => p.id === id)!).filter(Boolean), [ev?.blockers.join(','), s]);

  if (!s || !req) return <Sheet open={false} onClose={close}>{null}</Sheet>;

  const begin = () => {
    const id = 'd' + uid();
    dispatch({ type: 'decision/start', id, context: req.context, topic: topic.trim() || 'Acuerdo', proposal: proposal.trim(), now: Date.now() });
    setDecisionId(id);
    setPhase('cuenta');
  };

  const register = () => {
    if (!d || !ev?.complete) return;
    if (ev.approved) {
      dispatch({ type: 'decision/close', id: d.id, outcome: 'acuerdo', now: Date.now() });
      setPhase('resultado');
      req.onClosed?.('acuerdo');
    } else if (d.rounds.length === 1) {
      if (!d.unblockStartedAt) dispatch({ type: 'decision/update', id: d.id, patch: { unblockStartedAt: Date.now(), adjustedProposal: d.adjustedProposal || d.proposal } });
      setPhase('objecion');
    } else {
      dispatch({ type: 'decision/dissent', id: d.id, dissent: ev.blockers.map(pid => ({ pid, reason: d.dissent.find(x => x.pid === pid)?.reason || d.objections.find(o => o.pid === pid)?.change || '' })) });
      if (!d.leaderDecision) dispatch({ type: 'decision/update', id: d.id, patch: { leaderDecision: d.adjustedProposal || d.proposal } });
      setPhase('bloqueo');
    }
  };

  const toLeader = () => {
    if (!d || !ev) return;
    const ids = ev.blockers.length ? ev.blockers : d.objections.map(o => o.pid);
    dispatch({ type: 'decision/dissent', id: d.id, dissent: ids.map(pid => ({ pid, reason: d.objections.find(o => o.pid === pid)?.change || '' })) });
    if (!d.leaderDecision) dispatch({ type: 'decision/update', id: d.id, patch: { leaderDecision: d.adjustedProposal || d.proposal } });
    setPhase('bloqueo');
  };

  const leaderDecide = () => {
    if (!d) return;
    dispatch({ type: 'decision/close', id: d.id, outcome: 'decision-lider', now: Date.now() });
    setPhase('resultado');
    req.onClosed?.('decision-lider');
  };

  const savePending = () => {
    if (!d || !pend.what.trim()) return;
    const pid = 'p' + uid();
    dispatch({ type: 'pending/add', pending: { id: pid, what: pend.what.trim(), owner: pend.owner.trim(), due: pend.due, step: s.activeStep, createdAt: Date.now(), decisionId: d.id } });
    dispatch({ type: 'decision/close', id: d.id, outcome: 'pendiente', now: Date.now(), pendingId: pid });
    toast('Pendiente anotado en la ficha de juego.', 'ok');
    setPhase('resultado');
    req.onClosed?.('pendiente');
  };

  const footer = (() => {
    switch (phase) {
      case 'propuesta': return <Button variant="primary" block size="lg" icon={<Hand size={20} />} onClick={begin} disabled={!proposal.trim()}>Contar hasta tres</Button>;
      case 'votos': return (
        <div className="flex flex-col gap-2 sm:flex-row-reverse">
          <Button variant="primary" block size="lg" disabled={!ev?.complete} onClick={register}>{ev?.complete ? 'Registrar la votación' : `Faltan ${pids.length - Object.keys(round?.votes ?? {}).length} votos`}</Button>
        </div>
      );
      case 'objecion': return (
        <div className="flex flex-col gap-2 sm:flex-row-reverse">
          <Button variant="primary" block size="lg" icon={<RotateCcw size={18} />} onClick={() => { dispatch({ type: 'decision/newRound', id: d!.id, now: Date.now() }); setPhase('cuenta'); }}>Votar otra vez</Button>
          <Button variant="secondary" block onClick={() => setPhase('pendiente')} icon={<CalendarClock size={18} />}>Falta información</Button>
        </div>
      );
      case 'bloqueo': return (
        <div className="flex flex-col gap-2 sm:flex-row-reverse">
          <Button variant="primary" block size="lg" icon={<Gavel size={18} />} disabled={!d?.leaderDecision.trim()} onClick={leaderDecide}>Registrar la decisión</Button>
          <Button variant="secondary" block onClick={() => setPhase('pendiente')} icon={<CalendarClock size={18} />}>Falta información</Button>
        </div>
      );
      case 'pendiente': return <Button variant="primary" block size="lg" disabled={!pend.what.trim()} onClick={savePending}>Anotar el pendiente</Button>;
      case 'resultado': return <Button variant="primary" block size="lg" onClick={close}>Listo</Button>;
      default: return null;
    }
  })();

  return (
    <Sheet open={!!req} onClose={close} title={<span className="flex items-center gap-2"><Hand size={22} /> Cinco dedos</span>} subtitle={topic} footer={footer}>
      {phase === 'propuesta' && (
        <div className="space-y-4">
          <p className="text-[15px] text-mute-1">A la cuenta de tres, cada persona muestra de 0 a 5 dedos. Si todos muestran 3 o más, hay acuerdo.</p>
          <Scale />
          {req.context === 'libre' && <TextInput value={topic} onChange={setTopic} placeholder="¿Sobre qué es el acuerdo?" aria-label="Tema del acuerdo" />}
          <div>
            <Eyebrow className="mb-1.5">Lo que se vota</Eyebrow>
            <TextArea value={proposal} onChange={setProposal} rows={4} placeholder="Escriban el acuerdo en una frase." aria-label="Propuesta" />
          </div>
          {s.decisions.filter(x => x.context === req.context && x.outcome !== 'abierta').slice(-1).map(x => (
            <div key={x.id}><Eyebrow className="mb-1.5">Última votación de este acuerdo</Eyebrow><DecisionSummary s={s} d={x} /></div>
          ))}
        </div>
      )}
      {phase === 'cuenta' && <Countdown onDone={() => setPhase('votos')} />}
      {phase === 'votos' && d && round && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <Eyebrow>{d.rounds.length === 2 ? 'Segunda votación' : 'Votación'} · {Object.keys(round.votes).length} de {pids.length}</Eyebrow>
            {d.rounds.length === 2 && <Pill tone="warn">Propuesta ajustada</Pill>}
          </div>
          {d.rounds.length === 2 && <p className="rounded-xl bg-carbon-50 p-3 text-[14.5px] text-mute-1">{d.adjustedProposal || d.proposal}</p>}
          {s.participants.map(p => <VoteRow key={p.id} s={s} pid={p.id} value={round.votes[p.id]} onVote={v => dispatch({ type: 'decision/vote', id: d.id, pid: p.id, value: v })} />)}
          <p className="text-[13px] text-mute-2">Registren lo que cada persona mostró con la mano. No es una evaluación de nadie: sirve para ver si alguien quedó bloqueado.</p>
        </div>
      )}
      {phase === 'objecion' && d && (
        <div className="space-y-4">
          <UnblockClock left={unblockLeft} onLeader={toLeader} />
          <p className="text-[15px]">{blockers.length === 1 ? `${blockers[0].name} no puede avanzar así.` : `${blockers.map(b => b.name).join(' y ')} no pueden avanzar así.`} Cada persona que votó 2 o menos tiene 1 minuto para decir qué cambio la llevaría a 3.</p>
          {blockers.map(b => (
            <div key={b.id} className="rounded-2xl border border-carbon-300 bg-carbon-50 p-3">
              <div className="mb-2 flex flex-wrap items-center gap-2"><Avatar p={b} s={s} size={32} /><span className="font-semibold">{b.name}</span><span className="ml-auto"><ObjectionTimer label={b.name} /></span></div>
              <TextArea value={d.objections.find(o => o.pid === b.id)?.change ?? ''} onChange={v => dispatch({ type: 'decision/objection', id: d.id, pid: b.id, change: v })} rows={2} placeholder="¿Qué cambio te llevaría a 3?" aria-label={'Cambio que propone ' + b.name} />
            </div>
          ))}
          <div>
            <Eyebrow className="mb-1.5">El equipo decide si lo incorpora</Eyebrow>
            <TextArea value={d.adjustedProposal} onChange={v => dispatch({ type: 'decision/update', id: d.id, patch: { adjustedProposal: v } })} rows={3} aria-label="Propuesta ajustada" />
          </div>
        </div>
      )}
      {phase === 'bloqueo' && d && (
        <div className="space-y-4">
          <UnblockClock left={unblockLeft} />
          <div className="flex items-start gap-3 rounded-2xl border border-[#5A3A20] bg-[#2A1C12] p-3.5 text-[15px]"><Gavel size={20} className="mt-0.5 shrink-0 text-naranja" /><span>Sigue trabado: decide {leader?.name ?? 'el líder'}, que tiene la última palabra. La decisión y el desacuerdo quedan escritos en la ficha de juego.</span></div>
          <div><Eyebrow className="mb-1.5">Decisión del líder</Eyebrow><TextArea value={d.leaderDecision} onChange={v => dispatch({ type: 'decision/update', id: d.id, patch: { leaderDecision: v } })} rows={3} aria-label="Decisión del líder" /></div>
          <div className="space-y-3">
            <Eyebrow>Quién no estuvo de acuerdo y por qué</Eyebrow>
            {d.dissent.map((x, i) => {
              const p = s.participants.find(y => y.id === x.pid)!;
              return (
                <div key={x.pid} className="flex items-start gap-2.5">
                  <Avatar p={p} s={s} size={32} className="mt-2" />
                  <TextArea value={x.reason} rows={2} onChange={v => dispatch({ type: 'decision/dissent', id: d.id, dissent: d.dissent.map((y, j) => (j === i ? { ...y, reason: v } : y)) })} placeholder={`Por qué ${p.name} no estuvo de acuerdo, en una línea`} aria-label={'Motivo de ' + p.name} />
                </div>
              );
            })}
          </div>
        </div>
      )}
      {phase === 'pendiente' && (
        <div className="space-y-4">
          <p className="text-[15px] text-mute-1">Si lo que falta es información y no una opinión, como un presupuesto sin aprobar, se anota como pendiente con responsable y fecha.</p>
          <TextArea value={pend.what} onChange={v => setPend({ ...pend, what: v })} rows={2} placeholder="¿Qué falta decidir?" aria-label="Qué falta decidir" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <TextInput value={pend.owner} onChange={v => setPend({ ...pend, owner: v })} placeholder="¿Quién decide?" aria-label="Quién decide" list="ff-people" />
            <input type="date" className="field" value={pend.due} onChange={e => setPend({ ...pend, due: e.target.value })} aria-label="Para cuándo" />
          </div>
          <datalist id="ff-people">{s.participants.map(p => <option key={p.id} value={p.name} />)}</datalist>
        </div>
      )}
      {phase === 'resultado' && d && (
        <motion.div initial={{ scale: .96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', damping: 20, stiffness: 260 }} className="space-y-4">
          <div className="flex flex-col items-center py-3 text-center">
            <motion.span initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', damping: 12, stiffness: 220, delay: .05 }}
              className={cx('grid h-20 w-20 place-items-center rounded-full', d.outcome === 'acuerdo' ? 'bg-verde text-carbon' : d.outcome === 'decision-lider' ? 'bg-naranja text-carbon' : 'bg-carbon-300 text-paper')}>
              {d.outcome === 'acuerdo' ? <Check size={40} strokeWidth={3} /> : d.outcome === 'decision-lider' ? <Gavel size={34} /> : <CalendarClock size={34} />}
            </motion.span>
            <div className="h-display mt-3 text-[26px] font-bold">{outcomeLabel(d)}</div>
            <div className="mt-1 text-[15px] text-mute-1">{d.outcome === 'acuerdo' ? 'Un acuerdo no necesita ser perfecto para permitirnos avanzar.' : d.outcome === 'decision-lider' ? 'El desacuerdo queda a la vista sin frenar la partida.' : 'Queda en la lista de pendientes de la ficha de juego.'}</div>
          </div>
          <DecisionSummary s={s} d={d} />
        </motion.div>
      )}
    </Sheet>
  );
}

function UnblockClock({ left, onLeader }: { left: number; onLeader?: () => void }) {
  const over = left <= 0;
  return (
    <div className={cx('flex flex-wrap items-center gap-2 rounded-2xl p-3', over ? 'bg-[#3A2616] text-[#F2B27A]' : 'bg-carbon-50 text-mute-1')}>
      {over ? <AlertTriangle size={18} /> : <Timer size={18} />}
      <span className="text-[14px] font-semibold">{over ? 'Pasaron los 5 minutos del desbloqueo.' : `Desbloqueo: quedan ${formatClock(left)} de 5:00`}</span>
      {onLeader && <button onClick={onLeader} className="ml-auto min-h-[40px] rounded-full px-3 text-[14px] font-semibold underline underline-offset-4 hover:text-paper">Que decida el líder</button>}
    </div>
  );
}

export function Scale() {
  return (
    <div className="grid grid-cols-3 gap-2 text-center text-[13px]">
      <div className="rounded-xl bg-[#2A1616] p-2.5 text-[#F29A9D]"><div className="h-display text-[20px] font-bold">0–2</div>Así no puedo avanzar</div>
      <div className="rounded-xl bg-carbon-200 p-2.5"><div className="h-display text-[20px] font-bold">3</div>Puedo trabajar con esto</div>
      <div className="rounded-xl bg-[#13261F] p-2.5 text-[#7FD4AE]"><div className="h-display text-[20px] font-bold">5</div>Estoy completamente de acuerdo</div>
    </div>
  );
}

/** Estado de cierre de un contexto: el último resultado registrado. */
export function useDecisionFor(s: Session | undefined, context: string) {
  if (!s) return undefined;
  return [...s.decisions].reverse().find(d => d.context === context && d.outcome !== 'abierta');
}

export function CloseWithFive({ s, context, topic, proposal, disabled, label = 'Cerrar con Cinco dedos' }: { s: Session; context: Decision['context']; topic: string; proposal: string; disabled?: boolean; label?: string }) {
  const open = useUI(u => u.openFive);
  const d = useDecisionFor(s, context);
  if (!d) return <Button variant="primary" icon={<Hand size={18} />} disabled={disabled} onClick={() => open({ context, topic, proposal })}>{label}</Button>;
  const last = d.rounds[d.rounds.length - 1];
  return (
    <div className={cx('rounded-2xl border p-2.5', d.outcome === 'acuerdo' ? 'border-[#24493F] bg-[#13261F]' : d.outcome === 'decision-lider' ? 'border-[#5A3A20] bg-[#2A1C12]' : 'border-carbon-300 bg-carbon-50')}>
      <div className="flex flex-wrap items-center gap-2">
        {d.outcome === 'acuerdo' ? <Check size={17} className="text-verde" /> : d.outcome === 'decision-lider' ? <Gavel size={17} className="text-naranja" /> : <CalendarClock size={17} className="text-mute-1" />}
        <span className="text-[14px] font-semibold">{outcomeLabel(d)}</span>
        <span className="flex flex-wrap gap-1">
          {s.participants.map(p => last.votes[p.id] != null && <span key={p.id} title={p.name} className={cx('rounded-full px-1.5 py-0.5 text-[11px] font-bold', voteTone(last.votes[p.id]))}>{p.initials} {last.votes[p.id]}</span>)}
        </span>
        <button onClick={() => open({ context, topic, proposal })} disabled={disabled} className="hit ml-auto inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-2.5 text-[13px] font-semibold text-mute-1 hover:bg-carbon-200 hover:text-paper disabled:opacity-40"><Hand size={14} /> Votar de nuevo</button>
      </div>
      {d.dissent.length > 0 && <div className="mt-1.5 px-1 text-[13px] text-mute-1">No estuvo de acuerdo: {d.dissent.map(x => s.participants.find(p => p.id === x.pid)?.name).join(', ')}.</div>}
    </div>
  );
}

// Nombre del brief: FiveFingers
export const FiveFingers = FiveFingersSheet;
