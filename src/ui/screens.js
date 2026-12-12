// Startbildschirm (Ortswahl, Spielweise, Weiterspielen) und Story-Dialoge (Einleitung,
// Ereignisse, Siedlungsstufen). Texte aus src/data/texts.js bzw. src/data/story.js.

import { TEXT } from '../data/texts.js';
import { DIFFICULTY_ORDER } from '../data/balance.js';
import { buildPlaceIcons } from '../render/sprites/places.js';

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

  get modalOpen() {
    return this.startOpen || this.storyOpen;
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
