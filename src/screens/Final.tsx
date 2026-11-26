// Pantalla final: lo que el equipo construyó, las fichas en PDF y, según cómo cerró, qué puede destrabar LUPE.
import { motion } from 'framer-motion';
import { ArrowRight, Download, FileText, Home, Lightbulb, Loader2, MessageCircle, PenLine, Search, Target, Users } from 'lucide-react';
import { useState } from 'react';
import { CATEGORY_BY_ID, FN_BY_CODE, NN_BY_CODE, OBJECTIVES } from '../domain/catalog';
import { buildMap, closureSignals, holdersOf, leaderOf } from '../domain/rules';
import { formatClock } from '../domain/timing';
import type { Session } from '../domain/types';
import { useGame } from '../store/game';
import { useUI } from '../store/ui';
import { CharacterCard, NNCard } from '../ui/cards';
import { CoincidenceMap } from '../ui/CoincidenceMap';
import { Avatar, Button, cx, Eyebrow, formatDate, formatShortDate, Pill, Sheet, Svg, toast } from '../ui/kit';
import { ZoomSheet } from '../ui/Sheets';
import { logoMark } from '../art/symbols';
import { exportPDF } from '../pdf/exporter';
import { ContactComposer } from './Commercial';
import { TandemPair } from './steps/Step5';

const IDEA_CARDS = ['E07', 'E14', 'E15', 'E18'];

export function recommendations(s: Session) {
  const sig = closureSignals(s);
  const held = new Set(s.participants.flatMap(p => s.functions[p.id] ?? []));
  const chosen = new Set(s.participants.flatMap(p => s.expectations[p.id]?.cards ?? []));
  const recs: { id: string; title: string; why: string; icon: typeof Target }[] = [];
  if (sig.includes('objetivo') || sig.includes('pendientes')) recs.push({ id: 'alcance', title: 'Definición y alcance', why: sig.includes('pendientes') ? `Quedaron ${s.pendings.length} ${s.pendings.length === 1 ? 'pendiente' : 'pendientes'} por decidir.` : 'El objetivo quedó incompleto.', icon: Target });
  if (sig.includes('desacuerdos') || sig.includes('tensiones') || sig.includes('funciones')) recs.push({ id: 'alineamiento', title: 'Alineamiento del equipo', why: sig.includes('desacuerdos') ? 'Hubo decisiones del líder con desacuerdo registrado.' : sig.includes('tensiones') ? 'El mapa mostró tensiones para seguir conversando.' : 'El chequeo de funciones dejó avisos.', icon: Users });
  if (!held.has('R04') || IDEA_CARDS.some(c => chosen.has(c))) recs.push({ id: 'ideacion', title: 'Ideación', why: !held.has('R04') ? 'Nadie tomó a la Inventora (R04), quien desarrolla propuestas.' : 'El equipo eligió expectativas de probar ideas nuevas.', icon: Lightbulb });
  if (!held.has('R06') || !held.has('R09')) recs.push({ id: 'investigacion', title: 'Investigación y medición', why: !held.has('R06') ? 'Nadie tomó a la Exploradora (R06), quien investiga.' : 'Nadie tomó al Astrónomo (R09), quien mira los resultados.', icon: Search });
  const top = recs.slice(0, 3);
  if (top.length < 3) top.push({ id: 'mitad', title: 'Chequeo a mitad de proyecto', why: 'Para revisar los acuerdos cuando el proyecto esté en marcha.', icon: MessageCircle });
  return { aligned: sig.length <= 1, signals: sig, recs: top };
}

export function Final({ s }: { s: Session }) {
  const go = useGame(g => g.go);
  const dispatch = useGame(g => g.dispatch);
  const zoom = useUI(u => u.set);
  const map = buildMap(s);
  const leader = leaderOf(s);
  const [busy, setBusy] = useState<string | null>(null);
  const [contact, setContact] = useState<string | null>(null);
  const closure = recommendations(s);
  const team = s.participants.map(p => ({ p, code: (s.functions[p.id] ?? [])[0] }));
  const signed = s.participants.filter(p => s.signatures[p.id]).length;
  const dl = async (kind: 'juego' | 'individual' | 'individuales', pid?: string) => {
    const key = kind + (pid ?? '');
    setBusy(key);
    try { await exportPDF(kind, s, pid); } catch (e) { console.error(e); toast('No se pudo generar el PDF. Probá de nuevo.', 'warn'); }
    setBusy(null);
  };
  const rec = closure.recs.find(r => r.id === contact);

  return (
    <div className="table-bg min-h-[100dvh]">
      <header className="pad-x mx-auto flex max-w-[1280px] items-center gap-3 pt-4" style={{ paddingTop: 'max(16px, env(safe-area-inset-top))' }}>
        <Svg html={logoMark()} className="w-10" label="Tándem" />
        <span className="h-display text-[20px] font-bold">Tándem</span>
        <span className="flex-1" />
        <Button size="sm" variant="ghost" icon={<Home size={17} />} onClick={() => go('inicio')}>Inicio</Button>
      </header>

      <section className="pad-x mx-auto max-w-[1280px] pb-10 pt-10 text-center sm:pt-16">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}><Eyebrow>{s.isDemo ? 'Demostración · ' : ''}Acuerdos firmados · {formatDate(s.setup.date)}</Eyebrow></motion.div>
        <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .1 }} className="h-display mx-auto mt-4 max-w-[14ch] text-[44px] font-bold leading-[.98] balance sm:text-[72px] lg:text-[96px]">
          Un equipo. Un objetivo. Un comienzo compartido.
        </motion.h1>
        <p className="mx-auto mt-5 max-w-[60ch] text-[17px] text-mute-1">{s.setup.project}{s.setup.organization ? ` · ${s.setup.organization}` : ''} · conduce {leader.name}</p>
        <div className="mx-auto mt-10 flex max-w-[1100px] flex-wrap justify-center gap-3 sm:gap-5">
          {team.map(({ p, code }, i) => (
            <motion.div key={p.id} initial={{ opacity: 0, y: 40, rotate: (i - team.length / 2) * 3 }} animate={{ opacity: 1, y: 0, rotate: (i - (team.length - 1) / 2) * 2.5 }} transition={{ delay: .25 + i * .08, type: 'spring', damping: 16 }} className="w-[96px] xs:w-[110px] sm:w-[140px]">
              {code ? <CharacterCard code={code} /> : <div className="tcard"><div className="tcard-slot grid place-items-center bg-carbon-200"><Avatar p={p} s={s} size={60} /></div></div>}
              <div className="mt-2 truncate text-[13.5px] font-semibold">{p.name}</div>
            </motion.div>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          <Pill tone="ok"><PenLine size={13} /> {signed} de {s.participants.length} firmas</Pill>
          {s.timer.sessionElapsed > 0 && <Pill>Duración: {formatClock(s.timer.sessionElapsed)}</Pill>}
          <Pill>{map.coincidences.length} coincidencias</Pill>
        </div>
      </section>

      <div className="pad-x mx-auto max-w-[1280px] space-y-14 pb-24">
        <Block title="Objetivo compartido">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {OBJECTIVES.map(o => (
              <div key={o.code} className="rounded-[22px] bg-paper p-5 text-carbon">
                <div className="text-[12.5px] font-bold uppercase tracking-wide text-carbon/50">{o.code} · {o.label}</div>
                <div className="h-display mt-2 text-[20px] font-semibold leading-snug">{s.objective[o.code] || '—'}</div>
              </div>
            ))}
          </div>
        </Block>

        <Block title="Mapa de coincidencias" aside={`${map.totalChoices} elecciones · ${map.emptyCategories.length ? map.emptyCategories.map(c => CATEGORY_BY_ID[c].name).join(', ') + ' vacío' : 'sin colores vacíos'}`}>
          <CoincidenceMap map={map} onOpen={code => zoom({ zoom: { code } })} />
        </Block>

        <Block title="Tres criterios compartidos">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {s.criteria.map((c, i) => (
              <div key={c.kind} className="rounded-[22px] border border-carbon-300 bg-carbon-100 p-5">
                <span className="h-display grid h-9 w-9 place-items-center rounded-full bg-paper text-[15px] font-bold text-carbon">{i + 1}</span>
                <div className="mt-3 text-[12.5px] font-bold uppercase tracking-wide text-mute-2">{c.kind}</div>
                <div className="mt-1 text-[17px] font-medium">{c.text || '—'}</div>
              </div>
            ))}
          </div>
        </Block>

        <Block title="Funciones y tándems">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {s.participants.map(p => {
              const cover = s.participants.find(x => x.id === s.tandems[p.id]);
              return (
                <div key={p.id} className="flex items-center gap-4 rounded-[22px] border border-carbon-300 bg-carbon-100 p-4">
                  <div className="min-w-0 flex-1">
                    <div className="h-display text-[18px] font-bold">{p.name}</div>
                    <div className="text-[14px] text-mute-1">{(s.functions[p.id] ?? []).map(c => `${FN_BY_CODE[c].character} (${c})`).join(' y ') || '—'}</div>
                    <div className="mt-1 text-[13px] text-mute-2">Lo cubre {cover?.name ?? '—'}</div>
                  </div>
                  <TandemPair s={s} a={p} b={cover} />
                </div>
              );
            })}
          </div>
        </Block>

        <Block title="Tres no negociables">
          <div className="grid max-w-[720px] grid-cols-3 gap-3 sm:gap-5">
            {s.nonNegotiables.map(c => <button key={c} onClick={() => zoom({ zoom: { code: c } })} aria-label={'Ver ' + c}><NNCard code={c} /></button>)}
          </div>
        </Block>

        <Block title="Compromisos" aside="El detalle de cada persona queda en su ficha individual.">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {s.participants.map(p => {
              const c = s.commitments[p.id];
              return (
                <div key={p.id} className="flex gap-3 rounded-[22px] border border-carbon-300 bg-carbon-100 p-4">
                  <Avatar p={p} s={s} size={44} />
                  <div className="min-w-0">
                    <div className="font-semibold">{p.name}{c?.date && <span className="ml-2 text-[13px] font-normal text-mute-2">para el {formatShortDate(c.date)}</span>}</div>
                    <div className="mt-0.5 text-[15px]">{c?.action || '—'}</div>
                    {c?.criterion && <div className="mt-1 text-[13.5px] text-mute-2">Cómo sabremos que se cumplió: {c.criterion}</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </Block>

        {(s.pendings.length > 0 || s.decisions.some(d => d.outcome === 'decision-lider')) && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {s.pendings.length > 0 && (
              <Block title="Pendientes">
                <ul className="space-y-2">{s.pendings.map(p => <li key={p.id} className="rounded-2xl bg-carbon-100 p-3.5 text-[15px]"><b>{p.what}</b><div className="text-[13.5px] text-mute-2">Decide {p.owner || '—'}{p.due ? ` · para el ${formatShortDate(p.due)}` : ''}</div></li>)}</ul>
              </Block>
            )}
            {s.decisions.some(d => d.outcome === 'decision-lider') && (
              <Block title="Desacuerdos registrados">
                <ul className="space-y-2">{s.decisions.filter(d => d.outcome === 'decision-lider').map(d => (
                  <li key={d.id} className="rounded-2xl bg-carbon-100 p-3.5 text-[15px]"><div className="text-[12.5px] font-bold uppercase tracking-wide text-mute-2">{d.topic}</div><div className="mt-0.5">{d.leaderDecision}</div>{d.dissent.map(x => <div key={x.pid} className="mt-1 text-[13.5px] text-mute-1">No estuvo de acuerdo {s.participants.find(p => p.id === x.pid)?.name}: {(x.reason || 'sin motivo escrito').replace(/[.\s]+$/, '')}.</div>)}</li>
                ))}</ul>
              </Block>
            )}
          </div>
        )}

        <Block title="Acuerdos firmados">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {s.participants.map(p => {
              const sig = s.signatures[p.id];
              return (
                <div key={p.id} className="rounded-[18px] bg-paper p-3 text-center text-carbon">
                  <div className="grid h-14 place-items-center">{sig?.dataUrl ? <img src={sig.dataUrl} alt={'Firma de ' + p.name} className="max-h-14" /> : sig ? <span className="text-[14px] font-semibold text-verde-ink">Conforme</span> : <span className="text-[13px] text-carbon/40">Sin firma</span>}</div>
                  <div className="mt-1.5 truncate border-t border-carbon/15 pt-1.5 text-[13px] font-semibold">{p.name}</div>
                </div>
              );
            })}
          </div>
          <p className="mt-2 text-[13px] text-mute-2">Las firmas registran los acuerdos de la sesión. No son firmas electrónicas certificadas.</p>
        </Block>

        <section id="fichas" className="rounded-[28px] bg-paper p-5 text-carbon sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><Eyebrow className="!text-carbon/50">Descargas</Eyebrow><h2 className="h-display mt-1 text-[30px] font-bold leading-tight">Las fichas, en PDF</h2></div>
            <p className="max-w-[46ch] text-[14.5px] text-carbon/65">La ficha de juego reúne lo que es del equipo, con los desacuerdos. Lo individual queda en la ficha de cada persona.</p>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
            <DlButton icon={<FileText size={22} />} title="Ficha de juego" text="Objetivo, impacto, mapa, criterios, funciones, no negociables, pendientes, desacuerdos y firmas." busy={busy === 'juego'} onClick={() => dl('juego')} />
            <DlButton icon={<Users size={22} />} title="Todas las fichas individuales" text={`Un solo PDF con ${s.participants.length} fichas, una por página.`} busy={busy === 'individuales'} onClick={() => dl('individuales')} />
          </div>
          <div className="mt-5">
            <div className="mb-2 text-[14px] font-semibold text-carbon/70">Fichas individuales, de a una</div>
            <div className="flex flex-wrap gap-2">
              {s.participants.map(p => (
                <button key={p.id} onClick={() => dl('individual', p.id)} disabled={!!busy} className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-carbon/[.06] py-1 pl-1 pr-3.5 text-[14px] font-semibold hover:bg-carbon/10 disabled:opacity-50">
                  <Avatar p={p} s={s} size={34} />{p.name.split(' ')[0]}{busy === 'individual' + p.id ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className={cx('rounded-[28px] border p-5 sm:p-8', closure.aligned ? 'border-[#24493F] bg-[#101F1A]' : 'border-[#5A3A20] bg-[#1E1610]')}>
          <Eyebrow>Después de la partida</Eyebrow>
          <h2 className="h-display mt-1 text-[28px] font-bold leading-tight sm:text-[34px]">{closure.aligned ? 'La partida cerró alineada.' : 'La partida cerró con temas abiertos.'}</h2>
          <p className="mt-2 max-w-[62ch] text-[15.5px] text-mute-1">{closure.aligned ? 'Si más adelante otra parte del proyecto se traba, LUPE tiene otros productos para destrabarla.' : 'Según cómo cerró la partida, estas son las partes del proyecto que LUPE puede ayudar a destrabar con otros productos.'}</p>
          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
            {closure.recs.map(r => {
              const Icon = r.icon;
              return (
                <div key={r.id} className="flex flex-col rounded-[22px] bg-carbon-100 p-5">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-paper text-carbon"><Icon size={21} /></span>
                  <div className="h-display mt-3 text-[19px] font-bold">{r.title}</div>
                  <div className="mt-1 flex-1 text-[14.5px] text-mute-1">{r.why}</div>
                  <Button className="mt-4 self-start" size="sm" variant="quiet" iconRight={<ArrowRight size={16} />} onClick={() => setContact(r.id)}>Escribirle a LUPE</Button>
                </div>
              );
            })}
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-carbon-300 pt-6">
          <Button variant="secondary" icon={<Home size={18} />} onClick={() => go('inicio')}>Volver al inicio</Button>
          <Button variant="ghost" onClick={() => { dispatch({ type: 'session/reopen' }); go('partida'); }}>Corregir algo en la partida</Button>
        </div>
      </div>

      <Sheet open={!!rec} onClose={() => setContact(null)} title={rec ? `${rec.title} con LUPE` : ''} subtitle={rec?.why}>
        {rec && <ContactComposer subject={`Tándem · ${rec.title} · ${s.setup.project}`} defaultMessage={`Hola, LUPE. Terminamos la partida de Tándem de «${s.setup.project}»${s.setup.organization ? ` (${s.setup.organization})` : ''} y nos gustaría hablar sobre ${rec.title.toLowerCase()}. ${rec.why}`} />}
      </Sheet>
      <ZoomSheet />
    </div>
  );
}

function Block({ title, aside, children }: { title: string; aside?: string; children: React.ReactNode }) {
  return (
    <section>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-carbon-300/70 pb-3">
        <h2 className="h-display text-[24px] font-bold sm:text-[28px]">{title}</h2>
        {aside && <span className="text-[13.5px] text-mute-2">{aside}</span>}
      </div>
      {children}
    </section>
  );
}

function DlButton({ icon, title, text, busy, onClick }: { icon: React.ReactNode; title: string; text: string; busy: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} disabled={busy} className="flex items-start gap-4 rounded-[22px] bg-carbon p-5 text-left text-paper transition-transform hover:-translate-y-0.5 disabled:opacity-60">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-paper text-carbon">{busy ? <Loader2 size={22} className="animate-spin" /> : icon}</span>
      <span className="min-w-0 flex-1"><span className="h-display block text-[19px] font-bold">{title}</span><span className="mt-0.5 block text-[14px] text-mute-1">{text}</span></span>
      <Download size={20} className="mt-1 shrink-0 text-mute-1" />
    </button>
  );
}

export const _unused = { holdersOf, NN_BY_CODE };

// Nombre del brief: GameReport
export const GameReport = Final;
