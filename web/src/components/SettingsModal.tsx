import React, { useState, useEffect, useRef } from 'react';
import { Select } from './Select';
import { fadeClose } from './Fx';
import { richLine, Icon } from './Icon';
import { useUiMode } from '../state/uiMode';
import { useI18n } from '../locales';
import { useEscapeKey } from '../design';
import { INSTALLER_UI, keyRefusalMessage } from '../locales/uiExtra';
import { NexusAccount } from '../types/wabbajack';
import { pickNativeFolder, getNativeClipboard } from '../services/api';
import { SETTINGS_UI } from '../locales/uiScreens';
import { fillText } from '../locales/plural.ts';
import { useLook } from '../state/look';
import { SHELL_UI } from '../locales/uiShell';
import { DownloadsCleanup } from './DownloadsCleanup';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  nexusApiKey: string;
  setNexusApiKey: (key: string) => void;
  onVerifyNexusKey: (key: string) => Promise<NexusAccount>;
  nexusAccount: NexusAccount | null;
  defaultDownloadsPath: string;
  setDefaultDownloadsPath: (p: string) => void;
  defaultDestPath: string;
  setDefaultDestPath: (p: string) => void;
  concurrency: number;
  setConcurrency: (c: number) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  nexusApiKey,
  setNexusApiKey,
  onVerifyNexusKey,
  nexusAccount,
  defaultDownloadsPath,
  setDefaultDownloadsPath,
  defaultDestPath,
  setDefaultDestPath,
  concurrency,
  setConcurrency,
}) => {
  const veilRef = useRef<HTMLDivElement>(null);
  const close = () => fadeClose(veilRef.current, onClose);
  useEscapeKey(close, isOpen);
  const { mode: uiMode, setMode: setUiMode } = useUiMode();
  const { t, language } = useI18n();
  const ui = SETTINGS_UI[language] ?? SETTINGS_UI.fr;
    const look = useLook();
  const shellUi = SHELL_UI[language] ?? SHELL_UI.fr;
  const [keyInput, setKeyInput] = useState(nexusApiKey);
  const [downloadsInput, setDownloadsInput] = useState(defaultDownloadsPath);
  const [destInput, setDestInput] = useState(defaultDestPath);
  const [showKey, setShowKey] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyMessage, setVerifyMessage] = useState<string | null>(null);
  const [isBrowsing, setIsBrowsing] = useState<string | null>(null);

  // Le composant reste monté : à chaque ouverture, les champs reprennent les valeurs actuelles
  useEffect(() => {
    if (!isOpen) return;
    setKeyInput(nexusApiKey);
    setDownloadsInput(defaultDownloadsPath);
    setDestInput(defaultDestPath);
    setVerifyMessage(null);
  }, [isOpen]);

  if (!isOpen) return null;

  // Native folder pickers via backend with generous timeout and manual prompt fallback
  const pickFolder = async (title: string, currentVal: string, setter: (val: string) => void) => {
    setIsBrowsing(title);
    const res = await pickNativeFolder(title, currentVal);
    setIsBrowsing(null);

    if (res.path) {
      setter(res.path);
      return;
    }

    if (res.cancelled) {
      return;
    }

    const manual = prompt(fillText(ui.manualPathPrompt, { title }, language), currentVal || '');
    if (manual !== null && manual.trim()) {
      setter(manual.trim());
    }
  };

  const handlePastePath = async (setter: (val: string) => void, currentVal: string) => {
    let pastedText = await getNativeClipboard();
    if (!pastedText || !pastedText.trim()) {
      const fallback = prompt(ui.pastePathPrompt, currentVal || '');
      if (fallback !== null) pastedText = fallback;
    }
    if (pastedText && pastedText.trim()) {
      setter(pastedText.trim());
    }
  };

  const handlePaste = async () => {
    let pastedText = await getNativeClipboard();

    if (!pastedText || !pastedText.trim()) {
      const fallback = prompt(ui.pasteKeyPrompt, keyInput || '');
      if (fallback !== null) pastedText = fallback;
    }

    if (pastedText && pastedText.trim()) {
      const key = pastedText.trim();
      setKeyInput(key);
      setNexusApiKey(key);
      setVerifyMessage(`${ui.keyPasted} (${key.slice(0, 8)}… · ${key.length})`);
    }
  };

  const handleVerify = async () => {
    if (!keyInput.trim()) return;
    setIsVerifying(true);
    setVerifyMessage(null);
    try {
      const acc = await onVerifyNexusKey(keyInput.trim());
      setNexusApiKey(keyInput.trim());
      if (acc.valid) {
        setVerifyMessage(`✓ ${t.settings.keyValid} ${acc.name} (${acc.isPremium ? 'Premium' : 'Standard'})`);
      } else {
        setVerifyMessage(keyRefusalMessage(INSTALLER_UI[language] ?? INSTALLER_UI.fr, acc, `✕ ${t.settings.keyInvalid}`));
      }
    } catch {
      setVerifyMessage(`✕ ${t.settings.keyInvalid}`);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleSave = () => {
    const trimmedKey = keyInput.trim();
    setNexusApiKey(trimmedKey);

    const trimmedDownloads = downloadsInput.trim();
    setDefaultDownloadsPath(trimmedDownloads);
    localStorage.setItem('mabbajack_downloads_path', trimmedDownloads);

    const trimmedDest = destInput.trim();
    setDefaultDestPath(trimmedDest);
    localStorage.setItem('mabbajack_dest_path', trimmedDest);

    localStorage.setItem('mabbajack_concurrency', concurrency.toString());
    close();
  };

  return (
    <div ref={veilRef} className="fx-voile fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl max-w-xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-fadeIn">
        {/* Modal Header */}
        <div className="p-4 bg-[var(--surface)] border-b border-[var(--border)] flex items-center justify-between gap-3 flex-shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-lg shrink-0"><Icon n="gear" /></span>
            <div className="min-w-0">
              <h3 className="text-title font-bold text-[var(--text-strong)]">{t.settings.title}</h3>
              <p className="text-meta text-[var(--text-muted)]">{t.settings.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={close}
            className="text-[var(--text-muted)] hover:text-[var(--text-strong)] px-2 py-1 text-heading cursor-pointer shrink-0"
          >
            <Icon n="cross" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-5 text-body select-text">

          {/* Apparence et options avancées */}
          <div className="space-y-2">
            <span className="text-body font-bold text-[var(--text-strong)] uppercase tracking-wider">{shellUi.theme}</span>
            <div className="flex gap-2 flex-wrap">
              {(['auto', 'dark', 'light'] as const).map((th) => (
                <button key={th} type="button" onClick={() => look.setTheme(th)} aria-pressed={look.theme === th}
                  className={`sc-selectable h-8 px-4 rounded-full text-body font-semibold whitespace-nowrap bg-[var(--control)] text-[var(--text)] ${look.theme === th ? 'is-selected' : ''}`}>
                  {th === 'auto' ? shellUi.themeAuto : th === 'dark' ? shellUi.themeDark : shellUi.themeLight}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={look.big} onChange={(e) => look.setBig(e.target.checked)} />{shellUi.bigText}</label>
            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={uiMode === 'expert'} onChange={(e) => setUiMode(e.target.checked ? 'expert' : 'simple')} />{shellUi.advanced}</label>
          </div>
          {/* Section 1: Nexus Mods Integration */}
          <div className="space-y-2">
            <span className="font-bold text-[var(--text-strong)] text-body uppercase tracking-wider block flex items-center gap-1.5">
              <span><Icon n="shield" /></span>
              <span>{t.settings.nexusSection} / Vortex</span>
            </span>

            <p className="text-meta text-[var(--text-muted)] leading-relaxed">
              {t.settings.nexusApiKeyLabel}
            </p>

            <div className="flex items-center gap-2">
              <input
                type={showKey ? 'text' : 'password'}
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                onPaste={(e) => {
                  const text = e.clipboardData?.getData('text');
                  if (text) {
                    const clean = text.trim();
                    setKeyInput(clean);
                    setNexusApiKey(clean);
                    setVerifyMessage(`${ui.keyPasted} (${clean.slice(0, 8)}… · ${clean.length})`);
                  }
                }}
                placeholder={ui.keyPlaceholder}
                className="flex-1 min-w-0 h-9 px-3 bg-[var(--surface-raised)] border border-[var(--border-strong)] rounded-md text-body font-mono text-[var(--text-strong)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--focus-ring)] select-text"
              />

              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                title={showKey ? ui.hideKey : ui.showKey}
                className="h-9 px-2.5 bg-[var(--control)] hover:bg-[var(--control-hover)] text-[var(--text-muted)] hover:text-[var(--text-strong)] rounded-md text-body transition-colors cursor-pointer flex-shrink-0"
              >
                <Icon n={showKey ? "lock" : "eye"} />
              </button>

              <button
                type="button"
                onClick={handlePaste}
                title={ui.pasteFromClipboard}
                className="h-9 px-3 bg-[var(--control)] hover:bg-[var(--control-strong)] border border-[var(--border-strong)] text-[var(--text-strong)] font-semibold text-body rounded-md transition-colors cursor-pointer flex-shrink-0 whitespace-nowrap flex items-center gap-1"
              >
                <span><Icon n="clipboard" /></span>
                <span>{ui.paste}</span>
              </button>

              <button
                type="button"
                onClick={handleVerify}
                disabled={isVerifying || !keyInput.trim()}
                className="h-9 px-3 rounded-md bg-[var(--accent-fill)] hover:bg-[var(--accent-fill)] disabled:bg-[var(--control)] disabled:text-[var(--text-muted)] text-white font-bold text-body transition-colors cursor-pointer flex-shrink-0 whitespace-nowrap"
              >
                {isVerifying ? ui.verifying : t.settings.verifyKeyBtn}
              </button>
            </div>

            {verifyMessage && (
              <div
                className={`p-2 rounded text-body font-medium [overflow-wrap:anywhere] ${
                  verifyMessage.startsWith('✓')
                    ? 'bg-[var(--control)] text-[var(--success-soft)] border border-[#22c55e]'
                    : 'bg-[var(--surface-raised)] text-[var(--danger-soft)] border border-[#ef4444]'
                }`}
              >
                {richLine(verifyMessage)}
              </div>
            )}

            <div className="flex items-center justify-between gap-x-3 gap-y-1 flex-wrap text-body pt-1">
              <span className="text-[var(--text-muted)] min-w-0">
                {nexusAccount?.isPremium
                  ? t.settings.nexusPremiumActive
                  : nexusAccount?.valid ? t.settings.nexusStandardAccount : ''}
              </span>
              <a
                href="https://www.nexusmods.com/users/myaccount?tab=api"
                target="_blank"
                rel="noreferrer"
                className="text-[var(--accent-text)] hover:underline shrink-0"
              >
                {t.settings.getKeyLink}
              </a>
            </div>
          </div>

          {/* Section 2: Default Paths (STRICTLY 2 DIRECTORIES) */}
          <div className="space-y-3 pt-3 border-t border-[var(--border)]">
            <span className="font-bold text-[var(--text-strong)] text-body uppercase tracking-wider block flex items-center gap-1.5">
              <span><Icon n="folder" /></span>
              <span>{ui.foldersSection}</span>
            </span>

            <div className="space-y-1">
              <span className="text-body text-[var(--text-muted)] block">{ui.downloadsLabel}</span>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={downloadsInput}
                  onChange={(e) => setDownloadsInput(e.target.value)}
                  onPaste={(e) => {
                    const text = e.clipboardData?.getData('text');
                    if (text) setDownloadsInput(text.trim());
                  }}
                  placeholder="/Volumes/Disk/DOWNLOADS"
                  className="flex-1 min-w-0 h-8 px-3 bg-[var(--surface-raised)] border border-[var(--border-strong)] rounded-md text-body font-mono text-[var(--text-strong)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--focus-ring)] select-text"
                />
                <button
                  type="button"
                  onClick={() => handlePastePath(setDownloadsInput, downloadsInput)}
                  className="h-8 px-2.5 shrink-0 bg-[var(--control)] hover:bg-[var(--control-strong)] border border-[var(--border-strong)] text-[var(--text-strong)] rounded-md text-body font-semibold cursor-pointer"
                  title={ui.pastePath}
                >
                  <Icon n="clipboard" />
                </button>
                <button
                  type="button"
                  onClick={() => pickFolder(ui.downloadsPickTitle, downloadsInput, setDownloadsInput)}
                  className="h-8 px-3 shrink-0 whitespace-nowrap bg-[var(--control)] hover:bg-[var(--control-hover)] border border-[var(--border-strong)] text-[var(--text-strong)] rounded-md text-body font-semibold cursor-pointer"
                >
                  {isBrowsing === ui.downloadsPickTitle ? ui.selecting : ui.browse}
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-body text-[var(--text-muted)] block">{ui.destLabel}</span>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={destInput}
                  onChange={(e) => setDestInput(e.target.value)}
                  onPaste={(e) => {
                    const text = e.clipboardData?.getData('text');
                    if (text) setDestInput(text.trim());
                  }}
                  placeholder="/Volumes/Disk/READY_TO_PLAY"
                  className="flex-1 min-w-0 h-8 px-3 bg-[var(--surface-raised)] border border-[var(--border-strong)] rounded-md text-body font-mono text-[var(--text-strong)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--focus-ring)] select-text"
                />
                <button
                  type="button"
                  onClick={() => handlePastePath(setDestInput, destInput)}
                  className="h-8 px-2.5 shrink-0 bg-[var(--control)] hover:bg-[var(--control-strong)] border border-[var(--border-strong)] text-[var(--text-strong)] rounded-md text-body font-semibold cursor-pointer"
                  title={ui.pastePath}
                >
                  <Icon n="clipboard" />
                </button>
                <button
                  type="button"
                  onClick={() => pickFolder(ui.destPickTitle, destInput, setDestInput)}
                  className="h-8 px-3 shrink-0 whitespace-nowrap bg-[var(--control)] hover:bg-[var(--control-hover)] border border-[var(--border-strong)] text-[var(--text-strong)] rounded-md text-body font-semibold cursor-pointer"
                >
                  {isBrowsing === ui.destPickTitle ? ui.selecting : ui.browse}
                </button>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--border)]">
            <DownloadsCleanup downloadsPath={downloadsInput} destPath={destInput} />
          </div>

          {/* Section 3: Performance */}
          <div className="space-y-3 pt-3 border-t border-[var(--border)]">
            <span className="font-bold text-[var(--text-strong)] text-body uppercase tracking-wider block flex items-center gap-1.5">
              <span><Icon n="bolt" /></span>
              <span>{t.settings.performanceSection}</span>
            </span>

            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[var(--text-strong)] block font-medium">{t.settings.concurrencyThreads}</span>
                <span className="text-meta text-[var(--text-muted)]">
                  {ui.threadsHint}
                </span>
              </div>
              <Select value={String(concurrency)} onChange={(v) => setConcurrency(parseInt(v, 10))} label={`${ui.threads}`} className="shrink-0"
                options={[{ value: '2', label: `2 ${ui.threads}` }, { value: '4', label: `4 ${ui.threads} (${ui.recommended})` },
                  { value: '8', label: `8 ${ui.threads} (M Pro/Max)` }, { value: '12', label: `12 ${ui.threads}` }]} />
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-[var(--surface)] border-t border-[var(--border)] flex items-center justify-end gap-2 flex-wrap flex-shrink-0">
          <button
            type="button"
            onClick={close}
            className="px-4 py-2 rounded-lg bg-[var(--control)] hover:bg-[var(--control-hover)] text-[var(--text)] text-body font-medium transition-colors cursor-pointer"
          >
            {t.common.cancel}
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-4 py-2 rounded-lg bg-[var(--accent-fill)] hover:bg-[var(--accent-fill)] text-white text-body font-bold transition-colors cursor-pointer"
          >
            {t.settings.saveBtn}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
