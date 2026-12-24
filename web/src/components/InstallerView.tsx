import React, { useState, useEffect, useCallback } from 'react';
import { Icon } from './Icon';
import { useI18n } from '../locales';
import { fmtBytes, fmtNum } from '../locales/uiScreens';
import { fillText } from '../locales/plural.ts';
import { INSTALLER_UI, keyRefusalMessage } from '../locales/uiExtra';
import { ParsedWabbajackFile, NexusAccount, InstallOptions, UpdateRequest } from '../types/wabbajack';
import OptionalModsCard from './OptionalModsCard';
import UpdateCard from './UpdateCard';
import { MacCard } from './MacCards';
import { pickNativeFolder, getNativeClipboard, getApiBaseUrl } from '../services/api';
import { btn, btnFull, badge, card, sectionLabel, inputField, chip, FieldRow, ApiKeyRow, Divider } from '../design';

interface InstallerViewProps {
  parsedFile: ParsedWabbajackFile | null;
  downloadsPath: string;
  setDownloadsPath: (p: string) => void;
  destPath: string;
  setDestPath: (p: string) => void;
  gamePath: string;
  setGamePath: (p: string) => void;
  onScanDownloads: () => void;
  onStartInstall: () => void;
  onOpenManualDownloads: () => void;
  onOpenPluginsTxt: () => void;
  nexusApiKey: string;
  setNexusApiKey: (k: string) => void;
  onVerifyNexusKey: (k: string) => Promise<NexusAccount>;
  nexusAccount: NexusAccount | null;
  isScanning: boolean;
  installOptions: InstallOptions;
  setInstallOptions: (o: InstallOptions) => void;
  updateRequest: UpdateRequest | null;
  setUpdateRequest: (u: UpdateRequest | null) => void;
}


/** Map wabbajack gameType + optional skyrimVersion classification to edition info */
function getEditionInfo(gameType: string, skyrimVersion?: string) {
  // skyrimVersion (from catalog multi-signal heuristic) takes priority
  const sv = (skyrimVersion || '').toLowerCase();
  if (sv === 'vr')  return { edition: 'VR', label: 'Skyrim VR',                    version: '1.4.x',  color: 'var(--accent-text)', bg: 'rgba(14,165,233,0.08)', border: 'rgba(14,165,233,0.25)' };
  if (sv === 'ae')  return { edition: 'AE', label: 'Skyrim Anniversary Edition',    version: '1.6.x',  color: 'var(--warning-soft)', bg: 'rgba(245,158,11,0.08)',  border: 'rgba(245,158,11,0.25)'  };
  if (sv === 'se')  return { edition: 'SE', label: 'Skyrim Special Edition',         version: '1.5.97', color: 'var(--accent-text)', bg: 'rgba(56,189,248,0.07)',  border: 'rgba(56,189,248,0.22)'  };

  // Fallback: parse gameType string (for .wabbajack files loaded from disk)
  const g = (gameType || '').toLowerCase();
  if (g.includes('vr'))          return { edition: 'VR', label: 'Skyrim VR',                    version: '1.4.x',  color: 'var(--accent-text)', bg: 'rgba(14,165,233,0.08)', border: 'rgba(14,165,233,0.25)' };
  if (g.includes('anniversary') || g === 'skyrimae')
    return { edition: 'AE',      label: 'Skyrim Anniversary Edition',    version: '1.6.x',  color: 'var(--warning-soft)', bg: 'rgba(245,158,11,0.08)',  border: 'rgba(245,158,11,0.25)'  };
  if (g.includes('special') || g.includes('se'))
    return { edition: 'SE',      label: 'Skyrim Special Edition',         version: '1.5.97', color: 'var(--accent-text)', bg: 'rgba(56,189,248,0.07)',  border: 'rgba(56,189,248,0.22)'  };
  return   { edition: '?',       label: 'Skyrim SE / AE',                  version: '?',      color: 'var(--text-muted)', bg: 'rgba(161,161,170,0.06)', border: 'rgba(161,161,170,0.18)' };
}

/** Version exacte exigée par le manifeste (GameVersion des fichiers originaux du jeu), ex. « 1.6.1170 » */
function getManifestGameVersion(archives?: Array<{ State?: unknown }>): string | null {
  for (const a of archives || []) {
    const v = String((a?.State as { GameVersion?: unknown } | undefined)?.GameVersion || '');
    if (/^\d+\.\d+\.\d+/.test(v)) return v.split('.').slice(0, 3).join('.');
  }
  return null;
}

/** Édition + version : le manifeste fait autorité sur l'heuristique du nom de jeu */
function resolveEditionInfo(gameType: string, skyrimVersion?: string, archives?: Array<{ State?: unknown }>) {
  const base = getEditionInfo(gameType, skyrimVersion);
  const gv = getManifestGameVersion(archives);
  if (!gv) return base;
  if (/vr/i.test(gameType || '')) return { ...getEditionInfo('SkyrimVR'), version: gv };
  if (/^1\.([6-9]|\d{2,})\./.test(gv)) return { ...getEditionInfo('SkyrimAE'), version: gv };
  if (/^1\.5\./.test(gv)) return { ...getEditionInfo('SkyrimSpecialEdition'), version: gv };
  return { ...base, version: gv };
}

interface SkyrimCompat {
  checking: boolean;
  found?: boolean;
  edition?: string;
  version?: string;
  hasCCContent?: boolean;
  compatible?: boolean;
  message?: string;
  level?: 'ok' | 'warn' | 'error';
  validationIssues?: string[];
}

// ── Component ──────────────────────────────────────────────────────────────────
export const InstallerView: React.FC<InstallerViewProps> = ({
  parsedFile, downloadsPath, setDownloadsPath, destPath, setDestPath, gamePath, setGamePath,
  onScanDownloads, onStartInstall, onOpenManualDownloads, onOpenPluginsTxt,
  nexusApiKey, setNexusApiKey, onVerifyNexusKey, nexusAccount, isScanning, installOptions, setInstallOptions, updateRequest, setUpdateRequest,
}) => {
  const { t, language } = useI18n();
  const ui = INSTALLER_UI[language] ?? INSTALLER_UI.fr;
  const isFr = language === 'fr';

  // API key state
  const [apiKeyInput, setApiKeyInput] = useState(nexusApiKey);
  const [showKey, setShowKey] = useState(false);
  const [isVerifyingKey, setIsVerifyingKey] = useState(false);
  const [keyMsg, setKeyMsg] = useState<string | null>(null);


  // Browse state
  const [browsingKey, setBrowsingKey] = useState<string | null>(null);

  useEffect(() => { if (nexusApiKey) setApiKeyInput(nexusApiKey); }, [nexusApiKey]);

  const readyArchives  = parsedFile?.archives.filter((a) => a.status === 'ready').length || 0;
  const totalArchives  = parsedFile?.archives.length || 0;
  const missingArchives = totalArchives - readyArchives;
  const gameArchives = parsedFile?.archives.filter((a) => a.sourceKind === 'game') || [];
  const missingGameArchives = gameArchives.filter((a) => a.status !== 'ready');
  const editionInfo = parsedFile?.gameType ? resolveEditionInfo(parsedFile.gameType, parsedFile.skyrimVersion, parsedFile.archives) : null;


  // ── Helpers ───────────────────────────────────────────────────────────────
  const pastePath = async (setter: (v: string) => void, key: string) => {
    let text = await getNativeClipboard();
    if (!text?.trim()) { const fb = prompt(ui.pastePrompt, ''); if (fb !== null) text = fb; }
    if (text?.trim()) { setter(text.trim()); localStorage.setItem(key, text.trim()); }
  };

  const browsePath = async (title: string, current: string, setter: (v: string) => void, key: string, setBrowsing?: (b: boolean) => void) => {
    setBrowsing ? setBrowsing(true) : setBrowsingKey(title);
    const res = await pickNativeFolder(title, current);
    setBrowsing ? setBrowsing(false) : setBrowsingKey(null);
    if (res.path) { setter(res.path); localStorage.setItem(key, res.path); return; }
    if (res.cancelled) return;
    const fb = prompt(`${ui.pathPrompt} ${title}`, current || '');
    if (fb?.trim()) { setter(fb.trim()); localStorage.setItem(key, fb.trim()); }
  };

  const handleVerifyKey = async () => {
    if (!apiKeyInput.trim()) return;
    setIsVerifyingKey(true); setKeyMsg(null);
    try {
      const acc = await onVerifyNexusKey(apiKeyInput.trim());
      setNexusApiKey(apiKeyInput.trim());
      setKeyMsg(acc.valid
        ? `✓ ${acc.name} — ${acc.isPremium ? ui.premiumAuto : ui.standardManual}`
        : keyRefusalMessage(ui, acc, ui.keyInvalid));
    } catch { setKeyMsg(ui.keyError); }
    finally { setIsVerifyingKey(false); }
  };

  const setPath = (setter: (v: string) => void, key: string) => (v: string) => { setter(v); localStorage.setItem(key, v); };


  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="flex-1 overflow-y-auto p-6 bg-[var(--surface)] flex flex-col items-center select-text">
      <div className="max-w-2xl w-full flex flex-col gap-4">

        {/* ── PAGE HEADER ─────────────────────────────────────────── */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
          <div className="min-w-0">
            <h2 className="text-heading font-bold text-[var(--text-strong)] flex items-center gap-2">
              <span><Icon n="bolt" /></span>
              <span>{ui.title}</span>
            </h2>
            <p className="text-meta text-[var(--text-muted)] mt-0.5">{ui.subtitle}</p>
          </div>
          {parsedFile && (
            <button type="button" onClick={onOpenPluginsTxt} className={`${btn.secondary} shrink-0`}>
              <span><Icon n="file" /></span><span>{t.installer.exportPluginsTxt}</span>
            </button>
          )}
        </div>

        {/* ── CARD 1: Modlist ──────────────────────────────────────── */}
        <div className={card}>
          <div className="flex items-center justify-between gap-x-2 gap-y-1 flex-wrap">
            <span className={`${sectionLabel} min-w-0`}><span><Icon n="clipboard" /></span><span>{ui.modlistLoaded}</span></span>
            {parsedFile && <span className={`${badge.blue} shrink-0 tabular-nums`}>{fillText(ui.archivesN, { n: parsedFile.numberOfArchives ?? 0 }, language)} · {fmtBytes(parsedFile.totalArchiveSize, language)}</span>}
          </div>

          {/* ── Demo mode warning ─────────────────────────────────────── */}
          {parsedFile && !parsedFile.localFilePath && (
            <div style={{
              background: 'rgba(239,68,68,0.07)',
              border: '1px solid rgba(239,68,68,0.35)',
              borderRadius: 10,
              padding: '12px 14px',
              display: 'flex',
              gap: 10,
              alignItems: 'flex-start',
            }}>
              <span style={{ fontSize: 20, lineHeight: 1, flexShrink: 0 }}><Icon n="ban" /></span>
              <div>
                <p style={{ color: 'var(--danger-soft)', fontWeight: 700, fontSize: 'calc(12px * var(--text-scale))', marginBottom: 4 }}>
                  {ui.previewTitle}
                </p>
                <p style={{ color: 'var(--danger-soft)', fontSize: 'calc(11px * var(--text-scale))', lineHeight: 1.5 }}>
                  {ui.previewBody1} {ui.previewBody2}
                </p>
                <p style={{ color: 'var(--danger-soft)', fontSize: 'calc(11px * var(--text-scale))', marginTop: 6 }}>
                  {ui.previewBody3} <strong>{ui.previewOpenBtn}</strong>{' '}
                  (<a href="https://www.wabbajack.org" target="_blank" rel="noreferrer" style={{ color: 'var(--accent-text)', textDecoration: 'underline' }}>wabbajack.org</a>)
                </p>
              </div>
            </div>
          )}

          {parsedFile ? (
            <>
              <div className="bg-[var(--bg-sunken)] px-3 py-2.5 rounded-lg border border-[var(--border)] flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-title font-bold text-[var(--text-strong)] block truncate" title={parsedFile.name}>{parsedFile.name}</span>
                  <span className="text-meta text-[var(--text-muted)] block truncate" title={`${parsedFile.author} · v${parsedFile.version || '1.0'}`}>{parsedFile.author ? `${ui.by} ${parsedFile.author} · ` : ''}v{parsedFile.version || '1.0'}</span>
                </div>
                <span className={`${badge.green} shrink-0`}>{ui.loaded}</span>
              </div>

              {/* Edition badge */}
              {editionInfo && (
                <div style={{ padding: '8px 12px', background: editionInfo.bg, border: `1px solid ${editionInfo.border}`, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div style={{ minWidth: 0 }}>
                    <span style={{ fontSize: 'calc(12px * var(--text-scale))', fontWeight: 700, color: editionInfo.color }}><Icon n="game" /> {editionInfo.label}</span>
                    <span style={{ display: 'block', fontSize: 'calc(11px * var(--text-scale))', color: 'var(--text-muted)', marginTop: 2 }}>
                      {ui.requiredVersion} <strong style={{ color: editionInfo.color }}>{editionInfo.version}</strong>
                    </span>
                  </div>
                  <code style={{ flexShrink: 1, minWidth: 0, maxWidth: '45%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 'calc(10px * var(--text-scale))', fontFamily: 'monospace', padding: '2px 8px', borderRadius: 5, background: `${editionInfo.color}18`, color: editionInfo.color, border: `1px solid ${editionInfo.color}33` }}>
                    {parsedFile.gameType}
                  </code>
                </div>
              )}
            </>
          ) : (
            <div className="bg-[var(--surface)] border border-[#f59e0b] px-3 py-2.5 rounded-lg text-body text-[var(--warning-soft)]">
              {ui.noModlist}
            </div>
          )}
        </div>

        {/* ── Liste déjà installée : nouvelle version, mise à jour ───── */}
        <UpdateCard filePath={parsedFile?.localFilePath} destPath={destPath} value={updateRequest} onChange={setUpdateRequest} />

        {/* ── Mods optionnels (désactivés par défaut dans la modlist) ───── */}
        <OptionalModsCard filePath={parsedFile?.localFilePath} destPath={destPath} value={installOptions} onChange={setInstallOptions} />

        {/* ── CARD 3: DOWNLOADS ───────────────────────────────────── */}
        <div className={card}>
          <div className="flex items-center justify-between gap-2">
            <span className={`${sectionLabel} min-w-0`}><span><Icon n="download" /></span><span>{ui.downloadsTitle}</span></span>
            {parsedFile && (
              <button type="button" onClick={onScanDownloads} disabled={isScanning} className={`${btn.ghost} shrink-0`}>
                <span><Icon n={isScanning ? "clock" : "refresh"} /></span>
                <span>{t.installer.scanDownloads}</span>
              </button>
            )}
          </div>
          <p className="text-meta text-[var(--text-muted)] -mt-1">{ui.downloadsHint}</p>
          <FieldRow
            label=""
            value={downloadsPath}
            onChange={setPath(setDownloadsPath, 'mabbajack_downloads_path')}
            onPaste={() => pastePath(setPath(setDownloadsPath, 'mabbajack_downloads_path'), 'mabbajack_downloads_path')}
            onBrowse={() => browsePath(ui.downloadsSelect, downloadsPath, setPath(setDownloadsPath, 'mabbajack_downloads_path'), 'mabbajack_downloads_path')}
            isBrowsing={browsingKey === ui.downloadsSelect}
            placeholder="/Volumes/Disk/DOWNLOADS"
            onPreset={setPath(setDownloadsPath, 'mabbajack_downloads_path')}
          />

          {parsedFile && (
            <div className="flex items-center justify-between gap-x-3 gap-y-2 flex-wrap bg-[var(--bg-sunken)] border border-[var(--border)] px-3 py-2 rounded-lg text-body">
              <span className="text-[var(--text-muted)] min-w-0 tabular-nums">
                {ui.cache} <strong className="text-[var(--text-strong)]">{fmtNum(readyArchives, language)}</strong> / {fillText(`{n} ${ui.archivesReady}`, { n: totalArchives }, language)}
              </span>
              {missingArchives > 0 ? (
                <button type="button" onClick={onOpenManualDownloads} className={`${btn.warning} shrink-0 tabular-nums`}>
                  {fillText(`{n} ${ui.missing}`, { n: missingArchives }, language)}
                </button>
              ) : (
                <span className={`${badge.green} shrink-0`}>{ui.allPresent}</span>
              )}
            </div>
          )}
        </div>

        {/* ── CARD 4: READY TO PLAY ────────────────────────────────── */}
        <div className={card}>
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className={`${sectionLabel} min-w-0`}><span><Icon n="rocket" /></span><span>{ui.destTitle}</span></span>
            <span className={`${badge.blue} shrink-0`}>{ui.destBadge}</span>
          </div>
          <p className="text-meta text-[var(--text-muted)] -mt-1">{ui.destHint}</p>
          <FieldRow
            label=""
            value={destPath}
            onChange={setPath(setDestPath, 'mabbajack_dest_path')}
            onPaste={() => pastePath(setPath(setDestPath, 'mabbajack_dest_path'), 'mabbajack_dest_path')}
            onBrowse={() => browsePath(ui.destSelect, destPath, setPath(setDestPath, 'mabbajack_dest_path'), 'mabbajack_dest_path')}
            isBrowsing={browsingKey === ui.destSelect}
            placeholder="/Volumes/Disk/READY_TO_PLAY"
            onPreset={setPath(setDestPath, 'mabbajack_dest_path')}
          />
        </div>

        {/* ── CARD 5: Dossier du jeu (fichiers originaux GameFileSource) ──── */}
        <div className={card}>
          <span className={sectionLabel}><span><Icon n="game" /></span><span>{t.installer.gameFolderTitle}</span></span>
          <p className="text-meta text-[var(--text-muted)] -mt-1">{t.installer.gameFolderHint}</p>
          <FieldRow
            label=""
            value={gamePath}
            onChange={setPath(setGamePath, 'mabbajack_game_path')}
            onPaste={() => pastePath(setPath(setGamePath, 'mabbajack_game_path'), 'mabbajack_game_path')}
            onBrowse={() => browsePath(t.installer.gameFolderSelect, gamePath, setPath(setGamePath, 'mabbajack_game_path'), 'mabbajack_game_path')}
            isBrowsing={browsingKey === t.installer.gameFolderSelect}
            placeholder="/Volumes/Disk/GAMES/Skyrim Special Edition"
            onPreset={setPath(setGamePath, 'mabbajack_game_path')}
          />
          {gameArchives.length > 0 && (
            missingGameArchives.length > 0 ? (
              <div className="bg-[var(--surface)] border border-[#f59e0b] px-3 py-2.5 rounded-lg text-body text-[var(--warning-soft)] flex flex-col gap-1">
                <span className="font-semibold tabular-nums"><Icon n="alert" /> {fillText(t.installer.gameFilesMissing, { n: missingGameArchives.length }, language)}</span>
                <div className="flex flex-col gap-1 max-h-48 overflow-y-auto">
                  {missingGameArchives.map((a) => (
                    <code key={a.Hash || a.Name} className="font-mono text-caption text-[var(--warning-soft)] [overflow-wrap:anywhere]">{a.expectedPath || a.Name}</code>
                  ))}
                </div>
              </div>
            ) : (
              <span className={`${badge.green} tabular-nums`}>{t.installer.gameFilesFound} ({fmtNum(gameArchives.length, language)})</span>
            )
          )}
        </div>

        {/* ── Adaptation au Mac (DXMT, ENB, DLSS) : annoncée avant, annulable après ───── */}
        <MacCard />

        {/* ── CARD 5: Clé API Nexus ────────────────────────────────── */}
        <div className={card}>
          <p className="text-meta text-[var(--text-muted)]">
            <span className="text-[var(--warning-soft)]">{ui.nexusInfoPremium}</span>{' '}
            <span className="text-[var(--text-strong)]">{ui.nexusInfoStandard}</span>
          </p>
          <ApiKeyRow
            value={apiKeyInput}
            onChange={(v) => { setApiKeyInput(v); setNexusApiKey(v); }}
            onPaste={async () => {
              let text = await getNativeClipboard();
              if (!text?.trim()) { const fb = prompt(ui.pasteKeyPrompt); if (fb !== null) text = fb; }
              if (text?.trim()) {
                const key = text.trim();
                setApiKeyInput(key); setNexusApiKey(key);
                setKeyMsg(`${ui.keyPasted} (${key.slice(0, 8)}… · ${key.length})`);
              }
            }}
            onVerify={handleVerifyKey}
            showKey={showKey}
            onToggleShow={() => setShowKey(!showKey)}
            isVerifying={isVerifyingKey}
            message={keyMsg}
            status={nexusAccount?.valid ? (
              <span className={nexusAccount.isPremium ? badge.purple : badge.blue}>
                {nexusAccount.isPremium ? 'Premium' : 'Standard'}
              </span>
            ) : undefined}
          />
        </div>

        {/* ── LAUNCH BUTTON ─────────────────────────────────────────── */}
        <div className="pt-1 flex flex-col gap-2">
          {/* Bloc launch button — disabled if no real .wabbajack */}
          {parsedFile && !parsedFile.localFilePath ? (
            <div style={{
              background: 'rgba(239,68,68,0.06)',
              border: '1px solid rgba(239,68,68,0.30)',
              borderRadius: 10,
              padding: '12px 16px',
              textAlign: 'center',
            }}>
              <p style={{ color: 'var(--danger-soft)', fontWeight: 700, fontSize: 'calc(12px * var(--text-scale))', marginBottom: 4 }}>{ui.blockedTitle}</p>
              <p style={{ color: 'var(--danger-soft)', fontSize: 'calc(11px * var(--text-scale))' }}>{ui.blockedBody}</p>
            </div>
          ) : (
            <button
              type="button"
              onClick={onStartInstall}
              disabled={!parsedFile || !destPath}
              className={parsedFile && destPath ? btnFull.primary : btnFull.disabled}
            >
              <span><Icon n="bolt" /></span>
              <span>{ui.launch}</span>
            </button>
          )}


          <p className="text-caption text-[var(--text-muted)] text-center">
            {ui.footer}
          </p>
        </div>

      </div>
    </div>
  );
};

export default InstallerView;
