import React from 'react';

/** Icônes vectorielles colorées (aucun emoji : ce sont des images). Grille 24, trait 1,8. */
const BLUE = 'var(--accent-text)', AMBER = 'var(--warning)', GREEN = 'var(--success)', RED = 'var(--danger)', GREY = 'var(--text-muted)', VIOLET = '#9d86e9';
const I: Record<string, [string, string]> = {
  alert: [AMBER, 'M12 4L2.5 20h19zM12 10v4M12 17.5v.5'],
  check: [GREEN, 'M5 13l4 4L19 7'],
  cross: [RED, 'M6 6l12 12M18 6L6 18'],
  info: [BLUE, 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 11v6M12 7v.5'],
  refresh: [BLUE, 'M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5'],
  game: [VIOLET, 'M7 8h10a5 5 0 0 1 5 5a3.5 3.5 0 0 1-6 2.5H8A3.5 3.5 0 0 1 2 13a5 5 0 0 1 5-5M7 11v3M5.5 12.5h3M16 11.5v.5M18 13.5v.5'],
  download: [BLUE, 'M12 4v11M7 11l5 5l5-5M5 20h14'],
  folder: [AMBER, 'M3 6h6l2 2h10v11H3z'],
  file: [BLUE, 'M6 3h8l5 5v13H6zM14 3v5h5M9 13h6M9 17h6'],
  search: [BLUE, 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M16.5 16.5L21 21'],
  clipboard: [GREY, 'M9 4h6v3H9zM9 5H6v16h12V5h-3'],
  box: [AMBER, 'M3 8l9-5l9 5v8l-9 5l-9-5zM3 8l9 5l9-5M12 13v8'],
  bolt: [AMBER, 'M13 3L5 14h6l-1 7l8-11h-6z'],
  save: [BLUE, 'M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6'],
  rocket: [GREEN, 'M14 4c3-1 5-1 6 0c1 1 1 3 0 6l-7 7l-6-6zM7 11l-3 1l-1 3l4 0M13 17l-1 3l-3 1v-4M15.5 8.5v.5'],
  wrench: [GREY, 'M14.5 5a5 5 0 0 0-5.5 6.5L3 17.5L6.5 21l6-6A5 5 0 0 0 19 9.500l-3 3l-4-4z'],
  pause: [AMBER, 'M8 5v14M16 5v14'],
  apple: [GREY, 'M4 5h16v11H4zM2 20h20'],
  star: [AMBER, 'M12 3l2.7 5.6l6.1.9l-4.4 4.3l1 6.100l-5.4-2.9l-5.4 2.9l1-6.100L3.2 9.500l6.1-.9z'],
  clock: [GREY, 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7v5l3 2'],
  link: [BLUE, 'M10 14a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 6 6l1-1'],
  sliders: [BLUE, 'M4 7h10M18 7h2M4 17h2M10 17h10M16 4v6M8 14v6'],
  gear: [GREY, 'M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2'],
  globe: [BLUE, 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M3 12h18M12 3c3 3 3 15 0 18c-3-3-3-15 0-18'],
  mountain: [BLUE, 'M3 19l7-12l4 7l2-3l5 8z'],
  crown: [AMBER, 'M4 18h16M4 18L3 8l5 4l4-7l4 7l5-4l-1 10'],
  new: [GREEN, 'M12 3l2 4l4-1l-1 4l4 2l-4 2l1 4l-4-1l-2 4l-2-4l-4 1l1-4l-4-2l4-2l-1-4l4 1z'],
  vr: [VIOLET, 'M3 7h18v10h-5l-2-3h-4l-2 3H3zM7 11v.5M17 11v.5'],
  spark: [AMBER, 'M12 3l2 7l7 2l-7 2l-2 7l-2-7l-7-2l7-2z'],
  ban: [RED, 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M6 6l12 12'],
  shield: [GREEN, 'M12 3l8 3v6c0 5-4 8-8 9c-4-1-8-4-8-9V6z'],
  lock: [GREY, 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3'],
  eye: [GREY, 'M2 12s4-7 10-7s10 7 10 7s-4 7-10 7S2 12 2 12M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6'],
  chat: [VIOLET, 'M4 5h16v11H10l-5 4v-4H4z'],
  book: [BLUE, 'M4 5a3 3 0 0 1 3-1h5v16H7a3 3 0 0 0-3 1zM20 5a3 3 0 0 0-3-1h-5v16h5a3 3 0 0 1 3 1z'],
  bulb: [AMBER, 'M12 3a6 6 0 0 0-3 11v3h6v-3a6 6 0 0 0-3-11M10 21h4'],
};
const ALIAS: Record<string, string> = { '⚠': 'alert', '✓': 'check', '✅': 'check', '✗': 'cross', '❌': 'cross', '✕': 'cross', '⛔': 'ban' };

export const Icon: React.FC<{ n: string; size?: number | string; className?: string }> = ({ n, size = '1.25em', className = '' }) => {
  const [color, d] = I[ALIAS[n] ?? n] ?? I.info;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true" className={`inline-block align-[-0.22em] flex-shrink-0 ${className}`}><path d={d} /></svg>
  );
};

const EMOJI = /[\u{1F000}-\u{1FAFF}\u2300-\u23FF\u2600-\u27BF\u2B00-\u2BFF\u2139]\uFE0F?/gu;
/** Ligne de journal : le symbole de tête devient une icône, les autres emojis disparaissent. */
export function richLine(text: string): React.ReactNode {
  const head = /^(\s*)(⚠|✓|✅|✗|❌|✕|⛔)\uFE0F?\s*/.exec(text);
  const rest = (head ? text.slice(head[0].length) : text).replace(EMOJI, '').replace(/^\s+(?=\S)/, head ? '' : '$&');
  return head ? <>{head[1]}<Icon n={head[2]} /> {rest}</> : rest;
}
