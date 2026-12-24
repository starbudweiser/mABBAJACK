import React from 'react';
import { DrawnCheck } from '../components/Fx';
import { Icon, richLine } from '../components/Icon';
import { useI18n } from '../locales';
import { translateLog } from '../locales/logCatalog';
import { fmtNum } from '../locales/uiScreens';
import { SIMPLE_UI, fillText } from '../locales/uiSimple';
import { MAC_UI, fillMac } from '../locales/uiMac';
import { MacReportCard } from '../components/MacCards';
import { useMabbajack } from '../state/mabbajack';
import { btn, card } from '../design';
import { InstallStage } from '../types/wabbajack';

const mmss = (secs: number) => {
  if (!secs || secs <= 0) return '--:--';
  const h = Math.floor(secs / 3600), m = Math.floor((secs % 3600) / 60), s = Math.floor(secs % 60);
  return h > 0 ? `${h} h ${String(m).padStart(2, '0')} min` : `${m} min ${String(s).padStart(2, '0')} s`;
};

interface Props {
  onOpenManual: () => void;
  onOpenPluginsTxt: () => void;
  onBack: () => void;
  onAnother: () => void;
}

export const InstallStep: React.FC<Props> = ({ onOpenManual, onOpenPluginsTxt, onBack, onAnother }) => {
  const { language } = useI18n();
  const ui = SIMPLE_UI[language] ?? SIMPLE_UI.fr;
  const macUi = MAC_UI[language] ?? MAC_UI.fr;
  const m = useMabbajack();
  const p = m.progress;

  const stageLabel = (s: InstallStage): string => ({
    validating_paths: ui.stageValidating, scanning_downloads: ui.stageScanning, downloading_archives: ui.stageDownloading,
    extracting_files: ui.stageExtracting, generating_mo2: ui.stageConfig, adapting_mac: macUi.stageMac,
  } as Partial<Record<InstallStage, string>>)[s] ?? ui.starting;

  if (p.stage === 'completed') {
    const missing = p.missingArchivesCount > 0 && (
      <div className="rounded-lg border border-[#f59e0b]/40 bg-[#3f2a0c]/30 p-3 text-body text-[var(--warning-soft)] flex flex-col gap-2 items-center text-center">
        <p><Icon n="alert" /> {fillText(ui.doneMissing, { n: p.missingArchivesCount }, language)}</p>
        <p className="text-meta text-[var(--text-muted)]">{ui.doneRelaunch}</p>
        <button type="button" className={btn.warning} onClick={onOpenManual}>{fillText(ui.manualDownloads, { n: p.missingArchivesCount }, language)}</button>
      </div>
    );
    const actions = (
      <>
        <p className="text-body text-[var(--text-muted)] text-center">{ui.doneHow}</p>
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          <button type="button" className={btn.primary} onClick={m.openDestFolder}><Icon n="folder" /> {ui.openFolder}</button>
          <button type="button" className={btn.secondary} onClick={onOpenPluginsTxt}><Icon n="file" /> {ui.pluginsTxt}</button>
        </div>
        <button type="button" className={`${btn.ghost} self-center`} onClick={onAnother}>{ui.another}</button>
      </>
    );
    // Adaptation au Mac demandée : la carte « Bilan Mac » prend la place de « Installation terminée »
    if (p.mac) {
      return (
        <div className="flex-1 overflow-y-auto p-6 select-text">
          <div className="max-w-2xl mx-auto">
            <MacReportCard report={p.mac} subtitle={fillMac(macUi.installDone, { name: m.parsedFile?.name || '' }, language)}>
              {missing}
              {actions}
            </MacReportCard>
          </div>
        </div>
      );
    }
    return (
      <div className="flex-1 overflow-y-auto p-6 flex items-center justify-center select-text">
        <div className={`${card} max-w-lg w-full items-center text-center gap-4 p-8`}>
          <DrawnCheck />
          <h2 className="text-display font-bold text-[var(--text-strong)]">{p.missingArchivesCount > 0 ? ui.doneTitleMissing : ui.doneTitle}</h2>
          <p className="text-body-lg text-[var(--text)] [overflow-wrap:anywhere]">{fillText(ui.doneBody, { name: m.parsedFile?.name || '' }, language)}</p>
          {p.missingArchivesCount > 0 && (
            <div className="rounded-lg border border-[#f59e0b]/40 bg-[#3f2a0c]/30 p-3 text-body text-[var(--warning-soft)] flex flex-col gap-2 items-center text-center">
              <p><Icon n="alert" /> {fillText(ui.doneMissing, { n: p.missingArchivesCount }, language)}</p>
              <p className="text-meta text-[var(--text-muted)]">{ui.doneRelaunch}</p>
              <button type="button" className={btn.warning} onClick={onOpenManual}>{fillText(ui.manualDownloads, { n: p.missingArchivesCount }, language)}</button>
            </div>
          )}
          <p className="text-body text-[var(--text-muted)]">{ui.doneHow}</p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <button type="button" className={btn.primary} onClick={m.openDestFolder}><Icon n="folder" /> {ui.openFolder}</button>
            <button type="button" className={btn.secondary} onClick={onOpenPluginsTxt}><Icon n="file" /> {ui.pluginsTxt}</button>
          </div>
          <button type="button" className={btn.ghost} onClick={onAnother}>{ui.another}</button>
        </div>
      </div>
    );
  }

  if (p.stage === 'error' || p.hasError) {
    return (
      <div className="flex-1 overflow-y-auto p-6 flex items-center justify-center select-text">
        <div className={`${card} max-w-lg w-full items-center text-center gap-4 p-8 border-[#ef4444]/40`}>
          <div className="text-[48px]"><Icon n="alert" /></div>
          <h2 className="text-display font-bold text-[var(--text-strong)]">{ui.failTitle}</h2>
          {p.errorMessage && <p className="text-body-lg text-[var(--danger-soft)] [overflow-wrap:anywhere]">{translateLog(p.errorMessage, language)}</p>}
          <p className="text-body text-[var(--text-muted)]">{ui.failHint}</p>
          <button type="button" className={btn.primary} onClick={onBack}>{ui.retry}</button>
        </div>
      </div>
    );
  }

  // Pendant l'inventaire et la vérification des archives le pourcentage global n'avance pas : on montre celui de l'étape,
  // et une barre animée tant que l'étape ne sait pas encore où elle en est.
  const scanning = p.stage === 'scanning_downloads';
  const indeterminate = !p.isPaused && ((scanning && !(p.stagePercent > 0)) || p.stage === 'validating_paths' || p.stage === 'idle');
  const pct = Math.max(0, Math.min(100, (scanning ? p.stagePercent : p.overallPercent) || 0));
  return (
    <div className="flex-1 overflow-y-auto p-6 select-text">
      <div className="max-w-2xl mx-auto flex flex-col gap-4">
        <h2 className="text-display font-bold text-[var(--text-strong)]">{ui.installTitle}</h2>
        <p className="text-body-lg text-[var(--text-muted)] [overflow-wrap:anywhere]">{m.parsedFile?.name}</p>

        <div className={`${card} gap-3`}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-heading font-bold text-[var(--text-strong)] min-w-0 truncate">{p.isPaused ? ui.paused : stageLabel(p.stage)}</span>
            <span className="text-heading font-bold text-[var(--accent-text)] font-mono tabular-nums shrink-0 min-w-[4.5rem] text-right">{indeterminate ? '' : `${fmtNum(Math.round(pct), language)} %`}</span>
          </div>
          <div className="h-3 rounded-full bg-[var(--control)] overflow-hidden">
            <div className={`h-full rounded-full bg-[var(--accent-fill)] transition-[width] duration-500 ${indeterminate ? 'animate-pulse' : ''}`} style={{ width: indeterminate ? '100%' : `${pct}%` }} />
          </div>
          {/* hauteur réservée : les compteurs apparaissent sans pousser le reste */}
          <div className="flex flex-wrap justify-between gap-2 text-body text-[var(--text-muted)] min-h-[1.5em] tabular-nums">
            <span>{p.totalItems > 0 && !(scanning && p.processedItems === 0) ? `${fmtNum(p.processedItems, language)} / ${fmtNum(p.totalItems, language)}` : ''}</span>
            <span>{p.etaSeconds > 0 ? fillText(ui.eta, { time: mmss(p.etaSeconds) }, language) : ''}</span>
          </div>
          <p className="text-meta text-[var(--text-muted)] truncate min-h-[1.4em]" title={p.currentTask ? translateLog(p.currentTask, language) : undefined}>{p.currentTask ? translateLog(p.currentTask, language) : ''}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {p.isPaused
            ? <button type="button" className={btn.success} onClick={m.resumeInstall}>▶ {ui.resume}</button>
            : <button type="button" className={btn.secondary} onClick={m.pauseInstall}><Icon n="pause" /> {ui.pause}</button>}
          <button type="button" className={btn.danger} onClick={() => { m.cancelInstall(); onBack(); }}><Icon n="cross" /> {ui.cancel}</button>
          {p.missingArchivesCount > 0 && (
            <button type="button" className={`${btn.warning} ml-auto tabular-nums`} onClick={onOpenManual}>
              {fillText(ui.manualDownloads, { n: p.missingArchivesCount }, language)}
            </button>
          )}
        </div>

        <details className="group">
          <summary className="cursor-pointer select-none text-body text-[var(--text-muted)] hover:text-[var(--text-strong)]">{ui.showDetails}</summary>
          <div className="mt-2 max-h-72 overflow-y-auto rounded-lg bg-[var(--surface)] border border-[var(--border)] p-3 font-mono text-meta text-[var(--text-muted)] space-y-0.5">
            {m.logs.slice(-100).map((l) => (
              <div key={l.id} className={`[overflow-wrap:anywhere] ${l.level === 'error' ? 'text-[var(--danger-soft)]' : l.level === 'warn' ? 'text-[var(--warning-soft)]' : l.level === 'success' ? 'text-[var(--success-soft)]' : ''}`}>
                {richLine(translateLog(l.message, language))}
              </div>
            ))}
          </div>
        </details>
      </div>
    </div>
  );
};

export default InstallStep;
