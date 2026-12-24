import React, { useEffect, useState } from 'react';
import { useI18n } from '../locales';
import { IMPORT_UI } from '../locales/uiExtra';
import { fmtBytes } from '../locales/uiScreens';

export interface ImportProgressState {
  fileName: string;
  /** upload : envoi du fichier (pourcentage réel) ; analyze : analyse côté serveur (durée inconnue) */
  phase: 'upload' | 'analyze';
  sent: number;
  total: number;
  startedAt: number;
}

/** Jauge modale de chargement d'un .wabbajack (utile pour les fichiers de plusieurs Go). */
export const ImportProgress: React.FC<{ state: ImportProgressState }> = ({ state }) => {
  const { language } = useI18n();
  const ui = IMPORT_UI[language] ?? IMPORT_UI.fr;
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(id);
  }, []);

  const uploading = state.phase === 'upload';
  const pct = uploading && state.total > 0 ? Math.min(100, Math.round((state.sent / state.total) * 100)) : null;
  const seconds = Math.max(0, Math.round((now - state.startedAt) / 1000));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={ui.title}
      id="import-progress-dialog"
    >
      <div className="w-[min(30rem,90vw)] bg-[var(--surface)] border border-[var(--border)] rounded-xl shadow-2xl p-6">
        <h2 className="text-title font-bold text-[var(--text-strong)] mb-1">{ui.title}</h2>
        <p className="text-meta text-[var(--text-muted)] font-mono truncate mb-4" title={state.fileName}>{state.fileName}</p>

        <div className="flex items-center justify-between text-body text-[var(--text)] mb-1.5">
          <span className="min-w-0 truncate">{uploading ? ui.uploading : ui.analyzing}</span>
          <span className="font-mono font-bold text-[var(--accent-text)] tabular-nums shrink-0">{pct !== null ? `${pct} %` : '…'}</span>
        </div>

        <div
          className="h-2.5 rounded-full bg-[var(--surface)] border border-[var(--border)] overflow-hidden"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct ?? undefined}
        >
          {pct !== null ? (
            <div
              className="h-full rounded-full bg-gradient-to-r from-[var(--accent-fill)] to-[var(--accent-fill)] transition-[width] duration-300"
              style={{ width: `${pct}%` }}
            />
          ) : (
            <div className="h-full w-1/3 rounded-full bg-gradient-to-r from-[var(--accent-fill)] to-[var(--accent-fill)] sc-indeterminate" />
          )}
        </div>

        <div className="flex items-center justify-between gap-2 text-caption text-[var(--text-muted)] font-mono mt-2 tabular-nums">
          <span>{uploading && state.total > 0 ? `${fmtBytes(state.sent, language)} / ${fmtBytes(state.total, language)}` : ''}</span>
          <span>{ui.elapsed.replace('{s}', String(seconds))}</span>
        </div>

        {!uploading && <p className="text-body text-[var(--text-muted)] mt-3 leading-relaxed">{ui.analyzingHint}</p>}
      </div>
      
    </div>
  );
};

export default ImportProgress;
