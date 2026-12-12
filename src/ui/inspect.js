// Gebäude-Info: Panel rechts mit Kennzahlen eines angeklickten Gebäudes und Einstellungen
// (z. B. Bauholz/Brennholz beim Holzfäller). Inhalt liefert main.js.

const el = () => document.getElementById('inspect');

function node(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

export class Inspector {
  constructor({ onClose }) {
    this.onClose = onClose;
  }

  get open() {
    return !el().hidden;
  }

  /**
   * content: { title, subtitle?, lines: [{ text, cls? }],
   *            choice?: { label, options: [{ text, active, onClick }] },
   *            action?: { text, onClick }, buttons?: [{ text, onClick, disabled?, cls? }] }
   * lines können statt Text eine Knopfzeile sein: { button: { text, onClick, disabled? } }
   */
  show(content) {
    // Nur neu aufbauen, wenn sich etwas geändert hat – sonst gehen Klicks verloren
    const key = JSON.stringify(content);
    if (key === this.key && this.open) return;
    this.key = key;
    const box = el();
    const close = node('button', 'btn x', '×');
    close.addEventListener('click', () => this.onClose());
    const head = node('div', 'head', content.title);
    if (content.arms) {
      const img = document.createElement('img');
      img.className = 'arms';
      img.src = content.arms;
      img.alt = '';
      head.prepend(img);
    }
    const parts = [close, head];
    if (content.subtitle) parts.push(node('div', 'sub', content.subtitle));
    for (const line of content.lines) {
      if (line.button) {
        const b = node('button', 'btn line-btn', line.button.text);
        b.disabled = Boolean(line.button.disabled);
        b.addEventListener('click', line.button.onClick);
        parts.push(b);
      } else {
        const div = node('div', line.cls ?? null, line.text);
        if (line.arms) {
          const img = document.createElement('img');
          img.className = 'arms';
          img.src = line.arms;
          img.alt = '';
          div.prepend(img);
        }
        parts.push(div);
      }
    }
    if (content.choice) {
      parts.push(node('div', 'label', content.choice.label));
      const seg = node('div', 'seg');
      for (const o of content.choice.options) {
        const b = node('button', `btn${o.active ? ' active' : ''}`, o.text);
        b.addEventListener('click', o.onClick);
        seg.appendChild(b);
      }
      parts.push(seg);
    }
    if (content.action) {
      const row = node('div', 'actions');
      const b = node('button', 'btn', content.action.text);
      b.addEventListener('click', content.action.onClick);
      row.appendChild(b);
      parts.push(row);
    }
    box.replaceChildren(...parts);
    box.hidden = false;
  }

  hide() {
    el().hidden = true;
  }
}
