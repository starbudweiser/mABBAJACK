/** Apparence (auto/sombre/clair) et taille des textes, mémorisées sur ce Mac. */
import { useEffect, useState } from 'react';

export type Theme = 'auto' | 'dark' | 'light';
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };

/** grain-mat (sHADEX) : texture de bruit calculée une fois, répétée par fx.css en sombre. */
let grainDone = false;
function installGrain() {
  if (grainDone) return;
  grainDone = true;
  const c = document.createElement('canvas');
  c.width = c.height = 180;
  const g = c.getContext('2d');
  if (!g) return;
  const img = g.createImageData(180, 180);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random();
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v > 0.5 ? 255 : 0;
    img.data[i + 3] = Math.round(Math.abs(v - 0.5) * 2 * 9);
  }
  g.putImageData(img, 0, 0);
  document.documentElement.style.setProperty('--fx-grain', `url(${c.toDataURL('image/png')})`);
}

export function useLook() {
  useEffect(installGrain, []);
  const [theme, setTheme] = useState<Theme>(() => { const t = read('mabbajack_theme'); return t === 'light' || t === 'auto' ? t : 'dark'; });
  const [big, setBig] = useState(() => read('mabbajack_big_text') === '1');
  useEffect(() => {
    const m = window.matchMedia('(prefers-color-scheme: light)');
    const apply = () => {
      const light = theme === 'light' || (theme === 'auto' && m.matches);
      document.documentElement.dataset.theme = light ? 'light' : 'dark';
      document.documentElement.classList.toggle('dark', !light);
    };
    apply();
    try { localStorage.setItem('mabbajack_theme', theme); } catch { /* stockage indisponible */ }
    m.addEventListener('change', apply);
    return () => m.removeEventListener('change', apply);
  }, [theme]);
  useEffect(() => {
    document.documentElement.style.setProperty('--text-scale', big ? '1.3' : '1.1');
    try { localStorage.setItem('mabbajack_big_text', big ? '1' : '0'); } catch { /* */ }
  }, [big]);
  return { theme, setTheme, big, setBig };
}
