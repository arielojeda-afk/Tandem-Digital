// Primitivas de interfaz: botones, hojas inferiores, avatares, campos y avisos.
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { create } from 'zustand';
import { avatarSVG } from '../art/characters';
import type { Participant, Session } from '../domain/types';

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

export function Svg({ html, className, label }: { html: string; className?: string; label?: string }) {
  return <span className={cx('svg-fill inline-block', className)} aria-label={label} role={label ? 'img' : undefined} dangerouslySetInnerHTML={{ __html: html }} />;
}

type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'quiet' | 'danger' | 'paper';
export const Button = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; size?: 'sm' | 'md' | 'lg'; icon?: React.ReactNode; iconRight?: React.ReactNode; block?: boolean }>(
  function Button({ variant = 'secondary', size = 'md', icon, iconRight, block, className, children, ...rest }, ref) {
    const base = 'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-[background,color,transform,box-shadow,opacity] duration-150 active:scale-[.97] disabled:opacity-40 disabled:active:scale-100 select-none';
    const sizes = { sm: 'min-h-[40px] px-4 text-[14px]', md: 'min-h-[48px] px-5 text-[15px]', lg: 'min-h-[56px] px-7 text-[16px]' }[size];
    const variants = {
      primary: 'bg-paper text-carbon hover:bg-white shadow-[0_8px_24px_-10px_rgba(247,245,239,.45)]',
      secondary: 'border border-carbon-400 text-paper hover:bg-carbon-200 hover:border-carbon-500',
      ghost: 'text-mute-1 hover:text-paper hover:bg-carbon-200',
      quiet: 'bg-carbon-200 text-paper hover:bg-carbon-300',
      danger: 'bg-rojo text-carbon hover:brightness-110',
      paper: 'bg-carbon text-paper hover:bg-black'
    }[variant];
    return (
      <button ref={ref} className={cx(base, sizes, variants, block && 'w-full', className)} {...rest}>
        {icon}{children}{iconRight}
      </button>
    );
  }
);

export function IconButton({ label, children, className, active, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string; active?: boolean }) {
  return (
    <button aria-label={label} title={label} className={cx('relative inline-grid place-items-center w-11 h-11 rounded-full transition-colors', active ? 'bg-paper text-carbon' : 'text-paper hover:bg-carbon-200', className)} {...rest}>
      {children}
    </button>
  );
}

export function Pill({ children, className, tone = 'dark' }: { children: React.ReactNode; className?: string; tone?: 'dark' | 'paper' | 'warn' | 'ok' | 'gold' }) {
  const tones = { dark: 'bg-carbon-200 text-mute-1 border border-carbon-300', paper: 'bg-paper text-carbon', warn: 'bg-[#3A2616] text-[#F2B27A] border border-[#5A3A20]', ok: 'bg-[#16302A] text-[#7FD4AE] border border-[#24493F]', gold: 'bg-[#3A3214] text-amarillo border border-[#5A4D1C]' }[tone];
  return <span className={cx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12.5px] font-semibold leading-none', tones, className)}>{children}</span>;
}

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cx('text-[12px] font-semibold uppercase tracking-[.16em] text-mute-2', className)}>{children}</div>;
}

// ——— Hoja inferior (diálogo en pantallas grandes) ———
export function Sheet({ open, onClose, title, subtitle, children, footer, wide, labelledBy, tone = 'dark' }: {
  open: boolean; onClose: () => void; title?: React.ReactNode; subtitle?: React.ReactNode; children: React.ReactNode; footer?: React.ReactNode; wide?: boolean; labelledBy?: string; tone?: 'dark' | 'paper';
}) {
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const restore = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!open) return;
    restore.current = document.activeElement as HTMLElement;
    const t = setTimeout(() => {
      const el = panel.current?.querySelector<HTMLElement>('[data-autofocus], input, textarea, button:not([data-close])');
      (el ?? panel.current)?.focus({ preventScroll: true });
    }, 60);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { clearTimeout(t); document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; restore.current?.focus?.({ preventScroll: true }); };
  }, [open]);
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] flex items-end md:items-center justify-center" role="presentation">
          <motion.div className="absolute inset-0 bg-black/65 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .2 }} onClick={onClose} />
          <motion.div
            ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={labelledBy ?? id}
            className={cx('relative w-full max-h-[92dvh] flex flex-col rounded-t-[28px] md:rounded-[28px] shadow-sheet outline-none',
              tone === 'paper' ? 'bg-paper text-carbon' : 'bg-carbon-100 border border-carbon-300 text-paper',
              wide ? 'md:max-w-4xl md:mx-6' : 'md:max-w-xl md:mx-6')}
            initial={{ y: '100%', opacity: .6 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 32, stiffness: 340, mass: .8 }}
          >
            <div className="flex justify-center pt-2.5 md:hidden"><span className={cx('h-1.5 w-10 rounded-full', tone === 'paper' ? 'bg-carbon/20' : 'bg-carbon-400')} /></div>
            {(title || subtitle) && (
              <div className="flex items-start gap-3 px-5 pt-3 md:pt-5 pb-3">
                <div className="min-w-0 flex-1">
                  {title && <h2 id={id} className="h-display text-[22px] font-bold leading-tight balance">{title}</h2>}
                  {subtitle && <div className={cx('mt-1 text-[14.5px]', tone === 'paper' ? 'text-carbon/70' : 'text-mute-1')}>{subtitle}</div>}
                </div>
                <button data-close aria-label="Cerrar" onClick={onClose} className={cx('-mr-2 -mt-1 grid h-11 w-11 shrink-0 place-items-center rounded-full', tone === 'paper' ? 'hover:bg-carbon/10' : 'hover:bg-carbon-300')}><X size={20} /></button>
              </div>
            )}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5">{children}</div>
            {footer && <div className={cx('border-t px-5 pt-3 safe-bottom', tone === 'paper' ? 'border-carbon/10' : 'border-carbon-300')}>{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}

// ——— Avatar: iniciales o personaje desde el paso 5 ———
const AV_TONES = ['#3D5A80', '#7A4A6E', '#4E6B3A', '#8A5A2E', '#2E6E6A', '#6B4A8A', '#7A3A3A', '#4A5A6E', '#6E5A2E', '#3A6E4E'];
export function Avatar({ p, s, size = 40, ring, showCharacter = true, className }: { p: Participant; s?: Session; size?: number; ring?: boolean; showCharacter?: boolean; className?: string }) {
  const code = showCharacter && s ? (s.functions[p.id] ?? [])[0] : undefined;
  const idx = (s?.participants.findIndex(x => x.id === p.id) ?? 0) % AV_TONES.length;
  return (
    <span className={cx('relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full font-semibold text-paper', ring && 'ring-2 ring-paper ring-offset-2 ring-offset-carbon', className)}
      style={{ width: size, height: size, background: code ? '#141414' : AV_TONES[idx], fontSize: Math.max(11, size * 0.36) }} title={p.name} aria-label={p.name}>
      {code ? <Svg html={avatarSVG(code)} className="h-full w-full" /> : <span className="h-display font-bold" aria-hidden>{p.initials}</span>}
    </span>
  );
}

// ——— Campos ———
export function Field({ label, hint, children, className }: { label: React.ReactNode; hint?: React.ReactNode; children: React.ReactElement; className?: string }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[14px] font-semibold text-paper">{label}</label>
      {React.cloneElement(children, { id, 'aria-describedby': hint ? id + '-h' : undefined })}
      {hint && <div id={id + '-h'} className="mt-1.5 text-[13px] text-mute-2">{hint}</div>}
    </div>
  );
}

export function TextArea({ value, onChange, placeholder, rows = 3, paper, className, ...rest }: Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange' | 'value'> & { value: string; onChange: (v: string) => void; paper?: boolean }) {
  return <textarea className={cx('field', paper && 'field-paper', className)} value={value} rows={rows} placeholder={placeholder} onChange={e => onChange(e.target.value)} {...rest} />;
}

export const TextInput = React.forwardRef<HTMLInputElement, Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> & { value: string; onChange: (v: string) => void; paper?: boolean }>(
  function TextInput({ value, onChange, paper, className, ...rest }, ref) {
    return <input ref={ref} className={cx('field', paper && 'field-paper', className)} value={value} onChange={e => onChange(e.target.value)} {...rest} />;
  }
);

export function Segmented<T extends string>({ options, value, onChange, label, className }: { options: { value: T; label: React.ReactNode; icon?: React.ReactNode }[]; value: T; onChange: (v: T) => void; label: string; className?: string }) {
  return (
    <div role="radiogroup" aria-label={label} className={cx('inline-flex rounded-full bg-carbon-200 p-1', className)}>
      {options.map(o => (
        <button key={o.value} role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)}
          className={cx('relative inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 text-[14px] font-semibold transition-[background-color,color] duration-200', value === o.value ? 'bg-paper text-carbon shadow-[0_2px_8px_rgba(0,0,0,.35)]' : 'text-mute-1 hover:text-paper')}>
          <span className="relative inline-flex items-center gap-1.5">{o.icon}{o.label}</span>
        </button>
      ))}
    </div>
  );
}

// ——— Confirmación en la página (no hay diálogos del navegador) ———
export function ConfirmButton({ label, confirmLabel, onConfirm, variant = 'ghost', size = 'sm', icon, className }: { label: string; confirmLabel: string; onConfirm: () => void; variant?: BtnVariant; size?: 'sm' | 'md'; icon?: React.ReactNode; className?: string }) {
  const [ask, setAsk] = useState(false);
  useEffect(() => { if (!ask) return; const t = setTimeout(() => setAsk(false), 5000); return () => clearTimeout(t); }, [ask]);
  return ask ? (
    <span className={cx('inline-flex items-center gap-2', className)}>
      <Button size={size} variant="danger" onClick={() => { setAsk(false); onConfirm(); }}>{confirmLabel}</Button>
      <Button size={size} variant="ghost" onClick={() => setAsk(false)}>Cancelar</Button>
    </span>
  ) : <Button size={size} variant={variant} icon={icon} className={className} onClick={() => setAsk(true)}>{label}</Button>;
}

// ——— Avisos ———
interface ToastItem { id: number; text: string; tone: 'info' | 'ok' | 'warn' }
const useToasts = create<{ items: ToastItem[]; push: (t: string, tone?: ToastItem['tone']) => void; drop: (id: number) => void }>(set => ({
  items: [],
  push: (text, tone = 'info') => {
    const id = Date.now() + Math.random();
    set(s => ({ items: [...s.items.slice(-2), { id, text, tone }] }));
    setTimeout(() => set(s => ({ items: s.items.filter(i => i.id !== id) })), 4200);
  },
  drop: (id) => set(s => ({ items: s.items.filter(i => i.id !== id) }))
}));
export const toast = (t: string, tone?: ToastItem['tone']) => useToasts.getState().push(t, tone);

export function Toasts() {
  const items = useToasts(s => s.items);
  const drop = useToasts(s => s.drop);
  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[80] flex flex-col items-center gap-2 px-4" style={{ paddingTop: 'max(12px, env(safe-area-inset-top))' }} aria-live="polite" role="status">
      <AnimatePresence>
        {items.map(t => (
          <motion.button key={t.id} onClick={() => drop(t.id)} initial={{ y: -20, opacity: 0, scale: .96 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: -12, opacity: 0 }} transition={{ duration: .22 }}
            className={cx('pointer-events-auto max-w-md rounded-2xl px-4 py-3 text-left text-[14.5px] font-medium shadow-lift', t.tone === 'warn' ? 'bg-[#F2B27A] text-carbon' : t.tone === 'ok' ? 'bg-verde text-carbon' : 'bg-paper text-carbon')}>
            {t.text}
          </motion.button>
        ))}
      </AnimatePresence>
    </div>,
    document.body
  );
}

// ——— Reloj ———
export function useNow(active = true, every = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setNow(Date.now()), every);
    return () => clearInterval(t);
  }, [active, every]);
  return now;
}

export function useMediaQuery(q: string) {
  const [m, setM] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const on = () => setM(mq.matches);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, [q]);
  return m;
}

export const formatDate = (iso: string) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('es-PY', { day: 'numeric', month: 'long', year: 'numeric' });
};
export const formatShortDate = (iso: string) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('es-PY', { day: 'numeric', month: 'short' });
};

export async function copyText(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
}

// Sonido opcional (desactivado por defecto)
export function beep() {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = 660; o.connect(g); g.connect(ctx.destination);
    g.gain.setValueAtTime(0.0001, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
    o.start(); o.stop(ctx.currentTime + 0.62);
  } catch { /* sin audio */ }
}
