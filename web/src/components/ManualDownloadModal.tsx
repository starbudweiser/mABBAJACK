import React, { useEffect, useState, useRef } from 'react';
import { fadeClose } from './Fx';
import { Icon } from './Icon';
import { getApiBaseUrl } from '../services/api';
import { useI18n } from '../locales';
import { useEscapeKey } from '../design';
import { fmtBytes, colon } from '../locales/uiScreens';
import { fillText } from '../locales/plural.ts';
import { MANUAL_UI } from '../locales/uiExtra';
import { ModlistArchive } from '../types/wabbajack';

interface ManualDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  missingArchives: ModlistArchive[];
  downloadsPath: string;
  onScanDownloads: () => void;
  isScanning: boolean;
}


/** Libellé du lien de téléchargement : « Nexus Mods » ou le nom du site d'origine. */
function linkLabel(url: string): string {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    return host.endsWith('nexusmods.com') ? 'Nexus Mods' : host;
  } catch {
    return url;
  }
}

export const ManualDownloadModal: React.FC<ManualDownloadModalProps> = ({
  isOpen,
  onClose,
  missingArchives,
  downloadsPath,
  onScanDownloads,
  isScanning,
}) => {
  const veilRef = useRef<HTMLDivElement>(null);
  const close = () => fadeClose(veilRef.current, onClose);
  useEscapeKey(close, isOpen);
  const { language } = useI18n();
  const ui = MANUAL_UI[language] ?? MANUAL_UI.fr;
  const isFr = language === 'fr';
  const [search, setSearch] = useState('');
  const [nxmStatus, setNxmStatus] = useState<{ kind: 'info' | 'success' | 'error'; text: string } | null>(null);

  // Appli qui reçoit les liens nxm:// sur ce Mac : prévenir si ce n'est pas mABBAJACK
  const [nxmOwner, setNxmOwner] = useState<{ isDefault: boolean; current: string } | null>(null);
  useEffect(() => {
    if (!isOpen) return;
    fetch(`${getApiBaseUrl()}/api/nexus/nxm-handler`).then((r) => r.json()).then(setNxmOwner).catch(() => setNxmOwner(null));
  }, [isOpen]);
  const claimNxm = async () => {
    try { setNxmOwner(await (await fetch(`${getApiBaseUrl()}/api/nexus/nxm-handler`, { method: 'POST' })).json()); } catch { /* rien */ }
  };

  // Fichiers reçus par les liens nxm:// pendant que la fenêtre est ouverte : nouvelle vérification à chaque arrivée.
  useEffect(() => {
    if (!isOpen) return;
    const sse = new EventSource(`${getApiBaseUrl()}/api/install/stream`);
    sse.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type !== 'nxm') return;
        const { status, name = '', error = '' } = data.nxm || {};
        if (status === 'downloading') setNxmStatus({ kind: 'info', text: fillText(ui.nxmDownloading, { name }, language) });
        else if (status === 'done') { setNxmStatus({ kind: 'success', text: fillText(ui.nxmDone, { name }, language) }); onScanDownloads(); }
        else if (status === 'error') setNxmStatus({ kind: 'error', text: fillText(ui.nxmError, { error }, language) });
      } catch { /* message d'un autre type */ }
    };
    return () => sse.close();
  }, [isOpen, ui, language, onScanDownloads]);

  if (!isOpen) return null;

  const totalMissingSize = missingArchives.reduce((acc, a) => acc + (a.Size || 0), 0);

  const filteredArchives = missingArchives.filter((a) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (a.Name || '').toLowerCase().includes(q) || (a.Hash && a.Hash.toLowerCase().includes(q));
  });

  const getNexusDownloadUrl = (archive: ModlistArchive): string | null => {
    const state = archive.State;
    if (!state) return null;

    if (state.Url) return state.Url;

    if (state.ModID && state.FileID) {
      const game = (state.GameName || 'skyrimspecialedition').toLowerCase();
      return `https://www.nexusmods.com/${game}/mods/${state.ModID}?tab=files&file_id=${state.FileID}&nmm=1`;
    }

    if (state.ModID) {
      const game = (state.GameName || 'skyrimspecialedition').toLowerCase();
      return `https://www.nexusmods.com/${game}/mods/${state.ModID}?tab=files`;
    }

    return null;
  };

  const handleCopyPath = async () => {
    if (!downloadsPath) return;
    try {
      await navigator.clipboard.writeText(downloadsPath);
      alert(`${ui.pathCopied}\n${downloadsPath}`);
    } catch {
      alert(downloadsPath);
    }
  };

  return (
    <div ref={veilRef} className="fx-voile fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl max-w-4xl w-full h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-fadeIn">
        {/* Header */}
        <div className="p-4 bg-[var(--surface)] border-b border-[var(--border)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 shrink-0 rounded-xl bg-[#0369a1]/20 border border-[#0ea5e9]/40 flex items-center justify-center text-[var(--accent-text)] text-lg"><Icon n="download" /></div>
            <div className="min-w-0">
              <h2 className="text-title font-bold text-[var(--text-strong)] flex items-center gap-2 flex-wrap">
                <span>{ui.title}</span>
                <span className="text-caption font-mono px-2 py-0.5 rounded-full bg-[#ef4444]/20 text-[var(--danger-soft)] border border-[#ef4444]/30 whitespace-nowrap tabular-nums">
                  {fillText(ui.missingCount, { n: missingArchives.length, size: fmtBytes(totalMissingSize, language) }, language)}
                </span>
              </h2>
              <p className="text-meta text-[var(--text-muted)]">{ui.subtitle}</p>
              <p className="text-meta text-[var(--text-muted)] mt-1">{ui.nxmHint}</p>
              {nxmOwner && !nxmOwner.isDefault && (
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <p className="text-meta text-[var(--warning-soft)] [overflow-wrap:anywhere]">{fillText(ui.nxmOther, { app: nxmOwner.current || '?' }, language)}</p>
                  <button onClick={claimNxm} className="text-meta px-2 py-0.5 rounded border border-[#f59e0b] text-[var(--warning-soft)] hover:bg-[#f59e0b]/10">{ui.nxmClaim}</button>
                </div>
              )}
              {nxmStatus && (
                <p className={`text-meta mt-1 ${nxmStatus.kind === 'error' ? 'text-[var(--danger-soft)]' : nxmStatus.kind === 'success' ? 'text-[var(--success-soft)]' : 'text-[var(--accent-text)]'} [overflow-wrap:anywhere]`}>{nxmStatus.text}</p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={close}
            aria-label={ui.close}
            className="w-8 h-8 shrink-0 rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--control-hover)] text-[var(--text-muted)] hover:text-[var(--text-strong)] flex items-center justify-center text-body-lg transition-colors cursor-pointer"
          >
            <Icon n="cross" />
          </button>
        </div>

        {/* Toolbar & Filter */}
        <div className="p-3 bg-[var(--surface)] border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex-1 min-w-[240px]">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={ui.search}
              className="w-full h-8 px-3 bg-[var(--bg-sunken)] border border-[var(--border)] rounded-lg text-body text-[var(--text-strong)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--focus-ring)]"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={onScanDownloads}
              disabled={isScanning}
              className="h-8 px-3 bg-[var(--control)] hover:bg-[var(--control-strong)] border border-[var(--border-strong)] text-[var(--text-strong)] rounded-lg text-body font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <span><Icon n="refresh" /></span>
              <span>{isScanning ? ui.scanning : ui.verify}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyPath}
              disabled={!downloadsPath}
              className="h-8 px-3 bg-[var(--surface-raised)] hover:bg-[var(--control)] border border-[var(--border-strong)] text-[var(--text-muted)] hover:text-[var(--text-strong)] rounded-lg text-body font-medium flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <span><Icon n="clipboard" /></span>
              <span>{ui.copyPath}</span>
            </button>
          </div>
        </div>

        {/* Archives List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {filteredArchives.length === 0 ? (
            // Liste vide : tout est prêt, ou la recherche ne trouve rien (avec « Tout afficher »)
            <div className="h-full flex flex-col items-center justify-center text-center p-8">
              {missingArchives.length === 0 ? (
                <>
                  <span className="text-3xl mb-2"><Icon n="spark" /></span>
                  <h3 className="text-title font-bold text-[var(--text-strong)]">{ui.allReady}</h3>
                </>
              ) : (
                <>
                  <p className="text-body text-[var(--text-muted)] [overflow-wrap:anywhere]">{ui.noMatch}</p>
                  <button type="button" onClick={() => setSearch('')} className="mt-3 h-8 px-3 bg-[var(--control)] hover:bg-[var(--control-hover)] border border-[var(--border-strong)] text-[var(--text)] hover:text-[var(--text-strong)] rounded-lg text-body font-semibold cursor-pointer transition-colors">
                    {ui.showAll}
                  </button>
                </>
              )}
            </div>
          ) : (
            filteredArchives.map((archive) => {
              const isGame = archive.sourceKind === 'game';
              const url = isGame ? null : getNexusDownloadUrl(archive);
              return (
                <div
                  key={(archive.Hash || '') + archive.Name}
                  className={`sc-selectable !cursor-default bg-[var(--surface)] border ${isGame ? 'border-[#f59e0b]/40' : 'border-[var(--border)]'} rounded-xl p-3 flex items-center justify-between gap-4 [content-visibility:auto] [contain-intrinsic-size:auto_64px]`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-body-lg font-semibold text-[var(--text-strong)] truncate min-w-0" title={archive.Name}>{archive.Name}</span>
                      <span className="text-caption font-mono px-2 py-0.5 rounded bg-[var(--control)] text-[var(--text-muted)] shrink-0 whitespace-nowrap tabular-nums">
                        {fmtBytes(archive.Size, language)}
                      </span>
                      {isGame && (
                        <span className="text-caption font-semibold px-2 py-0.5 rounded bg-[#f59e0b]/20 text-[var(--warning-soft)] border border-[#f59e0b]/40 shrink-0 whitespace-nowrap">
                          <Icon n="game" /> {ui.gameFile}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-meta text-[var(--text-muted)] mt-1">
                      {archive.Hash && (
                        <span className="font-mono text-caption text-[var(--text-muted)]">
                          Hash{colon(language)} {archive.Hash.slice(0, 16)}…
                        </span>
                      )}
                      {archive.State?.ModID && (
                        <span>Mod ID{colon(language)} <strong className="text-[var(--text-muted)]">{archive.State.ModID}</strong></span>
                      )}
                      {archive.State?.FileID && (
                        <span>File ID{colon(language)} <strong className="text-[var(--text-muted)]">{archive.State.FileID}</strong></span>
                      )}
                      {archive.State?.Author && (
                        <span className="[overflow-wrap:anywhere]">{ui.author}{colon(language)} <strong className="text-[var(--text-muted)]">{archive.State.Author}</strong></span>
                      )}
                    </div>

                    {isGame && (
                      <div className="mt-1 text-body text-[#d97706] space-y-0.5">
                        {archive.expectedPath && (
                          <div className="font-mono text-caption break-all">
                            {ui.expectedAt} {archive.expectedPath}
                          </div>
                        )}
                        <div>{ui.gameFileHint}</div>
                      </div>
                    )}
                  </div>

                  {!isGame && (
                    <div className="flex items-center gap-2 shrink-0 max-w-[40%]">
                      {url ? (
                        <a
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          className="h-8 px-3 min-w-0 bg-[#0369a1]/20 hover:bg-[#0369a1]/30 border border-[#0ea5e9]/50 text-[var(--accent-text)] rounded-lg text-body font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                          title={url}
                        >
                          <span className="shrink-0"><Icon n="link" /></span>
                          <span className="truncate">{linkLabel(url)}</span>
                        </a>
                      ) : (
                        <a
                          href={`https://www.google.com/search?q=${encodeURIComponent(archive.Name + ' Skyrim mod')}`}
                          target="_blank"
                          rel="noreferrer"
                          className="h-8 px-3 bg-[var(--control)] hover:bg-[var(--control-hover)] text-[var(--text-muted)] hover:text-[var(--text-strong)] rounded-lg text-body font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <span><Icon n="search" /></span>
                          <span>{ui.googleSearch}</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-[var(--surface)] border-t border-[var(--border)] flex items-center justify-between gap-3">
          <div className="text-meta text-[var(--text-muted)] flex items-center gap-2 min-w-0">
            <span className="shrink-0"><Icon n="bulb" /></span>
            <span>{ui.footer}</span>
          </div>

          <button
            type="button"
            onClick={close}
            className="px-4 py-1.5 shrink-0 bg-[var(--surface-raised)] hover:bg-[var(--control-hover)] text-[var(--text-strong)] rounded-lg text-body font-semibold transition-colors cursor-pointer"
          >
            {ui.close}
          </button>
        </div>
      </div>
    </div>
  );
};
export default ManualDownloadModal;
