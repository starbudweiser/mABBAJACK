import React, { useEffect, useState } from 'react';
import { Icon } from './Icon';
import { useI18n } from '../locales';
import { fmtBytes, fmtNum } from '../locales/uiScreens';
import { fillText } from '../locales/plural.ts';
import { UPDATE_UI } from '../locales/uiExtra';
import { adoptInstalled, compareInstalled, pickNativeFile } from '../services/api';
import { InstalledComparison, UpdateRequest } from '../types/wabbajack';
import { badge, btn, card, sectionLabel } from '../design';

interface Props {
  /** Chemin local du .wabbajack chargé */
  filePath?: string;
  /** Dossier READY TO PLAY (parent des installations) */
  destPath?: string;
  /** Absent = affichage seul (Inspecteur) ; présent = choix du mode mise à jour (Installation) */
  value?: UpdateRequest | null;
  onChange?: (v: UpdateRequest | null) => void;
}

// Une comparaison par (fichier, dossier, ancienne version) : partagée entre l'Inspecteur et l'Installation
const cache = new Map<string, Promise<InstalledComparison>>();
export function compare(filePath: string, destPath: string, previousFile?: string, fresh = false) {
  const key = `${filePath}\n${destPath}\n${previousFile ?? ''}`;
  if (fresh || !cache.has(key)) {
    const p = compareInstalled(filePath, destPath, previousFile);
    p.catch(() => cache.delete(key));
    cache.set(key, p);
  }
  return cache.get(key)!;
}


// Liste repliable ; les noms très longs (sans espace) passent à la ligne au lieu de déborder
const NameList: React.FC<{ title: string; items: React.ReactNode[]; total: number; more: (n: number) => string; color: string }> = ({ title, items, total, more, color }) => {
  if (total === 0) return null;
  return (
    <details className="text-body">
      <summary className="cursor-pointer select-none [overflow-wrap:anywhere]" style={{ color }}>{title}</summary>
      <ul className="mt-1 ml-4 flex flex-col gap-0.5 text-caption text-[var(--text)] max-h-64 overflow-y-auto">
        {items.map((it, i) => <li key={i} className="[overflow-wrap:anywhere]">{it}</li>)}
        {total > items.length && <li className="text-[var(--text-muted)]">{more(total - items.length)}</li>}
      </ul>
    </details>
  );
};

/** Liste déjà installée : nouvelle version, différences avec l'installation, mode mise à jour. */
export const UpdateCard: React.FC<Props> = ({ filePath, destPath, value, onChange }) => {
  const { language } = useI18n();
  const ui = UPDATE_UI[language] ?? UPDATE_UI.fr;
  const fill = (s: string, v: Record<string, string | number>) => fillText(s, v, language);
  const more = (n: number) => fill(ui.more, { n });
  const fr = language === 'fr';
  const interactive = !!onChange;

  const [result, setResult] = useState<InstalledComparison | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [previousFile, setPreviousFile] = useState<string | undefined>(undefined);
  const [adoptMsg, setAdoptMsg] = useState('');
  const [refresh, setRefresh] = useState(0);

  useEffect(() => { setPreviousFile(undefined); setAdoptMsg(''); }, [filePath, destPath]);

  useEffect(() => {
    setResult(null);
    setError('');
    if (!filePath || !destPath) { onChange?.(null); return; }
    let cancelled = false;
    setLoading(true);
    compare(filePath, destPath, previousFile, refresh > 0)
      .then((r) => {
        if (cancelled) return;
        setResult(r);
        // Installation trouvée : mise à jour proposée par défaut
        onChange?.(r.installed ? { dir: r.installed.dir, previousFile: r.previousFile } : null);
      })
      .catch((e) => { if (!cancelled) { setError(String(e.message || e)); onChange?.(null); } })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filePath, destPath, previousFile, refresh]);

  if (!filePath || !destPath) return null;
  if (loading) return <div className={card}><span className="text-body text-[var(--text-muted)]">{ui.checking}</span></div>;
  if (error) return <div className={card}><span className="text-body text-[var(--danger-soft)] [overflow-wrap:anywhere]">{fill(ui.error, { msg: error })}</span></div>;
  if (!result?.installed) return null;

  const inst = result.installed;
  const diff = result.diff;
  const pickPrevious = async () => {
    const r = await pickNativeFile(ui.pickPreviousTitle);
    if (r.path) setPreviousFile(r.path);
  };
  const adopt = async () => {
    try {
      const r = await adoptInstalled(filePath, inst.dir);
      setAdoptMsg(fill(ui.adopted, { n: r.files }));
      setRefresh((n) => n + 1);
    } catch (e: any) { setAdoptMsg(fill(ui.error, { msg: String(e.message || e) })); }
  };

  const headline = result.status === 'same' ? fill(ui.same, { v: result.version })
    : result.status === 'update' ? fill(ui.update, { old: result.previousVersion || inst.version || '?', new: result.version })
    : fill(ui.unknown, { old: inst.version || '?' });
  const sameNumber = result.status === 'update' && (result.previousVersion || inst.version) === result.version;

  return (
    <div className={card}>
      <div className="flex items-center justify-between gap-2 min-w-0">
        <span className={`${sectionLabel} min-w-0`}><span><Icon n="refresh" /></span><span>{ui.title}</span></span>
        <span className={`${result.status === 'same' ? badge.green : badge.amber} shrink-0 max-w-[50%] truncate`} title={`v${result.version}`}>v{result.version}</span>
      </div>
      <div className="flex flex-col gap-1 text-body">
        <span className="text-[var(--text-strong)] font-semibold [overflow-wrap:anywhere]">{headline}</span>
        {sameNumber && <span className="text-[var(--warning-soft)]">{ui.sameVersionNumber}</span>}
        <span className="text-caption text-[var(--text-muted)] font-mono break-all">{fill(ui.installedIn, { dir: inst.dir })}</span>
        <span className="text-caption text-[var(--text-muted)]">
          {result.baseline === 'snapshot' ? ui.baseSnapshot
            : result.baseline === 'previous-wabbajack' ? fill(ui.basePrevious, { file: (result.previousFile || '').split('/').pop() || '' })
            : ui.baseDisk}
        </span>
      </div>

      {diff && (
        <div className="flex flex-col gap-1.5">
          <NameList title={fill(ui.modsChanged, { n: diff.mods.changedCount })} total={diff.mods.changedCount} more={more} color="#fbbf24"
            items={diff.mods.changed.map((m) => (
              <span>
                <span className="text-[var(--text-strong)]">{m.name}</span>
                <span className="text-[var(--text-muted)]"> — +{fmtNum(m.added, language)} −{fmtNum(m.removed, language)} ~{fmtNum(m.changed, language)}</span>
                {(m.archivesBefore.length > 0 || m.archivesAfter.length > 0) && (
                  <span className="block ml-3 text-[var(--text-muted)] font-mono [overflow-wrap:anywhere]">{m.archivesBefore.join(', ') || '∅'} → {m.archivesAfter.join(', ') || '∅'}</span>
                )}
              </span>
            ))} />
          <NameList title={fill(ui.modsAdded, { n: diff.mods.addedCount })} total={diff.mods.addedCount} more={more} color="#4ade80"
            items={diff.mods.added.map((m) => <span><span className="text-[var(--text-strong)]">{m.name}</span><span className="text-[var(--text-muted)]"> — {fmtNum(m.files, language)} · {fmtBytes(m.size, language)}</span></span>)} />
          <NameList title={fill(ui.modsRemoved, { n: diff.mods.removedCount })} total={diff.mods.removedCount} more={more} color="#f87171"
            items={diff.mods.removed.map((m) => <span><span className="text-[var(--text-strong)]">{m.name}</span><span className="text-[var(--text-muted)]"> — {fmtNum(m.files, language)}</span></span>)} />
          <span className="text-caption text-[var(--text-muted)]">{fill(ui.modsUnchanged, { n: diff.mods.unchangedCount })}</span>
          <span className="text-caption text-[var(--text-muted)]">{fill(ui.files, { a: diff.files.added, r: diff.files.removed, c: diff.files.changed, u: diff.files.unchanged })}</span>
          <NameList title={fill(ui.archives, { a: diff.archives.addedCount, size: fmtBytes(diff.archives.downloadSize, language), r: diff.archives.removedCount })}
            total={diff.archives.addedCount} more={more} color="#aaaaaa"
            items={diff.archives.added.map((a) => <span className="font-mono">{a.name} <span className="text-[var(--text-muted)]">({fmtBytes(a.size, language)})</span></span>)} />
        </div>
      )}

      {interactive && result.status === 'unknown' && (
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btn.secondary} onClick={pickPrevious}>{ui.pickPrevious}</button>
          <button type="button" className={btn.secondary} onClick={adopt} title={ui.adoptHint}>{ui.adopt}</button>
        </div>
      )}
      {adoptMsg && <span className="text-caption text-[var(--text-muted)]">{adoptMsg}</span>}

      {interactive && (
        <label className="flex items-start gap-2 text-body cursor-pointer">
          <input type="checkbox" className="mt-1" checked={!!value}
            onChange={(e) => onChange!(e.target.checked ? { dir: inst.dir, previousFile: result.previousFile } : null)} />
          <span className="flex flex-col min-w-0">
            <span className="text-[var(--text-strong)] font-semibold">{ui.toggle}</span>
            <span className="text-caption text-[var(--text-muted)]">{result.status === 'same' ? ui.repairHint : ui.toggleHint}</span>
          </span>
        </label>
      )}
    </div>
  );
};

export default UpdateCard;
