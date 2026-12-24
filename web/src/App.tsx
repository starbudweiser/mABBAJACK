import React, { useEffect, useRef, useState } from 'react';
import Sidebar, { TitleBar } from './components/Shell';
import PrepareStep from './simple/PrepareStep';
import InstallStep from './simple/InstallStep';
import { useUiMode } from './state/uiMode';
import GalleryView from './components/GalleryView';
import InspectorView from './components/InspectorView';
import InstallerView from './components/InstallerView';
import ProgressView from './components/ProgressView';
import SettingsModal from './components/SettingsModal';
import ManualDownloadModal from './components/ManualDownloadModal';
import PluginsTxtModal from './components/PluginsTxtModal';
import ImportProgress from './components/ImportProgress';
import GalleryDownloadOverlay from './components/GalleryDownloadOverlay';
import { useI18n } from './locales';
import { APP_UI } from './locales/uiScreens';
import DropOverlay from './components/DropOverlay';
import { useFileDrop } from './hooks/useFileDrop';
import { useMabbajack, useMabbajackEvents } from './state/mabbajack';
import { useMenuBridge } from './state/uiMode';

export type ActiveTab = 'gallery' | 'inspector' | 'installer' | 'progress';

/** Coque unique : barre de titre, barre latérale, vue, barre d'état. « Options avancées » (ancien mode Expert)
 *  choisit la version détaillée de la préparation et de la progression. */
export const App: React.FC = () => {
  const { language } = useI18n();
  const appUi = APP_UI[language] ?? APP_UI.fr;
  const m = useMabbajack();
  const { pickNativeWabbajackFile, fetchModlists } = m;

  const advanced = useUiMode().mode === 'expert';
  const [activeTab, setActiveTab] = useState<ActiveTab>(() => (m.progress.stage !== 'idle' ? 'progress' : 'gallery'));
  const [search, setSearch] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey && e.key.toLowerCase() === 'k') { e.preventDefault(); setActiveTab('gallery'); searchRef.current?.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  useMabbajackEvents((e) => setActiveTab(e === 'installStarted' ? 'progress' : e === 'galleryReady' || !advanced ? 'installer' : 'inspector'));

  // Modals
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isManualDownloadsOpen, setIsManualDownloadsOpen] = useState(false);
  const [isPluginsTxtOpen, setIsPluginsTxtOpen] = useState(false);

  const { isDragging, received, dropProps } = useFileDrop();

  // Pont vers les menus macOS natifs (python_app/mabbajack_app.py appelle window.mabbajackMenu)
  useMenuBridge({
    open: () => { pickNativeWabbajackFile(); },
    settings: () => setIsSettingsOpen(true),
    gallery: () => setActiveTab('gallery'),
    inspector: () => setActiveTab('inspector'),
    installer: () => setActiveTab('installer'),
    progress: () => setActiveTab('progress'),
    refresh: () => { fetchModlists(); },
  });

  return (
    <div
      {...dropProps}
      className="w-screen h-screen flex flex-col bg-[var(--bg)] text-[var(--text)] overflow-hidden font-sans select-text relative"
    >
      {(isDragging || received) && <DropOverlay received={received && !isDragging} />}

      {m.galleryDownload && <GalleryDownloadOverlay download={m.galleryDownload} />}

      <TitleBar search={search} setSearch={(v) => { setSearch(v); setActiveTab('gallery'); }} searchRef={searchRef}
        nexusAccount={m.nexusAccount} installing={m.progress.stage !== 'idle' && m.progress.stage !== 'completed'} onProgress={() => setActiveTab('progress')}
        onPrepare={() => setActiveTab('installer')} />

      <div className="flex-1 min-h-0 flex">
      <Sidebar active={activeTab} go={setActiveTab} hasFile={!!m.parsedFile} installing={m.progress.stage !== 'idle' && m.progress.stage !== 'completed'}
        count={m.galleryModlists.length} onSettings={() => setIsSettingsOpen(true)} onManual={() => { m.scanDownloads(); setIsManualDownloadsOpen(true); }} />

      {/* Main View Area */}
      <main className="fx-grain flex-1 min-w-0 flex overflow-hidden relative m-3 rounded-xl border border-[var(--border)] bg-[var(--surface)]">
        {activeTab === 'gallery' && (
          <GalleryView
            modlists={m.galleryModlists}
            isLoading={m.isLoadingModlists}
            onRefresh={m.fetchModlists}
            onInstall={m.installFromGallery}
            search={search}
            setSearch={setSearch}
          />
        )}

        {m.importProgress && <ImportProgress state={m.importProgress} />}

        {activeTab === 'inspector' && (
          <InspectorView
            parsedFile={m.parsedFile}
            onLoadFile={m.loadWabbajackFile}
            onLoadDemo={m.loadDemoModlist}
            onProceedToInstall={() => setActiveTab('installer')}
            onOpenPluginsTxt={() => setIsPluginsTxtOpen(true)}
            onPickNativeFile={m.pickNativeWabbajackFile}
            isLoading={m.isInspecting}
            isScanning={m.isScanning}
            scanProgress={m.scanProgress}
            downloadsPath={m.downloadsPath}
            destPath={m.destPath}
          />
        )}

        {activeTab === 'installer' && !advanced && m.parsedFile && <PrepareStep onBack={() => setActiveTab('gallery')} />}

        {activeTab === 'installer' && (advanced || !m.parsedFile) && (
          <InstallerView
            parsedFile={m.parsedFile}
            downloadsPath={m.downloadsPath}
            setDownloadsPath={m.setDownloadsPath}
            destPath={m.destPath}
            setDestPath={m.setDestPath}
            gamePath={m.gamePath}
            setGamePath={m.setGamePath}
            onScanDownloads={m.scanDownloads}
            onStartInstall={m.startInstall}
            onOpenManualDownloads={() => setIsManualDownloadsOpen(true)}
            onOpenPluginsTxt={() => setIsPluginsTxtOpen(true)}
            nexusApiKey={m.nexusApiKey}
            setNexusApiKey={m.setNexusApiKey}
            onVerifyNexusKey={m.verifyNexusKey}
            nexusAccount={m.nexusAccount}
            isScanning={m.isScanning}
            installOptions={m.installOptions}
            updateRequest={m.updateRequest}
            setUpdateRequest={m.setUpdateRequest}
            setInstallOptions={m.setInstallOptions}
          />
        )}

        {activeTab === 'progress' && !advanced && m.progress.stage !== 'idle' && (
          <InstallStep onOpenManual={() => { m.scanDownloads(); setIsManualDownloadsOpen(true); }} onOpenPluginsTxt={() => setIsPluginsTxtOpen(true)}
            onBack={() => setActiveTab('installer')} onAnother={() => { m.cancelInstall(); setActiveTab('gallery'); }} />
        )}

        {activeTab === 'progress' && (advanced || m.progress.stage === 'idle') && (
          <ProgressView
            progress={m.progress}
            logs={m.logs}
            downloadsPath={m.downloadsPath}
            destPath={m.destPath}
            onPause={m.pauseInstall}
            onResume={m.resumeInstall}
            onCancel={m.cancelInstall}
            onClearLogs={m.clearLogs}
            onOpenDestFolder={m.openDestFolder}
            onOpenPluginsTxt={() => setIsPluginsTxtOpen(true)}
            onReturnToInstaller={() => setActiveTab('installer')}
          />
        )}
      </main>
      </div>


      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        nexusApiKey={m.nexusApiKey}
        setNexusApiKey={m.setNexusApiKey}
        onVerifyNexusKey={m.verifyNexusKey}
        nexusAccount={m.nexusAccount}
        defaultDownloadsPath={m.downloadsPath}
        setDefaultDownloadsPath={m.setDownloadsPath}
        defaultDestPath={m.destPath}
        setDefaultDestPath={m.setDestPath}
        concurrency={m.concurrency}
        setConcurrency={m.setConcurrency}
      />

      {/* Manual Download Modal */}
      <ManualDownloadModal
        isOpen={isManualDownloadsOpen}
        onClose={() => setIsManualDownloadsOpen(false)}
        missingArchives={m.parsedFile?.archives.filter((a) => a.status !== 'ready') || []}
        downloadsPath={m.downloadsPath}
        onScanDownloads={m.scanDownloads}
        isScanning={m.isScanning}
      />

      {/* Plugins.txt post-LOOT Modal */}
      <PluginsTxtModal
        isOpen={isPluginsTxtOpen}
        onClose={() => setIsPluginsTxtOpen(false)}
        pluginsTxtContent={
          m.parsedFile?.pluginsTxt ||
          `*Skyrim.esm\n*Update.esm\n*Dawnguard.esm\n*HearthFires.esm\n*Dragonborn.esm\n*Unofficial Skyrim Special Edition Patch.esp\n*SkyUI_SE.esp`
        }
        modlistName={m.parsedFile?.name}
      />
    </div>
  );
};
export default App;
