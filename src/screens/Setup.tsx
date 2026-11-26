// Nueva partida: proyecto, equipo, modalidad y una estimación del recorrido antes de empezar.
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Hand, MonitorUp, Package, Plus, Smartphone, Users, Video, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { initialsOf } from '../domain/rules';
import { todayISO } from '../domain/session';
import { MAX_PLAYERS, MIN_PLAYERS, STEPS, formatMinutes, stepMinutes, totalMinutes, totalMinutesExact } from '../domain/timing';
import type { ChoiceMode, Facilitation, Modality } from '../domain/types';
import { useGame } from '../store/game';
import { GuideCard } from '../ui/cards';
import { Button, cx, Eyebrow, Field, Svg, TextInput, toast } from '../ui/kit';
import { logoMark } from '../art/symbols';

const PAGES = ['Proyecto', 'Equipo', 'Modalidad', 'Recorrido'];

export function Setup() {
  const go = useGame(g => g.go);
  const startNew = useGame(g => g.startNew);
  const [page, setPage] = useState(0);
  const [project, setProject] = useState('');
  const [org, setOrg] = useState('');
  const [date, setDate] = useState(todayISO());
  const [leader, setLeader] = useState('');
  const [others, setOthers] = useState<string[]>([]);
  const [draft, setDraft] = useState('');
  const [modality, setModality] = useState<Modality>('presencial');
  const [facilitation, setFacilitation] = useState<Facilitation>('lider');
  const [facName, setFacName] = useState('');
  const [choiceMode, setChoiceMode] = useState<ChoiceMode>('turnos');
  const addRef = useRef<HTMLInputElement>(null);
  const people = (leader.trim() ? 1 : 0) + others.length;

  const addPerson = () => {
    const n = draft.trim();
    if (!n) return;
    if (people >= MAX_PLAYERS) { toast('Juegan 10 personas como máximo. Con más, juegan las 10 con más dedicación y el resto recibe la ficha de juego.', 'warn'); return; }
    setOthers([...others, n]); setDraft(''); addRef.current?.focus();
  };
  const canNext = [project.trim().length > 0, leader.trim().length > 0 && people >= MIN_PLAYERS && people <= MAX_PLAYERS, true, true][page];
  const next = () => {
    if (!canNext) return;
    if (page < 3) { setPage(page + 1); window.scrollTo({ top: 0 }); return; }
    startNew({ project, organization: org, date, leaderName: leader, others, modality, facilitation, facilitatorName: facName, choiceMode });
  };

  return (
    <div className="table-bg min-h-[100dvh]">
      <header className="pad-x mx-auto flex max-w-[960px] items-center gap-3 pt-4" style={{ paddingTop: 'max(16px, env(safe-area-inset-top))' }}>
        <button onClick={() => (page ? setPage(page - 1) : go('inicio'))} className="grid h-11 w-11 place-items-center rounded-full hover:bg-carbon-200" aria-label={page ? 'Volver' : 'Volver al inicio'}><ArrowLeft size={22} /></button>
        <Svg html={logoMark()} className="w-9" label="Tándem" />
        <div className="min-w-0 flex-1"><div className="text-[13px] text-mute-2">Nueva partida</div><div className="font-semibold">{PAGES[page]}</div></div>
        <div className="flex gap-1.5" aria-label={`Paso ${page + 1} de 4`}>{PAGES.map((_, i) => <span key={i} className={cx('h-1.5 w-6 rounded-full', i <= page ? 'bg-paper' : 'bg-carbon-300')} />)}</div>
      </header>
      <main className="pad-x mx-auto max-w-[960px] pb-36 pt-8">
        <AnimatePresence mode="wait">
          <motion.div key={page} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: .22 }}>
            {page === 0 && (
              <div className="max-w-[560px] space-y-5">
                <h1 className="h-display text-[34px] font-bold leading-tight sm:text-[44px]">¿Qué proyecto empieza?</h1>
                <Field label="Nombre del proyecto"><TextInput value={project} onChange={setProject} placeholder="Ej.: Lanzamiento de la nueva línea" autoFocus /></Field>
                <Field label="Organización o cliente" hint="Opcional. Sirve a las consultoras para entregar la ficha a su cliente."><TextInput value={org} onChange={setOrg} placeholder="Opcional" /></Field>
                <Field label="Fecha"><input type="date" className="field" value={date} onChange={e => setDate(e.target.value)} /></Field>
              </div>
            )}
            {page === 1 && (
              <div className="max-w-[620px] space-y-5">
                <h1 className="h-display text-[34px] font-bold leading-tight sm:text-[44px]">¿Quiénes juegan?</h1>
                <p className="text-[15.5px] text-mute-1">De 3 a 10 personas, contando al líder. Cada una tendrá un avatar con sus iniciales; desde el paso 5, el personaje de su función.</p>
                <Field label="Líder del proyecto" hint="Convoca, presenta el contexto y tiene la última palabra."><TextInput value={leader} onChange={setLeader} placeholder="Nombre y apellido" autoFocus /></Field>
                <div>
                  <div className="mb-1.5 text-[14px] font-semibold">Participantes</div>
                  <ul className="mb-2 space-y-2">
                    <AnimatePresence initial={false}>
                      {others.map((n, i) => (
                        <motion.li key={n + i} layout initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 20 }} className="flex items-center gap-3 rounded-2xl bg-carbon-100 p-2 pr-1">
                          <span className="h-display grid h-10 w-10 place-items-center rounded-full bg-carbon-300 text-[14px] font-bold">{initialsOf(n)}</span>
                          <span className="min-w-0 flex-1 truncate font-semibold">{n}</span>
                          <button onClick={() => setOthers(others.filter((_, j) => j !== i))} aria-label={'Quitar a ' + n} className="grid h-11 w-11 place-items-center rounded-full text-mute-1 hover:bg-carbon-300 hover:text-paper"><X size={18} /></button>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                  <form className="flex gap-2" onSubmit={e => { e.preventDefault(); addPerson(); }}>
                    <TextInput ref={addRef} value={draft} onChange={setDraft} placeholder="Nombre de otra persona" aria-label="Agregar participante" disabled={people >= MAX_PLAYERS} />
                    <Button type="submit" variant="quiet" icon={<Plus size={18} />} disabled={!draft.trim() || people >= MAX_PLAYERS}>Agregar</Button>
                  </form>
                  <div className="mt-2 flex items-center gap-2 text-[13.5px]" aria-live="polite">
                    <Users size={16} className="text-mute-2" />
                    <span className={people < MIN_PLAYERS ? 'text-[#F2B27A]' : 'text-mute-2'}>{people} {people === 1 ? 'persona' : 'personas'}{people < MIN_PLAYERS ? ` · faltan ${MIN_PLAYERS - people} para jugar` : people === MAX_PLAYERS ? ' · el máximo' : ''}</span>
                  </div>
                  <p className="mt-2 text-[13px] text-mute-2">Con más de 10, juegan las 10 personas con más dedicación y el resto recibe la ficha de juego al terminar.</p>
                </div>
              </div>
            )}
            {page === 2 && (
              <div className="space-y-7">
                <h1 className="h-display text-[34px] font-bold leading-tight sm:text-[44px]">¿Cómo juegan?</h1>
                <div>
                  <Eyebrow className="mb-2.5">Modalidad</Eyebrow>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Choice on={modality === 'presencial'} onClick={() => setModality('presencial')} icon={<Users size={22} />} title="Presencial" text="El equipo está en una sala. Quien conduce usa un dispositivo compartido o lo proyecta." />
                    <Choice on={modality === 'remota'} onClick={() => setModality('remota')} icon={<Video size={22} />} title="Remota" text="El líder comparte su pantalla en la videollamada. Las elecciones en silencio se mandan por el chat." />
                  </div>
                </div>
                {modality === 'presencial' && (
                  <div>
                    <Eyebrow className="mb-2.5">¿Cómo eligen las expectativas?</Eyebrow>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <Choice on={choiceMode === 'turnos'} onClick={() => setChoiceMode('turnos')} icon={<Smartphone size={22} />} title="Pasando este dispositivo" text="Cada persona elige en su turno, con la pantalla tapada para el resto." />
                      <Choice on={choiceMode === 'codigos'} onClick={() => setChoiceMode('codigos')} icon={<Package size={22} />} title="Con las cartas del kit" text="Cada persona anota sus códigos en su ficha y el líder los carga." />
                    </div>
                  </div>
                )}
                <div>
                  <Eyebrow className="mb-2.5">¿Quién facilita?</Eyebrow>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Choice on={facilitation === 'lider'} onClick={() => setFacilitation('lider')} icon={<Hand size={22} />} title="El líder del proyecto" text="Conduce sin necesidad de facilitador." />
                    <Choice on={facilitation === 'externo'} onClick={() => setFacilitation('externo')} icon={<MonitorUp size={22} />} title="Un facilitador externo" text="Conduce alguien de afuera, por ejemplo de LUPE. El líder juega como uno más y conserva la última palabra." />
                  </div>
                  {facilitation === 'externo' && <div className="mt-3 max-w-[420px]"><Field label="Nombre de quien facilita"><TextInput value={facName} onChange={setFacName} placeholder="Opcional" /></Field></div>}
                </div>
              </div>
            )}
            {page === 3 && <Route people={people} project={project} />}
          </motion.div>
        </AnimatePresence>
      </main>
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-carbon-300/70 bg-carbon/90 backdrop-blur-md">
        <div className="pad-x mx-auto flex max-w-[960px] items-center gap-3 pt-3 safe-bottom">
          <span className="min-w-0 flex-1 truncate text-[14px] text-mute-2">{page === 3 ? `${people} personas · unos ${totalMinutes(people)} minutos` : page === 1 && people ? `Estimado: ${totalMinutes(Math.max(people, MIN_PLAYERS))} min` : ''}</span>
          <Button variant="primary" size="lg" disabled={!canNext} onClick={next} iconRight={<ArrowRight size={20} />}>{page === 3 ? 'Empezar la partida' : 'Seguir'}</Button>
        </div>
      </div>
    </div>
  );
}

function Choice({ on, onClick, icon, title, text }: { on: boolean; onClick: () => void; icon: React.ReactNode; title: string; text: string }) {
  return (
    <button onClick={onClick} aria-pressed={on} className={cx('flex h-full gap-3.5 rounded-[20px] border p-4 text-left transition-colors', on ? 'border-paper bg-paper text-carbon' : 'border-carbon-300 bg-carbon-100 hover:border-carbon-500')}>
      <span className={cx('grid h-11 w-11 shrink-0 place-items-center rounded-xl', on ? 'bg-carbon text-paper' : 'bg-carbon-200')}>{icon}</span>
      <span><span className="h-display block text-[18px] font-bold">{title}</span><span className={cx('mt-0.5 block text-[14.5px]', on ? 'text-carbon/70' : 'text-mute-1')}>{text}</span></span>
    </button>
  );
}

function Route({ people, project }: { people: number; project: string }) {
  const exact = totalMinutesExact(people);
  return (
    <div className="space-y-8">
      <div>
        <Eyebrow className="mb-2">Así va a ser la partida de «{project}»</Eyebrow>
        <div className="flex flex-wrap items-end gap-x-5 gap-y-2">
          <div className="h-display text-[72px] font-bold leading-none sm:text-[96px]">{totalMinutes(people)}<span className="ml-2 text-[24px] text-mute-1 sm:text-[30px]">min</span></div>
          <div className="pb-2 text-[15px] text-mute-1">80 minutos + 3,5 por persona × {people} = {exact.toString().replace('.', ',')} min.<br />El margen hasta las 2 horas queda para desbloquear desacuerdos.</div>
        </div>
      </div>
      <div>
        <Eyebrow className="mb-3">El recorrido, carta por carta</Eyebrow>
        <ol className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-3 lg:mx-0 lg:grid lg:grid-cols-8 lg:overflow-visible lg:px-0">
          {STEPS.map((st, i) => (
            <motion.li key={st.index} initial={{ opacity: 0, y: 30, rotate: -6 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ delay: i * .07, type: 'spring', damping: 16 }} className="w-[112px] shrink-0 lg:w-auto">
              <GuideCard code={st.guide ?? 'G0'} />
              <div className="mt-2 text-[13.5px] font-semibold leading-tight">{st.index === 0 ? 'Apertura' : `${st.index}. ${st.short}`}</div>
              <div className="text-[12.5px] text-mute-2">{formatMinutes(stepMinutes(st.index, people))}</div>
            </motion.li>
          ))}
        </ol>
      </div>
      <div className="rounded-2xl border border-carbon-300 bg-carbon-100 p-4 text-[14.5px] text-mute-1">
        La carta <b className="text-paper">Cinco dedos</b> queda a mano en todos los pasos: cada acuerdo se cierra votando con la mano. El progreso se guarda solo en este dispositivo.
      </div>
    </div>
  );
}
