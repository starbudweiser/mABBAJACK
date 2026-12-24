import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/** Liste déroulante (effet sHADEX « liste-deroulante ») : déploiement depuis le bouton, lignes en cascade,
 *  fond de survol qui glisse. Remplace la liste native, que macOS ne permet pas d'habiller. */
export interface Option { value: string; label: string }
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const Select: React.FC<{
  value: string; options: Option[]; onChange: (v: string) => void;
  /** Texte du bouton quand aucune ligne n'est choisie. */
  placeholder?: string; label?: string; id?: string; className?: string;
}> = ({ value, options, onChange, placeholder, label, id, className = '' }) => {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const glide = useRef<HTMLSpanElement>(null);
  const up = useRef(false);
  const closing = useRef(false);
  const current = options.find((o) => o.value === value);
  const rows = () => Array.from(menu.current?.querySelectorAll<HTMLElement>('[role=option]') ?? []);

  const show = () => { setActive(Math.max(0, options.findIndex((o) => o.value === value))); closing.current = false; setOpen(true); };
  const close = (refocus = true) => {
    const m = menu.current;
    if (refocus) button.current?.focus({ preventScroll: true });
    if (!m || reduced() || closing.current) return setOpen(false);
    closing.current = true;
    m.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${up.current ? 4 : -4}px) scale(.98)` }],
      { duration: 110, easing: 'ease-in', fill: 'forwards' }).onfinish = () => setOpen(false);
  };
  const pick = (v: string) => { onChange(v); close(); };

  // placement puis déploiement
  useLayoutEffect(() => {
    const m = menu.current, b = button.current;
    if (!open || !m || !b) return;
    const r = b.getBoundingClientRect();
    const below = window.innerHeight - r.bottom - 12, above = r.top - 12;
    up.current = below < Math.min(m.scrollHeight, 260) && above > below;
    m.style.maxHeight = `${up.current ? above : below}px`;
    m.style.minWidth = `${r.width}px`;
    m.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - m.offsetWidth - 8))}px`;
    m.style.top = up.current ? 'auto' : `${r.bottom + 6}px`;
    m.style.bottom = up.current ? `${window.innerHeight - r.top + 6}px` : 'auto';
    m.focus({ preventScroll: true });
    if (reduced()) return;
    const list = rows();
    m.style.transformOrigin = up.current ? '50% 100%' : '50% 0';
    m.animate([{ opacity: 0, transform: `translateY(${up.current ? 6 : -6}px) scale(.97)`, clipPath: up.current ? 'inset(70% 0 0 0 round 10px)' : 'inset(0 0 70% 0 round 10px)' },
      { opacity: 1, transform: 'none', clipPath: 'inset(-30px round 10px)' }], { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' });
    const step = Math.min(18, 240 / Math.max(1, list.length));
    list.forEach((o, i) => o.animate([{ opacity: 0, transform: `translateY(${up.current ? 5 : -5}px)` }, { opacity: 1, transform: 'none' }],
      { duration: 220, delay: step * (up.current ? list.length - 1 - i : i), easing: 'ease-out', fill: 'backwards' }));
  }, [open]);

  // le fond de survol suit la ligne visée
  useLayoutEffect(() => {
    const row = rows()[active], g = glide.current;
    if (!open || !row || !g) return;
    g.style.width = `${row.offsetWidth}px`;
    g.style.height = `${row.offsetHeight}px`;
    g.style.transform = `translate(${row.offsetLeft}px,${row.offsetTop}px)`;
    g.style.opacity = '1';
    row.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  useEffect(() => {
    if (!open) return;
    const out = (e: Event) => { const t = e.target as Node; if (!menu.current?.contains(t) && !button.current?.contains(t)) close(false); };
    window.addEventListener('mousedown', out);
    window.addEventListener('resize', out);
    window.addEventListener('wheel', out, { passive: true });
    return () => { window.removeEventListener('mousedown', out); window.removeEventListener('resize', out); window.removeEventListener('wheel', out); };
  }, [open]);

  const onKey = (e: React.KeyboardEvent) => {
    const n = options.length;
    const go = (i: number) => { e.preventDefault(); setActive((i + n) % n); };
    if (e.key === 'ArrowDown') go(active + 1);
    else if (e.key === 'ArrowUp') go(active - 1);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(n - 1);
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (options[active]) pick(options[active].value); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    else if (e.key === 'Tab') close(false);
    else if (e.key.length === 1) {
      const k = e.key.toLowerCase();
      for (let i = 1; i <= n; i++) { const j = (active + i) % n; if (options[j].label.toLowerCase().startsWith(k)) return go(j); }
    }
  };

  return (
    <>
      <button ref={button} id={id} type="button" aria-haspopup="listbox" aria-expanded={open} aria-label={label} title={label}
        onClick={() => (open ? close() : show())}
        onKeyDown={(e) => { if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); show(); } }}
        className={`inline-flex items-center gap-2 h-[30px] pl-3 pr-2.5 rounded-full text-body font-semibold bg-[var(--control)] hover:bg-[var(--control-hover)] text-[var(--text)] cursor-pointer min-w-0 ${className}`}>
        <span className="truncate flex-1 text-left">{current?.label ?? placeholder}</span>
        <svg width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true" className="flex-shrink-0"><path d="M1 1l4 4 4-4" /></svg>
      </button>
      {open && createPortal(
        <div ref={menu} role="listbox" tabIndex={-1} aria-label={label} onKeyDown={onKey} onMouseDown={(e) => e.stopPropagation()}
          className="fixed z-[60] overflow-y-auto p-1.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-raised)] shadow-2xl outline-none select-none">
          <span ref={glide} aria-hidden="true" className="absolute left-0 top-0 rounded-md bg-[var(--surface-hover)] opacity-0 pointer-events-none"
            style={{ transition: reduced() ? 'none' : 'transform .18s cubic-bezier(.3,.8,.3,1), width .18s, height .18s, opacity .15s' }} />
          {options.map((o, i) => (
            <div key={o.value} role="option" aria-selected={o.value === value} onMouseEnter={() => setActive(i)} onClick={() => pick(o.value)}
              className="relative z-[1] flex items-center gap-2 px-2.5 py-1.5 rounded-md text-body whitespace-nowrap cursor-pointer text-[var(--text)]">
              <span className="w-3 flex-shrink-0 text-[var(--accent-text)]">{o.value === value ? '✓' : ''}</span>{o.label}
            </div>
          ))}
        </div>, document.body)}
    </>
  );
};
export default Select;
