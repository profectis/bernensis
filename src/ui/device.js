// Gerät und Fenster: Bedienung (Finger oder Maus) und Layout (Handy quer, Handy hochkant, normal).
// Bedienung: zuerst nach (pointer: coarse), dann nach dem Zeiger, der zuletzt benutzt wurde – so wechselt
// ein Laptop mit Touchscreen oder ein Tablet mit Maus von selbst. Layout: nach der kurzen Fensterseite in
// CSS-Pixeln (nicht nach Gerätepixeln oder dem User-Agent). Setzt Klassen auf <html>: touch, phone, portrait,
// dazu --vh (1 % der sichtbaren Höhe).

const PHONE_MAX = 500; // kurze Fensterseite darunter: Handy-Layout

const coarse = window.matchMedia('(pointer: coarse)');
let touch = coarse.matches;
const listeners = new Set();

function size() {
  const vv = window.visualViewport;
  return [vv?.width ?? window.innerWidth, vv?.height ?? window.innerHeight];
}

export const device = {
  /** Spielt jemand gerade mit dem Finger? */
  get touch() {
    return touch;
  },
  /** Kleines Fenster (kurze Seite unter PHONE_MAX): kompaktes Layout. */
  get phone() {
    const [w, h] = size();
    return Math.min(w, h) < PHONE_MAX;
  },
  /** Handy hochkant mit Fingerbedienung: Hinweis „quer halten". */
  get portrait() {
    const [w, h] = size();
    return touch && this.phone && h > w;
  },
  /** Bei Wechsel der Bedienung oder des Layouts aufrufen. */
  onChange(fn) {
    listeners.add(fn);
  },
};

let last = '';
function apply() {
  // Sichtbare Höhe: auf Handys ist 100vh höher als das, was Adress- und Werkzeugleiste übrig lassen
  document.documentElement.style.setProperty('--vh', `${size()[1] / 100}px`);
  const root = document.documentElement.classList;
  root.toggle('touch', touch);
  root.toggle('phone', device.phone);
  root.toggle('portrait', device.portrait);
  const now = `${touch}|${device.phone}|${device.portrait}`;
  if (now !== last) {
    last = now;
    for (const fn of listeners) fn();
  }
}

// Der tatsächlich benutzte Zeiger entscheidet (vor allen anderen Handlern)
window.addEventListener('pointerdown', (e) => {
  const t = e.pointerType === 'touch' || e.pointerType === 'pen';
  if (t !== touch) {
    touch = t;
    apply();
  }
}, { capture: true });
coarse.addEventListener('change', () => {
  touch = coarse.matches;
  apply();
});
window.addEventListener('resize', apply);
window.visualViewport?.addEventListener('resize', apply);
apply();
