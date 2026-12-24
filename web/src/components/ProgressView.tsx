import React, { useState, useRef, useEffect } from 'react';
import { DrawnCheck } from './Fx';
import { Icon, richLine } from './Icon';
import { useI18n } from '../locales';
import { InstallProgress, LogEntry } from '../types/wabbajack';
import { btn, Divider } from '../design';
import { translateLog, PROGRESS_UI } from '../locales/logCatalog';
import { fmtBytes, fmtNum, mbUnit } from '../locales/uiScreens';
import { MacReportCard } from './MacCards';

interface ProgressViewProps {
  progress: InstallProgress;
  logs: LogEntry[];
  downloadsPath?: string;
  destPath?: string;
  onPause: () => void;
  onResume: () => void;
  onCancel: () => void;
  onClearLogs: () => void;
  onOpenDestFolder: () => void;
  onOpenPluginsTxt?: () => void;
  onReturnToInstaller?: () => void;
}

function formatSeconds(secs: number): string {
  if (!secs || secs <= 0) return '--:--';
  const m = Math.floor(secs / 60), s = Math.floor(secs % 60);
  return `${m}m ${s < 10 ? '0' : ''}${s}s`;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  progress, logs, downloadsPath, destPath,
  onPause, onResume, onCancel, onClearLogs,
  onOpenDestFolder, onOpenPluginsTxt, onReturnToInstaller,
}) => {
  const { t, language } = useI18n();
  const ui = PROGRESS_UI[language] || PROGRESS_UI.fr;
  const tr = (s?: string | null) => translateLog(s, language);
  const formatBytes = (b: number) => fmtBytes(b, language);
  const mbps = `${mbUnit(language)}/s`;
  const [autoScroll, setAutoScroll] = useState(true);
  const [logFilter, setLogFilter] = useState<'all' | 'error' | 'warn'>('all');
  const [copied, setCopied] = useState(false);
  const terminalRef = useRef<HTMLDivElement>(null);

  // Journal affiché du plus récent au plus ancien : le défilement auto reste collé en haut.
  useEffect(() => {
    if (autoScroll && terminalRef.current) {
      terminalRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [logs, autoScroll]);

  const filteredLogs = logs.filter((l) => {
    if (logFilter === 'error') return l.level === 'error';
    if (logFilter === 'warn') return l.level === 'warn' || l.level === 'error';
    return true;
  });

  const handleCopyLogs = async () => {
    const text = logs.map((l) => `[${l.timestamp}] [${l.level.toUpperCase()}] ${tr(l.message)}${l.details ? '\n  ' + l.details : ''}`).join('\n');
    // Try modern Clipboard API first
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
        return;
      }
    } catch { /* fall through */ }
    // Fallback: hidden textarea + execCommand (works on http://localhost)
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      if (ok) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
        return;
      }
    } catch { /* fall through */ }
    // Last resort: open in new window
    const w = window.open('', '_blank');
    if (w) {
      w.document.write('<pre style="font-family:monospace;font-size:11px;white-space:pre-wrap">' + text.replace(/</g,'&lt;') + '</pre>');
      w.document.title = 'mABBAJACK Logs';
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const isCompleted = progress.stage === 'completed';
  const hasError = progress.hasError || progress.stage === 'error';
  const isActive = !hasError && !isCompleted && progress.stage !== 'idle';

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto bg-[var(--surface)] p-5 gap-4">

      {/* ── Top card: status + actions ──────────────────────────────── */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 flex flex-col gap-3 flex-shrink-0 shadow-md">

        {/* Row 1: title + action toolbar */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="text-title font-bold text-[var(--text-strong)] flex items-center gap-2 flex-shrink-0">
              {isCompleted && !hasError ? <DrawnCheck size={28} /> : <span><Icon n="bolt" /></span>}
              <span>{t.progress.title}</span>
            </h2>
            {progress.stage !== 'idle' && (
              <span title={tr(progress.stageName)} className={`text-caption font-mono font-bold px-2 py-0.5 rounded-md border min-w-0 max-w-[40%] truncate ${
                hasError     ? 'bg-[#ef4444]/15 text-[var(--danger-soft)] border-[#ef4444]/40'
                : isCompleted ? 'bg-[#22c55e]/15 text-[var(--success-soft)] border-[#22c55e]/40'
                : 'bg-[#0369a1]/15 text-[var(--accent-text)] border-[#0ea5e9]/30'
              }`}>
                {tr(progress.stageName)}
              </span>
            )}
            <p className="text-meta text-[var(--text-muted)] truncate hidden md:block">{t.progress.subtitle}</p>
          </div>

          {/* Action toolbar — grouped, separated by dividers */}
          <div className="flex items-center gap-2 flex-shrink-0 flex-wrap justify-end">
            {/* Group A: install controls (only while active) */}
            {isActive && (
              <>
                {progress.isPaused ? (
                  <button type="button" onClick={onResume} className={btn.success}>
                    <span>▶</span><span>{t.progress.resumeBtn}</span>
                  </button>
                ) : (
                  <button type="button" onClick={onPause} className={btn.warning}>
                    <span><Icon n="pause" /></span><span>{t.progress.pauseBtn}</span>
                  </button>
                )}
                <button type="button" onClick={onCancel} className={btn.danger}>
                  {t.progress.cancelBtn}
                </button>
                <Divider />
              </>
            )}

            {/* Group B: error recovery */}
            {hasError && onReturnToInstaller && (
              <>
                <button type="button" onClick={onReturnToInstaller} className={btn.danger}>
                  <span>↩</span><span>{ui.editRetry}</span>
                </button>
                <Divider />
              </>
            )}

            {/* Group C: output actions */}
            {onOpenPluginsTxt && (
              <button type="button" onClick={onOpenPluginsTxt} className={btn.secondary}>
                <span><Icon n="file" /></span><span>plugins.txt</span>
              </button>
            )}
            {isCompleted && (
              <button type="button" onClick={onOpenDestFolder} className={btn.primary}>
                <span><Icon n="folder" /></span><span>{t.progress.openInFinder}</span>
              </button>
            )}
          </div>
        </div>

        {/* Row 2: directory reminder */}
        {(downloadsPath || destPath) && (
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg px-3 py-2 flex flex-col md:flex-row md:items-center gap-1.5 text-body font-mono">
            <div className="flex items-center gap-1.5 min-w-0 flex-1">
              <span className="text-[var(--accent-text)] font-bold flex-shrink-0"><Icon n="download" /> DL:</span>
              <span className="text-[var(--text-muted)] truncate" title={downloadsPath}>{downloadsPath || '—'}</span>
            </div>
            <div className="hidden md:block w-px h-3 bg-[var(--control-hover)] flex-shrink-0 mx-1" />
            <div className="flex items-center gap-1.5 min-w-0 flex-1">
              <span className="text-[var(--success-soft)] font-bold flex-shrink-0"><Icon n="rocket" /> RTP:</span>
              <span className="text-[var(--text-strong)] truncate" title={destPath}>{destPath || '—'}</span>
            </div>
          </div>
        )}

        {/* Row 3: error banner */}
        {hasError && (
          <div className="bg-[var(--surface)] border border-[#ef4444]/50 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-start gap-3">
              <span className="text-2xl flex-shrink-0"><Icon n="cross" /></span>
              <div className="flex-1 min-w-0">
                <h3 className="text-title font-bold text-[var(--danger-soft)]">
                  {ui.interruptedAt} {fmtNum(progress.overallPercent, language, 1)}%
                </h3>
                <code className="text-body text-[var(--danger-soft)] mt-1.5 block font-mono break-all bg-[var(--surface)] p-2.5 rounded-lg border border-[#ef4444]/30">
                  {tr(progress.errorMessage) || tr(progress.currentTask) || ui.diskError}
                </code>
              </div>
              {onReturnToInstaller && (
                <button type="button" onClick={onReturnToInstaller} className={`${btn.danger} flex-shrink-0`}>
                  <span>↩</span><span>{ui.edit}</span>
                </button>
              )}
            </div>
            <div className="text-body text-[#fecaca]/80 bg-[var(--surface)] p-2.5 rounded-lg border border-[#ef4444]/20 flex flex-col gap-1">
              <span className="font-semibold text-[var(--text-strong)]">{ui.commonFixes}</span>
              <span>• <strong>{ui.fixVolume}</strong> — {ui.fixVolumeDesc}</span>
              <span>• <strong>{ui.fixNtfs}</strong> — {ui.fixNtfsDesc}</span>
              <span>• <strong>{ui.fixPerms}</strong> — {ui.fixPermsDesc}</span>
            </div>
          </div>
        )}

        {/* Row 4: progress bar */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-body">
            <span title={tr(progress.currentTask)} className={`font-medium truncate min-w-0 max-w-[70%] ${hasError ? 'text-[var(--danger-soft)]' : 'text-[var(--text-muted)]'}`}>
              {tr(progress.currentTask) || t.progress.overallProgress}
            </span>
            <span className={`font-mono font-bold text-title flex-shrink-0 min-w-[5.5rem] text-right tabular-nums ${hasError ? 'text-[var(--danger-soft)]' : 'text-[var(--accent-text)]'}`}>
              {fmtNum(progress.overallPercent, language, 1)}%
            </span>
          </div>
          {/* Overall progress bar */}
          <div className="w-full h-2.5 bg-[var(--surface-raised)] rounded-full overflow-hidden border border-[var(--border)]">
            <div
              className={`h-full transition-[width] duration-500 rounded-full ${
                hasError ? 'bg-[#ef4444]'
                : isCompleted ? 'bg-gradient-to-r from-[#22c55e] to-[#22c55e]'
                : 'bg-gradient-to-r from-[var(--accent-fill)] via-[var(--accent-fill)] to-[var(--accent-fill)]'
              }`}
              style={{ width: `${Math.min(100, Math.max(0, progress.overallPercent))}%` }}
            />
          </div>

          {/* Stage progress bar + animated activity indicator (visible during active extraction) */}
          {!isCompleted && !hasError && progress.stage !== 'idle' && (
            <div className="flex flex-col gap-1 mt-0.5">
              {/* Stage progress bar */}
              {progress.stagePercent > 0 && (
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1 bg-[var(--surface-raised)] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[var(--accent-fill)] to-[var(--accent-fill)] rounded-full transition-[width] duration-700"
                      style={{ width: `${Math.min(100, progress.stagePercent)}%` }}
                    />
                  </div>
                  <span className="text-caption font-mono text-[var(--text-muted)] flex-shrink-0 w-10 text-right tabular-nums">
                    {fmtNum(progress.stagePercent, language)}%
                  </span>
                </div>
              )}
              {/* Animated current activity */}
              <div className="flex items-center gap-2 text-meta text-[var(--text-muted)] min-h-[16px]">
                <span className="inline-block w-2 h-2 rounded-full bg-[var(--accent-fill)] flex-shrink-0 animate-pulse" />
                <span className="truncate italic">{tr(progress.currentTask) || ui.processing}</span>
              </div>
            </div>
          )}
        </div>

        {/* Row 5: stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 pt-1 border-t border-[var(--border)]">
          {[
            { label: ui.files, value: `${fmtNum(progress.processedItems, language)} / ${fmtNum(progress.totalItems, language)}`, color: 'text-[var(--text-strong)]' },
            { label: ui.data, value: `${formatBytes(progress.processedBytes)} / ${formatBytes(progress.totalBytes)}`, color: 'text-[var(--accent-text)]' },
            { label: t.progress.speed, value: progress.speedBytesPerSec > 0 ? `${fmtNum(progress.speedBytesPerSec / (1024 * 1024), language, 1)} ${mbps}` : `-- ${mbps}`, color: 'text-[var(--success-soft)]' },
            { label: t.progress.eta, value: formatSeconds(progress.etaSeconds), color: 'text-[var(--warning-soft)]' },
          ].map((s) => (
            <div key={s.label} className="bg-[var(--surface)] px-2.5 py-2 rounded-lg border border-[var(--border)] min-w-0">
              <span className="text-caption text-[var(--text-muted)] uppercase font-bold block truncate" title={s.label}>{s.label}</span>
              <span className={`text-body font-mono font-bold ${s.color} block mt-0.5 truncate tabular-nums`} title={s.value}>{s.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Bilan Mac : après l'installation, ce que l'adaptation au Mac a fait (annulable) ───── */}
      {isCompleted && progress.mac && (
        <div className="flex-shrink-0 w-full max-w-[720px] mx-auto">
          <MacReportCard report={progress.mac} />
        </div>
      )}

      {/* ── Terminal logs ──────────────────────────────────────────── */}
      <div className="flex-1 bg-[var(--surface)] border border-[var(--border)] rounded-xl overflow-hidden flex flex-col shadow-inner min-h-[320px]">

        {/* Terminal toolbar */}
        <div className="min-h-9 px-3 py-1 bg-[var(--surface)] border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-x-3 gap-y-1 flex-shrink-0">
          <div className="flex items-center gap-2 text-[var(--text-muted)] text-meta min-w-0">
            <span><Icon n="file" /></span>
            <span className="font-medium text-[var(--text-muted)] truncate">{t.progress.terminalLogs}</span>
            <span className="px-1.5 py-0.5 rounded bg-[var(--surface-raised)] text-caption tabular-nums">{fmtNum(logs.length, language)}</span>
          </div>

          <div className="flex items-center gap-2">
            {/* Log filter pills */}
            <div className="flex items-center gap-1">
              {([['all', ui.all, '#38bdf8'], ['warn', ui.warnings, '#fbbf24'], ['error', ui.errors, '#f87171']] as const).map(([k, label, c]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setLogFilter(k)}
                  className={`px-2 py-0.5 rounded text-caption font-medium transition-colors cursor-pointer ${
                    logFilter === k ? `font-bold` : 'text-[var(--text-muted)] hover:text-[var(--text-muted)]'
                  }`}
                  style={logFilter === k ? { color: c } : {}}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="w-px h-4 bg-[var(--control-hover)]" />

            <label className="flex items-center gap-1 text-caption text-[var(--text-muted)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={autoScroll}
                onChange={(e) => setAutoScroll(e.target.checked)}
                className="rounded border-[var(--border-strong)]"
              />
              <span>{t.progress.autoScroll}</span>
            </label>

            <div className="w-px h-4 bg-[var(--control-hover)]" />

            <button type="button" onClick={handleCopyLogs} className="text-caption text-[var(--text-muted)] hover:text-[var(--text-muted)] cursor-pointer">
              {copied ? ui.copied : t.progress.copyLogs}
            </button>
            <button type="button" onClick={onClearLogs} className="text-caption text-[var(--text-muted)] hover:text-[var(--danger-soft)] cursor-pointer">
              {t.progress.clearLogs}
            </button>
          </div>
        </div>

        {/* Terminal body */}
        <div ref={terminalRef} className="flex-1 p-3 overflow-y-auto font-mono text-body space-y-0.5 bg-[var(--surface)]">
          {filteredLogs.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center gap-2 text-[var(--text-muted)] text-body text-center">
              {logs.length === 0 ? ui.waitingOps : (
                <>
                  <span>{ui.noLogs}</span>
                  <button type="button" onClick={() => setLogFilter('all')} className="text-[var(--accent-text)] hover:text-[var(--text-strong)] cursor-pointer">{ui.all}</button>
                </>
              )}
            </div>
          ) : (
            [...filteredLogs].reverse().map((log) => {
              const style: Record<string, { line: string; tag: string }> = {
                success: { line: 'text-[var(--success-soft)]', tag: 'text-[var(--success-soft)] font-bold' },
                warn:    { line: 'text-[var(--warning-soft)]', tag: 'text-[var(--warning-soft)] font-bold' },
                error:   { line: 'text-[var(--danger-soft)]', tag: 'text-[var(--danger-soft)] font-bold' },
                info:    { line: 'text-[var(--accent-text)]', tag: 'text-[var(--accent-text)]' },
                debug:   { line: 'text-[var(--text-muted)]', tag: 'text-[var(--text-muted)]' },
              };
              const s = style[log.level] || { line: 'text-[var(--text)]', tag: 'text-[var(--text-muted)]' };
              return (
                <div key={log.id} className="flex items-start gap-2 px-1 py-px rounded leading-relaxed">
                  <span className="text-[var(--text-subtle)] select-none whitespace-nowrap text-caption flex-shrink-0">{log.timestamp}</span>
                  <span className={`text-caption font-mono uppercase select-none w-[10ch] flex-shrink-0 whitespace-nowrap ${s.tag}`}>[{log.level}]</span>
                  <span className={`flex-1 min-w-0 [overflow-wrap:anywhere] whitespace-pre-wrap ${s.line}`}>{richLine(tr(log.message))}</span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default ProgressView;
