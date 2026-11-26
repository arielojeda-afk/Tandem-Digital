// Paso 4: el mapa de coincidencias se arma solo, se revela y se lee con las cuatro preguntas de G4.
import { AnimatePresence, motion } from 'framer-motion';
import { Columns3, Rows3, Sparkles, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CATEGORY_BY_ID, FN_BY_CODE, MAP_QUESTIONS } from '../../domain/catalog';
import { buildMap } from '../../domain/rules';
import type { CriterionKind } from '../../domain/types';
import { useGame } from '../../store/game';
import { useUI } from '../../store/ui';
import { CoincidenceMap, MapSummary, type MapFocus } from '../../ui/CoincidenceMap';
import { CloseWithFive, useDecisionFor } from '../../ui/FiveFingers';
import { Button, cx, Eyebrow, Pill, Segmented, TextArea } from '../../ui/kit';
import type { StepProps } from '../GameSession';

const CRIT_TITLE: Record<CriterionKind, string> = { coincidencias: 'Coincidencias', prioridades: 'Prioridades', tensiones: 'Tensiones' };

export function Step4({ s }: StepProps) {
  const dispatch = useGame(g => g.dispatch);
  const zoom = useUI(u => u.set);
  const map = buildMap(s);
  const [focus, setFocus] = useState<MapFocus>('none');
  const [q, setQ] = useState<number>(0);
  const [view, setView] = useState<'columnas' | 'resumen'>('columnas');
  const [revealKey, setRevealKey] = useState(0);
  const reveal = !s.mapRevealed;
  const missing = s.participants.filter(p => !s.expectations[p.id]?.confirmed);

  useEffect(() => {
    if (s.mapRevealed || missing.length) return;
    const t = setTimeout(() => dispatch({ type: 'map/revealed', value: true }), 900 + map.totalChoices * 120);
    return () => clearTimeout(t);
  }, [s.mapRevealed, missing.length]);

  if (missing.length) {
    return (
      <div className="rounded-[24px] border border-carbon-300 bg-carbon-100 p-5">
        <div className="h-display text-[20px] font-bold">El mapa se arma con las cartas elegidas</div>
        <p className="mt-1 text-[15px] text-mute-1">Falta la elección de {missing.map(p => p.name).join(', ')}. Vuelvan al paso 3.</p>
      </div>
    );
  }

  const active = map.tensions.filter(t => t.active);
  const pickQ = (i: number) => { setQ(i); setFocus((['coincidencias', 'prioridades', 'tensiones', 'vacios'] as MapFocus[])[i]); };

  return (
    <div className="space-y-6">
      <AnimatePresence>
        {reveal && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-2 text-[15px] font-semibold text-amarillo" aria-live="polite">
            <Sparkles size={18} /> Así quedó el mapa del equipo
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-wrap items-center gap-2" aria-label="Lectura rápida del mapa">
        <Pill tone="gold">{map.coincidences.length} {map.coincidences.length === 1 ? 'coincidencia' : 'coincidencias'}</Pill>
        {map.tallest.length > 0 && <Pill>{map.tallest.map(c => CATEGORY_BY_ID[c].name).join(' y ')}: la columna más alta</Pill>}
        {map.emptyCategories.length > 0 && <Pill>{map.emptyCategories.length === 1 ? `${CATEGORY_BY_ID[map.emptyCategories[0]].name} quedó vacío` : `${map.emptyCategories.length} colores vacíos`}</Pill>}
        {active.length > 0 && <Pill tone="warn">{active.length} {active.length === 1 ? 'tensión para conversar' : 'tensiones para conversar'}</Pill>}
        <span className="flex-1" />
        <Segmented label="Vista del mapa" className="lg:hidden" value={view} onChange={setView} options={[{ value: 'columnas', label: 'Columnas', icon: <Columns3 size={15} /> }, { value: 'resumen', label: 'Resumen', icon: <Rows3 size={15} /> }]} />
        {s.mapRevealed && <Button size="sm" variant="ghost" icon={<Sparkles size={15} />} onClick={() => { dispatch({ type: 'map/revealed', value: false }); setRevealKey(k => k + 1); }}>Ver la revelación</Button>}
      </div>

      <div key={revealKey}>
        {view === 'resumen' ? <div className="lg:hidden"><MapSummary map={map} /></div> : null}
        <div className={cx(view === 'resumen' && 'hidden lg:block')}>
          <CoincidenceMap map={map} focus={focus} reveal={reveal} onOpen={code => zoom({ zoom: { code, flipped: false, note: `La cuida ${FN_BY_CODE[map.columns.flatMap(c => c.entries).find(e => e.code === code)!.guardian].character}: está al dorso de la carta.` } })} />
        </div>
      </div>
      <p className="text-[13.5px] text-mute-2"><Star size={12} className="inline" fill="currentColor" /> junto a las iniciales marca la prioridad de cada persona. Cada carta aparece una sola vez, con las iniciales de quienes la eligieron.</p>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="rounded-[24px] border border-carbon-300 bg-carbon-100 p-4 sm:p-5">
          <Eyebrow className="mb-3">Lean el mapa con las cuatro preguntas</Eyebrow>
          <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 sm:flex-wrap" role="tablist">
            {MAP_QUESTIONS.map((x, i) => (
              <button key={x.id} role="tab" aria-selected={q === i} onClick={() => pickQ(i)}
                className={cx('inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full pl-1.5 pr-3.5 text-[14px] font-semibold', q === i ? 'bg-paper text-carbon' : 'bg-carbon-200 text-mute-1 hover:text-paper')}>
                <span className={cx('grid h-7 w-7 place-items-center rounded-full text-[12px] font-bold', q === i ? 'bg-carbon text-paper' : 'bg-carbon-300')}>{i + 1}</span>{x.title}
              </button>
            ))}
          </div>
          <div className="mt-4" role="tabpanel">
            <p className="h-display text-[19px] font-semibold leading-snug sm:text-[21px]">{MAP_QUESTIONS[q].text}</p>
            <div className="mt-3 text-[14.5px] text-mute-1">
              {q === 0 && (map.coincidences.length ? (
                <ul className="space-y-1.5">{map.coincidences.map(e => <li key={e.code}><b className="text-paper">{e.code}</b> {e.text} · {e.holders.map(h => h.name.split(' ')[0]).join(', ')} · la cuida {FN_BY_CODE[e.guardian].character}</li>)}</ul>
              ) : 'Ninguna carta la eligió más de una persona.')}
              {q === 1 && (
                <ul className="space-y-1.5">{s.participants.map(p => { const ch = s.expectations[p.id]; const code = ch?.priority; return code ? <li key={p.id}><b className="text-paper">{p.name.split(' ')[0]}</b>: {code} · {map.columns.flatMap(c => c.entries).find(e => e.code === code)?.text}</li> : null; })}</ul>
              )}
              {q === 2 && (active.length ? (
                <div className="space-y-2">
                  {active.map(t => <div key={t.a + t.b} className="rounded-xl bg-[#3A2616] p-3 text-[#F2B27A]"><b>{CATEGORY_BY_ID[t.a].label}</b> con <b>{CATEGORY_BY_ID[t.b].label}</b>: {t.text.charAt(0).toLowerCase() + t.text.slice(1)}.</div>)}
                  <p className="text-[13px] text-mute-2">Son disparadores para conversar, no diagnósticos. La carta G4 trae tres tensiones frecuentes, a validar en el piloto.</p>
                </div>
              ) : 'El mapa no muestra ninguna de las tres tensiones frecuentes. Igual pueden buscar cartas que tiren para lados opuestos.')}
              {q === 3 && (map.emptyCategories.length ? (
                <div className="space-y-1.5">
                  <div>{map.emptyCategories.map(c => CATEGORY_BY_ID[c].label).join(' · ')}</div>
                  <p className="text-[13px] text-mute-2">Un color vacío no es un problema en sí: sirve para preguntarse si nadie lo espera o si nadie lo dijo.</p>
                </div>
              ) : 'Todos los colores tienen al menos una carta.')}
            </div>
          </div>
        </div>
        <Criteria s={s} q={q} onPick={pickQ} />
      </section>
    </div>
  );
}

function Criteria({ s, q, onPick }: { s: StepProps['s']; q: number; onPick: (i: number) => void }) {
  const dispatch = useGame(g => g.dispatch);
  return (
    <div className="space-y-3">
      <Eyebrow>Tres criterios compartidos</Eyebrow>
      {s.criteria.map((c, i) => <CriterionCard key={c.kind} s={s} i={i} active={q === i} onFocus={() => onPick(i)} onChange={v => dispatch({ type: 'criterion/set', kind: c.kind, text: v })} />)}
      <p className="text-[13px] text-mute-2">Las tres primeras preguntas dejan un criterio cada una. La cuarta es para conversar.</p>
    </div>
  );
}

function CriterionCard({ s, i, active, onFocus, onChange }: { s: StepProps['s']; i: number; active: boolean; onFocus: () => void; onChange: (v: string) => void }) {
  const c = s.criteria[i];
  const d = useDecisionFor(s, 'criterio-' + c.kind);
  return (
    <div className={cx('rounded-[20px] border p-4 transition-colors', active ? 'border-paper/50 bg-carbon-100' : 'border-carbon-300 bg-carbon-50')}>
      <div className="mb-2 flex items-center gap-2">
        <span className="h-display grid h-7 w-7 place-items-center rounded-full bg-paper text-[13px] font-bold text-carbon">{i + 1}</span>
        <span className="font-semibold">{CRIT_TITLE[c.kind]}</span>
        {d && <span className={cx('ml-auto text-[12.5px] font-semibold', d.outcome === 'acuerdo' ? 'text-verde' : 'text-naranja')}>{d.outcome === 'acuerdo' ? 'Acuerdo' : d.outcome === 'decision-lider' ? 'Decidió el líder' : 'Pendiente'}</span>}
      </div>
      <TextArea value={c.text} onChange={onChange} onFocus={onFocus} rows={2} placeholder="Un criterio para decidir en el proyecto" aria-label={'Criterio ' + (i + 1) + ': ' + CRIT_TITLE[c.kind]} />
      <div className="mt-3"><CloseWithFive s={s} context={('criterio-' + c.kind) as 'criterio-coincidencias'} topic={'Criterio: ' + CRIT_TITLE[c.kind].toLowerCase()} proposal={c.text} disabled={!c.text.trim()} label="Validar con Cinco dedos" /></div>
    </div>
  );
}
