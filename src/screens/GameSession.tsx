// Game Session Layout: proyecto, paso, progreso, tiempos, participantes, carta guía, área de juego y acciones.
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CalendarClock, Check, ChevronRight, FileText, Hand, Home, Menu, Pause, PenLine, Play, Trash2, Volume2, VolumeX } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { logoMark } from '../art/symbols';
import { GUIDE_BY_CODE, NN_BY_CODE } from '../domain/catalog';
import { recorderOf, stepGate, leaderOf } from '../domain/rules';
import { elapsedNow } from '../domain/session';
import { STEPS, formatClock, formatMinutes, stepMinutes, stepMs, totalMinutes } from '../domain/timing';
import type { Session } from '../domain/types';
import { useGame } from '../store/game';
import { useUI } from '../store/ui';
import { GuideCard } from '../ui/cards';
import { FiveFingersSheet } from '../ui/FiveFingers';
import { Avatar, beep, Button, ConfirmButton, cx, Eyebrow, IconButton, Pill, Sheet, Svg, toast, useNow } from '../ui/kit';
import { AgreementsSheet, HowToSheet, PendingSheet, ZoomSheet } from '../ui/Sheets';
import { Step0 } from './steps/Step0';
import { Step1 } from './steps/Step1';
import { Step2 } from './steps/Step2';
import { Step3 } from './steps/Step3';
import { Step4 } from './steps/Step4';
import { Step5 } from './steps/Step5';
import { Step6 } from './steps/Step6';
import { Step7 } from './steps/Step7';

export interface StepProps { s: Session; sub: number; setSub: (n: number) => void }

export const SUBS: Record<number, string[]> = {
  3: ['Elección en silencio', 'Ronda'],
  5: ['Lugar', 'Funciones', 'Chequeo', 'Tándems'],
  6: ['Elegir 3', 'Prendas', 'Cerrar'],
  7: ['Compromisos', 'Lectura', 'De memoria', 'Cinco dedos', 'Firmas']
};

const STEP_VIEWS = [Step0, Step1, Step2, Step3, Step4, Step5, Step6, Step7];

// Nombres del sistema de componentes del brief
export const SessionTimer = (p: { s: Session }) => <SessionTimerPill s={p.s} />;

export function GameSession({ s }: { s: Session }) {
  const dispatch = useGame(g => g.dispatch);
  const viewStepRaw = useUI(u => u.viewStep);
  const setViewStep = useUI(u => u.setViewStep);
  const ui = useUI();
  const step = Math.min(7, viewStepRaw ?? s.activeStep);
  const consulting = !s.isDemo && step < s.activeStep;
  const sub = s.sub[step] ?? 0;
  const setSub = (n: number) => { dispatch({ type: 'sub/set', step, value: n }); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const [gate, setGate] = useState<{ warnings: string[]; blocking: string[] } | null>(null);
  const prefsSound = useGame(g => g.prefs.sound);

  // El timer arranca la primera vez que se abre una partida real.
  useEffect(() => {
    if (!s.isDemo && !s.timer.running && s.timer.sessionElapsed === 0 && s.activeStep === 0) dispatch({ type: 'timer/start', now: Date.now() });
  }, []);
  useEffect(() => {
    if (!s.timer.running) return;
    const t = setInterval(() => dispatch({ type: 'timer/heartbeat', now: Date.now() }), 15000);
    return () => clearInterval(t);
  }, [s.timer.running]);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [step]);

  // Aviso al llegar a cero: informa sin cambiar de paso ni borrar nada.
  const now = useNow(s.timer.running, 1000);
  const el = elapsedNow(s, now);
  const left = stepMs(s.activeStep, s.participants.length) - el.step;
  useEffect(() => {
    if (left <= 0 && s.timer.running && !s.timer.overtimeNotified[s.activeStep] && s.activeStep <= 7) {
      dispatch({ type: 'timer/overtime', step: s.activeStep });
      toast(`Se cumplió el tiempo de «${STEPS[s.activeStep].title}». Pueden cerrar el paso o tomarse un minuto más.`, 'warn');
      if (prefsSound) beep();
    }
  }, [left <= 0]);

  const subs = SUBS[step];
  const advance = () => {
    dispatch({ type: 'step/advance', now: Date.now() });
    setViewStep(null);
    setGate(null);
  };
  const onContinue = () => {
    if (consulting) { setViewStep(null); return; }
    if (s.isDemo && step < s.activeStep) {
      if (subs && sub < subs.length - 1) { setSub(sub + 1); return; }
      setViewStep(step + 1); return;
    }
    if (subs && sub < subs.length - 1) { setSub(sub + 1); return; }
    const g = stepGate(s, step);
    if (step === 7) {
      if (g.blocking.length) { setGate(g); return; }
      dispatch({ type: 'session/finish', now: Date.now() });
      setViewStep(null);
      return;
    }
    if (g.blocking.length || g.warnings.length) { setGate(g); return; }
    advance();
  };

  const nextLabel = consulting ? `Volver al paso ${s.activeStep}` : subs && sub < subs.length - 1 ? subs[sub + 1] : step === 7 ? 'Cerrar la partida' : step === 0 ? 'Empezar el paso 1' : `Paso ${step + 1}`;
  const View = STEP_VIEWS[step];

  return (
    <div className="table-bg min-h-[100dvh]">
      <TopBar s={s} step={step} />
      <div className="mx-auto lg:grid lg:max-w-[1440px] lg:grid-cols-[290px_minmax(0,1fr)]">
        <Rail s={s} step={step} />
        <main className="pad-x min-w-0 pb-36 pt-4 lg:px-10 lg:pt-8">
          {consulting && (
            <div className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-carbon-300 bg-carbon-100 p-3 text-[14.5px]">
              <span className="min-w-0 flex-1">Estás consultando el paso {step}. La partida sigue en el paso {s.activeStep}; lo que cambies queda guardado.</span>
              <Button size="sm" variant="quiet" iconRight={<ArrowRight size={16} />} onClick={() => setViewStep(null)}>Ir al paso {s.activeStep}</Button>
            </div>
          )}
          {s.isDemo && <DemoBar />}
          <StepHeader s={s} step={step} />
          {subs && <SubNav subs={subs} sub={sub} setSub={setSub} />}
          <motion.div key={step + '-' + sub} initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .24, ease: [.2, .8, .2, 1] }}>
            <View s={s} sub={sub} setSub={setSub} />
          </motion.div>
        </main>
      </div>
      <BottomBar s={s} step={step} nextLabel={nextLabel} onContinue={onContinue} onBack={subs && sub > 0 ? () => setSub(sub - 1) : step > 0 ? () => setViewStep(step - 1) : undefined} />
      <Sheet open={!!gate} onClose={() => setGate(null)} title={gate?.blocking.length ? 'Antes de seguir' : 'Antes de seguir, revisen esto'} subtitle={gate?.blocking.length ? 'Esto hace falta para pasar al siguiente paso.' : 'Pueden completarlo ahora o seguir igual. Nada de lo escrito se pierde.'}
        footer={gate && (
          <div className="flex flex-col gap-2 sm:flex-row-reverse">
            {!gate.blocking.length && <Button variant="primary" block size="lg" onClick={advance}>Seguir igual</Button>}
            <Button variant={gate.blocking.length ? 'primary' : 'secondary'} block onClick={() => setGate(null)}>Completar ahora</Button>
          </div>
        )}>
        <ul className="space-y-2">
          {gate?.blocking.map(w => <li key={w} className="flex gap-2.5 rounded-xl bg-[#2A1616] p-3 text-[15px] text-[#F7C6C7]"><span className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-rojo" />{w}</li>)}
          {gate?.warnings.map(w => <li key={w} className="flex gap-2.5 rounded-xl bg-carbon-50 p-3 text-[15px] text-mute-1"><span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-naranja" />{w}</li>)}
        </ul>
      </Sheet>
      <FiveFingersSheet />
      <PendingSheet />
      <AgreementsSheet />
      <ZoomSheet />
      <HowToSheet />
      <SessionMenu s={s} open={ui.menu} onClose={() => ui.set({ menu: false })} />
    </div>
  );
}

function DemoBar() {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl bg-amarillo px-4 py-2.5 text-[14px] font-semibold text-carbon">
      <span className="rounded-full bg-carbon px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amarillo">Demo</span>
      Datos ficticios para conocer Tándem. Recorran los pasos con la barra de arriba.
    </div>
  );
}

function SubNav({ subs, sub, setSub }: { subs: string[]; sub: number; setSub: (n: number) => void }) {
  return (
    <nav aria-label="Etapas del paso" className="no-scrollbar -mx-4 mb-5 flex gap-1.5 overflow-x-auto px-4 lg:mx-0 lg:px-0">
      {subs.map((label, i) => (
        <button key={label} onClick={() => setSub(i)} aria-current={i === sub ? 'step' : undefined}
          className={cx('inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full pl-1.5 pr-3.5 text-[14px] font-semibold transition-colors', i === sub ? 'bg-paper text-carbon' : i < sub ? 'bg-carbon-200 text-paper' : 'bg-carbon-100 text-mute-2 hover:text-paper')}>
          <span className={cx('grid h-7 w-7 place-items-center rounded-full text-[12px] font-bold', i === sub ? 'bg-carbon text-paper' : i < sub ? 'bg-verde text-carbon' : 'bg-carbon-300 text-mute-1')}>{i < sub ? <Check size={14} strokeWidth={3} /> : i + 1}</span>{label}
        </button>
      ))}
    </nav>
  );
}

export function SessionTimerPill({ s, compact }: { s: Session; compact?: boolean }) {
  const now = useNow(s.timer.running, 1000);
  const el = elapsedNow(s, now);
  const total = stepMs(s.activeStep, s.participants.length);
  const left = total - el.step;
  const over = left < 0;
  const set = useUI(u => u.set);
  const pct = Math.max(0, Math.min(1, el.step / total));
  if (s.activeStep > 7) return null;
  return (
    <button onClick={() => set({ menu: true })} aria-label={`Tiempo del paso ${s.activeStep}: ${over ? 'excedido ' + formatClock(-left) : 'quedan ' + formatClock(left)}${s.timer.running ? '' : ', en pausa'}`}
      className={cx('relative inline-flex min-h-[40px] items-center gap-2 overflow-hidden rounded-full border px-3 text-[14px] font-semibold tabular', over ? 'border-[#5A3A20] bg-[#3A2616] text-[#F2B27A]' : 'border-carbon-300 bg-carbon-100 text-paper')}>
      <span className="absolute inset-y-0 left-0 bg-white/[.06]" style={{ width: `${pct * 100}%` }} aria-hidden />
      <span className="relative">{s.timer.running ? <span className={cx('block h-2 w-2 rounded-full', over ? 'bg-naranja pulse-soft' : 'bg-verde')} /> : <Pause size={14} />}</span>
      <span className="relative">{over ? '+' + formatClock(-left) : formatClock(left)}</span>
      {!compact && <span className="relative hidden text-mute-2 sm:inline">de {formatMinutes(stepMinutes(s.activeStep, s.participants.length))}</span>}
    </button>
  );
}

function TopBar({ s, step }: { s: Session; step: number }) {
  const set = useUI(u => u.set);
  const setViewStep = useUI(u => u.setViewStep);
  return (
    <header className="sticky top-0 z-40 border-b border-carbon-300/70 bg-carbon/85 backdrop-blur-md" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <div className="pad-x mx-auto flex h-[60px] max-w-[1440px] items-center gap-2 lg:px-6">
        <IconButton label="Menú de la partida" onClick={() => set({ menu: true })}><Menu size={22} /></IconButton>
        <Svg html={logoMark()} className="hidden w-9 sm:inline-block" label="Tándem" />
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate text-[13px] text-mute-2">{s.setup.project}{s.isDemo ? ' · demo' : ''}</div>
          <div className="truncate text-[15px] font-semibold">{step === 0 ? 'Apertura' : `Paso ${step} de 7 · ${STEPS[step].short}`}</div>
        </div>
        <NNStrip s={s} />
        <SessionTimerPill s={s} />
      </div>
      <div className="pad-x mx-auto max-w-[1440px] pb-2 lg:px-6">
        <div className="flex gap-1" role="list" aria-label="Progreso de la partida">
          {STEPS.map(st => {
            const done = st.index < s.activeStep || s.activeStep > 7;
            const current = st.index === step;
            const reachable = s.isDemo || st.index <= s.activeStep;
            return (
              <button key={st.index} role="listitem" disabled={!reachable} onClick={() => setViewStep(st.index === s.activeStep ? null : st.index)}
                aria-label={`${st.index === 0 ? 'Apertura' : 'Paso ' + st.index + ', ' + st.title}${done ? ', completo' : current ? ', en pantalla' : ''}`} aria-current={current ? 'step' : undefined}
                className="group relative h-6 flex-1 disabled:cursor-default">
                <span className={cx('absolute inset-x-0 top-1/2 h-[5px] -translate-y-1/2 rounded-full transition-colors', current ? 'bg-paper' : done ? 'bg-mute-1' : 'bg-carbon-300', reachable && !current && 'group-hover:bg-mute-2')} />
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}

/** Los tres no negociables, a la vista una vez confirmados (y ocultos antes de decirlos de memoria). */
function NNStrip({ s }: { s: Session }) {
  const confirmed = s.decisions.some(d => d.context === 'no-negociables' && d.outcome !== 'abierta');
  const zoom = useUI(u => u.set);
  if (!confirmed || s.nonNegotiables.length !== 3) return null;
  const hidden = s.activeStep === 7 && s.nnRecall === 'pendiente';
  return (
    <div className="hidden items-center gap-1.5 md:flex" aria-label="Nuestros no negociables">
      {s.nonNegotiables.map(c => (
        <button key={c} disabled={hidden} onClick={() => zoom({ zoom: { code: c } })} title={hidden ? 'Se revelan antes de firmar' : NN_BY_CODE[c].text}
          className={cx('h-9 rounded-lg px-2.5 text-[12.5px] font-bold h-display', hidden ? 'bg-[#2A241B] text-kraft/50' : 'bg-kraft text-kraft-ink hover:brightness-105')}>
          {hidden ? '· · ·' : c}
        </button>
      ))}
    </div>
  );
}

function Rail({ s, step }: { s: Session; step: number }) {
  const setViewStep = useUI(u => u.setViewStep);
  const now = useNow(s.timer.running, 1000);
  const el = elapsedNow(s, now);
  const rec = recorderOf(s);
  return (
    <aside className="sticky top-[93px] hidden h-[calc(100dvh-93px)] overflow-y-auto border-r border-carbon-300/70 px-5 py-6 lg:block">
      <Eyebrow className="mb-3">Recorrido</Eyebrow>
      <ol className="space-y-1">
        {STEPS.map(st => {
          const done = st.index < s.activeStep;
          const reachable = s.isDemo || st.index <= s.activeStep;
          return (
            <li key={st.index}>
              <button disabled={!reachable} onClick={() => setViewStep(st.index === s.activeStep ? null : st.index)} aria-current={st.index === step ? 'step' : undefined}
                className={cx('flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left transition-colors', st.index === step ? 'bg-carbon-200' : reachable ? 'hover:bg-carbon-100' : 'opacity-50')}>
                <span className="w-7 shrink-0"><GuideCard code={st.guide ?? 'G0'} /></span>
                <span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-semibold">{st.index === 0 ? 'Apertura' : `${st.index}. ${st.short}`}</span><span className="block text-[12px] text-mute-2">{formatMinutes(stepMinutes(st.index, s.participants.length))}</span></span>
                {done ? <Check size={16} className="text-verde" /> : st.index === s.activeStep ? <span className="h-2 w-2 rounded-full bg-amarillo" /> : null}
              </button>
            </li>
          );
        })}
      </ol>
      <div className="mt-6 rounded-2xl bg-carbon-100 p-3.5">
        <Eyebrow>Sesión</Eyebrow>
        <div className="mt-1 flex items-baseline gap-2"><span className="h-display text-[26px] font-bold tabular">{formatClock(el.session)}</span><span className="text-[13px] text-mute-2">de {totalMinutes(s.participants.length)} min</span></div>
        <div className="mt-1 text-[12.5px] text-mute-2">{s.timer.running ? 'En curso' : 'En pausa'} · el margen hasta 2 horas es para desbloqueos</div>
      </div>
      <div className="mt-6">
        <Eyebrow className="mb-2">Equipo · {s.participants.length}</Eyebrow>
        <ul className="space-y-2">
          {s.participants.map(p => (
            <li key={p.id} className="flex items-center gap-2.5">
              <Avatar p={p} s={s} size={34} />
              <span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-semibold">{p.name}</span><span className="block truncate text-[12px] text-mute-2">{p.place === 'lider' ? 'Líder' : p.place === 'aprendiz' ? 'Aprendiz' : 'Participante'}{p.note ? ' · ' + p.note : ''}</span></span>
              {rec?.id === p.id && <span title="Registra los acuerdos"><PenLine size={15} className="text-amarillo" /></span>}
            </li>
          ))}
        </ul>
        {s.setup.facilitation === 'externo' && <p className="mt-3 text-[12.5px] text-mute-2">Facilita: {s.setup.facilitatorName || 'facilitador externo'}. El líder conserva la última palabra.</p>}
      </div>
    </aside>
  );
}

function StepHeader({ s, step }: { s: Session; step: number }) {
  const st = STEPS[step];
  const g = st.guide ? GUIDE_BY_CODE[st.guide] : null;
  const zoom = useUI(u => u.set);
  const [open, setOpen] = useState(false);
  const rec = recorderOf(s);
  const n = s.participants.length;
  const text = g ? g.text : 'El líder presenta el proyecto, el contexto y las restricciones. Es una conversación: la tecnología acompaña, no interrumpe.';
  return (
    <section className="mb-5 flex gap-4 lg:mb-7 lg:gap-6">
      <motion.button key={step} initial={{ rotateY: 90, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} transition={{ duration: .45, ease: [.2, .8, .2, 1] }}
        onClick={() => zoom({ zoom: { code: st.guide ?? 'G0', note: g ? undefined : 'La apertura no tiene carta: antes de empezar, las cartas guía se ponen en fila sobre la mesa, en el orden de los pasos.' } })}
        className="w-[68px] shrink-0 self-start sm:w-[88px] lg:w-[118px]" aria-label={`Ver la carta guía ${st.guide ?? 'de apertura'}`}>
        <GuideCard code={st.guide ?? 'G0'} />
      </motion.button>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Eyebrow>{step === 0 ? 'Apertura' : `Paso ${step} · ${st.guide}`}</Eyebrow>
          <span className="text-[12.5px] text-mute-2">{g?.time ?? '5 min'} · {formatMinutes(stepMinutes(step, n))} para {n} personas</span>
        </div>
        <h1 className="h-display mt-1 text-[26px] font-bold leading-[1.08] balance sm:text-[32px] lg:text-[40px]">{st.title}</h1>
        <p className={cx('mt-2 max-w-[68ch] text-[15px] text-mute-1 pretty sm:text-[16px]', !open && 'line-clamp-3 sm:line-clamp-none')}>{text}</p>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <button className="min-h-[36px] text-[13.5px] font-semibold text-mute-1 underline underline-offset-4 hover:text-paper sm:hidden" onClick={() => setOpen(!open)}>{open ? 'Leer menos' : 'Leer la carta'}</button>
          {step > 0 && <Pill className="mt-1"><PenLine size={13} /> Registra {rec?.name ?? leaderOf(s).name}</Pill>}
        </div>
      </div>
    </section>
  );
}

function BottomBar({ s, step, nextLabel, onContinue, onBack }: { s: Session; step: number; nextLabel: string; onContinue: () => void; onBack?: () => void }) {
  const set = useUI(u => u.set);
  const openFive = useUI(u => u.openFive);
  const tool = 'relative flex h-[52px] w-[52px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-2xl text-[10.5px] font-semibold leading-tight text-mute-1 hover:bg-carbon-200 hover:text-paper xs:w-[58px] sm:w-[66px] sm:text-[11px]';
  return (
    <nav aria-label="Acciones de la partida" className="fixed inset-x-0 bottom-0 z-40 border-t border-carbon-300/70 bg-carbon/90 backdrop-blur-md" style={{ paddingLeft: 'env(safe-area-inset-left)', paddingRight: 'env(safe-area-inset-right)' }}>
      <div className="mx-auto flex max-w-[1440px] items-center gap-1 px-2 pt-2 safe-bottom lg:pl-[306px] lg:pr-10">
        <button className={tool} onClick={() => openFive({ context: 'libre', topic: 'Acuerdo', proposal: '' })}><Hand size={20} />Cinco dedos</button>
        <button className={tool} onClick={() => set({ pendings: true })}>
          <CalendarClock size={20} />Pendientes
          {s.pendings.length > 0 && <span className="absolute right-1.5 top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-amarillo px-1 text-[10.5px] font-bold text-carbon">{s.pendings.length}</span>}
        </button>
        <button className={tool} onClick={() => set({ agreements: true })}><FileText size={20} />Acuerdos</button>
        <div className="min-w-0 flex-1" />
        {onBack && <IconButton label="Atrás" onClick={onBack} className="hidden sm:inline-grid"><ArrowLeft size={20} /></IconButton>}
        <Button variant="primary" size="lg" className="min-w-0 max-w-[52vw] shrink !px-4 sm:max-w-none sm:!px-6" onClick={onContinue} iconRight={<ChevronRight size={20} />}>
          <span className="truncate">{nextLabel}</span>
        </Button>
      </div>
      <span className="sr-only">Paso actual: {step}</span>
    </nav>
  );
}

function SessionMenu({ s, open, onClose }: { s: Session; open: boolean; onClose: () => void }) {
  const dispatch = useGame(g => g.dispatch);
  const go = useGame(g => g.go);
  const remove = useGame(g => g.remove);
  const sound = useGame(g => g.prefs.sound);
  const setSound = useGame(g => g.setSound);
  const set = useUI(u => u.set);
  const now = useNow(open && s.timer.running, 1000);
  const el = elapsedNow(s, now);
  const firstBtn = useRef<HTMLButtonElement>(null);
  return (
    <Sheet open={open} onClose={onClose} title={s.setup.project} subtitle={[s.setup.organization, s.setup.modality === 'remota' ? 'Remota' : 'Presencial', `${s.participants.length} personas`].filter(Boolean).join(' · ')}>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-2xl bg-carbon-50 p-3"><Eyebrow>Paso {s.activeStep > 7 ? 7 : s.activeStep}</Eyebrow><div className="h-display mt-1 text-[24px] font-bold tabular">{formatClock(el.step)}</div><div className="text-[12.5px] text-mute-2">de {formatMinutes(stepMinutes(Math.min(7, s.activeStep), s.participants.length))}</div></div>
          <div className="rounded-2xl bg-carbon-50 p-3"><Eyebrow>Sesión</Eyebrow><div className="h-display mt-1 text-[24px] font-bold tabular">{formatClock(el.session)}</div><div className="text-[12.5px] text-mute-2">estimado {totalMinutes(s.participants.length)} min</div></div>
        </div>
        <Button ref={firstBtn} block variant={s.timer.running ? 'quiet' : 'primary'} icon={s.timer.running ? <Pause size={18} /> : <Play size={18} />} onClick={() => dispatch({ type: s.timer.running ? 'timer/pause' : 'timer/start', now: Date.now() })}>
          {s.timer.running ? 'Pausar la partida' : 'Reanudar la partida'}
        </Button>
        <div className="divide-y divide-carbon-300 rounded-2xl bg-carbon-50">
          <MenuRow icon={sound ? <Volume2 size={18} /> : <VolumeX size={18} />} label="Sonido al terminar el tiempo" value={sound ? 'Activado' : 'Desactivado'} onClick={() => setSound(!sound)} />
          <MenuRow icon={<FileText size={18} />} label="Cómo se juega" onClick={() => { onClose(); set({ howTo: 'pasos' }); }} />
          <MenuRow icon={<Home size={18} />} label="Salir al inicio" value="La partida queda guardada" onClick={() => { onClose(); go('inicio'); }} />
        </div>
        <div className="rounded-2xl border border-carbon-300 p-3 text-[13.5px] text-mute-2">
          La partida se guarda sola en este dispositivo y en este navegador. Si borran los datos del navegador, se pierde.
          <div className="mt-3"><ConfirmButton label="Borrar esta partida" confirmLabel="Sí, borrarla" icon={<Trash2 size={16} />} onConfirm={() => { onClose(); remove(s.id); toast('Partida borrada de este dispositivo.'); }} /></div>
        </div>
        <div className="text-[12.5px] text-mute-2">Conduce {leaderOf(s).name}{s.setup.facilitation === 'externo' ? ` · facilita ${s.setup.facilitatorName || 'un facilitador externo'}` : ''}.</div>
      </div>
    </Sheet>
  );
}

function MenuRow({ icon, label, value, onClick }: { icon: React.ReactNode; label: string; value?: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex min-h-[52px] w-full items-center gap-3 px-3.5 text-left hover:bg-carbon-200 first:rounded-t-2xl last:rounded-b-2xl">
      <span className="text-mute-1">{icon}</span><span className="flex-1 text-[15px] font-semibold">{label}</span>{value && <span className="text-[13px] text-mute-2">{value}</span>}<ChevronRight size={18} className="text-mute-2" />
    </button>
  );
}
