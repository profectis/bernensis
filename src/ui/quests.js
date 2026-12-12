// Auftragsliste unter der Kopfzeile links: Auftraggeber, Ziel mit Fortschritt, Frist und bei
// Lieferungen der Knopf „Abgeben". Wird bei jedem HUD-Update neu gezeichnet, wenn sich etwas ändert.

import { TEXT } from '../data/texts.js';

const $ = (id) => document.getElementById(id);

export class QuestPanel {
  /** hud: für Tooltips; onDeliver(entry) beim Klick auf „Abgeben". */
  constructor(hud, onDeliver) {
    this.el = $('quests');
    this.hud = hud;
    this.onDeliver = onDeliver;
    this.key = null;
  }

  /**
   * entries: [{ ref, giver, title, parts: [{ label, have, need, done }], due, urgent, deliver, ready, tooltip }]
   */
  render(entries) {
    const key = JSON.stringify(entries.map(({ ref, tooltip, ...e }) => e));
    if (key === this.key) return;
    this.key = key;
    this.el.hidden = !entries.length;
    const head = document.createElement('div');
    head.className = 'q-head';
    head.textContent = TEXT.questsHead;
    const items = entries.map((e) => {
      const box = document.createElement('div');
      box.className = 'q-item';
      const title = document.createElement('div');
      title.className = 'q-title';
      title.textContent = `${e.giver}: ${e.title}`;
      box.append(title);
      for (const p of e.parts) {
        const line = document.createElement('div');
        line.className = p.done ? 'q-part good' : 'q-part';
        line.textContent = `${p.label}: ${p.have} / ${p.need}`;
        box.append(line);
      }
      const foot = document.createElement('div');
      foot.className = 'q-foot';
      const due = document.createElement('span');
      due.className = e.urgent ? 'q-due bad' : 'q-due';
      due.textContent = e.due;
      foot.append(due);
      if (e.deliver) {
        const b = document.createElement('button');
        b.className = 'btn';
        b.textContent = TEXT.questDeliver;
        b.disabled = !e.ready;
        b.addEventListener('click', () => this.onDeliver(e.ref));
        foot.append(b);
      }
      box.append(foot);
      this.hud.hoverTooltip(box, () => e.tooltip);
      return box;
    });
    this.el.replaceChildren(head, ...items);
  }
}
