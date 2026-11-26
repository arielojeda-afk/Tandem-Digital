// Mapa de coincidencias: seis columnas de color, la misma lógica que el tablero del kit. Sin radar ni centro.
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import { CATEGORY_GLYPH, glyphSVG } from '../art/symbols';
import { CATEGORY_BY_ID, FN_BY_CODE } from '../domain/catalog';
import type { CoincidenceMapData, MapEntry } from '../domain/rules';
import type { CategoryId } from '../domain/types';
import { cx, Svg } from './kit';

export type MapFocus = 'none' | 'coincidencias' | 'prioridades' | 'tensiones' | 'vacios';

export function MapCard({ e, focus = 'none', index = 0, reveal, onOpen }: { e: MapEntry; focus?: MapFocus; index?: number; reveal?: boolean; onOpen?: (code: string) => void }) {
  const c = CATEGORY_BY_ID[e.category];
  const dim = (focus === 'coincidencias' && !e.coincidence) || (focus === 'prioridades' && e.priorities === 0) || focus === 'vacios';
  const glow = (focus === 'coincidencias' && e.coincidence) || (focus === 'prioridades' && e.priorities > 0) || (focus === 'none' && e.coincidence);
  return (
    <motion.button
      type="button"
      onClick={() => onOpen?.(e.code)}
      initial={reveal ? { opacity: 0, y: 160, rotate: (index % 2 ? 7 : -6), scale: .7 } : false}
      animate={{ opacity: dim ? .38 : 1, y: 0, rotate: 0, scale: 1 }}
      transition={reveal ? { delay: .15 + index * .09, type: 'spring', damping: 20, stiffness: 190 } : { duration: .2 }}
      className={cx('relative block w-full overflow-hidden rounded-[14px] text-left text-carbon paper-tex transition-shadow', glow ? 'shadow-[0_0_0_2.5px_#F4CE46,0_0_24px_-4px_rgba(244,206,70,.5)]' : 'shadow-card')}
      aria-label={`${e.code}: ${e.text}. Eligieron: ${e.holders.map(h => h.name + (h.priority ? ' (prioridad)' : '')).join(', ')}.${e.coincidence ? ' Coincidencia.' : ''}`}
    >
      <span className="absolute inset-y-0 left-0 w-[7px]" style={{ background: c.hex }} />
      <div className="flex items-center justify-between gap-2 pl-4 pr-2.5 pt-2.5">
        <span className="h-display text-[13px] font-bold tracking-wide">{e.code}</span>
        {e.count > 1 && <span className="rounded-full bg-amarillo px-2 py-0.5 text-[12px] font-bold">×{e.count}</span>}
      </div>
      <div className="pl-4 pr-3 pt-1 text-[14px] font-semibold leading-snug pretty">{e.text}</div>
      <div className="flex flex-wrap items-center gap-1 pb-2.5 pl-4 pr-2.5 pt-2">
        {e.holders.map(h => (
          <span key={h.pid} title={h.name} className={cx('inline-flex h-6 items-center gap-0.5 rounded-full px-2 text-[11.5px] font-bold', h.priority ? 'bg-carbon text-amarillo' : 'bg-carbon/10 text-carbon')}>
            {h.initials}{h.priority && <Star size={11} fill="currentColor" strokeWidth={0} aria-label="prioridad" />}
          </span>
        ))}
        <span className="ml-auto text-[11px] font-semibold text-carbon/45" title="Función que la cuida">{FN_BY_CODE[e.guardian].character}</span>
      </div>
    </motion.button>
  );
}

function ColumnHead({ cat, choices, tallest, focusHit }: { cat: CategoryId; choices: number; tallest: boolean; focusHit?: boolean }) {
  const c = CATEGORY_BY_ID[cat];
  return (
    <div className={cx('rounded-[14px] p-2.5 text-carbon transition-shadow', focusHit && 'shadow-[0_0_0_2.5px_#F7F5EF]')} style={{ background: c.hex }}>
      <div className="flex items-center gap-2">
        <Svg html={glyphSVG(CATEGORY_GLYPH[cat], 20)} className="h-5 w-5 shrink-0" />
        <span className="h-display text-[13px] font-bold uppercase tracking-wide">{c.name}</span>
        <span className="ml-auto h-display text-[15px] font-bold tabular" aria-label={`${choices} elecciones`}>{choices}</span>
      </div>
      <div className="mt-1 text-[12.5px] font-semibold leading-tight">{c.label}</div>
      {tallest && choices > 0 && <div className="mt-1.5 inline-block rounded-full bg-carbon/15 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide">La más alta</div>}
    </div>
  );
}

export function CoincidenceMap({ map, focus = 'none', reveal, onOpen, layout = 'auto' }: { map: CoincidenceMapData; focus?: MapFocus; reveal?: boolean; onOpen?: (code: string) => void; layout?: 'auto' | 'grid' }) {
  const tensionCats = new Set(map.tensions.filter(t => t.active).flatMap(t => [t.a, t.b]));
  let n = 0;
  return (
    <div className={cx(layout === 'grid' ? 'grid grid-cols-6 gap-2.5' : 'no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 lg:mx-0 lg:grid lg:grid-cols-6 lg:gap-2.5 lg:overflow-visible lg:px-0')} role="list" aria-label="Mapa de coincidencias">
      {map.columns.map(col => {
        const hit = (focus === 'tensiones' && tensionCats.has(col.category.id)) || (focus === 'vacios' && col.empty);
        const dimCol = (focus === 'tensiones' && !tensionCats.has(col.category.id)) || (focus === 'vacios' && !col.empty);
        return (
          <div key={col.category.id} role="listitem" className={cx('w-[74vw] max-w-[300px] shrink-0 snap-center transition-opacity xs:w-[62vw] sm:w-[40vw] lg:w-auto lg:max-w-none', dimCol && 'opacity-40')}>
            <ColumnHead cat={col.category.id} choices={col.choices} tallest={map.tallest.includes(col.category.id)} focusHit={hit} />
            <div className="mt-2.5 flex flex-col gap-2.5">
              {col.empty ? (
                <div className={cx('grid min-h-[120px] place-items-center rounded-[14px] border-2 border-dashed p-3 text-center text-[13.5px]', hit ? 'border-paper text-paper' : 'border-carbon-400 text-mute-2')}>
                  <span><span className="block font-semibold">Nadie eligió este color</span><span className="mt-1 block">¿Nadie lo espera o nadie lo dijo?</span></span>
                </div>
              ) : col.entries.map(e => <MapCard key={e.code} e={e} focus={focus} index={n++} reveal={reveal} onOpen={onOpen} />)}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function MapSummary({ map }: { map: CoincidenceMapData }) {
  const max = Math.max(1, ...map.columns.map(c => c.choices));
  return (
    <div className="space-y-2" role="list" aria-label="Resumen del mapa por color">
      {map.columns.map(col => (
        <div key={col.category.id} role="listitem" className="flex items-center gap-3 rounded-2xl bg-carbon-100 p-2.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-carbon" style={{ background: col.category.hex }}><Svg html={glyphSVG(CATEGORY_GLYPH[col.category.id], 18)} className="h-[18px] w-[18px]" /></span>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-2"><span className="truncate text-[14px] font-semibold">{col.category.label}</span><span className="ml-auto h-display text-[14px] font-bold tabular">{col.choices}</span></div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-carbon-300"><div className="h-full rounded-full" style={{ width: `${(col.choices / max) * 100}%`, background: col.category.hex }} /></div>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {col.empty ? <span className="text-[12.5px] text-mute-2">Vacío</span> : col.entries.map(e => (
                <span key={e.code} className={cx('rounded-full px-2 py-0.5 text-[11.5px] font-bold', e.coincidence ? 'bg-amarillo text-carbon' : 'bg-carbon-300 text-paper')}>{e.code}{e.count > 1 ? ` ×${e.count}` : ''}</span>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Versión impresa en papel (ficha de juego y pantalla final). */
export function MapMini({ map, dark }: { map: CoincidenceMapData; dark?: boolean }) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
      {map.columns.map(col => (
        <div key={col.category.id} className={cx('rounded-xl p-2', dark ? 'bg-carbon-100' : 'bg-white/70 ring-1 ring-carbon/10')}>
          <div className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full" style={{ background: col.category.hex }} /><span className={cx('text-[11.5px] font-bold uppercase tracking-wide', dark ? 'text-mute-1' : 'text-carbon/70')}>{col.category.name}</span></div>
          <div className="mt-1.5 space-y-1">
            {col.empty ? <div className={cx('text-[12px]', dark ? 'text-mute-2' : 'text-carbon/45')}>Vacío</div> : col.entries.map(e => (
              <div key={e.code} className="text-[12px] leading-tight">
                <span className="font-bold">{e.code}</span>{' '}
                <span className={dark ? 'text-mute-1' : 'text-carbon/70'}>{e.holders.map(h => h.initials + (h.priority ? '★' : '')).join(' ')}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
