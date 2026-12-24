import React, { useState, useRef } from 'react';
import { fadeClose } from './Fx';
import { Icon } from './Icon';
import { useI18n } from '../locales';
import { useEscapeKey } from '../design';
import { PLUGINS_UI } from '../locales/uiScreens';
import { fillText } from '../locales/plural.ts';

interface PluginsTxtModalProps {
  isOpen: boolean;
  onClose: () => void;
  pluginsTxtContent: string;
  modlistName?: string;
}

export const PluginsTxtModal: React.FC<PluginsTxtModalProps> = ({
  isOpen,
  onClose,
  pluginsTxtContent,
  modlistName = 'Modlist',
}) => {
  const veilRef = useRef<HTMLDivElement>(null);
  const close = () => fadeClose(veilRef.current, onClose);
  useEscapeKey(close, isOpen);
  const { language } = useI18n();
  const ui = PLUGINS_UI[language] ?? PLUGINS_UI.fr;
  const [copied, setCopied] = useState(false);
  const [filter, setFilter] = useState('');

  if (!isOpen) return null;

  const lines = pluginsTxtContent
    ? pluginsTxtContent.split('\n').filter((l) => l.trim().length > 0)
    : [];

  const filteredLines = lines.filter((l) =>
    l.toLowerCase().includes(filter.toLowerCase())
  );

  const handleCopy = () => {
    navigator.clipboard.writeText(pluginsTxtContent).then(
      () => { setCopied(true); setTimeout(() => setCopied(false), 2000); },
      () => { /* presse-papier refusé : on ne signale pas de copie */ },
    );
  };

  const handleDownload = () => {
    const blob = new Blob([pluginsTxtContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'plugins.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div ref={veilRef} className="fx-voile fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl max-w-3xl w-full h-[80vh] flex flex-col shadow-2xl overflow-hidden animate-fadeIn">
        {/* Header */}
        <div className="p-4 bg-[var(--surface)] border-b border-[var(--border)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 shrink-0 rounded-xl bg-[#0369a1]/20 border border-[#0ea5e9]/40 flex items-center justify-center text-[var(--accent-text)] text-lg"><Icon n="file" /></div>
            <div className="min-w-0">
              <h2 className="text-title font-bold text-[var(--text-strong)] flex items-center gap-2 flex-wrap">
                <span>{ui.title}</span>
                <span className="text-caption font-mono px-2 py-0.5 rounded-full bg-[#0369a1]/20 text-[var(--accent-text)] border border-[#0ea5e9]/30 whitespace-nowrap tabular-nums">
                  {fillText(ui.count, { n: lines.length }, language)}
                </span>
              </h2>
              <p className="text-meta text-[var(--text-muted)] [overflow-wrap:anywhere]">
                {fillText(ui.subtitle, { name: modlistName }, language)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={close}
            className="w-8 h-8 shrink-0 rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--control-hover)] text-[var(--text-muted)] hover:text-[var(--text-strong)] flex items-center justify-center text-body-lg transition-colors cursor-pointer"
          >
            <Icon n="cross" />
          </button>
        </div>

        {/* Action bar & Search */}
        <div className="p-3 bg-[var(--surface)] border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex-1 min-w-[200px]">
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder={ui.filter}
              className="w-full h-8 px-3 bg-[var(--bg-sunken)] border border-[var(--border)] rounded-lg text-body text-[var(--text-strong)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--focus-ring)]"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleCopy}
              className="h-8 px-3 bg-[var(--control)] hover:bg-[var(--control-strong)] border border-[var(--border-strong)] text-[var(--text-strong)] rounded-lg text-body font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span><Icon n={copied ? "check" : "clipboard"} /></span>
              <span>{copied ? ui.copied : ui.copyAll}</span>
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="h-8 px-3 bg-[var(--accent-fill)] hover:bg-[var(--accent-fill)] text-white rounded-lg text-body font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span><Icon n="save" /></span>
              <span>{ui.download}</span>
            </button>
          </div>
        </div>

        {/* Plugins List View */}
        <div className="flex-1 overflow-y-auto p-4 font-mono text-body bg-[var(--surface)] select-text">
          {filteredLines.length === 0 ? (
            <div className="text-[var(--text-muted)] text-center py-12 flex flex-col items-center gap-3 font-sans">
              <span className="[overflow-wrap:anywhere]">{lines.length === 0 ? ui.empty : ui.noMatch}</span>
              {lines.length > 0 && filter !== '' && (
                <button type="button" onClick={() => setFilter('')} className="h-8 px-3 bg-[var(--control)] hover:bg-[var(--control-hover)] border border-[var(--border-strong)] text-[var(--text)] hover:text-[var(--text-strong)] rounded-lg text-body font-semibold cursor-pointer transition-colors">{ui.showAll}</button>
              )}
            </div>
          ) : (
            <div className="space-y-1">
              {filteredLines.map((line, idx) => {
                const isComment = line.startsWith('#');
                const isMaster = line.endsWith('.esm') || line.endsWith('.esl');
                return (
                  <div
                    key={idx}
                    className="sc-selectable !cursor-default flex items-start gap-3 px-2 py-1 rounded text-[var(--text)] [content-visibility:auto] [contain-intrinsic-size:auto_28px]"
                  >
                    <span className="text-[var(--text-muted)] min-w-8 shrink-0 text-right select-none text-caption tabular-nums">
                      {idx + 1}
                    </span>
                    <span
                      className={`min-w-0 [overflow-wrap:anywhere] ${
                        isComment
                          ? 'text-[var(--text-muted)] italic'
                          : isMaster
                          ? 'text-[var(--accent-text)] font-semibold'
                          : 'text-[var(--text)]'
                      }`}
                    >
                      {line}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="p-3 bg-[var(--surface)] border-t border-[var(--border)] flex items-center justify-between gap-3 text-meta text-[var(--text-muted)]">
          <div className="flex items-center gap-2 min-w-0">
            <span className="shrink-0"><Icon n="bulb" /></span>
            <span className="min-w-0 [overflow-wrap:anywhere]">
              {ui.footerHint}{' '}
              <code className="text-[var(--text-muted)] bg-[var(--bg-sunken)] px-1 py-0.5 rounded">
                drive_c/users/&lt;user&gt;/AppData/Local/Skyrim Special Edition/plugins.txt
              </code>
            </span>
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
export default PluginsTxtModal;
