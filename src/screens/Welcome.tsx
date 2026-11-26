// Bienvenida: primera impresión, inicio rápido y acceso a «Cómo se juega».
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Clock, FolderOpen, KeyRound, Layers, Package, Play, Trash2, Users } from 'lucide-react';
import { useState } from 'react';
import { logoMark } from '../art/symbols';
import { STEPS } from '../domain/timing';
import { useGame } from '../store/game';
import { useUI } from '../store/ui';
import { CharacterCard, ExpectationCard, GuideCard, NNCard, ObjectiveCard } from '../ui/cards';
import { Button, ConfirmButton, cx, Eyebrow, formatDate, Sheet, Svg } from '../ui/kit';
import { HowToSheet } from '../ui/Sheets';
import { KitSheet, OrderKitSheet } from './Commercial';

const FAN = [
  { el: <GuideCard code="G4" />, r: -18, x: -150, y: 34 },
  { el: <ObjectiveCard code="O02" />, r: 18, x: 150, y: 34 },
  { el: <ExpectationCard code="E07" />, r: -9, x: -78, y: 8 },
  { el: <NNCard code="N09" />, r: 9, x: 78, y: 8 },
  { el: <CharacterCard code="R01" />, r: 0, x: 0, y: -8 }
];

export function Welcome() {
  const sessions = useGame(g => g.sessions);
  const currentId = useGame(g => g.currentId);
  const open = useGame(g => g.open);
  const go = useGame(g => g.go);
  const startDemo = useGame(g => g.startDemo);
  const remove = useGame(g => g.remove);
  const set = useUI(u => u.set);
  const [saved, setSaved] = useState(false);
  const [kit, setKit] = useState(false);
  const [order, setOrder] = useState(false);
  const list = Object.values(sessions).sort((a, b) => b.updatedAt - a.updatedAt);
  const resume = (currentId && sessions[currentId]) || list.find(s => !s.isDemo && !s.finishedAt) || list[0];

  return (
    <div className="table-bg grain min-h-[100dvh] overflow-hidden">
      <header className="pad-x mx-auto flex max-w-[1280px] items-center gap-3 pt-5 sm:pt-7" style={{ paddingTop: 'max(20px, env(safe-area-inset-top))' }}>
        <Svg html={logoMark()} className="w-11" label="Tándem" />
        <span className="h-display text-[22px] font-bold">Tándem</span>
        <span className="hidden text-[13px] text-mute-2 sm:inline">· una metodología de LUPE</span>
        <span className="flex-1" />
        <button onClick={() => set({ howTo: 'pasos' })} className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-3 text-[14.5px] font-semibold text-mute-1 hover:bg-carbon-200 hover:text-paper"><BookOpen size={18} /> <span className="hidden xs:inline">Cómo se juega</span></button>
      </header>

      <main className="pad-x mx-auto grid grid-cols-1 max-w-[1280px] items-center gap-8 pb-12 pt-6 lg:min-h-[calc(100dvh-90px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-6 lg:pt-0">
        <div className="relative order-1 mx-auto h-[196px] w-full max-w-[520px] xs:h-[220px] sm:h-[340px] lg:order-2 lg:h-[520px]" aria-hidden>
          <div className="absolute inset-0 grid place-items-center">
            <div className="relative h-0 w-0 scale-[.5] xs:scale-[.56] sm:scale-[.85] lg:scale-[1.25]">
              {FAN.map((c, i) => (
                <motion.div key={i} className="absolute left-0 top-0 w-[150px]" style={{ marginLeft: -75, marginTop: -105 }}
                  initial={{ x: 0, y: 80, rotate: 0, opacity: 0 }} animate={{ x: c.x, y: c.y, rotate: c.r, opacity: 1 }} transition={{ delay: .15 + i * .08, type: 'spring', damping: 16, stiffness: 120 }}>
                  <div className="floaty" style={{ animationDelay: `${i * .6}s` }}>{c.el}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        <div className="order-2 lg:order-1">
          <Eyebrow className="mb-3">Onboarding de proyectos</Eyebrow>
          <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .1 }} className="h-display text-[36px] font-bold leading-[1.02] balance xs:text-[40px] sm:text-[56px] lg:text-[68px]">
            Todo gran proyecto empieza con un equipo alineado
          </motion.h1>
          <p className="mt-3 max-w-[54ch] text-[16px] leading-relaxed text-mute-1 sm:mt-4 sm:text-[18px]">
            Tándem es una partida de onboarding. En menos de dos horas, el equipo sale con un objetivo compartido, expectativas dichas, funciones claras, tres no negociables y sus acuerdos firmados.
          </p>
          <ul className="mt-5 flex flex-wrap gap-1.5 sm:mt-6 sm:gap-2" aria-label="La partida en números">
            {[[<Users size={15} key="u" />, '3 a 10 personas'], [<Clock size={15} key="c" />, 'Hasta 2 horas'], [<Layers size={15} key="l" />, '73 cartas'], [<span key="s" className="h-display text-[13px] font-bold">7</span>, 'pasos'], [<span key="t" className="h-2 w-2 rounded-full bg-verde" />, 'Un equipo alineado']].map(([icon, label], i) => (
              <li key={i} className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-carbon-300 bg-carbon-100/70 px-3 text-[13px] font-semibold sm:min-h-[36px] sm:gap-2 sm:px-3.5 sm:text-[14px]">{icon}{label}</li>
            ))}
          </ul>
          <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap">
            <Button variant="primary" size="lg" iconRight={<ArrowRight size={20} />} onClick={() => go('nueva')}>Iniciar una partida</Button>
            {resume && <Button variant="secondary" size="lg" icon={<Play size={18} />} onClick={() => open(resume.id)}>Continuar mi partida</Button>}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1">
            <button onClick={startDemo} className="min-h-[44px] text-[15px] font-semibold text-paper underline decoration-amarillo decoration-2 underline-offset-[6px] hover:decoration-paper">Ver la demo con un equipo de ejemplo</button>
            {list.length > 0 && <button onClick={() => setSaved(true)} className="inline-flex min-h-[44px] items-center gap-1.5 text-[14.5px] font-semibold text-mute-1 hover:text-paper"><FolderOpen size={16} /> Partidas en este dispositivo ({list.length})</button>}
          </div>
          {resume && <p className="mt-1 text-[13.5px] text-mute-2">Última partida: {resume.setup.project}{resume.isDemo ? ' (demo)' : ''} · {resume.finishedAt ? 'firmada' : resume.activeStep === 0 ? 'en la apertura' : 'en el paso ' + resume.activeStep}</p>}

          <div className="mt-10 grid grid-cols-1 gap-2 border-t border-carbon-300/70 pt-5 text-[14px] sm:grid-cols-2">
            <button onClick={() => setKit(true)} className="flex min-h-[48px] items-center gap-3 rounded-2xl px-3 text-left text-mute-1 hover:bg-carbon-100 hover:text-paper"><KeyRound size={18} /><span><b className="text-paper">¿Tenés el kit?</b> Registrá el código del QR</span></button>
            <button onClick={() => setOrder(true)} className="flex min-h-[48px] items-center gap-3 rounded-2xl px-3 text-left text-mute-1 hover:bg-carbon-100 hover:text-paper"><Package size={18} /><span><b className="text-paper">Pedí el kit impreso</b> para jugar en la mesa</span></button>
          </div>
          <p className="mt-4 text-[12.5px] text-mute-2">Las partidas se guardan solo en este dispositivo y en este navegador.</p>
        </div>
      </main>

      <Sheet open={saved} onClose={() => setSaved(false)} title="Partidas en este dispositivo" subtitle="Se guardan en este navegador. Si borran sus datos, se pierden.">
        <ul className="space-y-2">
          {list.map(s => (
            <li key={s.id} className="rounded-2xl border border-carbon-300 bg-carbon-50 p-3">
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold">{s.setup.project}{s.isDemo && <span className="ml-2 rounded-full bg-amarillo px-2 py-0.5 text-[11px] font-bold uppercase text-carbon">Demo</span>}</div>
                  <div className="text-[13px] text-mute-2">{[s.setup.organization, formatDate(s.setup.date), `${s.participants.length} personas`, s.finishedAt ? 'firmada' : s.activeStep === 0 ? 'apertura' : `paso ${s.activeStep}`].filter(Boolean).join(' · ')}</div>
                </div>
                <Button size="sm" variant="quiet" onClick={() => { setSaved(false); open(s.id); }}>Abrir</Button>
              </div>
              <div className="mt-2"><ConfirmButton label="Borrar" confirmLabel="Sí, borrar" icon={<Trash2 size={15} />} onConfirm={() => remove(s.id)} /></div>
            </li>
          ))}
        </ul>
      </Sheet>
      <KitSheet open={kit} onClose={() => setKit(false)} />
      <OrderKitSheet open={order} onClose={() => setOrder(false)} />
      <HowToSheet />
      <span className="sr-only">{STEPS.length} etapas</span>
    </div>
  );
}

export const _cx = cx;
