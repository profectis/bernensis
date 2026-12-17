// Startbildschirm (Ortswahl, Spielweise, Weiterspielen) und Story-Dialoge (Einleitung,
// Ereignisse, Siedlungsstufen). Texte aus src/data/texts.js bzw. src/data/story.js.

import { device } from './device.js';
import { TEXT } from '../data/texts.js';
import { DIFFICULTY_ORDER } from '../data/balance.js';
import { buildPlaceIcons } from '../render/sprites/places.js';
import { VERSION } from '../data/version.js';
import { TUTORIAL_TEXT } from '../data/tutorial.js';
import { armsUrl } from '../render/sprites/arms.js';

const MIN_TUT_PX = 150; // so viel Höhe braucht die Rundgang-Box mindestens neben ihrem Ziel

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
   * Zwei Schritte:
   *   step 'canton': cantons [{ id, name, arms, info }], others [{ id, name, arms, lage }] (folgen),
   *     onCanton(id), onFocus(id)
   *   step 'place': canton (Name), places [{ id, name, icon, difficulty, info, population, suggested }]
   *     – die vorgeschlagenen als Karten, alle in einer Suchliste; pickStartPlace(id) wählt von aussen,
   *     onStart(placeId, mode), onFocus(placeId), onBack() (zurück zur Kantonswahl),
   *     rivals(mode) → Kurznamen der Rivalen
   * resume: Text für „Weiterspielen" oder null; onResume()
   */
  showStart({ step = 'place', cantons = [], others = [], canton = null, places = [], rivals = () => [], resume, onResume, onStart, onFocus, onCanton, onBack, note, initial }) {
    const cantonStep = step === 'canton';
    let mode = this.mode ?? 'normal';
    $('start-title').textContent = TEXT.title;
    $('start-sub').textContent = TEXT.startSub;
    $('start-choose').textContent = cantonStep ? TEXT.startChooseCanton : canton ? TEXT.startChooseIn(canton) : TEXT.startChoose;
    $('start-mode-label').textContent = TEXT.startMode;
    $('start-go').textContent = cantonStep ? TEXT.startNext : TEXT.startGo;
    $('start-note').textContent = cantonStep ? '' : note ?? '';
    $('start-version').textContent = TEXT.version(VERSION);
    $('start-guide').textContent = TEXT.guideLink;
    for (const id of ['start-mode-label', 'start-modes', 'start-mode-info']) $(id).hidden = cantonStep;
    $('start-more').hidden = !cantonStep || !others.length;
    const back = $('start-back');
    back.hidden = cantonStep || !onBack;
    back.textContent = TEXT.startBackCanton;
    back.onclick = () => onBack?.();

    const cont = $('start-continue');
    cont.hidden = !resume;
    cont.textContent = resume ?? '';
    cont.onclick = () => onResume();

    const items = cantonStep ? cantons : places;
    const suggested = cantonStep ? items : items.filter((p) => p.suggested);
    let chosen = (items.find((p) => p.id === initial) ?? suggested[0] ?? items[0])?.id;
    const go = (id) => (cantonStep ? onCanton(id) : onStart(id, mode));
    const detail = $('start-detail');
    detail.hidden = !cantonStep;
    $('start-places').classList.toggle('cantons', cantonStep);
    const focus = (id) => {
      if (cantonStep) detail.textContent = items.find((p) => p.id === id)?.info ?? detail.textContent;
      onFocus(id);
    };
    const card = (p) => {
      const b = document.createElement('button');
      b.className = 'btn place-card';
      const img = document.createElement('img');
      img.src = (cantonStep ? armsUrl(p.arms) : this.iconUrls[p.icon]) ?? '';
      if (cantonStep) img.className = 'arms';
      img.alt = '';
      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = p.name;
      if (!cantonStep) {
        const diff = document.createElement('span');
        diff.className = `diff ${p.difficulty}`;
        diff.textContent = TEXT.startDifficulty(TEXT.difficulty[p.difficulty]);
        name.appendChild(diff);
      }
      const info = document.createElement('div');
      info.className = 'info';
      // Kantone knapp (Anzahl Orte), ihre Beschreibung steht darunter in #start-detail
      info.textContent = cantonStep ? p.short ?? p.info : `${p.info} ${TEXT.startPopulation(p.population)}`;
      if (cantonStep) b.title = p.info;
      b.append(img, name, info);
      b.addEventListener('click', () => pick(p.id));
      b.addEventListener('dblclick', () => go(p.id));
      b.addEventListener('mouseenter', () => focus(p.id));
      b.addEventListener('mouseleave', () => focus(chosen));
      return [p.id, b];
    };
    // Karten: die Vorschläge, dazu oben der gewählte Ort, wenn er keiner davon ist
    let cards = [];
    const showCards = () => {
      const extra = suggested.some((p) => p.id === chosen) ? [] : items.filter((p) => p.id === chosen);
      cards = [...extra, ...suggested].map(card);
      $('start-places').replaceChildren(...cards.map(([, b]) => b));
    };

    // Alle Orte des Kantons als Suchliste
    const all = $('start-all');
    all.hidden = cantonStep || items.length <= suggested.length;
    let entries = [];
    if (!all.hidden) {
      $('start-all-label').textContent = TEXT.startAll(items.length);
      const search = $('start-search');
      search.placeholder = TEXT.startSearch;
      search.value = '';
      const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      entries = [...items].sort((a, b) => a.name.localeCompare(b.name, 'de')).map((p) => {
        const b = document.createElement('button');
        b.className = `btn ${p.difficulty}`;
        b.textContent = p.name;
        b.title = `${p.name}: ${TEXT.startDifficulty(TEXT.difficulty[p.difficulty])}`;
        b.addEventListener('click', () => pick(p.id));
        b.addEventListener('dblclick', () => go(p.id));
        b.addEventListener('mouseenter', () => onFocus(p.id));
        b.addEventListener('mouseleave', () => onFocus(chosen));
        return [p.id, b, plain(p.name)];
      });
      $('start-list').replaceChildren(...entries.map(([, b]) => b));
      search.oninput = () => {
        const q = plain(search.value.trim());
        for (const [, b, key] of entries) b.hidden = q !== '' && !key.includes(q);
        const hits = entries.filter(([, b]) => !b.hidden);
        if (hits.length === 1) pick(hits[0][0]);
      };
      search.onkeydown = (e) => {
        if (e.key === 'Enter') {
          const hit = entries.find(([, b]) => !b.hidden);
          if (hit) go(hit[0]);
        }
      };
    }

    // Kantone, die noch folgen: kleine Wappen mit Erklärung
    const more = [document.createElement('span')];
    more[0].textContent = TEXT.cantonsLater;
    for (const c of others) {
      const img = document.createElement('img');
      img.src = armsUrl(c.arms) ?? '';
      img.alt = c.name;
      img.title = TEXT.cantonLater(c.name, c.lage);
      img.addEventListener('mouseenter', () => onFocus(c.id));
      img.addEventListener('mouseleave', () => onFocus(chosen));
      more.push(img);
    }
    $('start-more').replaceChildren(...more);

    const modes = DIFFICULTY_ORDER.map((m) => {
      const b = document.createElement('button');
      b.className = 'btn';
      b.textContent = TEXT.modes[m];
      b.addEventListener('click', () => setMode(m));
      return [m, b];
    });
    $('start-modes').replaceChildren(...modes.map(([, b]) => b));

    const pick = (id) => {
      chosen = id;
      if (!cantonStep) showCards();
      for (const [k, b] of cards) b.classList.toggle('active', k === id);
      for (const [k, b] of entries) b.classList.toggle('active', k === id);
      focus(id);
    };
    this.pickStartPlace = (id) => items.some((p) => p.id === id) && pick(id);
    showCards();
    const setMode = (m) => {
      mode = m;
      this.mode = m; // bleibt beim Wechsel zwischen den Schritten
      for (const [k, b] of modes) b.classList.toggle('active', k === m);
      $('start-mode-info').textContent = TEXT.modeInfo[m](rivals(m));
    };
    if (chosen) pick(chosen);
    setMode(mode);
    $('start-go').onclick = () => chosen && go(chosen);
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
      const raw = (device.touch && step.touchText) || step.text; // Finger: eigener Text, wo Maus oder Tasten vorkommen
      const text = Array.isArray(raw) ? raw : [raw];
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
    const vw = window.visualViewport?.width ?? window.innerWidth;
    const vh = window.visualViewport?.height ?? window.innerHeight;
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
    const zoom = Number(getComputedStyle(document.documentElement).getPropertyValue('--ui')) || 1;
    const margin = 8;
    // Nie höher als das Fenster: der Text scrollt, „Weiter" bleibt sichtbar (Handy quer)
    box.style.maxHeight = `${(vh - 2 * margin) / zoom}px`;
    if (!rects.length) return;
    // Textfeld beim ersten Ziel: darunter, sonst darüber; passt es nirgends ganz, auf die grössere Seite
    // (gekürzt, wenn dort wenigstens MIN_TUT_PX Platz ist), sonst übers Ziel; immer im Bild
    const r = rects[0];
    const bw = box.offsetWidth * zoom;
    let bh = box.offsetHeight * zoom;
    const gap = 12;
    const below = vh - margin - (r.bottom + gap);
    const above = r.top - gap - margin;
    let top;
    if (bh <= below) top = r.bottom + gap;
    else if (bh <= above) top = r.top - gap - bh;
    else if (Math.max(below, above) >= MIN_TUT_PX) {
      const room = Math.max(below, above);
      box.style.maxHeight = `${room / zoom}px`;
      bh = box.offsetHeight * zoom;
      top = below >= above ? r.bottom + gap : r.top - gap - bh;
    } else top = Math.max(margin, (vh - bh) / 2);
    top = Math.min(Math.max(margin, top), vh - margin - bh);
    let left = (r.left + r.right) / 2 - bw / 2;
    if (r.left < vw * 0.3) left = r.left;
    else if (r.right > vw * 0.7) left = r.right - bw;
    left = Math.min(Math.max(margin, left), vw - bw - margin);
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
