import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { GUIDES } from '../../domain/catalog';
import { leaderOf } from '../../domain/rules';
import { useGame } from '../../store/game';
import { useUI } from '../../store/ui';
import { GuideCard } from '../../ui/cards';
import { Avatar, cx, Eyebrow } from '../../ui/kit';
import type { StepProps } from '../GameSession';

const PROMPTS = [
  { key: 'context' as const, title: 'Contexto', text: '¿Por qué este proyecto y por qué ahora? ¿Qué pasó antes?' },
  { key: 'constraints' as const, title: 'Restricciones', text: 'Plazos, presupuesto, recursos y lo que no se puede cambiar.' },
  { key: 'purpose' as const, title: 'Propósito', text: '¿Qué queremos que pase gracias a este proyecto?' }
];

export function Step0({ s }: StepProps) {
  const dispatch = useGame(g => g.dispatch);
  const zoom = useUI(u => u.set);
  const leader = leaderOf(s);
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,.95fr)] lg:gap-12">
      <div>
        <motion.blockquote initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .1 }} className="h-display text-[26px] font-bold leading-tight balance sm:text-[32px]">
          «Antes de empezar a trabajar, pongámonos de acuerdo».
        </motion.blockquote>
        <p className="mt-3 max-w-[60ch] text-[15.5px] text-mute-1">{leader.name} presenta el proyecto. Es una conversación, no un formulario: marquen cada tema cuando ya se haya dicho.</p>
        <div className="mt-6 space-y-3">
          {PROMPTS.map((p, i) => {
            const on = s.opening[p.key];
            return (
              <motion.button key={p.key} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .15 + i * .07 }}
                onClick={() => dispatch({ type: 'opening/toggle', key: p.key })} aria-pressed={on}
                className={cx('flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-colors', on ? 'border-[#24493F] bg-[#13261F]' : 'border-carbon-300 bg-carbon-100 hover:border-carbon-500')}>
                <span className={cx('mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 transition-colors', on ? 'border-verde bg-verde text-carbon' : 'border-carbon-500')}>{on && <Check size={18} strokeWidth={3} />}</span>
                <span><span className="h-display block text-[19px] font-bold">{p.title}</span><span className="mt-0.5 block text-[15px] text-mute-1">{p.text}</span></span>
              </motion.button>
            );
          })}
        </div>
        <div className="mt-8">
          <Eyebrow className="mb-3">Juegan {s.participants.length} personas</Eyebrow>
          <div className="flex flex-wrap gap-2">
            {s.participants.map(p => (
              <span key={p.id} className="inline-flex items-center gap-2 rounded-full bg-carbon-100 py-1 pl-1 pr-3.5 text-[14px] font-semibold"><Avatar p={p} s={s} size={30} showCharacter={false} />{p.name}{p.id === leader.id && <span className="text-mute-2">· líder</span>}</span>
            ))}
          </div>
        </div>
      </div>
      <div>
        <Eyebrow className="mb-3">Las cartas guía, en fila sobre la mesa</Eyebrow>
        <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-3 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0">
          {GUIDES.slice(0, 7).map((g, i) => (
            <motion.button key={g.code} initial={{ opacity: 0, y: 30, rotate: -4 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ delay: .2 + i * .06, type: 'spring', damping: 18, stiffness: 200 }}
              className="w-[96px] shrink-0 lg:w-auto" onClick={() => zoom({ zoom: { code: g.code } })} aria-label={`Ver ${g.code}: ${g.title}`}>
              <GuideCard code={g.code} />
            </motion.button>
          ))}
          <motion.button initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .7 }} className="w-[96px] shrink-0 lg:w-auto" onClick={() => zoom({ zoom: { code: 'G8', note: 'La carta Cinco dedos queda sobre la mesa y se usa en cualquier paso.' } })} aria-label="Ver la carta Cinco dedos">
            <GuideCard code="G8" />
          </motion.button>
        </div>
        <p className="mt-2 text-[14px] text-mute-2">La carta Cinco dedos queda a mano durante toda la partida: está en la barra de abajo.</p>
        <div className="mt-6 rounded-2xl border border-carbon-300 bg-carbon-100 p-4 text-[14.5px] text-mute-1">
          <b className="text-paper">Quién escribe.</b> {leader.name} completa la ficha de juego hasta el paso 5. Desde ahí la completa quien tome la función de registrar, el Cronista (R15).
        </div>
      </div>
    </div>
  );
}
