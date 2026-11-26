// Arrastrar cartas con mouse, lápiz o dedo. En pantallas táctiles se mantiene apretada la carta para levantarla,
// así el desplazamiento normal sigue funcionando. Siempre existe la alternativa de tocar la carta.
import { useRef } from 'react';

type DragOpts = { kind: string; disabled?: boolean; onDrop: (zone: string) => void; onStart?: () => void };

let suppress: { until: number; el: Element | null } = { until: 0, el: null };
let armedTouch = false;
let listening = false;
const blockTouch = (e: TouchEvent) => { if (armedTouch) e.preventDefault(); };
function ensureTouchBlocker() {
  if (listening) return;
  listening = true;
  document.addEventListener('touchmove', blockTouch, { passive: false });
}

export function useDrag(opts: DragOpts) {
  const ref = useRef(opts);
  ref.current = opts;

  const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    const o = ref.current;
    if (o.disabled || e.button !== 0) return;
    ensureTouchBlocker();
    const el = e.currentTarget;
    const startX = e.clientX, startY = e.clientY;
    const touch = e.pointerType === 'touch';
    let dragging = false, armed = !touch, ghost: HTMLElement | null = null, over: HTMLElement | null = null;
    let offX = 0, offY = 0, lastX = startX, lastY = startY, raf = 0;
    let armTimer: number | undefined;

    const zones = () => Array.from(document.querySelectorAll<HTMLElement>('[data-drop]')).filter(z => (z.dataset.accept ?? '').split(',').includes(o.kind));

    const start = () => {
      dragging = true;
      const r = el.getBoundingClientRect();
      offX = lastX - r.left; offY = lastY - r.top;
      ghost = el.cloneNode(true) as HTMLElement;
      ghost.classList.add('drag-ghost');
      ghost.removeAttribute('id');
      Object.assign(ghost.style, { width: r.width + 'px', height: r.height + 'px', left: r.left + 'px', top: r.top + 'px', transform: 'rotate(-3deg) scale(1.06)', margin: '0' });
      document.body.appendChild(ghost);
      el.style.opacity = '.3';
      document.body.classList.add('is-dragging');
      zones().forEach(z => z.classList.add('drop-live'));
      o.onStart?.();
      try { navigator.vibrate?.(12); } catch { /* sin vibración */ }
      loop();
    };

    const loop = () => {
      raf = requestAnimationFrame(() => {
        if (!dragging) return;
        const edge = 72;
        if (lastY < edge) window.scrollBy(0, -Math.ceil((edge - lastY) / 6));
        else if (lastY > window.innerHeight - edge) window.scrollBy(0, Math.ceil((lastY - (window.innerHeight - edge)) / 6));
        loop();
      });
    };

    const findZone = (x: number, y: number) => {
      const hit = document.elementFromPoint(x, y) as HTMLElement | null;
      const z = hit?.closest<HTMLElement>('[data-drop]');
      if (z && (z.dataset.accept ?? '').split(',').includes(o.kind)) return z;
      return null;
    };

    const move = (ev: PointerEvent) => {
      lastX = ev.clientX; lastY = ev.clientY;
      const dist = Math.hypot(lastX - startX, lastY - startY);
      if (!dragging) {
        if (!armed) { if (dist > 8) cleanup(); return; }
        if (dist > (touch ? 2 : 6)) start(); else return;
      }
      if (ghost) { ghost.style.left = lastX - offX + 'px'; ghost.style.top = lastY - offY + 'px'; }
      const z = findZone(lastX, lastY);
      if (z !== over) { over?.classList.remove('drop-over'); over = z; over?.classList.add('drop-over'); }
    };

    const up = () => {
      if (dragging) {
        suppress = { until: Date.now() + 450, el };
        const z = over;
        finish();
        if (z?.dataset.drop) ref.current.onDrop(z.dataset.drop);
      } else cleanup();
    };

    const key = (ev: KeyboardEvent) => { if (ev.key === 'Escape') finish(); };

    const finish = () => {
      ghost?.remove(); ghost = null;
      el.style.opacity = '';
      over?.classList.remove('drop-over'); over = null;
      document.querySelectorAll('.drop-live').forEach(z => z.classList.remove('drop-live'));
      document.body.classList.remove('is-dragging');
      cleanup();
    };

    const cleanup = () => {
      dragging = false; armedTouch = false;
      cancelAnimationFrame(raf);
      if (armTimer) clearTimeout(armTimer);
      el.classList.remove('scale-[1.03]');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', finish);
      window.removeEventListener('keydown', key);
    };

    if (touch) {
      armTimer = window.setTimeout(() => { armed = true; armedTouch = true; el.classList.add('scale-[1.03]'); try { navigator.vibrate?.(8); } catch { /* */ } }, 240);
    }
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', finish);
    window.addEventListener('keydown', key);
  };

  // Solo se descarta el clic que el navegador dispara al soltar la carta arrastrada, no otros.
  const onClickCapture = (e: React.MouseEvent) => {
    if (Date.now() < suppress.until && e.currentTarget === suppress.el) { e.preventDefault(); e.stopPropagation(); suppress = { until: 0, el: null }; }
  };

  return { onPointerDown, onClickCapture };
}

/** Atributos de una zona donde se puede soltar una carta. */
export const dropZone = (id: string, accept: string[]) => ({ 'data-drop': id, 'data-accept': accept.join(',') });
