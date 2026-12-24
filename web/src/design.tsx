/**
 * mABBAJACK — Design Tokens & Button Primitives
 * Single source of truth for all UI components.
 * Import this in any component that needs buttons, badges or field rows.
 */

import { richLine, Icon } from './components/Icon';
import React, { useEffect } from 'react';
import { useI18n } from './locales';
import { COMMON_UI } from './locales/uiScreens';

// ── Color Tokens ──────────────────────────────────────────────────────────────
/** Ferme une fenêtre modale avec la touche Échap. */
export function useEscapeKey(onClose: () => void, active = true): void {
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, active]);
}

export const colors = {
  // Backgrounds
  bg0: '#181818',      // page background
  bg1: '#181818',      // card surface
  bg2: '#1a1a1a',      // input / elevated surface
  bg3: '#262626',      // hover surface

  // Borders
  border1: '#262626',  // card border
  border2: '#303030',  // input border
  border3: '#333333',  // subtle separator

  // Text
  textPrimary: '#ffffff',
  textSecondary: '#aaaaaa',
  textMuted: '#707070',
  textPlaceholder: '#444444',

  // Accents
  blue: '#0ea5e9',
  blueDim: '#38bdf8',
  indigo: '#0369a1',
  green: '#22c55e',
  greenDim: '#4ade80',
  amber: '#f59e0b',
  amberDim: '#fbbf24',
  red: '#ef4444',
  redDim: '#f87171',
  purple: '#0ea5e9',
} as const;

// ── Button Base Classes ───────────────────────────────────────────────────────
// Consistent height (h-8 = 32px), padding, font-size, border-radius, transitions
const BASE = 'inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full text-body font-semibold transition-all duration-150 cursor-pointer select-none whitespace-nowrap border';

export const btn = {
  /**
   * PRIMARY — blue gradient, main call-to-action
   * Use for: "Lancer le déploiement", "Valider", "Confirmer"
   */
  primary: `${BASE} bg-[var(--accent-fill)] hover:bg-[var(--accent-fill-hover)] border-transparent text-[var(--text-strong)] shadow-md shadow-[#0369a1]/20 hover:shadow-[#0369a1]/30 `,

  /**
   * SECONDARY — dark slate, utility actions
   * Use for: "Coller", "Parcourir", "Exporter"
   */
  secondary: `${BASE} bg-[var(--control)] hover:bg-[var(--control-hover)] border-[var(--border-strong)] text-[var(--text)] hover:text-[var(--text-strong)]`,

  /**
   * SECONDARY SUBTLE — even more muted, for folder/browse icon buttons
   * Use for: "📁" browse button
   */
  subtle: `${BASE} bg-[var(--control)] hover:bg-[var(--control-hover)] border-[var(--border-strong)] text-[var(--text-muted)] hover:text-[var(--text-strong)]`,

  /**
   * SUCCESS — green, for positive confirmations
   * Use for: "▶ Reprendre", "✓ Connecté"
   */
  success: `${BASE} bg-[#22c55e] hover:bg-[var(--success-bg)] border-[#22c55e]/30 text-[var(--text-strong)]`,

  /**
   * DANGER — red ghost, for destructive or cancel actions
   * Use for: "Annuler"
   */
  danger: `${BASE} bg-[#ef4444]/10 hover:bg-[#ef4444]/20 border-[#ef4444]/40 text-[var(--danger-soft)] hover:text-[var(--text-strong)]`,

  /**
   * WARNING — amber, pause state
   * Use for: "⏸ Pause"
   */
  warning: `${BASE} bg-[#3f2a0c]/30 hover:bg-[#3f2a0c]/50 border-[#f59e0b]/40 text-[var(--warning-soft)] hover:text-[var(--text-strong)]`,

  /**
   * GHOST — no background, text link style
   * Use for: "🔄 Scanner", toolbar ghost actions
   */
  ghost: `inline-flex items-center gap-1.5 h-8 px-2 rounded-md text-body font-medium transition-colors duration-150 cursor-pointer select-none text-[var(--text-muted)] hover:text-[var(--text-strong)] hover:bg-[var(--control)]`,

  /**
   * ICON — square icon-only button, same height
   * Use for: 👁 toggle, small toolbar icons
   */
  icon: `inline-flex items-center justify-center h-8 w-8 rounded-full text-body transition-colors duration-150 cursor-pointer select-none bg-[var(--control)] hover:bg-[var(--control-hover)] border border-[var(--border-strong)] text-[var(--text-muted)] hover:text-[var(--text-strong)]`,

  /**
   * DISABLED state — apply on top of any variant
   * Use via conditional: parsedFile ? btn.primary : btn.disabled
   */
  disabled: `${BASE} border-[var(--border-strong)] bg-[var(--surface-raised)] text-[var(--text-muted)] cursor-not-allowed`,
} as const;

// ── Full-width CTA ────────────────────────────────────────────────────────────
export const btnFull = {
  primary: 'w-full h-12 flex items-center justify-center gap-2 rounded-xl font-extrabold text-title uppercase tracking-wider transition-all duration-150 cursor-pointer bg-[var(--accent-fill)] hover:bg-[var(--accent-fill-hover)] text-[var(--text-strong)] shadow-lg shadow-[#0369a1]/20 hover:scale-[1.01] hover:shadow-[#0369a1]/30',
  disabled: 'w-full h-12 flex items-center justify-center gap-2 rounded-xl font-extrabold text-title uppercase tracking-wider bg-[var(--surface-raised)] text-[var(--text-muted)] cursor-not-allowed border border-[var(--border-strong)]',
} as const;

// ── Badge / Tag ───────────────────────────────────────────────────────────────
export const badge = {
  blue:   'inline-flex items-center gap-1 text-caption font-mono font-semibold px-2 py-0.5 rounded-md bg-[#0369a1]/15 text-[var(--accent-text)] border border-[#0ea5e9]/30',
  green:  'inline-flex items-center gap-1 text-caption font-mono font-semibold px-2 py-0.5 rounded-md bg-[#22c55e]/15 text-[var(--success-soft)] border border-[#22c55e]/30',
  amber:  'inline-flex items-center gap-1 text-caption font-mono font-semibold px-2 py-0.5 rounded-md bg-[#f59e0b]/15 text-[var(--warning-soft)] border border-[#f59e0b]/30',
  red:    'inline-flex items-center gap-1 text-caption font-mono font-semibold px-2 py-0.5 rounded-md bg-[#ef4444]/15 text-[var(--danger-soft)] border border-[#ef4444]/30',
  purple: 'inline-flex items-center gap-1 text-caption font-mono font-semibold px-2 py-0.5 rounded-md bg-[#0369a1]/15 text-[var(--accent-text)] border border-[#0ea5e9]/30',
  muted:  'inline-flex items-center gap-1 text-caption font-mono font-semibold px-2 py-0.5 rounded-md bg-[var(--surface-raised)] text-[var(--text-muted)] border border-[var(--border)]',
} as const;

// ── Card ──────────────────────────────────────────────────────────────────────
export const card = 'bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6 shadow-sm flex flex-col gap-3'; // Socle : 24 px de marge intérieure dans toute carte

// ── Section Label ─────────────────────────────────────────────────────────────
export const sectionLabel = 'text-body font-bold text-[var(--text-strong)] uppercase tracking-wider flex items-center gap-1.5';

// ── Input field ───────────────────────────────────────────────────────────────
export const inputField = 'flex-1 min-w-0 h-8 px-3 bg-[var(--bg-sunken)] border border-[var(--border)] rounded-lg text-body font-mono text-[var(--text-strong)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--focus-ring)] transition-colors select-text';

// ── Shortcut chip (path presets) ─────────────────────────────────────────────
export const chip = 'text-caption font-mono px-2 py-0.5 rounded-md bg-[var(--surface-raised)] text-[var(--text-muted)] hover:text-[var(--text-strong)] border border-[var(--border)] cursor-pointer transition-colors max-w-full truncate';

// ── Divider (vertical, for button groups) ────────────────────────────────────
export const Divider: React.FC = () => (
  <div className="w-px h-5 bg-[var(--control-hover)] flex-shrink-0" />
);

// ── FieldRow — label + input + buttons in one consistent row ──────────────────
interface FieldRowProps {
  label: string;
  icon?: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
  onPaste: () => void;
  onBrowse: () => void;
  placeholder?: string;
  isBrowsing?: boolean;
  badge?: React.ReactNode;
  presets?: Array<{ label: string; value: string }>;
  onPreset?: (v: string) => void;
  className?: string;
}

export const FieldRow: React.FC<FieldRowProps> = ({
  label,
  icon,
  value,
  onChange,
  onPaste,
  onBrowse,
  placeholder,
  isBrowsing,
  badge: badgeProp,
  presets,
  onPreset,
  className = '',
}) => {
  const { language } = useI18n();
  const ui = COMMON_UI[language] ?? COMMON_UI.fr;
  return (
  <div className={`flex flex-col gap-1.5 ${className}`}>
    <div className="flex items-center gap-2.5 flex-wrap">
      <span className={`${sectionLabel} min-w-0`}>
        {icon && <span>{icon}</span>}
        <span>{label}</span>
      </span>
      {badgeProp}
    </div>
    <div className="flex items-center gap-2">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onPaste={(e) => {
          const text = e.clipboardData?.getData('text');
          if (text?.trim()) onChange(text.trim());
        }}
        placeholder={placeholder}
        className={inputField}
        title={value}
      />
      <button type="button" onClick={onPaste} className={`${btn.secondary} shrink-0`} title={ui.pastePath}>
        <span><Icon n="clipboard" /></span>
        <span>{ui.paste}</span>
      </button>
      <button type="button" onClick={onBrowse} className={`${btn.subtle} shrink-0`} title={ui.browse}>
        <span><Icon n="folder" /></span>
        <span>{isBrowsing ? '…' : ui.browse}</span>
      </button>
    </div>
    {presets && presets.length > 0 && (
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-caption text-[var(--text-muted)]">→</span>
        {presets.map((p) => (
          <button
            key={p.value}
            type="button"
            title={p.value}
            className={chip}
            onClick={() => onPreset?.(p.value)}
          >
            {p.label}
          </button>
        ))}
      </div>
    )}
  </div>
  );
};

// ── ApiKeyRow — specialized row for API key input ─────────────────────────────
interface ApiKeyRowProps {
  value: string;
  onChange: (v: string) => void;
  onPaste: () => void;
  onVerify: () => void;
  showKey: boolean;
  onToggleShow: () => void;
  isVerifying: boolean;
  message?: string | null;
  status?: React.ReactNode;
}

export const ApiKeyRow: React.FC<ApiKeyRowProps> = ({
  value,
  onChange,
  onPaste,
  onVerify,
  showKey,
  onToggleShow,
  isVerifying,
  message,
  status,
}) => {
  const { language } = useI18n();
  const ui = COMMON_UI[language] ?? COMMON_UI.fr;
  return (
  <div className="flex flex-col gap-1.5">
    <div className="flex items-center gap-2.5 flex-wrap">
      <span className={`${sectionLabel} min-w-0`}>
        <span><Icon n="shield" /></span>
        <span>{ui.apiKeyLabel}</span>
        <span className="text-[var(--text-muted)] font-normal normal-case text-caption">{ui.optional}</span>
      </span>
      {status}
    </div>
    <div className="flex items-center gap-2">
      <input
        type={showKey ? 'text' : 'password'}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
        }}
        onPaste={(e) => {
          const text = e.clipboardData?.getData('text');
          if (text?.trim()) onChange(text.trim());
        }}
        placeholder={ui.apiKeyPlaceholder}
        className={inputField}
      />
      <button type="button" onClick={onToggleShow} className={`${btn.icon} shrink-0`} title={showKey ? ui.hide : ui.show}>
        <Icon n={showKey ? "lock" : "eye"} />
      </button>
      <button type="button" onClick={onPaste} className={`${btn.secondary} shrink-0`}>
        <span><Icon n="clipboard" /></span>
        <span>{ui.paste}</span>
      </button>
      <button
        type="button"
        onClick={onVerify}
        disabled={isVerifying || !value.trim()}
        className={`${value.trim() && !isVerifying ? btn.primary : btn.disabled} shrink-0`}
      >
        {isVerifying ? ui.validating : ui.validate}
      </button>
    </div>
    {message && (
      <p className="text-body text-[var(--accent-text)] font-medium pl-1 [overflow-wrap:anywhere]">{richLine(message)}</p>
    )}
  </div>
  );
};
