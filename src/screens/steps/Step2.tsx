import { AnimatePresence, motion } from 'framer-motion';
import { Check, Cog, Handshake, Landmark, Megaphone, Plus, Users } from 'lucide-react';
import { useState } from 'react';
import { AREAS } from '../../domain/catalog';
import type { AreaEntry, AreaId } from '../../domain/types';
import { useGame } from '../../store/game';
import { CloseWithFive } from '../../ui/FiveFingers';
import { cx, Eyebrow, TextArea, TextInput, useMediaQuery } from '../../ui/kit';
import type { StepProps } from '../GameSession';

const ICONS: Record<AreaId, typeof Cog> = { comercial: Handshake, marketing: Megaphone, operaciones: Cog, finanzas: Landmark, personas: Users, otra: Plus };

export function Step2({ s }: StepProps) {
  const dispatch = useGame(g => g.dispatch);
  const selected = new Set(s.impact.areas.map(a => a.id));
  const proposal = s.impact.areas.map(a => `${a.label || 'Otra área'}: ${a.changes || '—'} (${a.who || '—'})`).join('\n');
  return (
    <div className="space-y-8">
      <section>
        <Eyebrow className="mb-3">¿Qué áreas cambian con el proyecto?</Eyebrow>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {AREAS.map(a => {
            const Icon = ICONS[a.id];
            const on = selected.has(a.id);
            const entry = s.impact.areas.find(x => x.id === a.id);
            const complete = entry && entry.changes.trim() && entry.who.trim();
            return (
              <motion.button key={a.id} whileTap={{ scale: .97 }} onClick={() => dispatch({ type: 'impact/toggle', area: a.id })} aria-pressed={on}
                className={cx('relative flex min-h-[96px] flex-col justify-between rounded-2xl border p-3.5 text-left transition-colors', on ? 'border-paper bg-paper text-carbon' : 'border-carbon-300 bg-carbon-100 hover:border-carbon-500')}>
                <Icon size={24} />
                <span className="h-display text-[17px] font-bold">{a.id === 'otra' && entry?.label ? entry.label : a.label}</span>
                {on && <span className={cx('absolute right-2.5 top-2.5 grid h-6 w-6 place-items-center rounded-full', complete ? 'bg-verde text-carbon' : 'bg-carbon/10')}>{complete ? <Check size={14} strokeWidth={3} /> : <span className="h-1.5 w-1.5 rounded-full bg-carbon/50" />}</span>}
              </motion.button>
            );
          })}
        </div>
        <p className="mt-3 text-[14px] text-mute-2">{s.impact.areas.length === 0 ? 'Marquen una o más áreas.' : `El proyecto toca ${s.impact.areas.length} ${s.impact.areas.length === 1 ? 'área' : 'áreas'}: ${s.impact.areas.map(a => a.label || 'Otra área').join(' · ')}.`}</p>
      </section>
      <AnimatePresence>
        {s.impact.areas.length > 0 && (
          <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
            <Eyebrow>Para cada área</Eyebrow>
            {s.impact.areas.map(a => <AreaCard key={a.id} a={a} />)}
          </motion.section>
        )}
      </AnimatePresence>
      {s.impact.areas.length > 0 && (
        <section className="max-w-xl rounded-[24px] border border-carbon-300 bg-carbon-100 p-5">
          <h3 className="h-display text-[19px] font-bold">Cierren el impacto</h3>
          <p className="mb-4 mt-1 text-[14.5px] text-mute-1">Un chequeo de cinco dedos sobre las áreas y quién participa.</p>
          <CloseWithFive s={s} context="impacto" topic="Impacto del proyecto" proposal={proposal} />
        </section>
      )}
    </div>
  );
}

function AreaCard({ a }: { a: AreaEntry }) {
  const dispatch = useGame(g => g.dispatch);
  const wide = useMediaQuery('(min-width: 768px)');
  const [q, setQ] = useState<0 | 1>(a.changes.trim() ? 1 : 0);
  const Icon = ICONS[a.id];
  const field = (which: 'changes' | 'who') => (
    <div key={which}>
      <label className="mb-1.5 block text-[14px] font-semibold" htmlFor={a.id + which}>{which === 'changes' ? '¿Qué cambia cuando el proyecto termine?' : '¿Quién de esa área tiene que participar o enterarse?'}</label>
      <TextArea id={a.id + which} value={a[which]} rows={2} onChange={v => dispatch({ type: 'impact/field', area: a.id, field: which, text: v })} placeholder={which === 'changes' ? 'En una frase' : 'Nombre o rol'} />
    </div>
  );
  return (
    <motion.div layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-[20px] border border-carbon-300 bg-carbon-100 p-4">
      <div className="mb-3 flex items-center gap-2.5">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-paper text-carbon"><Icon size={19} /></span>
        {a.id === 'otra'
          ? <TextInput value={a.label} onChange={v => dispatch({ type: 'impact/field', area: 'otra', field: 'label', text: v })} placeholder="¿Qué área?" aria-label="Nombre de la otra área" className="!py-2" />
          : <span className="h-display text-[18px] font-bold">{a.label}</span>}
      </div>
      {wide ? <div className="grid grid-cols-2 gap-4">{field('changes')}{field('who')}</div> : (
        <div>
          <div className="mb-3 flex gap-1.5" role="tablist" aria-label={'Preguntas de ' + (a.label || 'otra área')}>
            {(['Qué cambia', 'Quién participa'] as const).map((l, i) => (
              <button key={l} role="tab" aria-selected={q === i} onClick={() => setQ(i as 0 | 1)} className={cx('min-h-[36px] rounded-full px-3 text-[13.5px] font-semibold', q === i ? 'bg-paper text-carbon' : 'bg-carbon-200 text-mute-1')}>{i + 1}. {l}</button>
            ))}
          </div>
          {field(q === 0 ? 'changes' : 'who')}
          {q === 0 && <button className="mt-2 min-h-[40px] text-[14px] font-semibold text-mute-1 underline underline-offset-4 hover:text-paper" onClick={() => setQ(1)}>Siguiente pregunta</button>}
        </div>
      )}
    </motion.div>
  );
}
