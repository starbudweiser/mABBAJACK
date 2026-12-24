import React, { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import { Select } from './Select';
import { ButtonPanel, SkeletonCards, useGrowFrom } from './Fx';
import { Icon } from './Icon';
import { useI18n } from '../locales';
import { useEscapeKey } from '../design';
import { GalleryModlist } from '../types/wabbajack';
import { getApiBaseUrl } from '../services/api';
import { translateOne, translateBatch, useTranslated } from '../hooks/useTranslated';
import { GALLERY_UI, COMMON_UI, fmtBytes, fmtNum } from '../locales/uiScreens';
import { fillText } from '../locales/plural.ts';
import type { Language } from '../locales';
import { SHELL_UI } from '../locales/uiShell';
import { useDetectedGame } from '../simple/useGame';



interface GalleryViewProps {
  modlists: GalleryModlist[];
  isLoading: boolean;
  onRefresh: () => void;
  /** Télécharge le .wabbajack de la modlist et la prépare à l'installation. */
  onInstall: (modlist: GalleryModlist) => void;
  /** Recherche saisie dans la barre de titre (⌘K). */
  search: string;
  setSearch: (s: string) => void;
}

/** Libellé traduit d'un filtre de jeu (les noms de jeux restent tels quels). */
function filterLabel(id: string, fallback: string, lang: Language): string {
  const g = GALLERY_UI[lang] ?? GALLERY_UI.fr;
  if (id === 'all') return g.all;
  if (id === 'other') return g.otherGames;
  return fallback;
}

// Open a URL via the Express server (port 3000) — bypasses WebView/iframe restrictions on target="_blank"
async function openExternalUrl(url: string): Promise<void> {
  try {
    const res = await fetch(`${getApiBaseUrl()}/api/system/open-url`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
  } catch (err) {
    console.warn('[openExternalUrl] fetch failed, trying window.open:', err);
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}

const GAME_FILTERS = [
  { id: 'all',     label: 'Tous',        icon: 'globe', color: 'var(--text-muted)', activeBg: '#404040', activeBorder: '#52525b88', activeColor: '#ffffff', versionLabel: '' },
  { id: 'se',     label: 'Skyrim SE',   icon: 'mountain', color: 'var(--accent-text)', activeBg: '#1a1a1a', activeBorder: '#0ea5e988', activeColor: '#38bdf8', versionLabel: '1.5.97' },
  { id: 'ae',     label: 'Skyrim AE',   icon: 'crown', color: 'var(--warning-soft)', activeBg: '#181818', activeBorder: '#f59e0b88', activeColor: '#f59e0b', versionLabel: '1.6.x' },
  { id: 'ae17',   label: 'Skyrim 1.7',  icon: 'new', color: 'var(--success-soft)', activeBg: '#1a1a1a', activeBorder: '#10b98188', activeColor: '#4ade80', versionLabel: '1.7.x' },
  { id: 'vr',     label: 'Skyrim VR',   icon: 'vr', color: 'var(--accent-text)', activeBg: '#181818', activeBorder: '#7c3aed88', activeColor: '#0ea5e9', versionLabel: '1.4.x' },
  { id: 'enderal', label: 'Enderal',    icon: 'spark', color: 'var(--warning-soft)', activeBg: '#181818', activeBorder: '#fb923c88', activeColor: '#f59e0b', versionLabel: '' },
  { id: 'other',  label: 'Autres jeux', icon: 'game', color: 'var(--text-muted)', activeBg: '#1e1e1e', activeBorder: '#4b556388', activeColor: '#dddddd', versionLabel: '' },
] as const;

/** Boutons affichés : tous les filtres sauf « other » (remplacé par une picklist). */
const BUTTON_FILTERS = GAME_FILTERS.filter((f) => f.id !== 'other');
const OTHER_FILTER = GAME_FILTERS.find((f) => f.id === 'other')!;
const DEFAULT_FILTER = 'ae' as const;
const ALL_OTHERS = '*';

const KNOWN_GAME_NAMES: Record<string, string> = {
  fallout4: 'Fallout 4', fallout3: 'Fallout 3', falloutnewvegas: 'Fallout: New Vegas', fallout4vr: 'Fallout 4 VR',
  oblivion: 'Oblivion', oblivionremastered: 'Oblivion Remastered', morrowind: 'Morrowind', starfield: 'Starfield',
  skyrim: 'Skyrim LE', skyrimle: 'Skyrim LE', skyrimspecialedition: 'Skyrim Special Edition', skyrimse: 'Skyrim Special Edition', skyrimvr: 'Skyrim VR', enderal: 'Enderal', cyberpunk2077: 'Cyberpunk 2077', witcher3: 'The Witcher 3',
  baldursgate3: "Baldur's Gate 3", dragonage: 'Dragon Age', dragonageorigins: 'Dragon Age: Origins',
  dragonage2: 'Dragon Age 2', dragonageinquisition: 'Dragon Age: Inquisition', kingdomcomedeliverance: 'Kingdom Come: Deliverance',
  stardewvalley: 'Stardew Valley', dragonsdogma: "Dragon's Dogma", dragonsdogma2: "Dragon's Dogma 2",
  darksouls: 'Dark Souls', eldenring: 'Elden Ring', mountandblade2bannerlord: 'Mount & Blade II: Bannerlord',
  vtmb: 'Vampire: The Masquerade – Bloodlines', nomanssky: "No Man's Sky", sevendaystodie: '7 Days to Die',
  nierautomata: 'NieR: Automata', dishonored: 'Dishonored', enderalspecialedition: 'Enderal SE', duneawakening: 'Dune: Awakening',
};

/** Clé de regroupement d'un jeu (insensible à la casse, espaces et tirets). */
function gameKey(game: string | undefined): string {
  return (game || '').toLowerCase().replace(/[\s_:'-]/g, '') || 'unknown';
}

/** Nom lisible d'un jeu : table connue, sinon découpage camelCase du nom brut. */
function prettyGameName(game: string | undefined): string {
  const known = KNOWN_GAME_NAMES[gameKey(game)];
  if (known) return known;
  const raw = (game || '').trim();
  if (!raw) return '?';
  return raw.replace(/([a-z])([A-Z0-9])/g, '$1 $2').replace(/[_-]+/g, ' ').replace(/^./, (c) => c.toUpperCase());
}

type GameFilterId = (typeof GAME_FILTERS)[number]['id'];

/** Version affichée : exacte (manifeste) si connue, sinon estimation marquée « ~ » (tags / description). */
function versionBadge(m: GalleryModlist, bd: { id: string; versionLabel: string }): { text: string; exact: boolean } {
  if (m.gameVersion) return { text: m.gameVersion, exact: true };
  const estimated = bd.id === 'se' || bd.id === 'ae' || bd.id === 'vr';
  return { text: bd.versionLabel ? (estimated ? `~${bd.versionLabel}` : bd.versionLabel) : '', exact: false };
}

function classifyModlist(m: GalleryModlist): GameFilterId {
  // Version exacte lue dans le manifeste : fait autorité (1.7+ = branche « 1.7.x »)
  if (m.gameVersion && /^1\.([7-9]|\d{2,})\./.test(m.gameVersion) && (m.game || '').toLowerCase().startsWith('skyrim') && !/vr/i.test(m.game || '')) return 'ae17';
  // Estimation : tags explicites 1.7 (sans version exacte connue)
  if (!m.gameVersion && (m.game || '').toLowerCase().startsWith('skyrim') && !/vr/i.test(m.game || '') &&
    (m.tags || []).some((tg) => /^1\.7(\.|$)/.test(tg.trim()))) return 'ae17';
  // Use server-computed field when available (most reliable)
  const sv = (m as any).skyrimVersion as string | undefined;
  if (sv === 'vr') return 'vr';
  if (sv === 'ae') return 'ae';
  if (sv === 'se') return 'se';
  if (sv === 'other') {
    // Further split 'other': Enderal gets its own bucket
    const game = (m.game || '').toLowerCase().replace(/[\s_-]/g, '');
    if (game.includes('enderal')) return 'enderal';
    return 'other';
  }
  // Fallback client-side heuristic (no skyrimVersion from server)
  const game = (m.game || '').toLowerCase().replace(/[\s_-]/g, '');
  if (game.includes('enderal')) return 'enderal';
  if (game.startsWith('skyrimvr')) return 'vr';
  if (!game.startsWith('skyrim') && game !== 'skyrim') return 'other';
  if (game === 'skyrimanniversaryedition' || game === 'skyrimae') return 'ae';
  const tags = (m.tags || []).map((t) => t.toLowerCase().trim().replace(/\s+/g, ''));
  const AE_TAGS = ['ae','1.6','1.6.x','nextgen','nextgenupdate','post-aeupdate','postaeupdate','anniversaryedition','creationclub','anniversaryedition'];
  const SE_TAGS = ['1.5','1.5.97','1.5.x','se'];
  if (tags.some((t) => AE_TAGS.includes(t)) && !tags.some((t) => SE_TAGS.includes(t))) return 'ae';
  if (tags.some((t) => SE_TAGS.includes(t))) return 'se';
  const rawDesc = (m.description || '').replace(/<[^>]*>/g, '').trim();
  const txt = ((m.title || '') + ' ' + rawDesc).slice(0, 1000).toLowerCase();
  if (/\b1\.6\.\d/.test(txt) || /next[\s-]?gen update/.test(txt) || /anniversary edition/.test(txt)) return 'ae';
  if (/\b1\.5\.97\b/.test(txt)) return 'se';
  return 'se';
}

// ── Tags : seuls les plus utilisés sont proposés (regroupement des variantes) ──
const TAG_GROUPS: { label: string; test: (tags: Set<string>, m: GalleryModlist) => boolean }[] = [
  { label: 'NSFW',          test: (t, m) => !!m.nsfw || t.has('nsfw') || t.has('adult') || t.has('18+') },
  { label: 'Never Nude',    test: (t) => t.has('nevernude') || t.has('never nude') },
  { label: 'Lightweight',   test: (t) => t.has('lightweight') || t.has('light') },
  { label: 'Performance',   test: (t) => t.has('performance') || t.has('stability') },
  { label: 'Vanilla+',      test: (t) => t.has('vanilla+') || t.has('vanilla plus') || t.has('vanilla') },
  { label: 'Overhaul',      test: (t) => t.has('total overhaul') || t.has('overhaul') },
  { label: 'Survival',      test: (t) => t.has('survival') },
  { label: 'Hardcore',      test: (t) => t.has('hardcore') },
  { label: 'Combat',        test: (t) => t.has('combat overhaul') || t.has('combat') || t.has('mco') || t.has('bfco') },
  { label: 'Visuals',       test: (t) => t.has('visuals') || t.has('graphics') || t.has('graphic focused') },
  { label: 'Immersive',     test: (t) => t.has('immersive') || t.has('immersion') || t.has('roleplay') },
  { label: 'Lore-Friendly', test: (t) => t.has('lore-friendly') },
  { label: 'Quests',        test: (t) => t.has('new quests') || t.has('quest mods') },
  { label: 'Steam Deck',    test: (t) => t.has('steam deck') },
];
const tagSet = (m: GalleryModlist) => new Set((m.tags || []).map((tg) => tg.trim().toLowerCase()));
const matchesTagGroup = (m: GalleryModlist, label: string) => !!TAG_GROUPS.find((g) => g.label === label)?.test(tagSet(m), m);

// ── External link button (calls server to open in system browser) ───────────
const ExtLink: React.FC<{ url: string; label: string; bg: string; color: string; border: string }> = ({ url, label, bg, color, border }) => (
  <button
    type="button"
    onClick={() => openExternalUrl(url)}
    style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 8,
      fontSize: 'calc(12px * var(--text-scale))', fontWeight: 500, background: bg, color, border: `1px solid ${border}`,
      cursor: 'pointer' }}
  >
    {label}
  </button>
);

const DetailModal: React.FC<{
  modlist: GalleryModlist;
  onClose: () => void;
  onInstall: (modlist: GalleryModlist) => void;
  /** Carte d'où la fenêtre grandit et où elle se replie. */
  origin: HTMLElement | null;
}> = ({ modlist, onClose, onInstall, origin }) => {
  const { panel, close } = useGrowFrom(origin, onClose);
  useEscapeKey(close);
  const { t, language } = useI18n();
  const formatBytes = (b: number) => fmtBytes(b, language, 'gb');
  const bucket = classifyModlist(modlist);
  const bd = GAME_FILTERS.find((f) => f.id === bucket)!;
  const dl = modlist.download_metadata;

  const previewImages: string[] = [];
  if (modlist.links?.image) previewImages.push(modlist.links.image);
  const galleryField = (modlist.links as any)?.gallery;
  if (Array.isArray(galleryField)) previewImages.push(...galleryField);
  else if (typeof galleryField === 'string' && galleryField) previewImages.push(galleryField);

  const [imgIdx, setImgIdx] = useState(0);

  const websiteUrl = modlist.links?.websiteURL?.trim() || '';
  const readmeUrl  = modlist.links?.readme || '';
  const discordUrl = modlist.links?.discordURL || '';

  // Sanitize description: strip HTML, discard API error messages
  const rawDescription = (() => {
    const d = (modlist.description || '').replace(/<[^>]*>/g, '').trim();
    // Discard known API error patterns returned upstream (e.g. Wabbajack/Nexus)
    const errorPatterns = [
      /QUERY LENGTH LIMIT EXCEEDED/i,
      /MAX ALLOWED QUERY/i,
      /^error[:\s]/i,
      /^exception[:\s]/i,
      /^undefined$/i,
      /^null$/i,
    ];
    if (!d || errorPatterns.some((re) => re.test(d))) return '';
    return d;
  })();
  const { translated: descTranslated, loading: descLoading } = useTranslated(rawDescription, language);
  const description = descTranslated || (rawDescription ? rawDescription : t.gallery.noDescription);

  return (
    <div
      role="dialog" aria-modal="true" aria-label={modlist.title}
      onClick={(e) => { if (e.target === e.currentTarget) close(); }}
      style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div data-voile aria-hidden="true" className="fx-voile" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />
      <div ref={panel} style={{ position: 'relative', transformOrigin: '0 0', background: 'var(--surface)', width: '100%', maxWidth: 680, maxHeight: '92vh',
        border: '1px solid var(--border-strong)', borderRadius: 16, display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 24px 70px rgba(0,0,0,0.6)' }}>
        <div data-tint aria-hidden="true" style={{ position: 'absolute', inset: 0, background: 'var(--accent-fill)', opacity: 0, pointerEvents: 'none', zIndex: 2 }} />

        {/* Header */}
        <div style={{ padding: '16px 20px', background: 'var(--surface)', borderBottom: '1px solid var(--border)',
          order: 0, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexShrink: 0 }}>
          <div style={{ minWidth: 0 }}>
            <h3 style={{ margin: 0, fontSize: 'calc(16px * var(--text-scale))', fontWeight: 700, color: 'var(--text-strong)', overflowWrap: 'anywhere' }}>{modlist.title}</h3>
            <p style={{ margin: '4px 0 0', fontSize: 'calc(11px * var(--text-scale))', color: 'var(--text-muted)', overflowWrap: 'anywhere' }}>
              {modlist.author && <>{t.gallery.byAuthor}{' '}
              <span style={{ color: 'var(--accent-text)', fontWeight: 600 }}>{modlist.author}</span>{' · '}</>}
              {modlist.version && <><span style={{ fontFamily: 'monospace' }}>v{modlist.version}</span>{' · '}</>}
              <span style={{ color: bd.color }}><Icon n={bd.icon} /> {filterLabel(bd.id, bd.label, language)}{versionBadge(modlist, bd).text ? ` ${versionBadge(modlist, bd).text}` : ''}</span>
            </p>
          </div>
          <button autoFocus type="button" onClick={close} aria-label={t.gallery.detailClose} title={t.gallery.detailClose}
            className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-[var(--control)] hover:bg-[var(--control-hover)] text-[var(--text-muted)] hover:text-[var(--text-strong)] cursor-pointer">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M3 3l8 8M11 3l-8 8" /></svg>
          </button>
        </div>

        {/* Scrollable body */}
        <div style={{ flex: 1, overflowY: 'auto' }}>

          {/* Preview image */}
          {previewImages.length > 0 && (
            <div style={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', maxHeight: '40vh', background: 'var(--surface)', overflow: 'hidden', flexShrink: 0 }}>
              <img src={previewImages[imgIdx]} alt={`${modlist.title} — ${(GALLERY_UI[language] ?? GALLERY_UI.fr).preview}`}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }} />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(26,26,32,0.5) 0%, transparent 60%)', pointerEvents: 'none' }} />
              {previewImages.length > 1 && (
                <>
                  {(['left', 'right'] as const).map((side) => (
                    <button key={side} type="button"
                      onClick={() => setImgIdx((i) => side === 'left' ? (i - 1 + previewImages.length) % previewImages.length : (i + 1) % previewImages.length)}
                      style={{ position: 'absolute', [side]: 8, top: '50%', transform: 'translateY(-50%)', width: 32, height: 32,
                        borderRadius: '50%', background: 'rgba(0,0,0,0.65)', border: 'none', color: 'var(--text-strong)', cursor: 'pointer', fontSize: 20,
                        display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {side === 'left' ? '‹' : '›'}
                    </button>
                  ))}
                  <div style={{ position: 'absolute', bottom: 8, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 5 }}>
                    {previewImages.map((_, i) => (
                      <button key={i} type="button" onClick={() => setImgIdx(i)}
                        style={{ width: 6, height: 6, borderRadius: '50%', border: 'none', cursor: 'pointer', padding: 0,
                          background: i === imgIdx ? '#38bdf8' : 'rgba(255,255,255,0.3)' }} />
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Description */}
            <p style={{ margin: 0, fontSize: 'calc(15px * var(--text-scale))', color: !rawDescription ? '#707070' : '#dddddd', lineHeight: 1.6, fontStyle: !rawDescription ? 'italic' : 'normal', position: 'relative', overflowWrap: 'anywhere' }}>
              {description}
              {descLoading && (
                <span style={{ marginLeft: 8, display: 'inline-block', width: 10, height: 10, borderRadius: '50%', border: '2px solid #38bdf8', borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite', verticalAlign: 'middle' }} />
              )}
            </p>

            {/* Tags */}
            {modlist.tags && modlist.tags.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {modlist.tags.map((tag) => (
                  <span key={tag} title={tag} style={{
                    maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    fontSize: 'calc(10px * var(--text-scale))', padding: '2px 8px', borderRadius: 12,
                    background: tag.toLowerCase().includes('anniversary') ? 'rgba(245,158,11,0.08)' : '#222222',
                    color: tag.toLowerCase().includes('anniversary') ? '#f59e0b' : '#aaaaaa',
                    border: `1px solid ${tag.toLowerCase().includes('anniversary') ? 'rgba(245,158,11,0.3)' : '#303030'}`,
                  }}>{tag}</span>
                ))}
              </div>
            )}

            {/* Stats grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
              {([
                [t.gallery.statDl,        dl?.SizeOfArchives ? formatBytes(dl.SizeOfArchives) : '—', '#38bdf8'],
                [t.gallery.statInstalled, dl?.SizeOfInstalledFiles ? formatBytes(dl.SizeOfInstalledFiles) : '—', '#4ade80'],
                [t.gallery.statArchives,  dl?.NumberOfArchives ? fmtNum(dl.NumberOfArchives, language) : '—', '#dddddd'],
                [t.gallery.statGame,      modlist.game ? prettyGameName(modlist.game) : '—', '#aaaaaa'],
              ] as [string, string, string][]).map(([label, value, color]) => (
                <div key={label} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 12px', minWidth: 0 }}>
                  <p style={{ margin: '0 0 2px', fontSize: 'calc(10px * var(--text-scale))', color: 'var(--text-muted)', overflowWrap: 'anywhere' }}>{label}</p>
                  <p style={{ margin: 0, fontSize: 'calc(14px * var(--text-scale))', fontWeight: 700, color, overflowWrap: 'anywhere', fontVariantNumeric: 'tabular-nums' }}>{value}</p>
                </div>
              ))}
            </div>

            {/* External links — open via server to bypass WebView restrictions */}
            {(websiteUrl || readmeUrl || discordUrl) && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {websiteUrl && (
                  <ExtLink url={websiteUrl} label={t.gallery.siteOfficiel}
                    bg="rgba(14,165,233,0.1)" color="#38bdf8" border="rgba(14,165,233,0.3)" />
                )}
                {readmeUrl && (
                  <ExtLink url={readmeUrl} label={t.gallery.guideInstall}
                    bg="rgba(14,165,233,0.1)" color="#0ea5e9" border="rgba(14,165,233,0.3)" />
                )}
                {discordUrl && (
                  <ExtLink url={discordUrl} label={t.gallery.discordLink}
                    bg="rgba(3,105,161,0.12)" color="#0ea5e9" border="rgba(3,105,161,0.35)" />
                )}
              </div>
            )}
          </div>
        </div>

        <div style={{ padding: '12px 20px', background: 'var(--surface)', borderTop: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8, flexShrink: 0 }}>
          {modlist.links?.download && (
            <button type="button" onClick={() => { onClose(); onInstall(modlist); }}
              style={{ padding: '7px 20px', borderRadius: 8, background: '#0369a1', border: 'none', color: '#ffffff', fontSize: 'calc(12px * var(--text-scale))', fontWeight: 700, cursor: 'pointer' }}>
              <Icon n="download" /> {t.gallery.installBtn}
            </button>
          )}
          <button type="button" onClick={close}
            style={{ padding: '7px 20px', borderRadius: 8, background: 'var(--control)', border: 'none', color: 'var(--text)', fontSize: 'calc(12px * var(--text-scale))', fontWeight: 500, cursor: 'pointer' }}>
            {t.gallery.detailClose}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Main component ──────────────────────────────────────────────────────────
export const GalleryView: React.FC<GalleryViewProps> = ({ modlists, isLoading, onRefresh, onInstall, search, setSearch }) => {
  const { t, language } = useI18n();
  const formatBytes = (b: number) => fmtBytes(b, language, 'gb');
  const shellUi = SHELL_UI[useI18n().language] ?? SHELL_UI.fr;
  const game = useDetectedGame();
  const [onlyCompatible, setOnlyCompatible] = useState(false);
  const originRef = useRef<HTMLElement | null>(null);
  const [activeFilter, setActiveFilter]   = useState<GameFilterId>(DEFAULT_FILTER);
  const [otherGame, setOtherGame]         = useState<string>(ALL_OTHERS);
  const [selectedTag, setSelectedTag]     = useState<string>('all');
  const [hideNsfw, setHideNsfwState]      = useState<boolean>(() => localStorage.getItem('mabbajack_gallery_hide_nsfw') === '1');
  const setHideNsfw = (v: boolean) => {
    setHideNsfwState(v); localStorage.setItem('mabbajack_gallery_hide_nsfw', v ? '1' : '0');
    if (v && selectedTag === 'NSFW') setSelectedTag('all');
  };
  type SortKey = 'sizeAsc' | 'sizeDesc' | 'name' | 'updated' | 'newest';
  const [sortBy, setSortByState]          = useState<SortKey>(() => {
    const saved = localStorage.getItem('mabbajack_gallery_sort');
    return saved === 'sizeDesc' || saved === 'name' || saved === 'updated' || saved === 'newest' ? saved : 'sizeAsc';
  });
  const setSortBy = (v: SortKey) => { setSortByState(v); localStorage.setItem('mabbajack_gallery_sort', v); };
  const [detailModlist, setDetailModlist] = useState<GalleryModlist | null>(null);

  const classified = useMemo(() => modlists.map((m) => ({ m, bucket: classifyModlist(m) })), [modlists]);

  const bucketCounts = useMemo(() => {
    const c: Record<GameFilterId, number> = { all: modlists.length, se: 0, ae: 0, ae17: 0, vr: 0, enderal: 0, other: 0 };
    for (const { bucket } of classified) c[bucket]++;
    return c;
  }, [classified, modlists.length]);

  // Jeux hors Skyrim/Enderal : { clé, nom, nombre }, triés par nom
  const otherGames = useMemo(() => {
    const map = new Map<string, { key: string; name: string; count: number }>();
    for (const { m, bucket } of classified) {
      if (bucket !== 'other') continue;
      const key = gameKey(m.game);
      const cur = map.get(key);
      if (cur) cur.count++; else map.set(key, { key, name: prettyGameName(m.game), count: 1 });
    }
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [classified]);

  const availableTags = useMemo(() => {
    const present = new Set<string>();
    for (const { m, bucket } of classified) {
      if (activeFilter === 'all' || bucket === activeFilter) {
        if (activeFilter === 'other' && otherGame !== ALL_OTHERS && gameKey(m.game) !== otherGame) continue;
        if (hideNsfw && matchesTagGroup(m, 'NSFW')) continue;
        const ts = tagSet(m);
        for (const g of TAG_GROUPS) if (g.test(ts, m)) present.add(g.label);
      }
    }
    return TAG_GROUPS.map((g) => g.label).filter((l) => present.has(l));
  }, [classified, activeFilter, otherGame, hideNsfw]);

  const filtered = useMemo(() =>
    classified
      .filter(({ m, bucket }) => {
        if (activeFilter !== 'all' && bucket !== activeFilter) return false;
        if (activeFilter === 'other' && otherGame !== ALL_OTHERS && gameKey(m.game) !== otherGame) return false;
        if (hideNsfw && matchesTagGroup(m, 'NSFW')) return false;
        if (onlyCompatible && !((m as any).skyrimVersion === game.edition?.toLowerCase())) return false;
        if (selectedTag !== 'all' && !matchesTagGroup(m, selectedTag)) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          if (!m.title.toLowerCase().includes(q) && !m.author.toLowerCase().includes(q) &&
            !(m.description || '').toLowerCase().includes(q) && !m.tags?.some((tg) => tg.toLowerCase().includes(q))) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'sizeAsc' || sortBy === 'sizeDesc') {
          const sa = a.m.download_metadata?.SizeOfArchives || 0;
          const sb = b.m.download_metadata?.SizeOfArchives || 0;
          if (!sa !== !sb) return sa ? -1 : 1; // taille inconnue toujours en fin de liste
          const diff = sortBy === 'sizeAsc' ? sa - sb : sb - sa;
          return diff || a.m.title.localeCompare(b.m.title);
        }
        if (sortBy === 'updated') return (b.m.dateUpdated || '').localeCompare(a.m.dateUpdated || '');
        if (sortBy === 'newest') return (b.m.dateCreated || '').localeCompare(a.m.dateCreated || '');
        return a.m.title.localeCompare(b.m.title);
      }),
    [classified, activeFilter, otherGame, selectedTag, hideNsfw, search, sortBy, onlyCompatible, game.edition]
  );

  return (
    <div className="flex-1 min-w-0 flex flex-col h-full overflow-hidden bg-[var(--surface)]">

      {/* ── Filter bar ─────────────────────────────────── */}
      <div className="bg-[var(--surface)] border-b border-[var(--border)] flex-shrink-0">

        {/* Row 1 — Title + Search */}
        <div className="px-4 pt-3.5 pb-2 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-title font-bold text-[var(--text-strong)] flex items-center gap-2">
              <span className="truncate">{t.gallery.title}</span>
              <span className="text-caption font-mono px-1.5 py-0.5 rounded-full bg-[var(--surface-raised)] text-[var(--accent-text)] border border-[var(--border)] shrink-0 tabular-nums">{fmtNum(filtered.length, language)}</span>
            </h2>
            <p className="text-body text-[var(--text-muted)] truncate">{t.gallery.subtitle}</p>
          </div>
          <div className="hidden">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-meta text-[var(--text-muted)]"><Icon n="search" /></span>
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t.gallery.searchPlaceholder}
              className="w-full h-8 pl-7 pr-7 bg-[var(--surface-raised)] border border-[var(--border-strong)] rounded-md text-body text-[var(--text-strong)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--focus-ring)]" />
            {search && <button type="button" onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-strong)] text-body cursor-pointer"><Icon n="cross" /></button>}
          </div>
        </div>

        {/* Row 2 — Game filter buttons */}
        <div className="px-4 pb-2 flex flex-wrap items-center gap-2">
          <span className="text-caption text-[var(--text-muted)] uppercase font-bold tracking-wider flex-shrink-0">{t.gallery.filterLabel}</span>
          {BUTTON_FILTERS.map((f) => {
            const isActive = activeFilter === f.id;
            return (
              <button key={f.id} type="button" onClick={() => { setActiveFilter(f.id); setSelectedTag('all'); }} aria-pressed={isActive}
                className={`sc-selectable flex items-center gap-1.5 px-2.5 h-[30px] rounded-full text-body font-semibold whitespace-nowrap flex-shrink-0 bg-[var(--bg-sunken)] ${isActive ? 'is-selected' : ''}`}
                style={{ color: isActive ? f.activeColor : '#707070' }}>
                <span><Icon n={f.icon} /></span>
                <span>{filterLabel(f.id, f.label, language)}</span>
                {f.versionLabel && <span className="hidden min-[1600px]:inline text-caption font-mono px-1 rounded font-bold opacity-80" style={isActive ? { color: f.color } : { color: 'var(--text-subtle)' }}>{f.versionLabel}</span>}
                <span className="px-1.5 py-px rounded-full text-caption font-bold" style={isActive ? { background: f.color + '22', color: f.color } : { background: 'var(--control)', color: 'var(--text-muted)' }}><span className="tabular-nums">{fmtNum(bucketCounts[f.id] ?? 0, language)}</span></span>
              </button>
            );
          })}

          {(game.edition === 'SE' || game.edition === 'AE') && (
            <button type="button" aria-pressed={onlyCompatible} onClick={() => { setOnlyCompatible(!onlyCompatible); if (!onlyCompatible) setActiveFilter('all'); }}
              className={`sc-selectable h-[30px] px-3 rounded-full text-body font-semibold whitespace-nowrap flex-shrink-0 bg-[var(--control)] text-[var(--text)] ${onlyCompatible ? 'is-selected' : ''}`}><Icon n="check" /> {shellUi.compatible}</button>
          )}

          {/* Autres jeux : picklist */}
          {otherGames.length > 0 && (() => {
            const isActive = activeFilter === 'other';
            return (
              <Select
                id="gallery-other-games"
                label={filterLabel('other', OTHER_FILTER.label, language)}
                value={isActive ? otherGame : ''}
                placeholder={`${filterLabel('other', OTHER_FILTER.label, language)} (${fmtNum(bucketCounts.other, language)})`}
                onChange={(v) => { setActiveFilter('other'); setOtherGame(v); setSelectedTag('all'); }}
                options={[{ value: ALL_OTHERS, label: `${(GALLERY_UI[language] ?? GALLERY_UI.fr).allOthers} (${fmtNum(bucketCounts.other, language)})` },
                  ...otherGames.map((g) => ({ value: g.key, label: `${g.name} (${fmtNum(g.count, language)})` }))]}
                className={`sc-selectable w-[210px] flex-shrink ${isActive ? 'is-selected' : ''}`}
              />
            );
          })()}
        </div>

        {/* Row 3 — Tag bar with arrows + Sort */}
        <div className="px-4 pb-3 flex items-center gap-2 border-t border-[var(--border)] pt-2">
          <button type="button" id="gallery-hide-nsfw" aria-pressed={hideNsfw} onClick={() => setHideNsfw(!hideNsfw)}
            className={`sc-selectable flex-shrink-0 px-2.5 py-1 rounded-md text-body font-semibold whitespace-nowrap bg-[var(--bg-sunken)] ${hideNsfw ? 'is-selected' : ''}`}
            style={{ color: hideNsfw ? '#fecaca' : '#707070' }}>
            {hideNsfw && <><Icon n="ban" />{' '}</>}{(GALLERY_UI[language] ?? GALLERY_UI.fr).hideNsfw}
          </button>
          <ButtonPanel active={selectedTag !== 'all'} label={<>{shellUi.filters}{selectedTag !== 'all' ? ` · ${selectedTag}` : ''}</>}>
            {['all', ...availableTags].map((tag) => (
              <button key={tag} type="button" onClick={() => setSelectedTag(tag)} aria-pressed={selectedTag === tag}
                className={`sc-selectable h-7 px-3 rounded-full text-body whitespace-nowrap bg-[var(--control)] text-[var(--text)] ${selectedTag === tag ? 'is-selected' : ''}`}>
                {tag === 'all' ? t.gallery.allGames : tag}
              </button>
            ))}
          </ButtonPanel>
          <div className="flex-1" />
          <div className="flex items-center gap-1.5 flex-shrink-0 ml-1">
            <Select value={sortBy} onChange={(v) => setSortBy(v as SortKey)} label={t.gallery.sortBy}
              options={[{ value: 'sizeAsc', label: t.gallery.sortSizeAsc }, { value: 'sizeDesc', label: t.gallery.sortSizeDesc },
                { value: 'name', label: t.gallery.sortName }, { value: 'updated', label: t.gallery.sortUpdated }, { value: 'newest', label: shellUi.newest }]} />
            <button type="button" onClick={onRefresh} title={(COMMON_UI[language] ?? COMMON_UI.fr).refresh}
              className="h-7 w-7 flex items-center justify-center rounded bg-[var(--surface-raised)] hover:bg-[var(--control)] border border-[var(--border-strong)] text-[var(--text-muted)] hover:text-[var(--text-strong)] text-body cursor-pointer"><Icon n="refresh" /></button>
          </div>
        </div>
      </div>

      {/* ── Content grid ─────────────────────────────── */}
      <div className="flex-1 min-h-0 flex">
      <div className="flex-1 min-w-0 overflow-y-auto p-4">
        {isLoading ? (
          <SkeletonCards label={t.gallery.loadingModlists} />
        ) : filtered.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center gap-4 text-[var(--text-muted)] py-16">
            <span className="text-5xl"><Icon n="box" /></span>
            <p className="text-body-lg font-medium text-[var(--text)] text-center [overflow-wrap:anywhere]">{t.gallery.noModlistsFound}</p>
            {modlists.length > 0 && (
              <button type="button" onClick={() => { setSearch(''); setActiveFilter('all'); setOtherGame(ALL_OTHERS); setSelectedTag('all'); }}
                className="px-3 py-1.5 rounded-md bg-[var(--control)] text-[var(--text)] hover:bg-[var(--control-hover)] hover:text-[var(--text-strong)] border border-[var(--border-strong)] text-body font-medium cursor-pointer transition-colors">
                {t.gallery.retryBtn}
              </button>
            )}
          </div>
        ) : (
          <div className="fx-pret fx-focus grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(230px, 100%), 1fr))' }}>
            {filtered.map(({ m: modlist }) => {
              const instSize = modlist.download_metadata?.SizeOfInstalledFiles || 0;
              return (
                <button type="button" key={(modlist.links as any)?.machineURL || modlist.title}
                  aria-haspopup="dialog" title={modlist.title}
                  onClick={(e) => { originRef.current = e.currentTarget; setDetailModlist(modlist); }}
                  style={{ visibility: detailModlist === modlist ? 'hidden' : undefined }}
                  className="block min-w-0 text-left rounded-xl overflow-hidden bg-[var(--surface-raised)] border border-[var(--border)] cursor-pointer">
                  <span className="block w-full aspect-video bg-[var(--control)]">
                    {modlist.links?.image && (
                      <img src={modlist.links.image} alt="" className="w-full h-full object-cover" loading="lazy"
                        onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }} />
                    )}
                  </span>
                  <span className="block px-3 pt-2.5 text-title font-bold text-[var(--text-strong)] truncate">{modlist.title}</span>
                  <span className="block px-3 pb-2.5 text-meta text-[var(--text-muted)] truncate tabular-nums">{instSize > 0 ? `${formatBytes(instSize)} · ${t.gallery.statInstalled}` : modlist.author}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Détail : fenêtre née de la carte ── */}
      {detailModlist && (
        <DetailModal
          key={detailModlist.title}
          origin={originRef.current}
          onInstall={onInstall}
          modlist={detailModlist}
          onClose={() => { setDetailModlist(null); const o = originRef.current; setTimeout(() => o?.focus({ preventScroll: true }), 0); }}
        />
      )}
      </div>
    </div>
  );
};

export default GalleryView;
