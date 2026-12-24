import React, { useEffect } from 'react';
import type { ActiveTab } from '../App';
import { useI18n } from '../locales';
import { SHELL_UI } from '../locales/uiShell';
import { useDetectedGame } from '../simple/useGame';
import { useLook } from '../state/look';
import { NexusAccount } from '../types/wabbajack';
import { version } from '../../package.json';

/** Icônes au trait, même grille et même taille pour toutes les entrées. */
const PATHS: Record<string, string> = {
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  sliders: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 4v6M8 14v6',
  progress: 'M12 3a9 9 0 1 0 9 9M12 7v5l3 2',
  search: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M16.5 16.5L21 21',
  download: 'M12 4v11M7 11l5 5l5-5M5 20h14',
  gear: 'M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
};
const Icon: React.FC<{ name: string }> = ({ name }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="flex-shrink-0">
    <path d={PATHS[name]} />
  </svg>
);

const useShellUi = () => SHELL_UI[useI18n().language] ?? SHELL_UI.fr;
const Dot: React.FC<{ on: boolean }> = ({ on }) => <span className={`inline-block w-2 h-2 rounded-full flex-shrink-0 ${on ? 'bg-[var(--success)]' : 'bg-[var(--warning)]'}`} />;
const PILL = 'h-8 px-3.5 rounded-full text-body font-semibold whitespace-nowrap flex items-center gap-2 cursor-pointer';

type Host = { mabbajackTitlebar?: boolean; webkit?: { messageHandlers?: { dragWindow?: { postMessage: (s: string) => void } } } };

export const TitleBar: React.FC<{
  search: string; setSearch: (s: string) => void; searchRef: React.RefObject<HTMLInputElement>;
  nexusAccount: NexusAccount | null; installing: boolean; onProgress: () => void; onPrepare: () => void;
}> = ({ search, setSearch, searchRef, nexusAccount, installing, onProgress, onPrepare }) => {
  const ui = useShellUi();
  const game = useDetectedGame();
  useLook(); // applique l'apparence mémorisée dès l'ouverture
  const native = !!(window as unknown as Host).mabbajackTitlebar;
  // La barre de titre de l'appli macOS est celle-ci : glisser le vide déplace la fenêtre
  const drag = (e: React.MouseEvent) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest('button, input')) return;
    (window as unknown as Host).webkit?.messageHandlers?.dragWindow?.postMessage(e.detail === 2 ? 'zoom' : 'drag');
  };
  useEffect(() => { document.title = 'mABBAJACK'; }, []);
  return (
    <header onMouseDown={drag} className={`fx-grain h-[52px] flex-shrink-0 flex items-center gap-3 pr-4 ${native ? 'pl-[88px]' : 'pl-4'} bg-[var(--surface-raised)] border-b border-[var(--border)] select-none min-w-0`}>
      <span className="text-display font-extrabold text-[var(--text-strong)] whitespace-nowrap"><b className="text-[var(--accent-text)]">m</b>ABBAJACK</span>
      <span className="text-meta text-[var(--text-muted)] tabular-nums -ml-1 self-center">v{version}</span>
      <button type="button" onClick={onPrepare} className={`${PILL} bg-[var(--control)] text-[var(--text)] max-[1100px]:hidden`}>
        <Dot on={game.found} />{game.found ? ui.gameFound.replace('{e}', game.edition || '') : game.loaded ? ui.noGame : '…'}
      </button>
      <div className="flex-1 flex justify-center min-w-0">
        <label className="fx-halo h-8 w-full max-w-[320px] flex items-center gap-2 px-3 rounded-full bg-[var(--bg-sunken)] text-[var(--text-muted)]">
          <Icon name="search" />
          <input ref={searchRef} value={search} onChange={(e) => setSearch(e.target.value)} placeholder={ui.search} aria-label={ui.search}
            className="fx-nu flex-1 min-w-0 bg-transparent text-body text-[var(--text)] focus:outline-none" />
          <kbd className="text-caption">⌘K</kbd>
        </label>
      </div>
      <span className="flex items-center gap-2 text-body text-[var(--text-muted)] whitespace-nowrap max-[1000px]:hidden">
        <Dot on={!!nexusAccount?.valid} />{nexusAccount?.isPremium ? 'Nexus Premium' : nexusAccount?.valid ? ui.nexusOn : ui.nexusOff}
      </span>
      {installing && <button type="button" onClick={onProgress} className={`${PILL} bg-[var(--accent-fill)] text-white`}>{ui.seeProgress}</button>}
    </header>
  );
};

export const Sidebar: React.FC<{
  active: ActiveTab; go: (t: ActiveTab) => void; hasFile: boolean; installing: boolean; count: number;
  onSettings: () => void; onManual: () => void;
}> = ({ active, go, hasFile, installing, count, onSettings, onManual }) => {
  const ui = useShellUi();
  const { t } = useI18n();
  const game = useDetectedGame();
  const item = (icon: string, label: string, onClick: () => void, current = false, extra?: React.ReactNode, disabled = false) => (
    <button type="button" onClick={onClick} disabled={disabled} aria-current={current ? 'page' : undefined} title={label}
      className={`h-9 flex-shrink-0 w-full flex items-center gap-2.5 px-2.5 rounded-[10px] text-body-lg text-left ${current ? 'bg-[var(--surface-selected)] text-[var(--text-strong)] font-semibold' : disabled ? 'text-[var(--text-disabled)]' : 'text-[var(--text)] hover:bg-[var(--surface-hover)] cursor-pointer'}`}>
      <Icon name={icon} /><span className="flex-1 min-w-0 truncate">{label}</span>{extra}
    </button>
  );
  const head = (s: string) => <h2 className="text-meta font-semibold text-[var(--text-muted)] mt-3 mb-1 px-2.5">{s}</h2>;
  return (
    <nav aria-label={ui.nav} className="fx-grain w-[232px] max-[900px]:w-[200px] flex-shrink-0 ml-3 my-3 p-2.5 flex flex-col gap-0.5 overflow-y-auto rounded-[13px] border border-[var(--border)] bg-[var(--surface-raised)]">
      {head(ui.install)}
      {item('grid', ui.modlists, () => go('gallery'), active === 'gallery', count ? <span className="text-meta text-[var(--text-muted)] tabular-nums">{count}</span> : null)}
      {item('sliders', ui.prepare, () => go('installer'), active === 'installer')}
      {item('progress', t.header.tabs.progress, () => go('progress'), active === 'progress',
        installing ? <Dot on /> : null)}
      {head(ui.tools)}
      {item('search', t.header.tabs.inspector, () => go('inspector'), active === 'inspector')}
      {item('download', ui.manual, onManual, false, null, !hasFile)}
      {head(ui.app)}
      {item('gear', t.header.tabs.settings, onSettings)}
      <div className="mt-auto p-3 rounded-xl bg-[var(--bg-sunken)] flex flex-col items-center gap-2 text-center">
        <span className="flex items-center gap-2 text-body font-semibold text-[var(--text-strong)]"><Dot on={game.found} />{game.found ? ui.gameFound.replace('{e}', game.edition || '') : game.loaded ? ui.noGame : '…'}</span>
        <button type="button" onClick={onSettings} className={`${PILL} bg-[var(--control)] text-[var(--text)]`}>{ui.check}</button>
      </div>
    </nav>
  );
};

export default Sidebar;
