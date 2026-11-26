// Hojas contextuales de la partida: pendientes, acuerdos, carta ampliada y «Cómo se juega».
import { CalendarClock, Plus, RotateCw, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { EXPECTATIONS, FUNCTIONS, GUIDES, NN_BY_CODE, NON_NEGOTIABLES, OBJECTIVES, CATEGORIES, FAMILIES } from '../domain/catalog';
import { leaderOf } from '../domain/rules';
import { uid } from '../domain/session';
import { STEPS, formatMinutes, stepMinutes, totalMinutes } from '../domain/timing';
import type { Session } from '../domain/types';
import { useGame, useSession } from '../store/game';
import { useUI } from '../store/ui';
import { AnyCard, CharacterCard, ExpectationCard, GuideCard, NNCard, ObjectiveCard, hasBack } from './cards';
import { FichaJuego } from './Ficha';
import { Scale } from './FiveFingers';
import { Button, cx, Eyebrow, Segmented, Sheet, TextArea, TextInput } from './kit';

export function PendingSheet() {
  const open = useUI(u => u.pendings);
  const set = useUI(u => u.set);
  const s = useSession();
  const dispatch = useGame(g => g.dispatch);
  const [form, setForm] = useState({ what: '', owner: '', due: '' });
  if (!s) return null;
  const add = () => {
    if (!form.what.trim()) return;
    dispatch({ type: 'pending/add', pending: { id: 'p' + uid(), what: form.what.trim(), owner: form.owner.trim() || leaderOf(s).name, due: form.due, step: s.activeStep, createdAt: Date.now() } });
    setForm({ what: '', owner: '', due: '' });
  };
  return (
    <Sheet open={open} onClose={() => set({ pendings: false })} title={<span className="flex items-center gap-2"><CalendarClock size={22} /> Pendientes</span>} subtitle="Lo que falta decidir porque falta información: quién decide y para cuándo.">
      <div className="space-y-3">
        {s.pendings.length === 0 && <p className="rounded-2xl bg-carbon-50 p-4 text-[15px] text-mute-1">No hay pendientes. Si a un acuerdo le falta un dato, como un presupuesto sin aprobar, anótenlo acá.</p>}
        {s.pendings.map(p => (
          <div key={p.id} className="rounded-2xl border border-carbon-300 bg-carbon-50 p-3">
            <TextArea value={p.what} rows={2} onChange={v => dispatch({ type: 'pending/update', id: p.id, patch: { what: v } })} aria-label="Qué falta decidir" />
            <div className="mt-2 grid grid-cols-[1fr_auto_auto] gap-2">
              <TextInput value={p.owner} onChange={v => dispatch({ type: 'pending/update', id: p.id, patch: { owner: v } })} aria-label="Quién decide" list="pend-people" />
              <input type="date" className="field w-[150px]" value={p.due} onChange={e => dispatch({ type: 'pending/update', id: p.id, patch: { due: e.target.value } })} aria-label="Para cuándo" />
              <button aria-label="Quitar pendiente" onClick={() => dispatch({ type: 'pending/remove', id: p.id })} className="grid h-12 w-11 place-items-center rounded-xl text-mute-1 hover:bg-carbon-300 hover:text-paper"><Trash2 size={18} /></button>
            </div>
          </div>
        ))}
        <div className="rounded-2xl border border-dashed border-carbon-400 p-3">
          <Eyebrow className="mb-2">Nuevo pendiente</Eyebrow>
          <TextArea value={form.what} rows={2} onChange={v => setForm({ ...form, what: v })} placeholder="¿Qué falta decidir?" aria-label="Qué falta decidir" />
          <div className="mt-2 grid grid-cols-[1fr_auto] gap-2">
            <TextInput value={form.owner} onChange={v => setForm({ ...form, owner: v })} placeholder="¿Quién decide?" aria-label="Quién decide" list="pend-people" />
            <input type="date" className="field w-[150px]" value={form.due} onChange={e => setForm({ ...form, due: e.target.value })} aria-label="Para cuándo" />
          </div>
          <Button className="mt-3" variant="quiet" icon={<Plus size={18} />} onClick={add} disabled={!form.what.trim()}>Anotar</Button>
        </div>
        <datalist id="pend-people">{s.participants.map(p => <option key={p.id} value={p.name} />)}</datalist>
      </div>
    </Sheet>
  );
}

export function AgreementsSheet() {
  const open = useUI(u => u.agreements);
  const set = useUI(u => u.set);
  const s = useSession();
  if (!s) return null;
  const hide = s.activeStep === 7 && s.nnRecall === 'pendiente';
  return (
    <Sheet open={open} onClose={() => set({ agreements: false })} title="Acuerdos hasta ahora" subtitle="La ficha de juego se completa sola mientras juegan. Lo que escriben queda guardado." wide>
      <FichaJuego s={s} hideNN={hide} />
    </Sheet>
  );
}

export function ZoomSheet() {
  const z = useUI(u => u.zoom);
  const set = useUI(u => u.set);
  const [flip, setFlip] = useState(false);
  const code = z?.code ?? '';
  const nn = code.startsWith('N') ? NN_BY_CODE[code] : null;
  return (
    <Sheet open={!!z} onClose={() => { set({ zoom: null }); setFlip(false); }} title={code ? cardTitle(code) : ''}>
      {z && (
        <div className="flex flex-col items-center gap-4 pb-1">
          <div className="w-[min(300px,72vw)]"><AnyCard code={code} state={{ flipped: flip || z.flipped }} /></div>
          {hasBack(code) && <Button variant="quiet" icon={<RotateCw size={18} />} onClick={() => setFlip(!flip)}>{flip ? 'Ver el frente' : 'Ver el dorso'}</Button>}
          {nn && (flip || z.flipped) && <a className="text-[14px] text-mute-1 underline underline-offset-4 hover:text-paper" href={nn.url} target="_blank" rel="noreferrer">Fuente: {nn.source}</a>}
          {z.note && <p className="text-center text-[14px] text-mute-1">{z.note}</p>}
          {z.actions && (
            <div className="flex w-full flex-col gap-2">
              {z.actions.map(a => <Button key={a.label} block size="lg" variant={a.primary ? 'primary' : 'secondary'} disabled={a.disabled} onClick={() => { a.onClick(); set({ zoom: null }); setFlip(false); }}>{a.label}</Button>)}
            </div>
          )}
        </div>
      )}
    </Sheet>
  );
}

const cardTitle = (code: string) => {
  if (code.startsWith('E')) return `${code} · Expectativa`;
  if (code.startsWith('R')) return `${code} · Función`;
  if (code.startsWith('N')) return `${code} · No negociable`;
  if (code.startsWith('O')) return `${code} · Objetivo`;
  return `${code} · Carta guía`;
};

export function HowToSheet() {
  const tab = useUI(u => u.howTo);
  const set = useUI(u => u.set);
  const s = useSession();
  const people = s?.participants.length ?? 5;
  const [deck, setDeck] = useState<'guias' | 'expectativas' | 'funciones' | 'nn'>('guias');
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  const toggle = (c: string) => setFlipped(f => ({ ...f, [c]: !f[c] }));
  return (
    <Sheet open={!!tab} onClose={() => set({ howTo: false })} title="Cómo se juega" subtitle="De 3 a 10 personas, hasta 2 horas, 73 cartas y 7 pasos." wide>
      <Segmented label="Sección" value={tab || 'pasos'} onChange={v => set({ howTo: v })} options={[{ value: 'pasos', label: 'Los pasos' }, { value: 'cinco', label: 'Cinco dedos' }, { value: 'mazo', label: 'El mazo' }]} className="mb-4" />
      {tab === 'pasos' && (
        <div className="space-y-3">
          <p className="text-[15px] text-mute-1">Conduce el líder del proyecto. Cada paso tiene su carta guía y su tiempo; con {people} personas, la partida dura unos {totalMinutes(people)} minutos. El margen hasta las 2 horas queda para desbloquear desacuerdos.</p>
          {STEPS.map(st => (
            <div key={st.index} className="flex gap-3 rounded-2xl bg-carbon-50 p-3">
              <div className="w-[64px] shrink-0"><GuideCard code={st.guide ?? 'G0'} /></div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-2"><span className="h-display text-[17px] font-bold">{st.index === 0 ? 'Apertura' : `${st.index}. ${st.title}`}</span><span className="text-[13px] text-mute-2">{formatMinutes(stepMinutes(st.index, people))}</span></div>
                <p className="mt-1 text-[14px] text-mute-1">{st.index === 0 ? 'El líder presenta el proyecto, el contexto y las restricciones. Es una conversación, no un formulario.' : GUIDES.find(g => g.code === st.guide)!.text}</p>
                <p className="mt-1 text-[12.5px] text-mute-2">Queda en: {st.writesIn}</p>
              </div>
            </div>
          ))}
        </div>
      )}
      {tab === 'cinco' && (
        <div className="space-y-4">
          <div className="flex gap-4"><div className="w-[96px] shrink-0"><GuideCard code="G8" /></div><p className="text-[15px] text-mute-1">{GUIDES[7].text}</p></div>
          <Scale />
          <p className="text-[14.5px] text-mute-1">El umbral es 3 y no 5: alcanza con que nadie quede bloqueado, sin exigir unanimidad. El desbloqueo dura 5 minutos como máximo.</p>
        </div>
      )}
      {tab === 'mazo' && (
        <div>
          <div className="no-scrollbar -mx-1 mb-4 flex gap-2 overflow-x-auto px-1">
            {([['guias', 'Guías y objetivo · 11'], ['expectativas', 'Expectativas · 36'], ['funciones', 'Funciones · 16'], ['nn', 'No negociables · 10']] as const).map(([k, l]) => (
              <button key={k} onClick={() => setDeck(k)} className={cx('min-h-[40px] shrink-0 rounded-full px-4 text-[14px] font-semibold', deck === k ? 'bg-paper text-carbon' : 'bg-carbon-200 text-mute-1 hover:text-paper')}>{l}</button>
            ))}
          </div>
          <p className="mb-3 text-[13.5px] text-mute-2">Tocá una carta para ver el dorso.</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {deck === 'guias' && [...GUIDES.map(g => g.code), ...OBJECTIVES.map(o => o.code)].map(c => (
              <button key={c} onClick={() => toggle(c)} aria-label={'Dar vuelta ' + c} className="text-left">{c.startsWith('G') ? <GuideCard code={c} flipped={flipped[c]} /> : <ObjectiveCard code={c} flipped={flipped[c]} />}</button>
            ))}
            {deck === 'expectativas' && CATEGORIES.map(cat => (
              <div key={cat.id} className="col-span-full -mb-1 mt-2 flex items-center gap-2 first:mt-0"><span className="h-3 w-3 rounded-full" style={{ background: cat.hex }} /><span className="text-[13px] font-bold uppercase tracking-wide text-mute-1">{cat.name} · {cat.label}</span></div>
            )).flatMap((head, i) => [head, ...EXPECTATIONS.filter(e => e.category === CATEGORIES[i].id).map(e => (
              <button key={e.code} onClick={() => toggle(e.code)} aria-label={'Dar vuelta ' + e.code} className="text-left"><ExpectationCard code={e.code} state={{ flipped: flipped[e.code] }} /></button>
            ))])}
            {deck === 'funciones' && FAMILIES.map(f => (
              <div key={f.id} className="col-span-full -mb-1 mt-2 text-[13px] font-bold uppercase tracking-wide text-mute-1 first:mt-0">{f.name} · {f.symbol}</div>
            )).flatMap((head, i) => [head, ...FAMILIES[i].codes.map(code => FUNCTIONS.find(x => x.code === code)!).map(fn => (
              <button key={fn.code} onClick={() => toggle(fn.code)} aria-label={'Dar vuelta ' + fn.code} className="text-left"><CharacterCard code={fn.code} state={{ flipped: flipped[fn.code] }} /></button>
            ))])}
            {deck === 'nn' && NON_NEGOTIABLES.map(n => (
              <button key={n.code} onClick={() => toggle(n.code)} aria-label={'Dar vuelta ' + n.code} className="text-left"><NNCard code={n.code} state={{ flipped: flipped[n.code] }} /></button>
            ))}
          </div>
        </div>
      )}
    </Sheet>
  );
}

export function sessionPeople(s?: Session) { return s?.participants.length ?? 0; }

// Nombre del brief: PendingDecision
export const PendingDecision = PendingSheet;
