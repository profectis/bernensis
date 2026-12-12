// Bauleiste: ein Knopf pro baubarem Gebäude (src/data/buildings.js → buildable) plus Weg und
// Abreissen. Die Knöpfe zeigen Symbolbilder (src/render/sprites/symbols.js).

import { BUILDINGS, BUILD_ORDER, BUILD_KEYS } from '../data/buildings.js';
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

export class BuildBar {
  /**
   * sprites: renderer.buildings; hud: für Tooltips; onSelect(tool); describe(type) → Tooltip-Zeilen
   */
  constructor({ sprites, hud, onSelect, describe }) {
    this.el = document.getElementById('buildbar');
    this.buttons = {};
    const tools = [...BUILD_ORDER, 'weg', 'abreissen'];
    tools.forEach((tool, k) => {
      const b = document.createElement('button');
      b.className = 'btn';
      const key = document.createElement('span');
      key.className = 'key';
      key.textContent = tool === 'abreissen' ? 'X' : tool === 'weg' ? '0' : BUILD_KEYS[k];
      const symbol = symbolCanvas(tool);
      const icon = buildingIcon(symbol ?? sprites[tool][0]);
      b.append(icon, key);
      b.addEventListener('click', () => onSelect(tool));
      hud.hoverTooltip(b, () => describe(tool), true);
      b.setAttribute('aria-label', tool === 'abreissen' ? TEXT.demolish : tool === 'weg' ? TEXT.pathTool : BUILDINGS[tool].name);
      // Trenner zwischen den Gebäuden und den Werkzeugen (Weg, Abreissen)
      if (tool === 'weg') {
        const sep = document.createElement('span');
        sep.className = 'bb-sep';
        this.el.appendChild(sep);
      }
      this.el.appendChild(b);
      this.buttons[tool] = b;
    });
  }

  show(visible) {
    this.el.hidden = !visible;
  }

  setActive(tool) {
    for (const [t, b] of Object.entries(this.buttons)) b.classList.toggle('active', t === tool);
  }

  /** affordable(type) → bool: zu teure Gebäude abgedunkelt anzeigen. */
  update(affordable) {
    for (const t of BUILD_ORDER) this.buttons[t].classList.toggle('poor', !affordable(t));
  }
}
