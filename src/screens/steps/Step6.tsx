// Paso 6: tres no negociables de diez, sin agregar otros, y la prenda de cada persona.
import { AnimatePresence, motion } from 'framer-motion';
import { Maximize2 } from 'lucide-react';
import { NN_BY_CODE, NON_NEGOTIABLES } from '../../domain/catalog';
import type { Session } from '../../domain/types';
import { useGame } from '../../store/game';
import { useUI } from '../../store/ui';
import { NNCard } from '../../ui/cards';
import { dropZone, useDrag } from '../../ui/drag';
import { CloseWithFive } from '../../ui/FiveFingers';
import { Avatar, cx, Eyebrow, Pill, TextInput, toast } from '../../ui/kit';
import type { StepProps } from '../GameSession';

const EXAMPLES = ['Traigo el café de la próxima reunión.', 'Llevo el acta de la próxima reunión.', 'Traigo chipa para todo el equipo.', 'Ordeno el tablero del proyecto el viernes.'];

export function Step6({ s, sub }: StepProps) {
  return (
    <div>
      {sub === 0 && <Choose s={s} />}
      {sub === 1 && <Prendas s={s} />}
      {sub === 2 && <CloseNN s={s} />}
    </div>
  );
}

export function NNSlots({ s, big }: { s: Session; big?: boolean }) {
  const dispatch = useGame(g => g.dispatch);
  return (
    <div className="grid grid-cols-3 gap-2.5 sm:gap-4" {...dropZone('nn-slots', ['nn'])}>
      {[0, 1, 2].map(i => {
        const code = s.nonNegotiables[i];
        return (
          <div key={i} className={cx(big ? '' : 'max-w-[200px]')}>
            <AnimatePresence mode="popLayout">
              {code ? (
                <motion.button key={code} layoutId={'nn-' + code} onClick={() => dispatch({ type: 'nn/toggle', code })} className="block w-full text-left" aria-label={`Quitar ${code}: ${NN_BY_CODE[code].text}`}
                  initial={{ scale: .8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: .8, opacity: 0 }}>
                  <NNCard code={code} />
                </motion.button>
              ) : (
                <motion.div key={'e' + i} className="tcard" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <span className="tcard-slot grid place-items-center border-2 border-dashed border-carbon-400 px-2 text-center"><span><span className="h-display block text-[28px] font-bold text-mute-2">{i + 1}</span><span className="text-[12px] text-mute-2">Elijan una carta</span></span></span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

function NNPick({ code, chosen, full, onToggle }: { code: string; chosen: boolean; full: boolean; onToggle: () => void }) {
  const zoom = useUI(u => u.set);
  const drag = useDrag({ kind: 'nn', disabled: chosen || full, onDrop: z => { if (z === 'nn-slots') onToggle(); } });
  return (
    <div className="relative" onPointerDown={drag.onPointerDown} onClickCapture={drag.onClickCapture}>
      <NNCard as="button" code={code} state={{ selected: chosen, unavailable: full && !chosen }} onClick={onToggle} className="touch-pan-y" />
      <button onClick={() => zoom({ zoom: { code, flipped: true, actions: [{ label: chosen ? 'Quitar de los 3' : 'Elegir esta carta', primary: true, onClick: onToggle, disabled: full && !chosen }] } })}
        className="hit absolute bottom-1.5 right-1.5 grid h-9 w-9 place-items-center rounded-full bg-carbon/80 text-paper backdrop-blur hover:bg-carbon" aria-label={`Ver el dato al dorso de ${code}`}>
        <Maximize2 size={15} />
      </button>
    </div>
  );
}

function Choose({ s }: { s: Session }) {
  const dispatch = useGame(g => g.dispatch);
  const full = s.nonNegotiables.length >= 3;
  const toggle = (code: string) => {
    if (!s.nonNegotiables.includes(code) && full) { toast('Ya eligieron 3. Quiten una para cambiarla.'); return; }
    dispatch({ type: 'nn/toggle', code });
  };
  return (
    <div className="space-y-7">
      <section className="rounded-[28px] border border-carbon-300 bg-carbon-50 p-4 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <h3 className="h-display text-[22px] font-bold">Nuestros 3 no negociables</h3>
          <Pill tone={s.nonNegotiables.length === 3 ? 'ok' : 'dark'}>{s.nonNegotiables.length} de 3</Pill>
        </div>
        <div className="max-w-[640px]"><NNSlots s={s} big /></div>
        <p className="mt-4 text-[14px] text-mute-2">Valen para todas las personas del proyecto, también para el líder. Son 3 para que todo el equipo pueda decirlos de memoria al terminar.</p>
      </section>
      <section>
        <Eyebrow className="mb-3">Las 10 cartas · no se agregan otras</Eyebrow>
        <div className="grid grid-cols-2 gap-3 xs:gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {NON_NEGOTIABLES.map(n => <NNPick key={n.code} code={n.code} chosen={s.nonNegotiables.includes(n.code)} full={full} onToggle={() => toggle(n.code)} />)}
        </div>
        <p className="mt-3 text-[13.5px] text-mute-2">Cada carta trae al dorso el dato de investigación que la justifica.</p>
      </section>
    </div>
  );
}

function Prendas({ s }: { s: Session }) {
  const dispatch = useGame(g => g.dispatch);
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div className="space-y-2.5">
        <Eyebrow className="mb-1">Cada persona escribe su prenda</Eyebrow>
        {s.participants.map((p, i) => (
          <div key={p.id} className="flex items-center gap-3 rounded-2xl bg-carbon-100 p-3">
            <Avatar p={p} s={s} size={40} />
            <div className="min-w-0 flex-1">
              <label className="mb-1 block text-[14px] font-semibold" htmlFor={'pr-' + p.id}>{p.name}</label>
              <TextInput id={'pr-' + p.id} value={s.prendas[p.id] ?? ''} onChange={v => dispatch({ type: 'prenda/set', pid: p.id, text: v })} placeholder={'Por ejemplo: ' + EXAMPLES[i % EXAMPLES.length].toLowerCase()} />
            </div>
          </div>
        ))}
      </div>
      <div className="self-start rounded-[24px] bg-kraft p-5 text-kraft-ink">
        <div className="h-display text-[19px] font-bold">Una prenda liviana y personal</div>
        <p className="mt-2 text-[15px]">Es lo que cada persona hace si rompe un no negociable: traer el café o llevar el acta de la próxima reunión. No hay prenda de equipo, ni premios, ni castigos.</p>
        <div className="mt-4"><NNSlots s={s} /></div>
      </div>
    </div>
  );
}

function CloseNN({ s }: { s: Session }) {
  const proposal = s.nonNegotiables.map(c => `${c} · ${NN_BY_CODE[c].text}`).join('\n');
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div>
        <Eyebrow className="mb-3">Lo que se vota</Eyebrow>
        <NNSlots s={s} big />
      </div>
      <div className="self-start rounded-[24px] border border-carbon-300 bg-carbon-100 p-5">
        <h3 className="h-display text-[19px] font-bold">Cierren los no negociables</h3>
        <p className="mb-4 mt-1 text-[14.5px] text-mute-1">Una vez confirmados, quedan a la vista arriba durante el resto de la partida.</p>
        <CloseWithFive s={s} context="no-negociables" topic="Nuestros 3 no negociables" proposal={proposal} disabled={s.nonNegotiables.length !== 3} />
        {s.nonNegotiables.length !== 3 && <p className="mt-2 text-[13px] text-mute-2">Elijan exactamente 3 para votar.</p>}
      </div>
    </div>
  );
}
