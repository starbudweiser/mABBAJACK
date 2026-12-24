import React, { useLayoutEffect, useRef, useState, useEffect } from 'react';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** coche-dessinee */
export const DrawnCheck: React.FC<{ size?: number }> = ({ size = 72 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" className="fx-coche flex-shrink-0 mx-auto" aria-hidden="true">
    <circle className="rond" cx="50" cy="50" r="44" pathLength="1" transform="rotate(-90 50 50)" />
    <path className="trait" d="M29 52 L44 66 L72 36" pathLength="1" />
  </svg>
);

/** squelette-souffle : cartes de la galerie en attente */
export const SkeletonCards: React.FC<{ label: string }> = ({ label }) => (
  <div role="status" aria-label={label} className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(230px, 100%), 1fr))' }}>
    {Array.from({ length: 8 }, (_, i) => (
      <div key={i} className="rounded-xl border border-[var(--border)] p-3 flex flex-col gap-2.5">
        {['h-28', 'h-4 w-2/3', 'h-3', 'h-3 w-5/6', 'h-8 mt-2'].map((c, j) => <div key={j} className={`fx-os ${c}`} style={{ animationDelay: `${(i + j) * 110}ms` }} />)}
      </div>
    ))}
  </div>
);

/** bouton-en-panneau (FLIP) : le bouton grandit, devient son panneau, puis s'y replie. */
export const ButtonPanel: React.FC<{ label: React.ReactNode; active?: boolean; children: React.ReactNode }> = ({ label, active, children }) => {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const shape = () => {
    const b = button.current!, p = panel.current!;
    return { transform: `translate(${b.offsetLeft - p.offsetLeft}px,${b.offsetTop - p.offsetTop}px) scale(${b.offsetWidth / p.offsetWidth},${b.offsetHeight / p.offsetHeight})`, opacity: 0.4 };
  };
  const full = { transform: 'none', opacity: 1 };

  useLayoutEffect(() => {
    if (open && panel.current && !reduced()) panel.current.animate([shape(), full], { duration: 420, easing: 'cubic-bezier(.3,1.07,.3,1)' });
  }, [open]);

  const close = () => {
    if (!panel.current || reduced()) return setOpen(false);
    panel.current.animate([full, shape()], { duration: 336, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).onfinish = () => setOpen(false);
    button.current?.focus();
  };
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    const out = (e: MouseEvent) => { const t = e.target as Node; if (!panel.current?.contains(t) && !button.current?.contains(t)) close(); };
    window.addEventListener('keydown', key);
    window.addEventListener('mousedown', out);
    return () => { window.removeEventListener('keydown', key); window.removeEventListener('mousedown', out); };
  }, [open]);

  return (
    <div className="relative flex-shrink-0">
      <button ref={button} type="button" aria-expanded={open} onClick={() => (open ? close() : setOpen(true))}
        className={`sc-selectable h-7 px-3 rounded-full text-body font-semibold bg-[var(--control)] text-[var(--text)] ${active || open ? 'is-selected' : ''}`}>
        {label}
      </button>
      {open && (
        <div ref={panel} className="absolute left-0 top-full mt-2 z-30 w-[380px] p-3 flex flex-wrap gap-1.5 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-raised)] shadow-2xl"
          style={{ transformOrigin: '0 0' }}>
          {children}
        </div>
      )}
    </div>
  );
};

/** bouton-en-panneau (sHADEX) pour une fenêtre : elle grandit depuis `origin` et s'y replie.
 *  Teinte de la couleur du bouton qui s'efface, contenu en fondu, arrondis compensés. */
export function useGrowFrom(origin: HTMLElement | null, onClose: () => void) {
  const panel = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  const run = (opening: boolean, done?: () => void) => {
    const p = panel.current;
    if (!p || !origin?.isConnected || reduced()) return done?.();
    const o = origin.getBoundingClientRect(), r = p.getBoundingClientRect();
    const sx = o.width / r.width, sy = o.height / r.height;
    const small = { transform: `translate(${o.left - r.left}px,${o.top - r.top}px) scale(${sx},${sy})`, borderRadius: `${12 / sx}px / ${12 / sy}px` };
    const big = { transform: 'translate(0px,0px) scale(1,1)', borderRadius: '16px / 16px' };
    const opt: KeyframeAnimationOptions = { duration: opening ? 420 : 336, fill: opening ? 'backwards' : 'forwards' };
    const shape = p.animate(opening ? [small, big] : [big, small], { ...opt, easing: opening ? 'cubic-bezier(.3,1.07,.3,1)' : 'cubic-bezier(.4,0,.2,1)' });
    for (const child of Array.from(p.children) as HTMLElement[]) {
      if ('tint' in child.dataset) child.animate(opening ? [{ opacity: 1 }, { opacity: 0, offset: 0.55 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1 }], opt);
      else child.animate(opening ? [{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0, offset: 0.35 }, { opacity: 0 }], opt);
    }
    // le voile s'efface pendant que la fenêtre se replie
    const veil = p.parentElement?.querySelector<HTMLElement>(':scope > [data-voile]');
    if (!opening) veil?.animate([{ opacity: 1 }, { opacity: 0 }], opt);
    if (done) shape.onfinish = done;
  };
  useLayoutEffect(() => { run(true); }, []);
  const close = () => {
    if (closing.current) return;
    closing.current = true;
    run(false, onClose);
  };
  return { panel, close };
}

/** Referme un panneau en fondu avant de le retirer (évite le retour brutal de l'arrière-plan). */
export function fadeClose(el: HTMLElement | null, onClose: () => void) {
  if (!el || reduced()) return onClose();
  el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease', fill: 'forwards' }).onfinish = () => onClose();
}
