// Maus und Tastatur. Koordinaten werden in Geräte-Pixel umgerechnet.

import { BUILD_KEYS } from '../data/buildings.js';

const PAN_SPEED = 900; // Geräte-Pixel pro Sekunde
const DRAG_THRESHOLD = 4;

const MOVE_KEYS = {
  KeyW: [0, -1], ArrowUp: [0, -1],
  KeyS: [0, 1], ArrowDown: [0, 1],
  KeyA: [-1, 0], ArrowLeft: [-1, 0],
  KeyD: [1, 0], ArrowRight: [1, 0],
};

export class Input {
  /**
   * handlers: { camera, onHover(sx, sy), onLeave(), onClick(sx, sy), onRightClick(sx, sy), onAction(name) }
   */
  constructor(canvas, handlers) {
    this.canvas = canvas;
    this.h = handlers;
    this.held = new Set();
    this.drag = null;

    const pos = (e) => {
      const dpr = window.devicePixelRatio || 1;
      const r = canvas.getBoundingClientRect();
      return [(e.clientX - r.left) * dpr, (e.clientY - r.top) * dpr];
    };

    canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    canvas.addEventListener('pointerdown', (e) => {
      const [x, y] = pos(e);
      this.drag = { button: e.button, x, y, startX: x, startY: y, moved: false };
      canvas.setPointerCapture(e.pointerId);
      if (e.button === 1) e.preventDefault();
    });

    canvas.addEventListener('pointermove', (e) => {
      const [x, y] = pos(e);
      const d = this.drag;
      if (d && (d.button === 0 || d.button === 1)) {
        if (!d.moved && Math.hypot(x - d.startX, y - d.startY) > DRAG_THRESHOLD * (window.devicePixelRatio || 1)) {
          d.moved = true;
          canvas.classList.add('dragging');
        }
        if (d.moved) {
          this.h.camera.panBy(x - d.x, y - d.y);
          d.x = x;
          d.y = y;
        }
      }
      this.h.onHover(x, y);
    });

    canvas.addEventListener('pointerup', (e) => {
      const [x, y] = pos(e);
      const d = this.drag;
      this.drag = null;
      canvas.classList.remove('dragging');
      if (!d || d.moved) return;
      if (e.button === 0) this.h.onClick(x, y);
      else if (e.button === 2) this.h.onRightClick(x, y);
    });

    canvas.addEventListener('pointerleave', () => this.h.onLeave());

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const [x, y] = pos(e);
      this.h.camera.zoomStep(e.deltaY < 0 ? 1 : -1, x, y);
      this.h.onHover(x, y);
    }, { passive: false });

    window.addEventListener('keydown', (e) => {
      if (e.target instanceof HTMLInputElement) return;
      if (MOVE_KEYS[e.code] && !e.ctrlKey && !e.metaKey) {
        this.held.add(e.code);
        e.preventDefault();
        return;
      }
      const action = this.actionFor(e);
      if (action) {
        e.preventDefault();
        this.h.onAction(action);
      }
    });
    window.addEventListener('keyup', (e) => this.held.delete(e.code));
    window.addEventListener('blur', () => this.held.clear());
  }

  actionFor(e) {
    if ((e.ctrlKey || e.metaKey) && e.code === 'KeyS') return 'save';
    if (e.ctrlKey || e.metaKey || e.altKey) return null;
    // Ziffern über e.key: auf der Schweizer Tastatur liegt „+" auf Umschalt+1
    if (/^[1-9]$/.test(e.key)) return `build:${Number(e.key) - 1}`;
    const letter = /^Key([A-Z])$/.exec(e.code)?.[1];
    if (letter && !e.ctrlKey && !e.metaKey && BUILD_KEYS.includes(letter)) return `build:${BUILD_KEYS.indexOf(letter)}`;
    if (e.key === '0') return 'path';
    if (e.code === 'KeyX' || e.code === 'Delete') return 'demolish';
    if (e.key === '+' || e.key === '=' || e.code === 'NumpadAdd' || e.code === 'PageUp') return 'zoomIn';
    if (e.key === '-' || e.code === 'NumpadSubtract' || e.code === 'PageDown') return 'zoomOut';
    if (e.code === 'Escape') return 'back';
    if (e.code === 'Space') return 'pause';
    if (e.code === 'Home') return 'center';
    if (e.code === 'KeyH' || e.code === 'F1') return 'help';
    if (e.code === 'KeyM') return 'minimap';
    if (e.code === 'KeyL') return 'music';
    return null;
  }

  /** Tastatur-Verschiebung pro Bild. */
  update(dt) {
    let dx = 0;
    let dy = 0;
    for (const code of this.held) {
      dx += MOVE_KEYS[code][0];
      dy += MOVE_KEYS[code][1];
    }
    if (dx || dy) {
      const len = Math.hypot(dx, dy);
      this.h.camera.panBy((-dx / len) * PAN_SPEED * dt, (-dy / len) * PAN_SPEED * dt);
      return true;
    }
    return false;
  }
}
