// API Nexus Mods : appels avec nouvelles tentatives, statut Premium, liens de téléchargement.

// ──────────────────────────────────────────────────────────
// Nexus Mods helpers
// ──────────────────────────────────────────────────────────
import { NEXUS_APP_HEADERS } from './version.js';

export const NEXUS_RETRIES = 4;

export async function nexusFetchOnce(endpoint, apiKey) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(`https://api.nexusmods.com${endpoint}`, {
      headers: { apikey: apiKey, ...NEXUS_APP_HEADERS },
      signal: ctrl.signal,
    });
    if (!res.ok) {
      const err = new Error(`Nexus API ${res.status}`);
      err.status = res.status;
      err.retryAfter = Number(res.headers.get('retry-after')) || 0;
      throw err;
    }
    return await res.json();
  } finally { clearTimeout(t); }
}

/** Appel API Nexus ; réessaie sur limite de débit (429), erreur serveur (5xx) ou coupure réseau. */
export async function nexusFetch(endpoint, apiKey) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await nexusFetchOnce(endpoint, apiKey);
    } catch (e) {
      const retryable = !e.status || e.status === 429 || e.status >= 500;
      if (!retryable || attempt >= NEXUS_RETRIES) throw e;
      const wait = e.retryAfter ? e.retryAfter * 1000 : 2000 * 2 ** attempt;
      await new Promise((r) => setTimeout(r, Math.min(wait, 60000)));
    }
  }
}

// Statut Premium par clé : une seule vérification par session au lieu d'une par archive
export const nexusPremiumCache = new Map();
export async function isNexusPremium(apiKey) {
  if (!nexusPremiumCache.has(apiKey)) {
    const validate = await nexusFetch('/v1/users/validate.json', apiKey);
    nexusPremiumCache.set(apiKey, !!validate.is_premium);
  }
  return nexusPremiumCache.get(apiKey);
}

// Nom de jeu Wabbajack → domaine de l'API Nexus. Les « Modding Tools » de Nexus ont pour domaine « site »
// (www.nexusmods.com/site/mods/…) : /v1/games/moddingtools/… répond 404.
const NEXUS_DOMAINS = { moddingtools: 'site' };
export const nexusDomain = (gameName) => {
  const g = String(gameName || '').toLowerCase();
  return NEXUS_DOMAINS[g] || g;
};

/** Nature d'un échec Nexus : 'auth' (clé absente/expirée, 401), 'denied' (403/404 : lien refusé),
 *  'limit' (429), 'server' (5xx), 'network' (coupure, délai dépassé). */
export function nexusErrorKind(err) {
  const s = err?.status;
  if (s === 401) return 'auth';
  if (s === 403 || s === 404) return 'denied';
  if (s === 429) return 'limit';
  if (s >= 500) return 'server';
  return 'network';
}

export async function getNexusDownloadUrl(gameName, modId, fileId, apiKey) {
  gameName = nexusDomain(gameName);
  if (!apiKey || !modId || !fileId) return { url: null, requiresManual: true };
  try {
    if (!(await isNexusPremium(apiKey))) {
      return { url: null, requiresManual: true, isPremium: false, manualUrl: `https://www.nexusmods.com/${gameName}/mods/${modId}?tab=files&file_id=${fileId}` };
    }
    const links = await nexusFetch(`/v1/games/${gameName}/mods/${modId}/files/${fileId}/download_link.json`, apiKey);
    if (Array.isArray(links) && links.length > 0) {
      const cdn = links.find((l) => l.short_name === 'Cloudflare' || l.short_name === 'CDN') || links[0];
      return { url: cdn.URI, requiresManual: false, isPremium: true };
    }
    return { url: null, requiresManual: true, isPremium: true };
  } catch (err) {
    return { url: null, requiresManual: true, error: err.message, errorKind: nexusErrorKind(err) };
  }
}
