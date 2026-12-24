import React, { useMemo, useState } from 'react';
import { useI18n } from '../locales';
import { fmtBytes } from '../locales/uiScreens';
import { SIMPLE_UI, fillText } from '../locales/uiSimple';
import { GalleryModlist } from '../types/wabbajack';
import { useMabbajack } from '../state/mabbajack';
import { btn, inputField } from '../design';
import { useDetectedGame } from './useGame';

const gameKey = (g: string | undefined) => (g || '').toLowerCase().replace(/[\s_:'-]/g, '');
/** Skyrim (hors VR) et Enderal : les jeux proposés en mode Simple. */
const isOffered = (m: GalleryModlist) => {
  const k = gameKey(m.game);
  return (k.startsWith('skyrim') && !k.includes('vr')) || k.startsWith('enderal');
};
type SortKey = 'name' | 'sizeAsc' | 'sizeDesc' | 'updated' | 'newest';
const SORTS: SortKey[] = ['name', 'sizeAsc', 'sizeDesc', 'updated', 'newest'];
const sizeOf = (m: GalleryModlist) => (m.download_metadata?.SizeOfArchives || 0) + (m.download_metadata?.SizeOfInstalledFiles || 0);
const isNsfw = (m: GalleryModlist) => !!m.nsfw || !!m.tags?.some((t) => t.toLowerCase() === 'nsfw');

export const ChooseStep: React.FC = () => {
  const { language } = useI18n();
  const ui = SIMPLE_UI[language] ?? SIMPLE_UI.fr;
  const m = useMabbajack();
  const game = useDetectedGame();
  const [search, setSearch] = useState('');
  const [hideNsfw, setHideNsfw] = useState(() => localStorage.getItem('mabbajack_gallery_hide_nsfw') === '1');

  const [sortBy, setSortByState] = useState<SortKey>(() => {
    const v = localStorage.getItem('mabbajack_simple_sort') as SortKey | null;
    return v && SORTS.includes(v) ? v : 'name';
  });
  const setSortBy = (v: SortKey) => { setSortByState(v); localStorage.setItem('mabbajack_simple_sort', v); };
  const sortText: Record<SortKey, string> = {
    name: ui.sortName, sizeAsc: ui.sortSizeAsc, sizeDesc: ui.sortSizeDesc, updated: ui.sortUpdated, newest: ui.sortNewest,
  };

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    return m.galleryModlists
      .filter((x) => isOffered(x) && !x.utility_list && !!x.links?.download && !(hideNsfw && isNsfw(x)))
      .filter((x) => !q || x.title.toLowerCase().includes(q) || (x.author || '').toLowerCase().includes(q))
      .sort((a, b) => {
        // Les modlists sans taille / sans date connue passent après les autres
        if (sortBy === 'sizeAsc' || sortBy === 'sizeDesc') {
          const sa = sizeOf(a), sb = sizeOf(b);
          if (sa && sb && sa !== sb) return sortBy === 'sizeAsc' ? sa - sb : sb - sa;
          if (!sa !== !sb) return sa ? -1 : 1;
        } else if (sortBy === 'updated' || sortBy === 'newest') {
          const k = sortBy === 'updated' ? 'dateUpdated' : 'dateCreated';
          const c = (b[k] || '').localeCompare(a[k] || '');
          if (c) return c;
        }
        return a.title.localeCompare(b.title);
      });
  }, [m.galleryModlists, search, hideNsfw, sortBy]);

  const badge = (x: GalleryModlist) => {
    const sv = String((x as unknown as { skyrimVersion?: string }).skyrimVersion || '').toLowerCase();
    if ((sv !== 'se' && sv !== 'ae') || (game.edition !== 'SE' && game.edition !== 'AE')) return null;
    return sv.toUpperCase() === game.edition
      ? { text: ui.compatible, cls: 'bg-[var(--surface-selected)] text-[var(--accent-text)] border-[var(--accent-fill)]' }
      : { text: sv === 'ae' ? ui.needsAE : ui.needsSE, cls: 'bg-[#3f2a0c]/40 text-[var(--warning-soft)] border-[#f59e0b]/40' };
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 select-text">
      <div className="max-w-5xl mx-auto flex flex-col gap-4">
        <div>
          <h2 className="text-display font-bold text-[var(--text-strong)]">{ui.chooseTitle}</h2>
          <p className="text-body-lg text-[var(--text-muted)] mt-1">{ui.chooseSubtitle}</p>
          <p className="text-meta text-[var(--text-muted)] mt-1">
            {game.found ? fillText(ui.gameLine, { edition: game.edition }, language) : game.loaded ? ui.noGameLine : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={ui.search}
            className={`${inputField} max-w-sm font-sans`} />
          <label className="flex items-center gap-2 text-body text-[var(--text-muted)]">
            {ui.sortLabel}
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortKey)} className={`${inputField} font-sans w-auto py-1.5`}>
              {SORTS.map((k) => <option key={k} value={k}>{sortText[k]}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-2 text-body text-[var(--text-muted)] cursor-pointer select-none">
            <input type="checkbox" checked={hideNsfw} className="accent-[var(--accent-fill)]"
              onChange={(e) => { setHideNsfw(e.target.checked); localStorage.setItem('mabbajack_gallery_hide_nsfw', e.target.checked ? '1' : '0'); }} />
            {ui.hideNsfw}
          </label>
          <button type="button" className={`${btn.ghost} ml-auto`} onClick={m.pickNativeWabbajackFile}>📁 {ui.openFile}</button>
        </div>

        {m.isLoadingModlists && !list.length && <p className="text-body-lg text-[var(--text-muted)] py-10 text-center">{ui.loading}</p>}
        {!m.isLoadingModlists && !list.length && (
          <div className="py-10 flex flex-col items-center gap-3 text-center">
            <p className="text-body-lg text-[var(--text-muted)] [overflow-wrap:anywhere]">{ui.none}</p>
            {(search.trim() !== '' || hideNsfw) && m.galleryModlists.length > 0 && (
              <button type="button" className={btn.secondary}
                onClick={() => { setSearch(''); setHideNsfw(false); localStorage.setItem('mabbajack_gallery_hide_nsfw', '0'); }}>{ui.showAll}</button>
            )}
          </div>
        )}

        <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(260px, 100%), 1fr))' }}>
          {list.map((x) => {
            const dl = x.download_metadata;
            const total = (dl?.SizeOfArchives || 0) + (dl?.SizeOfInstalledFiles || 0);
            const b = badge(x);
            return (
              <div key={`${x.repositoryName}-${x.title}`} className="sc-selectable !cursor-default bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl overflow-hidden flex flex-col min-w-0">
                <div className="aspect-video bg-[var(--surface)]">
                  {x.links?.image && <img src={x.links.image} alt="" loading="lazy" className="w-full h-full object-cover" />}
                </div>
                <div className="p-3 flex flex-col gap-2 flex-1">
                  <div className="min-w-0">
                    <h3 className="text-body-lg font-bold text-[var(--text-strong)] leading-tight line-clamp-2 [overflow-wrap:anywhere]" title={x.title}>{x.title}</h3>
                    {x.author && <p className="text-meta text-[var(--text-muted)] truncate" title={x.author}>{ui.by} {x.author}</p>}
                  </div>
                  {b && <span className={`self-start max-w-full truncate text-caption font-semibold px-2 py-0.5 rounded border ${b.cls}`}>{b.text}</span>}
                  <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                    <span className="text-meta text-[var(--text-muted)] min-w-0 truncate tabular-nums">{total ? `${fmtBytes(total, language, 'gb')} ${ui.onDisk}` : ''}</span>
                    <button type="button" className={`${btn.primary} shrink-0`} onClick={() => m.installFromGallery(x)}>⬇️ {ui.install}</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ChooseStep;
