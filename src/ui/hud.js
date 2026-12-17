// HUD und Oberflächen-Elemente (DOM). Texte stammen aus src/data/texts.js.

import { armsUrl } from '../render/sprites/arms.js';
import { TEXT } from '../data/texts.js';
import { VERSION } from '../data/version.js';
import { TUTORIAL_TEXT } from '../data/tutorial.js';
import { iconUrls } from '../render/sprites/icons.js';
import { device } from './device.js';

const $ = (id) => document.getElementById(id);
const LOG_KEY = 'bernensis.meldungen';
const LOG_MAX = 40;

export class Hud {
  /**
   * handlers: { onBack, onHelp, onSpeed(i), onMenu, onSave, onLoad, onNew, onTutorial, resourceTooltip(id) → lines }
   */
  constructor({ onBack, onHelp, onSpeed, onMenu, onSave, onLoad, onNew, onTutorial, resourceTooltip }) {
    document.title = TEXT.pageTitle;
    $('hud-title').textContent = TEXT.title;
    $('btn-back').textContent = TEXT.back;
    $('btn-back').title = TEXT.backHint;
    $('btn-help').textContent = TEXT.help;
    $('btn-help').title = TEXT.helpHint;
    $('btn-back').addEventListener('click', onBack);
    $('btn-help').addEventListener('click', onHelp);

    $('help-title').textContent = TEXT.helpTitle;
    this.renderHelp(device.touch);
    // Protokoll der Meldungen (links oben, einklappbar)
    this.log = [];
    this.logUnread = 0;
    try {
      const stored = localStorage.getItem(LOG_KEY);
      this.logOpen = stored === null ? !device.phone : stored !== '0'; // auf dem Handy zuerst zu
    } catch {
      this.logOpen = !device.phone;
    }
    $('log-head').addEventListener('click', () => this.toggleLog());
    this.hoverTooltip($('log-head'), () => [{ text: this.logOpen ? TEXT.logClose : TEXT.logOpen, cls: 'hint' }]);
    this.renderLog();

    $('help-note').textContent = TEXT.version(VERSION);
    $('help-guide').textContent = TEXT.guideLink;
    $('help-tutorial').textContent = TUTORIAL_TEXT.restart;
    $('help-tutorial').addEventListener('click', () => {
      this.toggleHelp(false);
      onTutorial?.();
    });
    $('help-close').textContent = TEXT.close;
    $('help-close').addEventListener('click', () => this.toggleHelp(false));
    $('help').addEventListener('click', (e) => {
      if (e.target === $('help')) this.toggleHelp(false);
    });

    this.tooltip = $('tooltip');

    // Ressourcen
    const icons = iconUrls();
    this.res = {};
    for (const id of ['holz', 'brennholz', 'stein', 'nahrung', 'brot', 'fleisch', 'kaese', 'wolle', 'tuch', 'einwohner', 'einfluss', 'muenzen']) {
      const el = document.createElement('span');
      el.className = 'res';
      el.id = `res-${id}`;
      const img = document.createElement('img');
      img.src = icons[id];
      img.alt = TEXT.resources[id];
      const val = document.createElement('span');
      val.className = 'val';
      el.append(img, val);
      this.hoverTooltip(el, () => resourceTooltip(id));
      $('hud-res').appendChild(el);
      this.res[id] = { el, val };
    }

    // Geschwindigkeit
    this.speedButtons = TEXT.speedLabels.map((label, i) => {
      const b = document.createElement('button');
      b.className = 'btn';
      b.textContent = label;
      b.title = TEXT.speedNames[i];
      b.addEventListener('click', () => onSpeed(i));
      $('hud-speed').appendChild(b);
      return b;
    });

    // Menü
    $('btn-menu').textContent = TEXT.menu;
    $('btn-menu').addEventListener('click', onMenu);
    $('menu-title').textContent = TEXT.menuTitle;
    $('menu-save').textContent = TEXT.save;
    $('menu-load').textContent = TEXT.load;
    $('menu-close').textContent = TEXT.resume;
    $('menu-note').textContent = `${TEXT.autosaveNote} ${TEXT.version(VERSION)}`;
    $('menu-save').addEventListener('click', onSave);
    $('menu-load').addEventListener('click', onLoad);
    $('menu-close').addEventListener('click', () => this.toggleMenu(false));
    $('menu-new').addEventListener('click', () => onNew()); // öffnet den Startbildschirm
    $('menu').addEventListener('click', (e) => {
      if (e.target === $('menu')) this.toggleMenu(false);
    });
  }

  /**
   * Tooltip für ein Oberflächen-Element (lines() wird beim Überfahren ausgewertet).
   * above: über dem Element zeigen, damit es frei bleibt (Bauleiste am unteren Rand).
   */
  hoverTooltip(el, lines, above = false) {
    const show = () => {
      const r = el.getBoundingClientRect();
      const l = lines();
      if (!l) return false; // nichts zu zeigen (z. B. offene Reihe der Bauleiste)
      if (above) this.showTooltipAbove(l, r);
      else this.showTooltip(l, r.left, r.bottom - 8);
      return true;
    };
    el.addEventListener('mouseenter', show);
    el.addEventListener('mouseleave', () => this.hideTooltip());
    // Finger: Tippen zeigt den Tooltip kurz (nicht jeder Browser meldet dabei mouseenter)
    el.addEventListener('pointerup', (e) => {
      if (e.pointerType !== 'mouse' && show()) this.fadeTooltip();
    });
  }

  /** Tooltip nach einer Weile ausblenden (Finger: es gibt kein Wegfahren mit der Maus). */
  fadeTooltip(ms = 3500) {
    clearTimeout(this.tipTimer);
    this.tipTimer = setTimeout(() => this.hideTooltip(), ms);
  }

  /** values: Ressource → Text (fehlt sie, bleibt sie verborgen); low/full: Sets der knappen bzw. vollen. */
  setResources(values, low, full = new Set()) {
    for (const [id, { el, val }] of Object.entries(this.res)) {
      el.hidden = values[id] === undefined;
      val.textContent = values[id] ?? '';
      el.classList.toggle('low', low.has(id));
      el.classList.toggle('full', full.has(id));
    }
  }

  setSpeed(i) {
    this.speedButtons.forEach((b, k) => b.classList.toggle('active', k === i));
  }

  setStage(text) {
    $('hud-stage').textContent = text;
  }

  setDate(text) {
    $('hud-year').textContent = text;
    this.date = text.split(' · ')[0];
  }

  get menuOpen() {
    return !$('menu').hidden;
  }

  toggleMenu(force, status = '') {
    const el = $('menu');
    el.hidden = force === undefined ? !el.hidden : !force;
    $('menu-new').classList.remove('warn');
    $('menu-new').textContent = TEXT.newGame;
    $('menu-status').textContent = status;
  }

  /**
   * Meldung ins Protokoll links oben (cls: 'good' | 'bad' | undefined). Aufgeklappt stehen die
   * letzten Meldungen mit Datum untereinander; eingeklappt zeigt der Kopf, wie viele neu sind, und
   * die neueste erscheint kurz darunter.
   */
  toast(text, cls) {
    this.log.unshift({ text, cls, date: this.date ?? '' });
    if (this.log.length > LOG_MAX) this.log.length = LOG_MAX;
    if (!this.logOpen) this.logUnread++;
    this.renderLog();
    const last = $('log-last');
    if (!this.logOpen) {
      last.textContent = text;
      last.className = `show${cls ? ` ${cls}` : ''}`;
      clearTimeout(this.logTimer);
      this.logTimer = setTimeout(() => last.classList.remove('show'), 6000);
    }
  }

  clearLog() {
    this.log = [];
    this.logUnread = 0;
    $('log-last').className = '';
    this.renderLog();
  }

  toggleLog() {
    this.logOpen = !this.logOpen;
    try {
      localStorage.setItem(LOG_KEY, this.logOpen ? '1' : '0');
    } catch {}
    if (this.logOpen) {
      this.logUnread = 0;
      $('log-last').className = '';
    }
    this.renderLog();
  }

  renderLog() {
    const head = $('log-head');
    head.replaceChildren();
    const t = document.createElement('span');
    t.textContent = `${this.logOpen ? '▾' : '▸'} ${TEXT.logHead}`;
    head.appendChild(t);
    if (this.logUnread) {
      const n = document.createElement('span');
      n.className = 'log-new';
      n.textContent = TEXT.logNew(this.logUnread);
      head.appendChild(n);
    }
    $('log').classList.toggle('open', this.logOpen);
    const list = $('log-list');
    if (!this.logOpen) {
      list.replaceChildren();
      return;
    }
    if (!this.log.length) {
      const e = document.createElement('div');
      e.className = 'log-item hint';
      e.textContent = TEXT.logEmpty;
      list.replaceChildren(e);
      return;
    }
    list.replaceChildren(...this.log.map(({ text, cls, date }) => {
      const e = document.createElement('div');
      e.className = `log-item${cls ? ` ${cls}` : ''}`;
      const d = document.createElement('span');
      d.className = 'log-date';
      d.textContent = date;
      e.append(d, document.createTextNode(text));
      return e;
    }));
  }

  setView(map) {
    const label = map.level === 'land' ? TEXT.viewLand : map.level === 'overview' ? TEXT.viewOverview(map.name) : TEXT.viewLocal(map.name);
    $('hud-view').textContent = label;
    // Wappen des Ortes neben dem Namen der Ortskarte
    const arms = map.level === 'local' && map.placeId ? armsUrl(map.placeId) : null;
    if (arms) {
      const img = document.createElement('img');
      img.className = 'arms';
      img.src = arms;
      img.alt = '';
      $('hud-view').prepend(img);
    }
    $('hud-scale').textContent = TEXT.scale(map.metersPerTile);
    $('btn-back').hidden = map.level !== 'local';
    $('attribution').textContent = map.attribution;
  }

  setLoading(text) {
    const el = $('loading');
    el.hidden = !text;
    el.textContent = text || '';
  }

  get helpOpen() {
    return !$('help').hidden;
  }

  toggleHelp(force) {
    const el = $('help');
    el.hidden = force === undefined ? !el.hidden : !force;
  }

  /** lines: [{ text, cls? }] – cls: 'head' | 'good' | 'bad' | 'hint' */
  /** Hilfe-Tabelle: Tasten und Maus bzw. Finger (src/ui/device.js). */
  renderHelp(touch) {
    const rows = touch ? TEXT.touchHelpRows : TEXT.helpRows;
    $('help-rows').replaceChildren(...rows.map(([key, what]) => {
      const tr = document.createElement('tr');
      const a = document.createElement('td');
      const b = document.createElement('td');
      a.textContent = key;
      b.textContent = what;
      tr.append(a, b);
      return tr;
    }));
  }

  showTooltip(lines, cssX, cssY) {
    const tt = this.tooltip;
    tt.replaceChildren(...lines.map(({ text, cls }) => {
      const div = document.createElement('div');
      div.textContent = text;
      if (cls) div.className = cls;
      return div;
    }));
    tt.hidden = false;
    // Die Oberfläche kann vergrössert sein (--ui): Grösse auf dem Bildschirm = Layout × Faktor
    const zoom = Number(getComputedStyle(document.documentElement).getPropertyValue('--ui')) || 1;
    const pad = 16;
    const w = tt.offsetWidth * zoom;
    const h = tt.offsetHeight * zoom;
    const x = cssX + pad + w > window.innerWidth ? cssX - pad - w : cssX + pad;
    const y = cssY + pad + h > window.innerHeight ? cssY - pad - h : cssY + pad;
    tt.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) scale(${zoom})`;
  }

  /** Tooltip über einem Rechteck (Unterkante 6 px über dessen Oberkante), waagrecht im Fenster. */
  showTooltipAbove(lines, rect) {
    this.showTooltip(lines, 0, 0);
    const tt = this.tooltip;
    const zoom = Number(getComputedStyle(document.documentElement).getPropertyValue('--ui')) || 1;
    const w = tt.offsetWidth * zoom;
    const h = tt.offsetHeight * zoom;
    const x = Math.max(4, Math.min(window.innerWidth - w - 4, rect.left + rect.width / 2 - w / 2));
    const y = Math.max(4, rect.top - 6 - h);
    tt.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) scale(${zoom})`;
  }

  hideTooltip() {
    this.tooltip.hidden = true;
  }
}
