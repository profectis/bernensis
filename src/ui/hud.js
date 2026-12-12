// HUD und Oberflächen-Elemente (DOM). Texte stammen aus src/data/texts.js.

import { TEXT } from '../data/texts.js';

const $ = (id) => document.getElementById(id);

export class Hud {
  constructor({ onBack, onHelp }) {
    document.title = TEXT.pageTitle;
    $('hud-title').textContent = TEXT.title;
    $('btn-back').textContent = TEXT.back;
    $('btn-back').title = TEXT.backHint;
    $('btn-help').textContent = TEXT.help;
    $('btn-help').title = TEXT.helpHint;
    $('btn-back').addEventListener('click', onBack);
    $('btn-help').addEventListener('click', onHelp);

    $('help-title').textContent = TEXT.helpTitle;
    const table = $('help-rows');
    for (const [key, what] of TEXT.helpRows) {
      const tr = document.createElement('tr');
      const a = document.createElement('td');
      const b = document.createElement('td');
      a.textContent = key;
      b.textContent = what;
      tr.append(a, b);
      table.appendChild(tr);
    }
    $('help-note').textContent = TEXT.helpNote;
    $('help-close').textContent = TEXT.close;
    $('help-close').addEventListener('click', () => this.toggleHelp(false));
    $('help').addEventListener('click', (e) => {
      if (e.target === $('help')) this.toggleHelp(false);
    });

    this.tooltip = $('tooltip');
  }

  setYear(year) {
    $('hud-year').textContent = TEXT.year(year);
  }

  setView(map) {
    const label = map.level === 'overview' ? TEXT.viewOverview : TEXT.viewLocal(map.name);
    $('hud-view').textContent = label;
    $('hud-scale').textContent = TEXT.scale(map.metersPerTile);
    $('btn-back').hidden = map.level === 'overview';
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

  toggleMinimap() {
    $('minimap').hidden = !$('minimap').hidden;
  }

  /** lines: [{ text, cls? }] – cls: 'head' | 'good' | 'bad' | 'hint' */
  showTooltip(lines, cssX, cssY) {
    const tt = this.tooltip;
    tt.replaceChildren(...lines.map(({ text, cls }) => {
      const div = document.createElement('div');
      div.textContent = text;
      if (cls) div.className = cls;
      return div;
    }));
    tt.hidden = false;
    const pad = 16;
    const w = tt.offsetWidth;
    const h = tt.offsetHeight;
    const x = cssX + pad + w > window.innerWidth ? cssX - pad - w : cssX + pad;
    const y = cssY + pad + h > window.innerHeight ? cssY - pad - h : cssY + pad;
    tt.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }

  hideTooltip() {
    this.tooltip.hidden = true;
  }
}
