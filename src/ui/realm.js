// Herrschafts-Liste links unter den Aufträgen (seit 0.8.3): was du jetzt erwerben kannst
// (Burgrecht, Rechte), sonst das nächste Ziel mit Einfluss und Münzen, dazu der Stand der Kanzlei.
// Ein Klick auf einen Eintrag zeigt den Ort auf der Regionskarte. Die Einträge baut main.js.

import { TEXT } from '../data/texts.js';

const $ = (id) => document.getElementById(id);
const div = (cls, text) => {
  const d = document.createElement('div');
  d.className = cls;
  if (text !== undefined) d.textContent = text;
  return d;
};

export class RealmPanel {
  /** hud: für Tooltips; onPick(placeId) beim Klick auf einen Eintrag. */
  constructor(hud, onPick) {
    this.el = $('realm');
    this.hud = hud;
    this.onPick = onPick;
    this.key = null;
  }

  /**
   * view: null (ausblenden) oder { items: [{ placeId, title, ok, parts: [{ text, ok }] }],
   *        label?, more?, foot? }
   */
  render(view) {
    const key = JSON.stringify(view);
    if (key === this.key) return;
    this.key = key;
    this.el.hidden = !view;
    if (!view) return;
    const nodes = [div('r-head', TEXT.realmHead)];
    if (view.label) nodes.push(div('r-label', view.label));
    for (const e of view.items) {
      const box = div('r-item');
      box.append(div(e.ok ? 'r-title ok' : 'r-title', e.title));
      for (const p of e.parts ?? []) box.append(div(`r-part ${p.ok ? 'good' : 'bad'}`, p.text));
      box.addEventListener('click', () => this.onPick(e.placeId));
      this.hud.hoverTooltip(box, () => [{ text: TEXT.realmClick, cls: 'hint' }]);
      nodes.push(box);
    }
    if (view.more) nodes.push(div('r-more', view.more));
    if (view.foot) nodes.push(div('r-foot', view.foot));
    this.el.replaceChildren(...nodes);
  }
}
