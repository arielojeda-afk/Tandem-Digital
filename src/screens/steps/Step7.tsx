// Paso 7: compromisos, lectura de la ficha, no negociables de memoria, último Cinco dedos y firmas.
import { motion } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight, Eraser, Eye, PenLine, RotateCw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { NN_BY_CODE } from '../../domain/catalog';
import { leaderOf } from '../../domain/rules';
import type { Dedication, Participant, Session } from '../../domain/types';
import { useGame } from '../../store/game';
import { NNFace, TandemBack, CardShell } from '../../ui/cards';
import { FichaJuego } from '../../ui/Ficha';
import { CloseWithFive } from '../../ui/FiveFingers';
import { Avatar, Button, cx, Eyebrow, Pill, Segmented, Sheet, TextArea, TextInput } from '../../ui/kit';
import type { StepProps } from '../GameSession';

export function Step7({ s, sub, setSub }: StepProps) {
  return (
    <div>
      {sub === 0 && <Commitments s={s} />}
      {sub === 1 && <Reading s={s} onDone={() => setSub(2)} />}
      {sub === 2 && <Recall s={s} />}
      {sub === 3 && <FinalFive s={s} />}
      {sub === 4 && <Signatures s={s} />}
    </div>
  );
}

const complete = (s: Session, pid: string) => { const c = s.commitments[pid]; return !!c && !!c.action.trim() && !!c.date && !!c.criterion.trim(); };

function Commitments({ s }: { s: Session }) {
  const [idx, setIdx] = useState(() => Math.max(0, s.participants.findIndex(p => !complete(s, p.id))));
  const p = s.participants[Math.min(idx, s.participants.length - 1)];
  const done = s.participants.filter(x => complete(s, x.id)).length;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <Pill tone={done === s.participants.length ? 'ok' : 'dark'}>{done} de {s.participants.length} compromisos</Pill>
        <span className="text-[14px] text-mute-2">Cada persona escribe su compromiso: acción, fecha y cómo sabremos que se cumplió.</span>
      </div>
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0" role="tablist" aria-label="Personas">
        {s.participants.map((x, i) => (
          <button key={x.id} role="tab" aria-selected={i === idx} onClick={() => setIdx(i)}
            className={cx('inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-full py-1 pl-1 pr-3.5 text-[14px] font-semibold', i === idx ? 'bg-paper text-carbon' : 'bg-carbon-100 text-mute-1 hover:text-paper')}>
            <Avatar p={x} s={s} size={38} />{x.name.split(' ')[0]}{complete(s, x.id) && <Check size={16} className={i === idx ? 'text-verde-ink' : 'text-verde'} strokeWidth={3} />}
          </button>
        ))}
      </div>
      <motion.div key={p.id} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .22 }}>
        <CommitmentForm s={s} p={p} />
      </motion.div>
      <div className="flex items-center justify-between">
        <Button variant="ghost" icon={<ChevronLeft size={18} />} disabled={idx === 0} onClick={() => setIdx(idx - 1)}>Anterior</Button>
        <Button variant="quiet" iconRight={<ChevronRight size={18} />} disabled={idx >= s.participants.length - 1} onClick={() => setIdx(idx + 1)}>Siguiente persona</Button>
      </div>
    </div>
  );
}

export function CommitmentForm({ s, p }: { s: Session; p: Participant }) {
  const dispatch = useGame(g => g.dispatch);
  const c = s.commitments[p.id];
  const set = (patch: Partial<typeof c>) => dispatch({ type: 'commitment/set', pid: p.id, patch });
  return (
    <div className="grid grid-cols-1 gap-5 rounded-[24px] border border-carbon-300 bg-carbon-100 p-4 sm:p-6 lg:grid-cols-2">
      <div className="space-y-4 lg:col-span-2">
        <div className="flex items-center gap-3"><Avatar p={p} s={s} size={48} /><div><div className="h-display text-[21px] font-bold">{p.name}</div><div className="text-[13.5px] text-mute-2">Su compromiso queda en su ficha individual.</div></div></div>
      </div>
      <div className="space-y-4">
        <Eyebrow>Compromiso</Eyebrow>
        <Lbl id={'ca' + p.id} t="Acción concreta"><TextArea id={'ca' + p.id} value={c.action} onChange={v => set({ action: v })} rows={2} placeholder="¿Qué vas a hacer?" /></Lbl>
        <Lbl id={'cd' + p.id} t="Fecha"><input id={'cd' + p.id} type="date" className="field" value={c.date} onChange={e => set({ date: e.target.value })} /></Lbl>
        <Lbl id={'cc' + p.id} t="¿Cómo sabremos que se cumplió?"><TextArea id={'cc' + p.id} value={c.criterion} onChange={v => set({ criterion: v })} rows={2} placeholder="Una señal que se pueda ver" /></Lbl>
      </div>
      <div className="space-y-4">
        <Eyebrow>Alcance</Eyebrow>
        <div>
          <div className="mb-1.5 text-[14px] font-semibold">Dedicación</div>
          <Segmented label={'Dedicación de ' + p.name} value={(c.dedication || 'media') as Exclude<Dedication, ''>} onChange={v => set({ dedication: v })} options={[{ value: 'baja', label: 'Baja' }, { value: 'media', label: 'Media' }, { value: 'alta', label: 'Alta' }]} />
          {!c.dedication && <span className="ml-2 text-[12.5px] text-mute-2">sin marcar</span>}
        </div>
        <Lbl id={'cs' + p.id} t="¿Qué puedo decidir solo?"><TextArea id={'cs' + p.id} value={c.canDecide} onChange={v => set({ canDecide: v })} rows={2} /></Lbl>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Lbl id={'cn' + p.id} t="¿Qué necesito?"><TextArea id={'cn' + p.id} value={c.needs} onChange={v => set({ needs: v })} rows={2} /></Lbl>
          <Lbl id={'cf' + p.id} t="¿De quién?"><TextInput id={'cf' + p.id} value={c.needsFrom} onChange={v => set({ needsFrom: v })} list="c-people" placeholder="Persona o área" /></Lbl>
        </div>
        <Lbl id={'cp' + p.id} t="Prenda"><TextInput id={'cp' + p.id} value={s.prendas[p.id] ?? ''} onChange={v => dispatch({ type: 'prenda/set', pid: p.id, text: v })} placeholder="Qué hago si rompo un no negociable" /></Lbl>
      </div>
      <datalist id="c-people">{s.participants.filter(x => x.id !== p.id).map(x => <option key={x.id} value={x.name} />)}</datalist>
    </div>
  );
}

const Lbl = ({ id, t, children }: { id: string; t: string; children: React.ReactNode }) => (
  <div><label htmlFor={id} className="mb-1.5 block text-[14px] font-semibold">{t}</label>{children}</div>
);

function Reading({ s, onDone }: { s: Session; onDone: () => void }) {
  const dispatch = useGame(g => g.dispatch);
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-carbon-100 p-4">
        <Eye size={20} />
        <span className="min-w-0 flex-1 text-[15px]"><b>{leaderOf(s).name}</b> lee la ficha de juego en voz alta. Los no negociables siguen tapados: el equipo los va a decir de memoria.</span>
      </div>
      <FichaJuego s={s} hideNN />
      <Button variant={s.readDone ? 'quiet' : 'primary'} size="lg" icon={<Check size={18} />} onClick={() => { dispatch({ type: 'read/done', value: true }); onDone(); }}>{s.readDone ? 'La ficha ya se leyó' : 'Terminamos la lectura'}</Button>
    </div>
  );
}

function Recall({ s }: { s: Session }) {
  const dispatch = useGame(g => g.dispatch);
  const [shown, setShown] = useState(s.nnRecall !== 'pendiente');
  return (
    <div className="space-y-6">
      <div className="max-w-[60ch]">
        <h3 className="h-display text-[24px] font-bold">Antes de firmar: los 3 no negociables, de memoria</h3>
        <p className="mt-1 text-[15.5px] text-mute-1">Cada persona los dice en voz alta, sin mirar. Después los dan vuelta.</p>
      </div>
      <div className="grid max-w-[640px] grid-cols-3 gap-3 sm:gap-4">
        {s.nonNegotiables.map((c, i) => (
          <motion.div key={c} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * .08 }}>
            <CardShell label={shown ? NN_BY_CODE[c].text : 'No negociable tapado'} state={{ flipped: !shown }} front={<NNFace code={c} />} back={<TandemBack tone="kraft" label="No negociable" />} />
          </motion.div>
        ))}
      </div>
      {!shown ? <Button variant="primary" size="lg" icon={<RotateCw size={18} />} onClick={() => setShown(true)}>Darlas vuelta</Button> : (
        <div className="rounded-2xl border border-carbon-300 bg-carbon-100 p-4">
          <div className="mb-3 font-semibold">¿El equipo los recordó?</div>
          <div className="flex flex-wrap gap-2">
            <Button variant={s.nnRecall === 'si' ? 'primary' : 'secondary'} onClick={() => dispatch({ type: 'recall/set', value: 'si' })}>Sí, los recordamos</Button>
            <Button variant={s.nnRecall === 'con-ayuda' ? 'primary' : 'secondary'} onClick={() => dispatch({ type: 'recall/set', value: 'con-ayuda' })}>Con ayuda</Button>
          </div>
          <p className="mt-2 text-[13px] text-mute-2">Es un dato del equipo para el piloto, no una evaluación de nadie.</p>
        </div>
      )}
    </div>
  );
}

function FinalFive({ s }: { s: Session }) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div>
        <h3 className="h-display text-[24px] font-bold">El último Cinco dedos</h3>
        <p className="mt-1 text-[15.5px] text-mute-1">¿Pueden trabajar con todo lo que quedó en la ficha de juego? Si todos muestran 3 o más, firman.</p>
      </div>
      <div className="self-start rounded-[24px] border border-carbon-300 bg-carbon-100 p-5">
        <CloseWithFive s={s} context="cierre" topic="Cierre de la partida" proposal="Firmamos los acuerdos de esta ficha de juego." label="Votar el cierre" />
      </div>
    </div>
  );
}

function Signatures({ s }: { s: Session }) {
  const [who, setWho] = useState<string | null>(null);
  const dispatch = useGame(g => g.dispatch);
  const signed = s.participants.filter(p => s.signatures[p.id]).length;
  const p = s.participants.find(x => x.id === who);
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <Pill tone={signed === s.participants.length ? 'ok' : 'dark'}>{signed} de {s.participants.length} firmas</Pill>
        <span className="text-[14px] text-mute-2">La partida termina con la firma de los acuerdos.</span>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {s.participants.map(x => {
          const sig = s.signatures[x.id];
          return (
            <motion.div key={x.id} layout className={cx('rounded-[22px] border p-4', sig ? 'border-[#24493F] bg-[#13261F]' : 'border-carbon-300 bg-carbon-100')}>
              <div className="flex items-center gap-3"><Avatar p={x} s={s} size={44} /><div className="min-w-0 flex-1"><div className="truncate font-semibold">{x.name}</div><div className="text-[13px] text-mute-2">{sig ? (sig.kind === 'trazo' ? 'Firmó' : 'Confirmó su conformidad') + ' · ' + new Date(sig.at).toLocaleTimeString('es-PY', { hour: '2-digit', minute: '2-digit' }) : 'Falta su firma'}</div></div></div>
              <div className="mt-3 grid h-[72px] place-items-center rounded-xl bg-paper">
                {sig?.dataUrl ? <motion.img initial={{ opacity: 0 }} animate={{ opacity: 1 }} src={sig.dataUrl} alt={'Firma de ' + x.name} className="max-h-[64px]" /> : sig ? <span className="flex items-center gap-1.5 text-[14px] font-semibold text-verde-ink"><Check size={16} /> Conforme</span> : <span className="text-[13px] text-carbon/40">Sin firmar</span>}
              </div>
              <div className="mt-3 flex gap-2">
                {sig ? <Button size="sm" variant="ghost" onClick={() => dispatch({ type: 'signature/clear', pid: x.id })}>Borrar firma</Button> : <Button size="sm" variant="primary" icon={<PenLine size={16} />} onClick={() => setWho(x.id)}>Firmar</Button>}
              </div>
            </motion.div>
          );
        })}
      </div>
      <p className="text-[13px] text-mute-2">Las firmas registran los acuerdos de la sesión. No son firmas electrónicas certificadas.</p>
      <SignSheet s={s} p={p} onClose={() => setWho(null)} />
    </div>
  );
}

function SignSheet({ s, p, onClose }: { s: Session; p?: Participant; onClose: () => void }) {
  const dispatch = useGame(g => g.dispatch);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [has, setHas] = useState(false);
  const [agree, setAgree] = useState(false);
  useEffect(() => { setHas(false); setAgree(false); }, [p?.id]);
  useEffect(() => {
    if (!p) return;
    const t = setTimeout(() => {
      const c = canvas.current; if (!c) return;
      const r = c.getBoundingClientRect(); const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = r.width * dpr; c.height = r.height * dpr;
      const ctx = c.getContext('2d')!; ctx.scale(dpr, dpr); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#141414'; ctx.lineWidth = 2.6;
      let drawing = false; let last: [number, number] | null = null;
      const pos = (e: PointerEvent): [number, number] => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
      const down = (e: PointerEvent) => { drawing = true; last = pos(e); c.setPointerCapture(e.pointerId); };
      const move = (e: PointerEvent) => { if (!drawing || !last) return; const pt = pos(e); ctx.beginPath(); ctx.moveTo(...last); ctx.lineTo(...pt); ctx.stroke(); last = pt; setHas(true); };
      const up = () => { drawing = false; last = null; };
      c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
      (c as unknown as { _off: () => void })._off = () => { c.removeEventListener('pointerdown', down); c.removeEventListener('pointermove', move); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', up); };
    }, 320);
    return () => { clearTimeout(t); (canvas.current as unknown as { _off?: () => void } | null)?._off?.(); };
  }, [p?.id]);
  const clear = () => { const c = canvas.current; if (!c) return; c.getContext('2d')!.clearRect(0, 0, c.width, c.height); setHas(false); };
  const save = () => {
    const c = canvas.current; if (!c || !p) return;
    const out = document.createElement('canvas'); out.width = 480; out.height = 160;
    out.getContext('2d')!.drawImage(c, 0, 0, 480, 160);
    dispatch({ type: 'signature/set', pid: p.id, signature: { kind: 'trazo', dataUrl: out.toDataURL('image/png'), at: Date.now() } });
    onClose();
  };
  const confirmOnly = () => { if (!p) return; dispatch({ type: 'signature/set', pid: p.id, signature: { kind: 'confirmacion', at: Date.now() } }); onClose(); };
  return (
    <Sheet open={!!p} onClose={onClose} title={p ? `Firma de ${p.name}` : ''} subtitle="Firmá con el dedo o con el mouse. También podés confirmar tu conformidad sin firmar a mano."
      footer={<div className="flex flex-col gap-2 sm:flex-row-reverse"><Button variant="primary" block size="lg" disabled={!has} onClick={save}>Guardar la firma</Button><Button variant="secondary" block disabled={!agree} onClick={confirmOnly}>Confirmar sin firmar</Button></div>}>
      <div className="space-y-4">
        <div className="relative">
          <canvas ref={canvas} className="sign-pad block h-[180px] w-full" aria-label="Espacio para firmar" />
          <div className="pointer-events-none absolute inset-x-6 bottom-10 border-b border-carbon/25" />
          <button onClick={clear} className="absolute right-2 top-2 inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-carbon/10 px-3 text-[13px] font-semibold text-carbon hover:bg-carbon/20"><Eraser size={14} /> Borrar</button>
        </div>
        <label className="flex min-h-[44px] items-start gap-3 rounded-2xl bg-carbon-50 p-3 text-[15px]">
          <input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} className="mt-1 h-5 w-5 accent-[#F4CE46]" />
          <span>Estoy de acuerdo con lo registrado en la ficha de juego de «{s.setup.project}».</span>
        </label>
        <p className="text-[12.5px] text-mute-2">Es un registro de los acuerdos de la sesión, no una firma electrónica certificada.</p>
      </div>
    </Sheet>
  );
}

// Nombre del brief: AgreementSignature
export const AgreementSignature = Signatures;
