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
  /** hud: für Tooltips; onPick(placeId) beim Klick auf einen Eintrag; onTaxes() beim Klick auf die Abgaben. */
  constructor(hud, onPick, onTaxes) {
    this.el = $('realm');
    this.hud = hud;
    this.onPick = onPick;
    this.onTaxes = onTaxes;
    this.key = null;
    this.tips = {};
  }

  item(e) {
    const box = div('r-item');
    box.append(div(e.ok ? 'r-title ok' : e.bad ? 'r-title bad' : 'r-title', e.title));
    for (const p of e.parts ?? []) box.append(div(`r-part ${p.ok ? 'good' : 'bad'}`, p.text));
    box.addEventListener('click', () => this.onPick(e.placeId));
    this.hud.hoverTooltip(box, () => [{ text: TEXT.realmClick, cls: 'hint' }]);
    return box;
  }

  /**
   * view: null (ausblenden) oder { items: [{ placeId, title, ok, bad?, parts: [{ text, ok }] }],
   *        label?, more?, warn?: { label, items }, admin?: [{ text, bad, tip? }],
   *        taxes?: { text, tip: () => lines }, foot? }
   */
  render(view) {
    const key = JSON.stringify(view);
    if (key === this.key) return;
    this.key = key;
    this.el.hidden = !view;
    if (!view) return;
    this.tips.taxes = view.taxes?.tip;
    this.tips.goal = view.goal?.tip;
    const nodes = [div('r-head', TEXT.realmHead)];
    if (view.goal) {
      const box = div('r-goal');
      for (const l of view.goal.lines) box.append(div(l.ok ? 'r-part good' : 'r-part', l.text));
      this.hud.hoverTooltip(box, () => this.tips.goal?.() ?? []);
      nodes.push(box);
    }
    if (view.warn?.items.length) {
      nodes.push(div('r-label', view.warn.label));
      for (const e of view.warn.items) nodes.push(this.item(e));
    }
    if (view.label) nodes.push(div('r-label', view.label));
    for (const e of view.items) nodes.push(this.item(e));
    if (view.more) nodes.push(div('r-more', view.more));
    for (const a of view.admin ?? []) {
      const line = div(a.bad ? 'r-part bad' : 'r-part', a.text);
      if (a.tip) this.hud.hoverTooltip(line, () => [{ text: a.tip, cls: 'hint' }]);
      nodes.push(line);
    }
    if (view.taxes) {
      const t = div('r-taxes', view.taxes.text);
      t.addEventListener('click', () => this.onTaxes());
      this.hud.hoverTooltip(t, () => this.tips.taxes?.() ?? []);
      nodes.push(t);
    }
    if (view.foot) nodes.push(div('r-foot', view.foot));
    this.el.replaceChildren(...nodes);
  }
}
