// Paso 5: lugar, función, chequeo del equipo y tándems.
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, ArrowRight, Check, CircleAlert, Info, Maximize2, PenLine, X } from 'lucide-react';
import { useState } from 'react';
import { avatarSVG, FAMILY_TONES } from '../../art/characters';
import { FAMILY_GLYPH, glyphSVG } from '../../art/symbols';
import { FAMILIES, FN_BY_CODE } from '../../domain/catalog';
import { canTakeFunction, holdersOf, naturalTandemFor, recorderOf, SIZE_RULE, sizeBand, teamChecks } from '../../domain/rules';
import type { Participant, Place, Session } from '../../domain/types';
import { useGame } from '../../store/game';
import { useUI } from '../../store/ui';
import { CharacterCard } from '../../ui/cards';
import { dropZone, useDrag } from '../../ui/drag';
import { Avatar, Button, cx, Eyebrow, Pill, Segmented, Svg, toast } from '../../ui/kit';
import type { StepProps } from '../GameSession';

const PLACE_LABEL: Record<Place, string> = { lider: 'Líder', participante: 'Participante', aprendiz: 'Aprendiz' };

export function Step5({ s, sub }: StepProps) {
  return (
    <div>
      {sub === 0 && <Places s={s} />}
      {sub === 1 && <RoleAssignment s={s} />}
      {sub === 2 && <TeamComposition s={s} />}
      {sub === 3 && <Tandems s={s} />}
    </div>
  );
}

function Places({ s }: { s: Session }) {
  const dispatch = useGame(g => g.dispatch);
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div className="space-y-2.5">
        <Eyebrow className="mb-1">Cada persona marca su lugar</Eyebrow>
        {s.participants.map(p => (
          <div key={p.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-carbon-100 p-3">
            <Avatar p={p} s={s} size={40} showCharacter={false} />
            <span className="min-w-[120px] flex-1 font-semibold">{p.name}{p.note && <span className="block text-[13px] font-normal text-mute-2">{p.note}</span>}</span>
            <Segmented label={'Lugar de ' + p.name} value={p.place} onChange={v => dispatch({ type: 'place/set', pid: p.id, place: v })}
              options={(['lider', 'participante', 'aprendiz'] as Place[]).map(v => ({ value: v, label: PLACE_LABEL[v] }))} />
          </div>
        ))}
        <p className="text-[13.5px] text-mute-2">Hay un solo líder: si marcan otro, el anterior pasa a participante.</p>
      </div>
      <div className="self-start rounded-[24px] bg-paper p-5 text-carbon">
        <div className="flex items-center gap-2"><Info size={18} /><span className="h-display text-[18px] font-bold">Lugar y función son dos cosas</span></div>
        <p className="mt-2 text-[15px] text-carbon/75">El <b>lugar</b> dice desde dónde juega cada persona: maestro, oficial o aprendiz, como en los gremios de oficios. La <b>función</b> dice qué va a hacer en el proyecto, y se elige en la siguiente etapa.</p>
        <p className="mt-2 text-[15px] text-carbon/75">El Aprendiz (R16), quien aprende haciendo, lo puede tomar cualquiera, también un líder que asume una tarea nueva.</p>
      </div>
    </div>
  );
}

function SeatCard({ s, p, selected, onSelect }: { s: Session; p: Participant; selected: boolean; onSelect: () => void }) {
  const dispatch = useGame(g => g.dispatch);
  const mine = s.functions[p.id] ?? [];
  return (
    <div {...dropZone('person:' + p.id, ['fn'])} className={cx('rounded-[20px] border p-2.5 transition-colors', selected ? 'border-paper bg-carbon-200' : 'border-carbon-300 bg-carbon-100')}>
      <button onClick={onSelect} aria-pressed={selected} className="flex w-full items-center gap-2.5 rounded-xl p-1 text-left">
        <Avatar p={p} s={s} size={40} ring={selected} />
        <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{p.name}</span><span className="block text-[12.5px] text-mute-2">{PLACE_LABEL[p.place]} · {mine.length}/2</span></span>
        {selected && <Pill tone="paper">Elige</Pill>}
      </button>
      <div className="mt-2 flex min-h-[44px] flex-wrap gap-1.5">
        {mine.length === 0 && <span className="grid w-full place-items-center rounded-xl border border-dashed border-carbon-400 py-2.5 text-[12.5px] text-mute-2">Soltá una carta acá</span>}
        <AnimatePresence>
          {mine.map(code => (
            <motion.span key={code} layout initial={{ scale: .6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: .6, opacity: 0 }}
              className="inline-flex items-center gap-1.5 rounded-full bg-carbon py-1 pl-1 pr-1 text-[12.5px] font-semibold ring-1 ring-carbon-400">
              <span className="h-7 w-7 overflow-hidden rounded-full"><Svg html={avatarSVG(code)} className="h-full w-full" /></span>
              {FN_BY_CODE[code].character}
              <button onClick={() => dispatch({ type: 'fn/drop', pid: p.id, code })} aria-label={`Devolver ${FN_BY_CODE[code].character} al mazo`} className="grid h-7 w-7 place-items-center rounded-full text-mute-1 hover:bg-carbon-300 hover:text-paper"><X size={14} /></button>
            </motion.span>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

function FnCard({ s, code, chooser, onTake }: { s: Session; code: string; chooser: Participant | undefined; onTake: (pid: string) => void }) {
  const holders = holdersOf(s, code);
  const zoom = useUI(u => u.set);
  const check = chooser ? canTakeFunction(s, chooser.id, code) : { ok: true };
  const mineAlready = chooser ? (s.functions[chooser.id] ?? []).includes(code) : false;
  const takenByOthers = holders.length > 0 && !mineAlready;
  const drag = useDrag({ kind: 'fn', onDrop: zone => { if (zone.startsWith('person:')) onTake(zone.slice(7)); } });
  return (
    <div className="relative" onPointerDown={drag.onPointerDown} onClickCapture={drag.onClickCapture}>
      <CharacterCard as="button" code={code} className="touch-pan-y"
        state={{ selected: mineAlready, unavailable: takenByOthers && !check.ok, assigned: holders.length ? <span className="flex -space-x-1.5">{holders.map(h => <Avatar key={h.id} p={h} s={s} size={26} showCharacter={false} className="ring-2 ring-carbon" />)}</span> : undefined }}
        onClick={() => chooser ? onTake(chooser.id) : toast('Primero elegí quién toma la carta.')} />
      <button onClick={() => zoom({ zoom: { code, actions: s.participants.map(p => { const c = canTakeFunction(s, p.id, code); const has = (s.functions[p.id] ?? []).includes(code); return { label: has ? `${p.name} ya la tiene` : c.ok ? `La toma ${p.name}` : `${p.name}: no puede`, onClick: () => onTake(p.id), disabled: has || !c.ok }; }) } })}
        className="hit absolute right-1.5 top-1.5 grid h-9 w-9 place-items-center rounded-full bg-carbon/80 text-paper backdrop-blur hover:bg-carbon" aria-label={`Ampliar ${FN_BY_CODE[code].character} y elegir quién la toma`}>
        <Maximize2 size={15} />
      </button>
    </div>
  );
}

function RoleAssignment({ s }: { s: Session }) {
  const dispatch = useGame(g => g.dispatch);
  const [who, setWho] = useState<string>(() => s.participants.find(p => (s.functions[p.id] ?? []).length === 0)?.id ?? s.participants[0].id);
  const chooser = s.participants.find(p => p.id === who);
  const take = (pid: string, code: string) => {
    const mine = s.functions[pid] ?? [];
    if (mine.includes(code)) { dispatch({ type: 'fn/drop', pid, code }); return; }
    const c = canTakeFunction(s, pid, code);
    if (!c.ok) { toast(c.reason!, 'warn'); return; }
    dispatch({ type: 'fn/take', pid, code });
    const name = s.participants.find(p => p.id === pid)!.name;
    toast(`${name} toma ${FN_BY_CODE[code].character}.`, 'ok');
  };
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-carbon-300 bg-carbon-100 p-3.5 text-[14.5px] text-mute-1">
        <b className="text-paper">Regla para {s.participants.length} personas.</b> {SIZE_RULE[sizeBand(s.participants.length)]} Cada persona toma la carta de la función que va a cumplir, no la que le gustaría ver en otro.
      </div>
      <section>
        <Eyebrow className="mb-2.5">La mesa del equipo · tocá a una persona y después su carta, o arrastrá la carta hasta ella</Eyebrow>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {s.participants.map(p => <SeatCard key={p.id} s={s} p={p} selected={who === p.id} onSelect={() => setWho(p.id)} />)}
        </div>
      </section>
      <div className="grid grid-cols-1 gap-x-8 gap-y-6 xl:grid-cols-2">
      {FAMILIES.map(f => {
        const tone = FAMILY_TONES[f.id];
        return (
          <section key={f.id}>
            <div className="mb-3 flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl" style={{ background: tone.deep, color: tone.bright }}><Svg html={glyphSVG(FAMILY_GLYPH[f.id], 20)} className="h-5 w-5" /></span>
              <h3 className="h-display text-[20px] font-bold">{f.name}</h3>
              <span className="text-[13px] text-mute-2">{f.symbol}</span>
            </div>
            <div className="grid grid-cols-2 gap-3 xs:gap-4 sm:grid-cols-4">
              {f.codes.map(code => <FnCard key={code} s={s} code={code} chooser={chooser} onTake={pid => take(pid, code)} />)}
            </div>
          </section>
        );
      })}
      </div>
    </div>
  );
}

const STATUS_ICON = { ok: <Check size={18} strokeWidth={3} />, aviso: <AlertTriangle size={17} />, falta: <CircleAlert size={18} /> };

function TeamComposition({ s }: { s: Session }) {
  const checks = teamChecks(s);
  const cards = s.participants.flatMap(p => (s.functions[p.id] ?? []).map(code => ({ p, code })));
  const okCount = checks.filter(c => c.status === 'ok').length;
  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[28px] border border-carbon-300 bg-carbon-50 p-4 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2"><h3 className="h-display text-[22px] font-bold">Así quedó el equipo</h3><span className="text-[14px] text-mute-2">{cards.length} cartas · {s.participants.length} personas</span></div>
        <div className="no-scrollbar -mx-4 mt-4 flex gap-3 overflow-x-auto px-4 pb-4 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          {cards.length === 0 && <p className="text-[15px] text-mute-1">Todavía nadie tomó una carta.</p>}
          {cards.map(({ p, code }, i) => (
            <motion.div key={p.id + code} initial={{ opacity: 0, y: 24, rotate: i % 2 ? 3 : -3 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ delay: i * .05, type: 'spring', damping: 18 }} className="w-[132px] shrink-0 sm:w-[150px]">
              <CharacterCard code={code} />
              <div className="mt-2 text-center text-[14px] font-semibold">{p.name}</div>
            </motion.div>
          ))}
        </div>
      </section>
      <section>
        <div className="mb-3 flex items-center gap-2"><Eyebrow>Chequeo con las preguntas de G5</Eyebrow><Pill tone={okCount === checks.length ? 'ok' : 'warn'}>{okCount} de {checks.length}</Pill></div>
        <ul className="grid grid-cols-1 gap-2.5 lg:grid-cols-2">
          {checks.map(c => (
            <li key={c.id} className={cx('flex gap-3 rounded-2xl border p-3.5', c.status === 'ok' ? 'border-[#24493F] bg-[#13261F]' : c.status === 'aviso' ? 'border-[#5A4D1C] bg-[#2B2612]' : 'border-[#5A2A2C] bg-[#2A1616]')}>
              <span className={cx('mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full', c.status === 'ok' ? 'bg-verde text-carbon' : c.status === 'aviso' ? 'bg-amarillo text-carbon' : 'bg-rojo text-carbon')}>{STATUS_ICON[c.status]}</span>
              <div className="min-w-0">
                <div className="font-semibold">{c.question}</div>
                <div className="mt-0.5 text-[14.5px] text-mute-1">{c.detail}</div>
                {c.suggestion && <div className="mt-1.5 flex gap-1.5 text-[14px] text-paper"><ArrowRight size={16} className="mt-0.5 shrink-0" />{c.suggestion}</div>}
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[13px] text-mute-2">La app avisa y sugiere; las cartas las toma el equipo.</p>
      </section>
    </div>
  );
}

export function TandemPair({ s, a, b, natural }: { s: Session; a: Participant; b?: Participant; natural?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <Avatar p={a} s={s} size={44} />
      <svg width="54" height="20" viewBox="0 0 54 20" aria-hidden><path d="M2 10 C14 0 40 0 52 10" fill="none" stroke={b ? '#F7F5EF' : '#57534D'} strokeWidth="2.4" strokeDasharray={natural || !b ? '4 4' : undefined} /><circle cx="2" cy="10" r="3" fill="#F7F5EF" /><circle cx="52" cy="10" r="3" fill={b ? '#F7F5EF' : '#57534D'} /></svg>
      {b ? <Avatar p={b} s={s} size={44} /> : <span className="grid h-11 w-11 place-items-center rounded-full border-2 border-dashed border-carbon-400 text-mute-2">?</span>}
    </div>
  );
}

function Tandems({ s }: { s: Session }) {
  const dispatch = useGame(g => g.dispatch);
  const rec = recorderOf(s);
  return (
    <div className="space-y-5">
      <p className="max-w-[64ch] text-[15.5px] text-mute-1">Cada persona escribe quién la cubre si se frena. La carta sugiere un tándem natural, la función que mejor la complementa; el tándem real lo acuerdan las personas.</p>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {s.participants.map(p => {
          const cover = s.participants.find(x => x.id === s.tandems[p.id]);
          const natural = naturalTandemFor(s, p.id);
          const apprentice = p.place === 'aprendiz';
          const teachers = holdersOf(s, 'R11').filter(x => x.id !== p.id);
          return (
            <div key={p.id} className="rounded-[22px] border border-carbon-300 bg-carbon-100 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0"><div className="h-display text-[18px] font-bold">{p.name}</div><div className="text-[13px] text-mute-2">{(s.functions[p.id] ?? []).map(c => FN_BY_CODE[c].character).join(' y ') || 'Sin función todavía'}</div></div>
                <TandemPair s={s} a={p} b={cover} />
              </div>
              <div className="mt-3 text-[14px] font-semibold">¿Quién te cubre cuando necesitás ayuda?</div>
              <div className="mt-2 flex flex-wrap gap-1.5" role="radiogroup" aria-label={'Quién cubre a ' + p.name}>
                {s.participants.filter(x => x.id !== p.id).map(x => (
                  <button key={x.id} role="radio" aria-checked={cover?.id === x.id} onClick={() => dispatch({ type: 'tandem/set', pid: p.id, cover: cover?.id === x.id ? null : x.id })}
                    className={cx('inline-flex min-h-[40px] items-center gap-1.5 rounded-full py-1 pl-1 pr-3 text-[13.5px] font-semibold transition-colors', cover?.id === x.id ? 'bg-paper text-carbon' : 'bg-carbon-200 text-mute-1 hover:text-paper')}>
                    <Avatar p={x} s={s} size={30} />{x.name.split(' ')[0]}
                  </button>
                ))}
              </div>
              <div className="mt-3 space-y-1 text-[13.5px] text-mute-2">
                {natural.map(n => (
                  <div key={n.code} className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full border border-dashed border-carbon-400 px-2 py-0.5 text-[12px] font-semibold">Tándem natural</span>
                    {FN_BY_CODE[n.code].character} ({n.code}){n.holders.length ? `: en este equipo la tiene ${n.holders.map(h => h.name.split(' ')[0]).join(' y ')}.` : ': nadie la tomó.'}
                  </div>
                ))}
                {apprentice && <div className="text-paper">Como aprendiz, su tándem es con quien enseña: {teachers.length ? teachers.map(t => t.name).join(' o ') : 'falta que alguien tome la Maga (R11)'}.</div>}
              </div>
            </div>
          );
        })}
      </div>
      {rec && (
        <div className="flex items-center gap-3 rounded-2xl bg-paper p-4 text-carbon">
          <PenLine size={20} />
          <span className="text-[15px]">Desde ahora registra los acuerdos <b>{rec.name}</b>{(s.functions[rec.id] ?? []).includes('R15') ? ', que tomó al Cronista (R15).' : '. Cuando alguien tome al Cronista (R15), registra esa persona.'}</span>
        </div>
      )}
      <Button variant="secondary" onClick={() => useUI.getState().openFive({ context: 'funciones', topic: 'Funciones y tándems', proposal: s.participants.map(p => `${p.name}: ${(s.functions[p.id] ?? []).map(c => FN_BY_CODE[c].character).join(' y ') || '—'}; lo cubre ${s.participants.find(x => x.id === s.tandems[p.id])?.name ?? '—'}`).join('\n') })}>Cerrar funciones con Cinco dedos</Button>
    </div>
  );
}

export { RoleAssignment, TeamComposition };
