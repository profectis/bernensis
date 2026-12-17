// Einstellungen des Browsers (nicht Teil des Spielstands): Grösse der Oberfläche, ob Wege
// automatisch entstehen, wie gross die Minikarte ist und wie laut die Musik spielt. Gespeichert in localStorage unter 'bernensis.einstellungen'.

const KEY = 'bernensis.einstellungen';

export const UI_SCALES = ['auto', 1, 1.25, 1.5, 2];
export const PATH_MODES = ['auto', 'manuell'];
export const MINIMAP_SIZES = ['normal', 'klein', 'aus'];
export const MINIMAP_PX = { normal: 180, klein: 110 }; // Breite in CSS-Pixeln (vor der UI-Grösse)

import { MUSIC } from '../data/music.js';
import { device } from '../ui/device.js';

/** Grösse der Oberfläche bei „auto" auf dem Handy (kurze Fensterseite unter 500 px). */
export const PHONE_UI = 0.85;

export const MUSIC_LEVELS = MUSIC.levels;

const DEFAULTS = { ui: 'auto', paths: 'auto', minimap: 'normal', music: MUSIC.defaultLevel };

export function loadSettings() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return {
      ui: UI_SCALES.includes(s.ui) ? s.ui : DEFAULTS.ui,
      paths: PATH_MODES.includes(s.paths) ? s.paths : DEFAULTS.paths,
      minimap: MINIMAP_SIZES.includes(s.minimap) ? s.minimap : DEFAULTS.minimap,
      music: MUSIC_LEVELS.includes(s.music) ? s.music : DEFAULTS.music,
    };
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveSettings(s) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // ohne Speicher gelten die Einstellungen nur bis zum Neuladen
  }
}

/** Die geltenden Einstellungen (lebendes Objekt; nach Änderungen saveSettings(settings)). */
export const settings = loadSettings();

/** Tatsächlicher Faktor: „auto" richtet sich nach der Fensterbreite (grosse Bildschirme grösser, Handys kleiner). */
export function uiScale(s) {
  if (s.ui !== 'auto') return s.ui;
  if (device.phone) return PHONE_UI; // Handy quer: etwas kleiner, damit Karte bleibt
  const w = window.innerWidth;
  return w >= 3000 ? 2 : w >= 2300 ? 1.5 : w >= 1800 ? 1.25 : 1;
}
