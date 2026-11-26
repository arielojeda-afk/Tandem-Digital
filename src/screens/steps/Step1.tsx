import { AnimatePresence, motion } from 'framer-motion';
import { RotateCw } from 'lucide-react';
import { OBJECTIVES } from '../../domain/catalog';
import { useGame } from '../../store/game';
import { ObjectiveCard } from '../../ui/cards';
import { CloseWithFive } from '../../ui/FiveFingers';
import { Button, cx, Eyebrow, TextArea } from '../../ui/kit';
import type { StepProps } from '../GameSession';

export function Step1({ s }: StepProps) {
  const dispatch = useGame(g => g.dispatch);
  const revealed = s.objective.revealed;
  const allDone = OBJECTIVES.every(o => s.objective[o.code].trim());
  const synthesis = OBJECTIVES.map(o => `${o.label}: ${s.objective[o.code].trim() || '—'}`).join('\n');
  return (
    <div>
      <p className="mb-6 max-w-[62ch] text-[15.5px] text-mute-1">Respondan en voz alta, en este orden. Empezar por la necesidad evita objetivos que describen tareas. Una frase por carta, construida entre todos.</p>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-6">
        {OBJECTIVES.map((o, i) => {
          const isRevealed = i < revealed;
          const isNext = i === revealed;
          return (
            <div key={o.code} className={cx('flex flex-col items-center md:items-stretch', !isRevealed && !isNext && 'opacity-60')}>
              <div className="w-[min(190px,52vw)] md:w-full md:max-w-[240px] md:self-center">
                <ObjectiveCard code={o.code} flipped={!isRevealed} />
              </div>
              <div className="mt-4 w-full">
                <AnimatePresence mode="wait">
                  {isRevealed ? (
                    <motion.div key="field" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .25 }}>
                      <label className="mb-1.5 block text-[14px] font-semibold" htmlFor={'obj-' + o.code}>{o.code} · {o.label}</label>
                      <TextArea id={'obj-' + o.code} value={s.objective[o.code]} onChange={v => dispatch({ type: 'objective/set', code: o.code, text: v })} rows={3} placeholder="Una frase entre todos" />
                    </motion.div>
                  ) : isNext ? (
                    <motion.div key="next" className="flex justify-center md:justify-start" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      <Button variant={i > 0 && s.objective[OBJECTIVES[i - 1].code].trim() ? 'primary' : 'secondary'} icon={<RotateCw size={17} />} onClick={() => dispatch({ type: 'objective/reveal', count: i + 1 })}>Dar vuelta {o.code}</Button>
                    </motion.div>
                  ) : <p className="text-center text-[14px] text-mute-2 md:text-left">Se revela después de {OBJECTIVES[i - 1].code}.</p>}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
      </div>
      <AnimatePresence>
        {revealed === 3 && (
          <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <div className="rounded-[24px] bg-paper p-5 text-carbon shadow-lift sm:p-7">
              <Eyebrow className="!text-carbon/50">Síntesis del objetivo compartido</Eyebrow>
              <div className="mt-3 space-y-4">
                {OBJECTIVES.map(o => (
                  <div key={o.code}>
                    <div className="text-[12.5px] font-bold uppercase tracking-wide text-carbon/50">{o.label}</div>
                    <div className={cx('h-display text-[20px] font-semibold leading-snug sm:text-[22px]', !s.objective[o.code].trim() && 'text-carbon/30')}>{s.objective[o.code].trim() || 'Falta esta frase'}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="self-start rounded-[24px] border border-carbon-300 bg-carbon-100 p-5">
              <h3 className="h-display text-[19px] font-bold">Cierren el objetivo</h3>
              <p className="mb-4 mt-1 text-[14.5px] text-mute-1">Cada acuerdo se cierra con un chequeo de cinco dedos.</p>
              <CloseWithFive s={s} context="objetivo" topic="Objetivo compartido" proposal={synthesis} disabled={!allDone} />
              {!allDone && <p className="mt-2 text-[13px] text-mute-2">Completen las tres frases para votar.</p>}
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
