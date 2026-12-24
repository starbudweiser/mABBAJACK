import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { Icon } from './Icon';
import { useI18n } from '../locales';
import { btn, badge, Divider } from '../design';
import { ParsedWabbajackFile, ModlistArchive } from '../types/wabbajack';
import { useTranslated } from '../hooks/useTranslated';
import { INSPECTOR_UI, fmtBytes, fmtNum, colon } from '../locales/uiScreens';
import { fillText } from '../locales/plural.ts';
import { SCAN_UI } from '../locales/uiExtra';
import type { ScanProgress } from '../services/api';
import UpdateCard from './UpdateCard';

interface InspectorViewProps {
  parsedFile: ParsedWabbajackFile | null;
  onLoadFile: (file: File) => void;
  onLoadDemo: () => void;
  onProceedToInstall: () => void;
  onOpenPluginsTxt?: () => void;
  onPickNativeFile?: () => void;
  isLoading: boolean;
  /** Scan du dossier de téléchargement en cours + sa progression */
  isScanning?: boolean;
  scanProgress?: ScanProgress | null;
  downloadsPath?: string;
  /** Dossier READY TO PLAY : détection d'une installation existante de la liste */
  destPath?: string;
}


/** Affiche la description traduite avec un spinner de chargement */
const DescriptionSpan: React.FC<{ description: string; language: string }> = ({ description, language }) => {
  // Le serveur découpe le texte en blocs adaptés à l'API de traduction
  const MAX = 20000;
  const truncated = description.length > MAX ? description.slice(0, MAX).trimEnd() + '…' : description;
  const { translated, loading } = useTranslated(truncated, language);
  return (
    <>
      <span>{translated}</span>
      {loading && (
        <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%',
          border: '2px solid #38bdf8', borderTopColor: 'transparent',
          animation: 'spin 0.8s linear infinite', verticalAlign: 'middle', flexShrink: 0 }} />
      )}
    </>
  );
};

export const InspectorView: React.FC<InspectorViewProps> = ({
  parsedFile,
  onLoadFile,
  onLoadDemo,
  onProceedToInstall,
  onOpenPluginsTxt,
  onPickNativeFile,
  isLoading,
  isScanning = false,
  scanProgress = null,
  downloadsPath = '',
  destPath = '',
}) => {
  const { t, language } = useI18n();
  const ui = INSPECTOR_UI[language] ?? INSPECTOR_UI.fr;
  const scanUi = SCAN_UI[language] ?? SCAN_UI.fr;
  const [descOpen, setDescOpen] = useState(false);
  const scanPhase = scanProgress?.phase ?? 'list';
  const scanTotal = scanProgress?.total ?? 0;
  // Pourcentage seulement quand le total est connu (phase de correspondance) ; sinon barre animée
  const scanPct = scanPhase === 'match' && scanTotal > 0 ? Math.min(100, Math.round(((scanProgress?.done ?? 0) / scanTotal) * 100)) : null;
  const formatBytes = (b: number) => fmtBytes(b, language);
  const [archiveFilter, setArchiveFilter] = useState<'all' | 'ready' | 'missing'>('all');
  const [archiveSearch, setArchiveSearch] = useState('');
  const [activeSubTab, setActiveSubTab] = useState<'archives' | 'directives' | 'plugins'>('archives');
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const dropZoneRef = useRef<HTMLDivElement>(null);
  const dragCounter = useRef(0);

  // Native window-level drag & drop — works reliably in Electron/WebView
  // where React synthetic events may lose dataTransfer by the time they fire.
  useEffect(() => {
    const onDragOver = (e: DragEvent) => { e.preventDefault(); if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy'; };
    const onDragEnter = (e: DragEvent) => {
      e.preventDefault();
      dragCounter.current++;
      setIsDragActive(true);
    };
    const onDragLeave = (e: DragEvent) => {
      e.preventDefault();
      dragCounter.current--;
      if (dragCounter.current <= 0) { dragCounter.current = 0; setIsDragActive(false); }
    };
    const onDrop = (e: DragEvent) => {
      e.preventDefault();
      dragCounter.current = 0;
      setIsDragActive(false);
      const file = e.dataTransfer?.files?.[0];
      if (file && (file.name.toLowerCase().endsWith('.wabbajack') || file.name.toLowerCase().endsWith('.zip'))) {
        onLoadFile(file);
      }
    };
    window.addEventListener('dragover', onDragOver);
    window.addEventListener('dragenter', onDragEnter);
    window.addEventListener('dragleave', onDragLeave);
    window.addEventListener('drop', onDrop);
    return () => {
      window.removeEventListener('dragover', onDragOver);
      window.removeEventListener('dragenter', onDragEnter);
      window.removeEventListener('dragleave', onDragLeave);
      window.removeEventListener('drop', onDrop);
    };
  }, [onLoadFile]);

  const filteredArchives = useMemo(() => {
    if (!parsedFile) return [];
    return parsedFile.archives.filter((a) => {
      if (archiveFilter === 'ready' && a.status !== 'ready') return false;
      if (archiveFilter === 'missing' && a.status === 'ready') return false;
      if (archiveSearch.trim()) {
        const q = archiveSearch.toLowerCase();
        return a.Name.toLowerCase().includes(q) || (a.Hash && a.Hash.toLowerCase().includes(q));
      }
      return true;
    });
  }, [parsedFile, archiveFilter, archiveSearch]);

  const readyCount = useMemo(() => {
    if (!parsedFile) return 0;
    return parsedFile.archives.filter((a) => a.status === 'ready').length;
  }, [parsedFile]);

  const missingCount = useMemo(() => {
    if (!parsedFile) return 0;
    return parsedFile.archives.length - readyCount;
  }, [parsedFile, readyCount]);

  if (!parsedFile) {
    return (
      <div
        ref={dropZoneRef}
        className="flex-1 flex flex-col items-center justify-center p-6 bg-[var(--surface)] overflow-y-auto"
      >
        <div className="max-w-xl w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl shadow-2xl p-8 flex flex-col items-center text-center">
          {/* Logo */}
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[var(--control)] to-[var(--surface)] border border-[var(--border-strong)] flex items-center justify-center text-3xl mb-4 shadow-inner"><Icon n="search" /></div>

          <h2 className="text-heading font-bold text-[var(--text-strong)] mb-1">{t.inspector.title}</h2>
          <p className="text-body text-[var(--text-muted)] max-w-md mb-6 leading-relaxed [overflow-wrap:anywhere]">
            {t.inspector.subtitle}
          </p>

          {/* Drag & Drop Zone */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className={`sc-selectable w-full border-2 border-dashed border-[var(--border-strong)] rounded-xl p-8 flex flex-col items-center justify-center gap-3 bg-[var(--surface)] ${isDragActive ? 'is-selected' : ''}`}
          >
            <span className="text-4xl"><Icon n="folder" /></span>
            <div className="space-y-1">
              <span className="text-body-lg font-semibold text-[var(--text-strong)] block">
                {isDragActive ? ui.dropRelease : t.inspector.dropModlist}
              </span>
              <span className="text-meta text-[var(--text-muted)] block font-mono">
                {t.inspector.supportedExt}
              </span>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (onPickNativeFile) { onPickNativeFile(); } else { fileInputRef.current?.click(); }
              }}
              className={`mt-2 ${btn.secondary}`}
            >
              <span><Icon n="folder" /></span><span>{ui.browseFile}</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".wabbajack,.zip"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  onLoadFile(e.target.files[0]);
                }
              }}
            />
          </div>

          {/* Demo Button */}
          <div className="mt-5 pt-4 border-t border-[var(--border)] w-full flex items-center justify-center gap-2">
            <span className="text-meta text-[var(--text-muted)]">{t.inspector.orChooseDemo}</span>
            <button type="button" onClick={onLoadDemo} disabled={isLoading} className={btn.ghost}>
              {t.inspector.loadPhoenixDemo}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex-1 flex flex-col h-full overflow-hidden bg-[var(--surface)]"
    >
      {/* Hidden file input for reloading */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".wabbajack,.zip"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            onLoadFile(e.target.files[0]);
          }
        }}
      />

      {/* ── En-tête : identité de la modlist (gauche) + actions (droite), description dessous ── */}
      <div className="px-5 pt-4 pb-3 bg-[var(--surface)] border-b border-[var(--border)] space-y-2.5 flex-shrink-0">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-heading font-bold text-[var(--text-strong)] leading-tight [overflow-wrap:anywhere] min-w-0">{parsedFile.name}</h2>
              <span className="px-2 py-0.5 rounded text-caption font-mono font-bold bg-[#0369a1]/20 text-[var(--accent-text)] border border-[#0ea5e9]/30 max-w-[12rem] truncate" title={`v${parsedFile.version || '1.0'}`}>
                v{parsedFile.version || '1.0'}
              </span>
              <span className="px-2 py-0.5 rounded text-caption font-mono font-medium bg-[var(--surface-raised)] text-[var(--text-muted)] border border-[var(--border)] max-w-[14rem] truncate" title={parsedFile.gameType || 'Skyrim SE'}>
                {parsedFile.gameType || 'Skyrim SE'}
              </span>
            </div>
            {parsedFile.author && (
              <p className="text-body text-[var(--text-muted)] mt-1 [overflow-wrap:anywhere]">
                {ui.createdBy} <strong className="text-[var(--text)]">{parsedFile.author}</strong>
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {onOpenPluginsTxt && (
              <button type="button" onClick={onOpenPluginsTxt} className={btn.secondary}>
                <span><Icon n="file" /></span><span>plugins.txt</span>
              </button>
            )}
            <button type="button" onClick={() => fileInputRef.current?.click()} className={btn.ghost}>
              <span><Icon n="refresh" /></span><span>{ui.change}</span>
            </button>
            <Divider />
            <button
              type="button"
              onClick={onProceedToInstall}
              className={parsedFile?.localFilePath ? btn.primary : btn.warning ?? btn.secondary}
              title={!parsedFile?.localFilePath ? ui.demoTooltip : ''}
            >
              <span><Icon n="box" /></span>
              <span>{t.inspector.startInstallWithModlist}</span>
              {!parsedFile?.localFilePath && <span style={{ fontSize: 'calc(10px * var(--text-scale))', opacity: 0.8, marginLeft: 2 }}>{ui.demoBadge}</span>}
            </button>
          </div>
        </div>

        {parsedFile.description && (
          <div className="text-body text-[var(--text-muted)] leading-relaxed max-w-5xl">
            <div
              style={descOpen
                ? { maxHeight: 240, overflowY: 'auto', overflowWrap: 'anywhere', whiteSpace: 'pre-line' }
                : { display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', overflowWrap: 'anywhere' }}
            >
              <DescriptionSpan description={parsedFile.description} language={language} />
            </div>
            <button
              type="button"
              onClick={() => setDescOpen((v) => !v)}
              className="mt-0.5 text-body text-[var(--accent-text)] hover:text-[var(--accent-text)] cursor-pointer bg-transparent border-0 p-0"
            >
              {descOpen ? scanUi.showLess : scanUi.showMore}
            </button>
          </div>
        )}
        <div className="max-w-5xl">
          <UpdateCard filePath={parsedFile.localFilePath} destPath={destPath} />
        </div>
      </div>

      {/* ── Scan du dossier de téléchargement : progression visible tant qu'il tourne ── */}
      {isScanning && (
        <div className="px-5 py-2.5 bg-[var(--surface)] border-b border-[var(--accent-fill)] flex-shrink-0" role="status" aria-live="polite" id="scan-progress-banner">
          <div className="flex items-center justify-between gap-3 text-body">
            <span className="text-[var(--info-soft)] flex items-center gap-2 min-w-0 flex-wrap">
              <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', border: '2px solid #38bdf8', borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite' }} />
              {scanPhase === 'match' ? scanUi.matching : scanUi.listing}
              {scanPhase === 'match' && scanTotal > 0 && (
                <span className="font-mono text-[var(--accent-text)] tabular-nums">{fmtNum(scanProgress?.done ?? 0, language)} / {fmtNum(scanTotal, language)}</span>
              )}
            </span>
            <span className="font-mono font-bold text-[var(--accent-text)] tabular-nums shrink-0">{scanPct !== null ? `${scanPct} %` : '…'}</span>
          </div>
          <div className="mt-1.5 h-1.5 rounded-full bg-[var(--surface)] border border-[var(--accent-fill)] overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={scanPct ?? undefined}>
            {scanPct !== null ? (
              <div className="h-full rounded-full bg-gradient-to-r from-[var(--accent-fill)] to-[var(--accent-fill)] transition-[width] duration-200" style={{ width: `${scanPct}%` }} />
            ) : (
              <div className="h-full w-1/3 rounded-full bg-gradient-to-r from-[var(--accent-fill)] to-[var(--accent-fill)] sc-indeterminate" />
            )}
          </div>
          <p className="mt-1 text-caption text-[var(--accent-text)]">{scanUi.hint}</p>
          
        </div>
      )}

      {/* ── Métriques ── */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 px-5 py-3.5 bg-[var(--surface)] border-b border-[var(--border)] flex-shrink-0">
        <div className="bg-[var(--surface)] p-3 rounded-lg border border-[var(--border)] min-w-0">
          <span className="text-caption text-[var(--text-muted)] uppercase font-mono block">{ui.requiredArchives}</span>
          <span className="text-heading font-bold text-[var(--text-strong)] font-mono mt-0.5 block tabular-nums">{fmtNum(parsedFile.numberOfArchives, language)}</span>
          <span className="text-caption text-[var(--accent-text)]">{ui.totalSize} {formatBytes(parsedFile.totalArchiveSize)}</span>
        </div>

        <div className="bg-[var(--surface)] p-3 rounded-lg border border-[var(--border)] min-w-0">
          <span className="text-caption text-[var(--text-muted)] uppercase font-mono block">{ui.directives}</span>
          <span className="text-heading font-bold text-[var(--text-strong)] font-mono mt-0.5 block tabular-nums">{fmtNum(parsedFile.numberOfDirectives, language)}</span>
          <span className="text-caption text-[var(--accent-text)]">{ui.installedSize} {formatBytes(parsedFile.totalInstalledSize)}</span>
        </div>

        <div className="bg-[var(--surface)] p-3 rounded-lg border border-[var(--border)] min-w-0">
          <span className="text-caption text-[var(--text-muted)] uppercase font-mono block">{ui.inlined}</span>
          <span className="text-heading font-bold text-[var(--text-strong)] font-mono mt-0.5 block tabular-nums">{fmtNum(parsedFile.inlinedFilesCount, language)}</span>
          <span className="text-caption text-[var(--success-soft)]">{ui.inlinedDesc}</span>
        </div>

        <div className="bg-[var(--surface)] p-3 rounded-lg border border-[var(--border)] min-w-0">
          <span className="text-caption text-[var(--text-muted)] uppercase font-mono block">{ui.patches}</span>
          <span className="text-heading font-bold text-[var(--text-strong)] font-mono mt-0.5 block tabular-nums">{fmtNum(parsedFile.patchesCount, language)}</span>
          <span className="text-caption text-[var(--warning-soft)]">{ui.patchesDesc}</span>
        </div>

        {/* Disponibilité locale des archives (résultat du scan) */}
        <div className="bg-[var(--surface)] p-3 rounded-lg border border-[var(--border)] min-w-0 col-span-2 lg:col-span-1">
          <span className="text-caption text-[var(--text-muted)] uppercase font-mono block">{scanUi.availability}</span>
          {!downloadsPath ? (
            <span className="text-body text-[var(--text-muted)] mt-1 block leading-snug">{scanUi.noFolder}</span>
          ) : (
            <>
              <span className="text-heading font-bold font-mono mt-0.5 block text-[var(--text-strong)] tabular-nums">
                {isScanning ? '…' : `${fmtNum(readyCount, language)} / ${fmtNum(parsedFile.archives.length, language)}`}
              </span>
              <div className="h-1.5 mt-1 rounded-full bg-[var(--surface)] overflow-hidden">
                <div className="h-full rounded-full bg-[#22c55e] transition-[width] duration-300"
                  style={{ width: `${parsedFile.archives.length ? Math.round((readyCount / parsedFile.archives.length) * 100) : 0}%` }} />
              </div>
              <span className={`text-caption mt-1 block ${missingCount > 0 ? 'text-[var(--danger-soft)]' : 'text-[var(--success-soft)]'}`}>
                {isScanning ? scanUi.scanning : fillText(scanUi.missingN, { n: missingCount }, language)}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Tabs Toolbar */}
      <div className="px-4 py-2.5 bg-[var(--surface)] border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-3 flex-shrink-0">
        <div className="flex items-center gap-0.5 bg-[var(--bg-sunken)] border border-[var(--border)] p-1 rounded-lg">
          {([
            ['archives', `${ui.tabArchives} (${fmtNum(parsedFile.archives.length, language)})`],
            ['directives', `${ui.tabDirectives} (${fmtNum(parsedFile.numberOfDirectives ?? parsedFile.directives.length, language)})`],
            ['plugins', `${ui.tabPlugins} (${fmtNum(parsedFile.loadOrder?.length || 7, language)})`],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveSubTab(id)}
              className={`px-3 py-1 rounded text-body font-semibold whitespace-nowrap tabular-nums transition-colors ${
                activeSubTab === id ? 'bg-[var(--surface-selected)] text-[var(--text-strong)]' : 'text-[var(--text-muted)] hover:text-[var(--text-strong)] hover:bg-[var(--control)] cursor-pointer'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {activeSubTab === 'archives' && (
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center bg-[var(--bg-sunken)] border border-[var(--border)] p-0.5 rounded-lg text-body">
              {([
                ['all', `${ui.all} (${fmtNum(parsedFile.archives.length, language)})`, 'text-[var(--text-strong)]', 'bg-[var(--surface-selected)]'],
                ['ready', `${ui.ready} (${fmtNum(readyCount, language)})`,          'text-[var(--success-soft)]', 'bg-[var(--surface-selected)]'],
                ['missing', `${ui.missing} (${fmtNum(missingCount, language)})`,  'text-[var(--danger-soft)]', 'bg-[var(--surface-selected)]'],
              ] as const).map(([k, label, activeC, activeBg]) => (
                <button key={k} type="button" onClick={() => setArchiveFilter(k)}
                  className={`px-2 py-0.5 rounded cursor-pointer font-medium whitespace-nowrap tabular-nums transition-colors ${
                    archiveFilter === k ? `${activeC} ${activeBg} font-bold` : 'text-[var(--text-muted)] hover:text-[var(--text-muted)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <input type="text" value={archiveSearch} onChange={(e) => setArchiveSearch(e.target.value)}
              placeholder={ui.search}
              className="h-7 px-2.5 bg-[var(--bg-sunken)] border border-[var(--border)] rounded-lg text-body text-[var(--text-strong)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--focus-ring)] w-40 transition-colors"
            />
          </div>
        )}
      </div>

      {/* Subtab Content */}
      <div className="flex-1 overflow-y-auto p-4 select-text">
        {activeSubTab === 'archives' && (
          <div className="space-y-2">
            {filteredArchives.length === 0 && (
              <div className="flex flex-col items-center gap-3 py-12 text-center">
                <p className="text-body text-[var(--text-muted)] [overflow-wrap:anywhere]">{scanUi.noArchives}</p>
                {(archiveFilter !== 'all' || archiveSearch.trim() !== '') && parsedFile.archives.length > 0 && (
                  <button type="button" className={btn.secondary} onClick={() => { setArchiveFilter('all'); setArchiveSearch(''); }}>{scanUi.showAll}</button>
                )}
              </div>
            )}
            {filteredArchives.map((archive) => (
              <div
                key={archive.Hash + archive.Name}
                className="sc-selectable !cursor-default bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3 flex items-center justify-between gap-4 [content-visibility:auto] [contain-intrinsic-size:auto_64px]"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-body font-semibold text-[var(--text-strong)] truncate min-w-0" title={archive.Name}>
                      {archive.Name}
                    </span>
                    <span className="text-caption font-mono px-2 py-0.5 rounded bg-[var(--surface-raised)] text-[var(--text-muted)] shrink-0 whitespace-nowrap tabular-nums">
                      {formatBytes(archive.Size)}
                    </span>
                    <span
                      className={`text-caption font-bold uppercase tracking-wider px-2 py-0.5 rounded shrink-0 whitespace-nowrap ${
                        archive.status === 'ready'
                          ? 'bg-[var(--control)] text-[var(--success-soft)] border border-[#22c55e]'
                          : 'bg-[var(--surface-raised)] text-[var(--danger-soft)] border border-[#ef4444]'
                      }`}
                    >
                      {archive.status === 'ready' ? ui.statusReady : ui.statusMissing}
                    </span>
                  </div>

                  <div className="text-caption text-[var(--text-muted)] font-mono mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 [overflow-wrap:anywhere]">
                    {archive.Hash && <span>Hash{colon(language)} {archive.Hash.slice(0, 16)}…</span>}
                    {archive.State?.ModID && <span>Mod ID{colon(language)} {archive.State.ModID}</span>}
                    {archive.State?.FileID && <span>File ID{colon(language)} {archive.State.FileID}</span>}
                    {archive.State?.Author && <span>{ui.author}{colon(language)} {archive.State.Author}</span>}
                  </div>
                </div>

                {archive.State?.ModID && archive.State?.FileID && (
                  <a
                    href={`https://www.nexusmods.com/${archive.State.GameName || 'skyrimspecialedition'}/mods/${archive.State.ModID}?tab=files&file_id=${archive.State.FileID}`}
                    target="_blank" rel="noreferrer"
                    className={`${btn.secondary} no-underline flex-shrink-0`}
                  >
                    <span><Icon n="link" /></span><span>Nexus ↗</span>
                  </a>
                )}
              </div>
            ))}
          </div>
        )}

        {activeSubTab === 'directives' && (
          <div className="space-y-1.5 font-mono text-body">
            {parsedFile.directives.length === 0 && (
              <p className="text-body text-[var(--text-muted)] font-sans text-center py-12">{scanUi.noDirectives}</p>
            )}
            {parsedFile.directivesTruncated && (
              <div className="text-body text-[var(--text-muted)] font-sans px-1 pb-1">
                <span className="tabular-nums">{fmtNum(parsedFile.directives.length, language)} / {fmtNum(parsedFile.numberOfDirectives ?? 0, language)}</span>
              </div>
            )}
            {parsedFile.directives.map((dir, idx) => (
              <div
                key={idx}
                className="sc-selectable !cursor-default bg-[var(--surface)] border border-[var(--border)] p-2 rounded-lg flex items-center justify-between gap-3 text-body [content-visibility:auto] [contain-intrinsic-size:auto_40px]"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-caption px-1.5 py-0.5 rounded bg-[var(--control)] text-[var(--accent-text)] font-bold shrink-0 whitespace-nowrap">
                    {dir.$type}
                  </span>
                  <span className="text-[var(--text-strong)] truncate min-w-0" title={dir.To}>{dir.To}</span>
                </div>
                <div className="text-[var(--text-muted)] text-caption flex items-center gap-3 flex-shrink-0 tabular-nums whitespace-nowrap">
                  <span>{formatBytes(dir.Size)}</span>
                  {dir.ArchiveHash && (
                    <span className="text-[var(--text-muted)]">Src: {dir.ArchiveHash.slice(0, 8)}...</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeSubTab === 'plugins' && (
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-title font-bold text-[var(--text-strong)] flex items-center gap-2">
                  <span><Icon n="file" /></span>
                  <span>{ui.pluginsTitle}</span>
                </h3>
                <p className="text-meta text-[var(--text-muted)] mt-0.5">
                  {ui.pluginsDesc}
                </p>
              </div>

              {onOpenPluginsTxt && (
                <button type="button" onClick={onOpenPluginsTxt} className={`${btn.primary} shrink-0`}>
                  <span><Icon n="file" /></span><span>{ui.fullViewer}</span>
                </button>
              )}
            </div>

            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3 font-mono text-body text-[var(--text)] max-h-96 overflow-y-auto space-y-1">
              {(parsedFile.pluginsTxt || `*Skyrim.esm\n*Update.esm\n*Dawnguard.esm\n*HearthFires.esm\n*Dragonborn.esm\n*Unofficial Skyrim Special Edition Patch.esp\n*SkyUI_SE.esp`).split('\n').map((line, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="text-[var(--text-muted)] min-w-6 shrink-0 text-right select-none tabular-nums">{i + 1}</span>
                  <span className={`min-w-0 [overflow-wrap:anywhere] ${line.endsWith('.esm') ? 'text-[var(--accent-text)] font-bold' : 'text-[var(--text)]'}`}>
                    {line}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
export default InspectorView;
