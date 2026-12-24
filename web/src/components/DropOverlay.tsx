import React from 'react';
import { useI18n } from '../locales';
import { APP_UI } from '../locales/uiScreens';

/** Voile affiché pendant qu'un fichier est glissé sur la fenêtre. */
export const DropOverlay: React.FC<{ received?: boolean }> = ({ received }) => {
  const { language } = useI18n();
  const ui = APP_UI[language] ?? APP_UI.fr;
  return (
    <div className="absolute inset-0 z-[9999] flex items-center justify-center pointer-events-none"
      style={{ background: 'rgba(14,14,17,0.88)', backdropFilter: 'blur(8px)' }}>
      <div className="fx-depot max-w-[90%] text-center rounded-[24px] border-[3px] border-dashed border-[var(--accent-fill)] px-24 py-16 [overflow-wrap:anywhere]"
        style={{ background: 'color-mix(in srgb, var(--accent-fill) 12%, var(--surface))' }}>
        <svg width="96" height="96" viewBox="0 0 48 48" fill="none" stroke="var(--text-strong)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-4" aria-hidden="true">
          <path d="M10 31v6a3 3 0 0 0 3 3h22a3 3 0 0 0 3-3v-6" />
          {received
            ? <g className="recu"><path d="M17 8h10l6 6v18H17zM27 8v6h6" /><path d="M21 24l3 3 5-6" /></g>
            : <path className="fleche" d="M24 8v22M16 22l8 8 8-8" />}
        </svg>
        <div style={{ fontSize: 'calc(20px * var(--text-scale))', fontWeight: 700, color: 'var(--accent-text)', marginBottom: '8px' }}>{ui.dropTitle}</div>
        <div style={{ fontSize: 'calc(15px * var(--text-scale))', color: 'var(--text-muted)' }}>{ui.dropSubtitle}</div>
      </div>
    </div>
  );
};

export default DropOverlay;
