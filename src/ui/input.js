// Maus, Finger und Tastatur. Koordinaten werden in Geräte-Pixel umgerechnet.

import { BUILD_GROUPS } from '../data/buildings.js';

const PAN_SPEED = 900; // Geräte-Pixel pro Sekunde
const DRAG_THRESHOLD = 4;
const TOUCH_THRESHOLD = 10; // Finger zittern: erst ab hier wird aus dem Tippen ein Ziehen
const PINCH_STEP = 1.35; // Spreizen um diesen Faktor = eine Zoomstufe

const MOVE_KEYS = {
  KeyW: [0, -1], ArrowUp: [0, -1],
  KeyS: [0, 1], ArrowDown: [0, 1],
  KeyA: [-1, 0], ArrowLeft: [-1, 0],
  KeyD: [1, 0], ArrowRight: [1, 0],
};

export class Input {
  /**
   * handlers: { camera, onHover(sx, sy), onLeave(), onClick(sx, sy), onRightClick(sx, sy), onAction(name),
   *             onTap(sx, sy) (Finger), onDragStart() (Finger beginnt zu ziehen) }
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

    // Finger: einer verschiebt oder tippt, zwei zoomen (in ganzen Stufen) und verschieben
    this.touches = new Map(); // pointerId → [x, y]
    this.pinch = null;
    const pinchState = () => {
      const [[ax, ay], [bx, by]] = [...this.touches.values()];
      return { dist: Math.hypot(ax - bx, ay - by), mx: (ax + bx) / 2, my: (ay + by) / 2 };
    };

    canvas.addEventListener('pointerdown', (e) => {
      const [x, y] = pos(e);
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // Zeiger schon weg (z. B. sehr kurzes Tippen): dann eben ohne Capture
      }
      if (e.pointerType === 'touch') {
        this.touches.set(e.pointerId, [x, y]);
        if (this.touches.size === 2) {
          this.drag = null; // zweiter Finger: kein Tippen, kein Ziehen mit einem Finger mehr
          this.pinch = pinchState();
          return;
        }
        if (this.touches.size > 2) return;
      }
      this.drag = { button: e.button, x, y, startX: x, startY: y, moved: false, touch: e.pointerType !== 'mouse' };
      if (e.button === 1) e.preventDefault();
    });

    canvas.addEventListener('pointermove', (e) => {
      const [x, y] = pos(e);
      if (e.pointerType === 'touch' && this.touches.has(e.pointerId)) {
        this.touches.set(e.pointerId, [x, y]);
        if (this.pinch && this.touches.size === 2) {
          const now = pinchState();
          this.h.camera.panBy(now.mx - this.pinch.mx, now.my - this.pinch.my);
          // Zoomstufen sind ganzzahlig: erst ab einem deutlichen Spreizen bzw. Zusammenziehen
          const ratio = now.dist / Math.max(1, this.pinch.dist);
          // nach einem Schritt gilt der jetzige Abstand als neue Ausgangslage, sonst der alte
          if (ratio > PINCH_STEP || ratio < 1 / PINCH_STEP) this.h.camera.zoomStep(ratio > 1 ? 1 : -1, now.mx, now.my);
          else now.dist = this.pinch.dist;
          this.pinch = now;
          return;
        }
      }
      const d = this.drag;
      if (d && (d.button === 0 || d.button === 1)) {
        const limit = (d.touch ? TOUCH_THRESHOLD : DRAG_THRESHOLD) * (window.devicePixelRatio || 1);
        if (!d.moved && Math.hypot(x - d.startX, y - d.startY) > limit) {
          d.moved = true;
          canvas.classList.add('dragging');
          if (d.touch) this.h.onDragStart?.();
        }
        if (d.moved) {
          this.h.camera.panBy(x - d.x, y - d.y);
          d.x = x;
          d.y = y;
        }
      }
      // Mit dem Finger gibt es kein Überfahren: Vorschau und Tooltip erst beim Tippen
      if (e.pointerType === 'mouse') this.h.onHover(x, y);
    });

    const release = (e, cancelled) => {
      const [x, y] = pos(e);
      if (e.pointerType === 'touch') {
        this.touches.delete(e.pointerId);
        if (this.pinch) {
          if (this.touches.size < 2) this.pinch = null;
          this.drag = null;
          return;
        }
      }
      const d = this.drag;
      this.drag = null;
      canvas.classList.remove('dragging');
      if (!d || d.moved || cancelled) return;
      if (d.touch) this.h.onTap?.(x, y);
      else if (e.button === 0) this.h.onClick(x, y);
      else if (e.button === 2) this.h.onRightClick(x, y);
    };
    canvas.addEventListener('pointerup', (e) => release(e, false));
    canvas.addEventListener('pointercancel', (e) => release(e, true));

    canvas.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse') this.h.onLeave();
    });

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
    if (BUILD_GROUPS.some((g) => g.key === e.key)) return `group:${e.key}`;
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
