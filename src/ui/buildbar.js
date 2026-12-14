// Bauleiste in Gruppen (BUILD_GROUPS in src/data/buildings.js): Ein Knopf je Gruppe öffnet darüber
// eine Reihe mit ihren Gebäuden; eine Gruppe mit nur einem freien Gebäude wählt es direkt. Gesperrte
// Gebäude (unlock) erscheinen erst, wenn sie gebraucht werden. Dazu Weg und Abreissen.
// Die Knöpfe zeigen Symbolbilder (src/render/sprites/symbols.js).

import { BUILDINGS, BUILD_GROUPS, GROUP_OF } from '../data/buildings.js';
import { TEXT } from '../data/texts.js';
import { symbolCanvas } from '../render/sprites/symbols.js';
import { makeCanvas } from '../render/pixels.js';

const ICON = 40;

/** Gebäude-Sprite mittig und ganzzahlig vergrössert in ein Symbol zeichnen. */
function buildingIcon(sprite) {
  const c = makeCanvas(ICON, ICON);
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  const s = Math.max(1, Math.floor(ICON / Math.max(sprite.width, sprite.height)));
  const w = sprite.width * s;
  const h = sprite.height * s;
  g.drawImage(sprite, Math.floor((ICON - w) / 2), Math.floor((ICON - h) / 2), w, h);
  c.className = 'bb-icon';
  return c;
}

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};

export class BuildBar {
  /**
   * sprites: renderer.buildings; hud: für Tooltips; onSelect(tool); describe(type) → Tooltip-Zeilen;
   * unlocked(type) → bool
   */
  constructor({ sprites, hud, onSelect, describe, unlocked }) {
    this.el = document.getElementById('buildbar');
    this.unlocked = unlocked;
    this.hud = hud;
    this.onSelect = onSelect;
    this.icons = {};
    for (const g of BUILD_GROUPS) for (const t of g.items) this.icons[t] = () => buildingIcon(symbolCanvas(t) ?? sprites[t][0]);
    this.groups = {};
    this.items = {}; // Typ → Knopf in der Reihe über der Gruppe
    this.last = {}; // zuletzt gewähltes Gebäude je Gruppe
    this.fresh = new Set(); // neu freigeschaltet, noch nicht angesehen
    this.tool = null;
    this.open = null;

    for (const g of BUILD_GROUPS) {
      const wrap = el('div', 'bb-group');
      const b = el('button', 'btn');
      const more = el('span', 'bb-more', '▴');
      const dot = el('span', 'bb-new');
      b.append(el('span', 'bb-slot'), el('span', 'key', g.key), more, dot);
      b.addEventListener('click', () => this.clickGroup(g));
      // Gruppe mit nur einem Gebäude: Überfahren des Knopfs gilt als angesehen
      b.addEventListener('mouseenter', () => {
        const free = this.free(g);
        if (free.length === 1 && this.fresh.delete(free[0])) this.refresh();
      });
      hud.hoverTooltip(b, () => this.groupTooltip(g, describe), true);
      const fly = el('div', 'panel bb-fly');
      fly.hidden = true;
      for (const t of g.items) {
        const ib = el('button', 'btn');
        ib.append(this.icons[t](), el('span', 'bb-new'));
        ib.addEventListener('click', () => {
          this.last[g.id] = t;
          this.close();
          onSelect(t);
        });
        ib.addEventListener('mouseenter', () => {
          if (this.fresh.delete(t)) this.refresh();
        });
        hud.hoverTooltip(ib, () => describe(t), true);
        ib.setAttribute('aria-label', BUILDINGS[t].name);
        fly.appendChild(ib);
        this.items[t] = ib;
      }
      wrap.append(fly, b);
      this.el.appendChild(wrap);
      this.groups[g.id] = { g, wrap, b, fly, more, dot, shown: null };
    }

    this.el.appendChild(el('span', 'bb-sep'));
    this.tools = {};
    for (const t of ['weg', 'abreissen']) {
      const b = el('button', 'btn');
      b.append(buildingIcon(symbolCanvas(t)), el('span', 'key', t === 'weg' ? '0' : 'X'));
      b.addEventListener('click', () => onSelect(t));
      hud.hoverTooltip(b, () => describe(t), true);
      b.setAttribute('aria-label', t === 'weg' ? TEXT.pathTool : TEXT.demolish);
      this.el.appendChild(b);
      this.tools[t] = b;
    }
    // Klick ausserhalb schliesst die offene Reihe
    window.addEventListener('pointerdown', (e) => {
      if (this.open && !this.groups[this.open].wrap.contains(e.target)) this.close();
    });
    this.refresh();
  }

  free(g) {
    return g.items.filter((t) => this.unlocked(t));
  }

  groupTooltip(g, describe) {
    if (this.open === g.id) return null; // die Reihe darüber zeigt die Gebäude
    const free = this.free(g);
    if (free.length === 1) return describe(free[0]);
    const lines = [
      { text: TEXT.buildGroups[g.id], cls: 'head' },
      { text: TEXT.groupItems(free.map((t) => BUILDINGS[t].name)) },
    ];
    const locked = g.items.length - free.length;
    if (locked) lines.push({ text: TEXT.groupLocked(locked), cls: 'hint' });
    lines.push({ text: TEXT.groupHint(g.key), cls: 'hint' });
    return lines;
  }

  clickGroup(g) {
    const free = this.free(g);
    if (free.length === 1) {
      this.close();
      this.onSelect(free[0]);
      return;
    }
    this.hud.hideTooltip();
    if (this.open === g.id) this.close();
    else this.openGroup(g.id);
  }

  openGroup(id) {
    this.close();
    this.open = id;
    this.groups[id].fly.hidden = false;
  }

  close() {
    if (!this.open) return;
    this.groups[this.open].fly.hidden = true;
    this.open = null;
  }

  /** Gewählte Gebäude gelten als angesehen. */
  seen(t) {
    if (this.fresh.delete(t)) this.refresh();
  }

  /** Taste einer Gruppe: zuletzt gewähltes (sonst erstes) Gebäude, nochmals: das nächste. */
  next(key) {
    const g = BUILD_GROUPS.find((x) => x.key === key);
    const free = g ? this.free(g) : [];
    if (!free.length) return null;
    const i = free.indexOf(this.tool);
    const t = i >= 0 ? free[(i + 1) % free.length] : free.includes(this.last[g.id]) ? this.last[g.id] : free[0];
    this.last[g.id] = t;
    if (free.length > 1) this.openGroup(g.id);
    return t;
  }

  /** Neu freigeschaltete Gebäude markieren. */
  markNew(type) {
    this.fresh.add(type);
    this.refresh();
  }

  /** Sichtbarkeit, Symbole und Marken nachführen. */
  refresh() {
    for (const entry of Object.values(this.groups)) {
      const { g, wrap, b, more, dot } = entry;
      const free = this.free(g);
      wrap.hidden = !free.length;
      for (const t of g.items) {
        const ib = this.items[t];
        ib.hidden = !free.includes(t);
        ib.classList.toggle('fresh', this.fresh.has(t));
        ib.classList.toggle('active', this.tool === t);
      }
      // Der Knopf zeigt das gewählte bzw. zuletzt gewählte Gebäude der Gruppe
      const shown = free.includes(this.tool) ? this.tool : free.includes(this.last[g.id]) ? this.last[g.id] : free[0];
      if (shown && entry.shown !== shown) {
        b.querySelector('.bb-slot').replaceChildren(this.icons[shown]());
        entry.shown = shown;
      }
      b.setAttribute('aria-label', free.length > 1 ? TEXT.buildGroups[g.id] : BUILDINGS[shown ?? g.items[0]].name);
      more.hidden = free.length < 2;
      dot.hidden = !free.some((t) => this.fresh.has(t));
      b.classList.toggle('active', free.includes(this.tool));
    }
    for (const [t, b] of Object.entries(this.tools)) b.classList.toggle('active', this.tool === t);
  }

  show(visible) {
    this.el.hidden = !visible;
    if (!visible) this.close();
  }

  setActive(tool) {
    this.tool = tool;
    this.fresh.delete(tool);
    if (!tool || (this.open && GROUP_OF[tool]?.id !== this.open)) this.close();
    this.refresh();
  }

  /** affordable(type) → bool: zu teure Gebäude abgedunkelt anzeigen. */
  update(affordable) {
    for (const [t, ib] of Object.entries(this.items)) ib.classList.toggle('poor', !affordable(t));
    for (const { g, b } of Object.values(this.groups)) {
      const free = this.free(g);
      b.classList.toggle('poor', free.length > 0 && !free.some((t) => affordable(t)));
    }
    this.refresh();
  }
}
