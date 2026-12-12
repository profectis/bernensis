// Startbildschirm (Ortswahl, Spielweise, Weiterspielen) und Story-Dialoge (Einleitung,
// Ereignisse, Siedlungsstufen). Texte aus src/data/texts.js bzw. src/data/story.js.

import { TEXT } from '../data/texts.js';
import { DIFFICULTY_ORDER } from '../data/balance.js';
import { buildPlaceIcons } from '../render/sprites/places.js';
import { VERSION } from '../data/version.js';
import { TUTORIAL_TEXT } from '../data/tutorial.js';

const $ = (id) => document.getElementById(id);

export class Screens {
  constructor() {
    const icons = buildPlaceIcons();
    this.iconUrls = Object.fromEntries(Object.entries(icons).map(([k, c]) => [k, c.toDataURL()]));
    this.queue = [];
    this.current = null;
  }

  get startOpen() {
    return !$('start').hidden;
  }

  get storyOpen() {
    return !$('story').hidden;
  }

  get tutorialOpen() {
    return !$('tutorial').hidden;
  }

  get modalOpen() {
    return this.startOpen || this.storyOpen || this.tutorialOpen;
  }

  /**
   * places: [{ id, name, icon, difficulty, info, population }]
   * resume: Text für „Weiterspielen" oder null; onResume(), onStart(placeId, mode), onFocus(placeId)
   */
  showStart({ places, resume, onResume, onStart, onFocus, note }) {
    let place = places[0].id;
    let mode = 'normal';
    $('start-title').textContent = TEXT.title;
    $('start-sub').textContent = TEXT.startSub;
    $('start-choose').textContent = TEXT.startChoose;
    $('start-mode-label').textContent = TEXT.startMode;
    $('start-go').textContent = TEXT.startGo;
    $('start-note').textContent = note ?? '';
    $('start-version').textContent = TEXT.version(VERSION);
    $('start-guide').textContent = TEXT.guideLink;

    const cont = $('start-continue');
    cont.hidden = !resume;
    cont.textContent = resume ?? '';
    cont.onclick = () => onResume();

    const cards = places.map((p) => {
      const b = document.createElement('button');
      b.className = 'btn place-card';
      const img = document.createElement('img');
      img.src = this.iconUrls[p.icon] ?? '';
      img.alt = '';
      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = p.name;
      const diff = document.createElement('span');
      diff.className = `diff ${p.difficulty}`;
      diff.textContent = TEXT.startDifficulty(TEXT.difficulty[p.difficulty]);
      name.appendChild(diff);
      const info = document.createElement('div');
      info.className = 'info';
      info.textContent = `${p.info} ${TEXT.startPopulation(p.population)}`;
      b.append(img, name, info);
      b.addEventListener('click', () => pick(p.id));
      b.addEventListener('dblclick', () => onStart(p.id, mode));
      b.addEventListener('mouseenter', () => onFocus(p.id));
      b.addEventListener('mouseleave', () => onFocus(place));
      return [p.id, b];
    });
    $('start-places').replaceChildren(...cards.map(([, b]) => b));

    const modes = DIFFICULTY_ORDER.map((m) => {
      const b = document.createElement('button');
      b.className = 'btn';
      b.textContent = TEXT.modes[m];
      b.addEventListener('click', () => setMode(m));
      return [m, b];
    });
    $('start-modes').replaceChildren(...modes.map(([, b]) => b));

    const pick = (id) => {
      place = id;
      for (const [k, b] of cards) b.classList.toggle('active', k === id);
      onFocus(id);
    };
    const setMode = (m) => {
      mode = m;
      for (const [k, b] of modes) b.classList.toggle('active', k === m);
      $('start-mode-info').textContent = TEXT.modeInfo[m];
    };
    pick(place);
    setMode(mode);
    $('start-go').onclick = () => onStart(place, mode);
    $('start').hidden = false;
    document.body.classList.add('title');
  }

  hideStart() {
    $('start').hidden = true;
    document.body.classList.remove('title');
  }

  /**
   * Rundgang über die Oberfläche: steps [{ target?: [CSS-Selektor], title, text: Text | [Absätze] }],
   * Texte schon ausgefüllt. Resolves mit true (fertig) oder false (übersprungen).
   */
  tutorial(steps) {
    let i = 0;
    const box = $('tut-box');
    const show = () => {
      const step = steps[i];
      $('tut-title').textContent = step.title;
      $('tut-step').textContent = TUTORIAL_TEXT.step(i + 1, steps.length);
      const text = Array.isArray(step.text) ? step.text : [step.text];
      $('tut-text').replaceChildren(...text.map((t) => {
        const p = document.createElement('p');
        p.textContent = t;
        return p;
      }));
      $('tut-back').hidden = i === 0;
      $('tut-next').textContent = i === steps.length - 1 ? TUTORIAL_TEXT.done : TUTORIAL_TEXT.next;
      $('tut-skip').hidden = i === steps.length - 1;
      this.placeTutorial(step, box);
      $('tut-next').focus();
    };
    $('tut-skip').textContent = TUTORIAL_TEXT.skip;
    $('tut-back').textContent = TUTORIAL_TEXT.back;
    $('tutorial').hidden = false;
    return new Promise((resolve) => {
      const finish = (done) => {
        $('tutorial').hidden = true;
        window.removeEventListener('keydown', onKey, true);
        window.removeEventListener('resize', show);
        resolve(done);
        if (!this.current) this.onIdle?.();
      };
      const go = (d) => {
        if (i + d >= steps.length) return finish(true);
        i = Math.max(0, i + d);
        show();
      };
      const onKey = (e) => {
        if (e.key === 'Escape') finish(false);
        else if (e.key === 'ArrowRight' || e.key === 'Enter') go(1);
        else if (e.key === 'ArrowLeft') go(-1);
        else return;
        e.preventDefault();
        e.stopPropagation();
      };
      $('tut-next').onclick = () => go(1);
      $('tut-back').onclick = () => go(-1);
      $('tut-skip').onclick = () => finish(false);
      window.addEventListener('keydown', onKey, true);
      window.addEventListener('resize', show);
      show();
    });
  }

  /** Ziele umrahmen (je Selektor ein Rahmen), den Rest abdunkeln und das Textfeld daneben setzen. */
  placeTutorial(step, box) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pad = 6;
    const rects = (step.target ?? []).map((sel) => [...document.querySelectorAll(sel)]
      .filter((el) => !el.hidden && el.getClientRects().length > 0)
      .map((el) => el.getBoundingClientRect())
      .reduce((a, b) => (a ? {
        left: Math.min(a.left, b.left), top: Math.min(a.top, b.top), right: Math.max(a.right, b.right), bottom: Math.max(a.bottom, b.bottom),
      } : b), null))
      .filter(Boolean)
      .map((r) => ({ left: r.left - pad, top: r.top - pad, right: r.right + pad, bottom: r.bottom + pad }));

    // Abdunkeln mit Löchern (SVG-Maske) und goldene Rahmen
    const ns = 'http://www.w3.org/2000/svg';
    const rect = (x, y, w, h, fill) => {
      const r = document.createElementNS(ns, 'rect');
      for (const [k, v] of Object.entries({ x, y, width: w, height: h, fill, rx: 4 })) r.setAttribute(k, v);
      return r;
    };
    $('tut-mask').replaceChildren(rect(0, 0, vw, vh, 'white'), ...rects.map((r) => rect(r.left, r.top, r.right - r.left, r.bottom - r.top, 'black')));
    $('tut-frames').replaceChildren(...rects.map((r) => {
      const d = document.createElement('div');
      d.className = 'tut-frame';
      Object.assign(d.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.right - r.left}px`, height: `${r.bottom - r.top}px` });
      return d;
    }));

    box.style.left = box.style.top = '';
    box.classList.toggle('center', !rects.length);
    if (!rects.length) return;
    // Textfeld beim ersten Ziel: darunter, sonst darüber; im Bild halten
    const r = rects[0];
    const zoom = Number(getComputedStyle(document.documentElement).getPropertyValue('--ui')) || 1;
    const bw = box.offsetWidth * zoom;
    const bh = box.offsetHeight * zoom;
    const gap = 12;
    let top = r.bottom + gap;
    if (top + bh > vh - 8) top = r.top - gap - bh;
    if (top < 8) top = Math.max(8, (vh - bh) / 2);
    let left = (r.left + r.right) / 2 - bw / 2;
    if (r.left < vw * 0.3) left = r.left;
    else if (r.right > vw * 0.7) left = r.right - bw;
    left = Math.min(Math.max(8, left), vw - bw - 8);
    box.style.left = `${left}px`;
    box.style.top = `${top}px`;
  }

  /**
   * Dialog in die Warteschlange stellen: { title, text: [Absätze], art: Icon-Name?,
   * choices: [{ label, detail?, disabled?, onChoose() }] }. Resolves, sobald geschlossen.
   */
  story(content) {
    return new Promise((resolve) => {
      this.queue.push({ content, resolve });
      if (!this.current) this.next();
    });
  }

  next() {
    this.current = this.queue.shift() ?? null;
    if (!this.current) {
      $('story').hidden = true;
      this.onIdle?.();
      return;
    }
    const { content, resolve } = this.current;
    $('story-title').textContent = content.title;
    $('story-art').src = content.art ? this.iconUrls[content.art] ?? '' : '';
    $('story-text').replaceChildren(...content.text.map((t) => {
      const p = document.createElement('p');
      p.textContent = t;
      return p;
    }));
    $('story-choices').replaceChildren(...content.choices.map((c) => {
      const b = document.createElement('button');
      b.className = 'btn';
      b.disabled = Boolean(c.disabled);
      const label = document.createElement('span');
      label.className = 'label';
      label.textContent = c.label;
      b.appendChild(label);
      if (c.detail) {
        const d = document.createElement('span');
        d.className = 'detail';
        d.textContent = c.detail;
        b.appendChild(d);
      }
      b.addEventListener('click', () => {
        c.onChoose?.();
        resolve(c);
        this.next();
      });
      return b;
    }));
    $('story').hidden = false;
    $('story-choices').querySelector('button:not(:disabled)')?.focus();
  }
}
