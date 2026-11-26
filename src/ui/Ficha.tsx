// Ficha de juego: el registro del equipo, en papel. Se lee en voz alta en el paso 7 y se consulta durante la partida.
import { Star } from 'lucide-react';
import React from 'react';
import { avatarSVG } from '../art/characters';
import { FN_BY_CODE, NN_BY_CODE, OBJECTIVES } from '../domain/catalog';
import { buildMap, leaderOf } from '../domain/rules';
import type { Session } from '../domain/types';
import { MapMini } from './CoincidenceMap';
import { cx, formatDate, formatShortDate, Svg } from './kit';

const Sec = ({ title, children, empty }: { title: string; children: React.ReactNode; empty?: boolean }) => (
  <section className="border-t border-carbon/12 py-4 first:border-t-0">
    <h3 className="h-display mb-2.5 text-[13px] font-bold uppercase tracking-[.14em] text-carbon/55">{title}</h3>
    {empty ? <p className="text-[14px] italic text-carbon/45">Todavía sin completar.</p> : children}
  </section>
);

export function FichaJuego({ s, hideNN, className }: { s: Session; hideNN?: boolean; className?: string }) {
  const leader = leaderOf(s);
  const allRevealed = s.participants.every(p => s.expectations[p.id]?.revealed);
  const map = buildMap(s, { onlyRevealed: !allRevealed });
  const anyRevealed = map.people > 0;
  const lastClose = [...s.decisions].reverse().find(d => d.context === 'cierre' && d.outcome !== 'abierta');
  const disagreements = s.decisions.filter(d => d.outcome === 'decision-lider');
  const fnRows = s.participants.flatMap(p => (s.functions[p.id] ?? []).map(code => ({ p, code })));
  return (
    <article className={cx('rounded-[22px] bg-paper p-5 text-carbon shadow-lift sm:p-7', className)} aria-label="Ficha de juego">
      <header className="flex flex-wrap items-start justify-between gap-3 pb-4">
        <div className="min-w-0">
          <div className="text-[12px] font-bold uppercase tracking-[.18em] text-carbon/50">Ficha de juego{s.isDemo ? ' · demostración' : ''}</div>
          <h2 className="h-display mt-1 text-[26px] font-bold leading-tight balance">{s.setup.project}</h2>
          <div className="mt-1 text-[14px] text-carbon/65">{[s.setup.organization, formatDate(s.setup.date)].filter(Boolean).join(' · ')}</div>
        </div>
        <div className="text-right text-[13.5px] text-carbon/70"><div>Líder: <b className="text-carbon">{leader?.name}</b></div><div>{s.participants.length} personas</div></div>
      </header>
      <div className="flex flex-wrap gap-2 pb-4">
        {s.participants.map(p => (
          <span key={p.id} className="inline-flex items-center gap-1.5 rounded-full bg-carbon/5 py-1 pl-1 pr-3 text-[13px] font-semibold">
            <span className="grid h-7 w-7 place-items-center overflow-hidden rounded-full bg-carbon text-[11px] text-paper">{(s.functions[p.id] ?? [])[0] ? <Svg html={avatarSVG(s.functions[p.id][0])} className="h-full w-full" /> : p.initials}</span>{p.name}
          </span>
        ))}
      </div>

      <Sec title="Objetivo" empty={!OBJECTIVES.some(o => s.objective[o.code].trim())}>
        <dl className="space-y-2.5">
          {OBJECTIVES.map(o => (
            <div key={o.code} className="grid grid-cols-[64px_1fr] gap-2 sm:grid-cols-[150px_1fr]">
              <dt className="text-[13px] font-bold text-carbon/60"><span className="h-display">{o.code}</span><span className="hidden sm:inline"> · {o.label}</span></dt>
              <dd className="text-[15px] font-medium">{s.objective[o.code] || <span className="italic text-carbon/40">—</span>}</dd>
            </div>
          ))}
        </dl>
      </Sec>

      <Sec title="Impacto" empty={s.impact.areas.length === 0}>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {s.impact.areas.map(a => (
            <div key={a.id} className="rounded-xl bg-carbon/[.04] p-3">
              <div className="font-bold">{a.label || 'Otra área'}</div>
              <div className="mt-1 text-[14px]"><span className="text-carbon/55">Qué cambia: </span>{a.changes || '—'}</div>
              <div className="mt-0.5 text-[14px]"><span className="text-carbon/55">Participa o se entera: </span>{a.who || '—'}</div>
            </div>
          ))}
        </div>
      </Sec>

      <Sec title="Mapa de coincidencias" empty={!anyRevealed}>
        <MapMini map={map} />
        {!allRevealed && <p className="mt-2 text-[12.5px] text-carbon/50">Solo se muestran las cartas que ya se leyeron en la ronda.</p>}
        <p className="mt-2 flex items-center gap-1 text-[12.5px] text-carbon/55"><Star size={12} fill="currentColor" strokeWidth={0} /> marca la prioridad de cada persona.</p>
      </Sec>

      <Sec title="Criterios compartidos" empty={!s.criteria.some(c => c.text.trim())}>
        <ol className="space-y-2">
          {s.criteria.map((c, i) => (
            <li key={c.kind} className="grid grid-cols-[28px_1fr] gap-2"><span className="h-display grid h-7 w-7 place-items-center rounded-full bg-carbon text-[13px] font-bold text-paper">{i + 1}</span><span className="text-[15px]"><span className="text-[12.5px] font-bold uppercase tracking-wide text-carbon/50">{c.kind}</span><br />{c.text || '—'}</span></li>
          ))}
        </ol>
      </Sec>

      <Sec title="Funciones y tándems" empty={fnRows.length === 0}>
        <div className="divide-y divide-carbon/10 overflow-hidden rounded-xl ring-1 ring-carbon/10">
          {fnRows.map(({ p, code }) => {
            const cover = s.participants.find(x => x.id === s.tandems[p.id]);
            return (
              <div key={p.id + code} className="grid grid-cols-[36px_1fr] items-center gap-3 bg-white/60 px-3 py-2 sm:grid-cols-[36px_1.2fr_1fr_1fr]">
                <span className="h-9 w-9 overflow-hidden rounded-full bg-carbon"><Svg html={avatarSVG(code)} className="h-full w-full" /></span>
                <span className="text-[14px]"><b>{FN_BY_CODE[code].character}</b> <span className="text-carbon/55">({code}) · {FN_BY_CODE[code].role}</span></span>
                <span className="col-start-2 text-[14px] sm:col-start-auto">{p.name}</span>
                <span className="col-start-2 text-[13.5px] text-carbon/65 sm:col-start-auto">Lo cubre: {cover?.name ?? '—'}</span>
              </div>
            );
          })}
        </div>
      </Sec>

      <Sec title="No negociables" empty={s.nonNegotiables.length === 0}>
        {hideNN ? <p className="text-[14px] italic text-carbon/55">Ocultos hasta que el equipo los diga de memoria.</p> : (
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {s.nonNegotiables.map(c => <li key={c} className="rounded-xl bg-kraft/60 p-3 text-[14.5px] font-semibold"><span className="h-display text-[12px] font-bold text-kraft-ink/70">{c}</span><br />{NN_BY_CODE[c].text}</li>)}
          </ul>
        )}
      </Sec>

      <Sec title="Pendientes" empty={s.pendings.length === 0}>
        <ul className="space-y-1.5">
          {s.pendings.map(p => <li key={p.id} className="text-[14.5px]"><b>{p.what}</b> <span className="text-carbon/60">· decide {p.owner || '—'}{p.due ? ` · para el ${formatShortDate(p.due)}` : ''}</span></li>)}
        </ul>
      </Sec>

      <Sec title="Desacuerdos" empty={disagreements.length === 0}>
        <ul className="space-y-2.5">
          {disagreements.map(d => (
            <li key={d.id} className="rounded-xl bg-carbon/[.04] p-3 text-[14px]">
              <div className="text-[12.5px] font-bold uppercase tracking-wide text-carbon/50">{d.topic}</div>
              <div className="mt-0.5"><b>Decisión del líder:</b> {d.leaderDecision}</div>
              {d.dissent.map(x => <div key={x.pid} className="mt-0.5 text-carbon/75">No estuvo de acuerdo {s.participants.find(p => p.id === x.pid)?.name}: {(x.reason || 'sin motivo escrito').replace(/[.\s]+$/, '')}.</div>)}
            </li>
          ))}
        </ul>
      </Sec>

      <Sec title="Cierre" empty={!lastClose && Object.keys(s.signatures).length === 0}>
        {lastClose && <p className="text-[14.5px]">Cinco dedos final: <b>{lastClose.outcome === 'acuerdo' ? 'acuerdo' : lastClose.outcome === 'decision-lider' ? 'decidió el líder' : 'pendiente'}</b> ({Object.values(lastClose.rounds[lastClose.rounds.length - 1].votes).join(' · ')}).</p>}
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {s.participants.map(p => {
            const sig = s.signatures[p.id];
            return (
              <div key={p.id} className="rounded-xl bg-white/70 p-2 text-center ring-1 ring-carbon/10">
                <div className="grid h-12 place-items-center">{sig?.dataUrl ? <img src={sig.dataUrl} alt={'Firma de ' + p.name} className="max-h-12" /> : sig ? <span className="text-[13px] font-semibold text-verde-ink">Conforme</span> : <span className="text-[12px] text-carbon/35">Sin firmar</span>}</div>
                <div className="mt-1 truncate border-t border-carbon/15 pt-1 text-[12px] font-semibold">{p.name}</div>
              </div>
            );
          })}
        </div>
        <p className="mt-2 text-[12px] text-carbon/50">Las firmas registran los acuerdos de la sesión. No son firmas electrónicas certificadas.</p>
      </Sec>
    </article>
  );
}
