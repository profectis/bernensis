// Hintergrundmusik mit der Web Audio API – alle Klänge werden hier erzeugt, ohne Audiodateien.
// Stücke, Tonarten und Lautstärken stehen als Daten in src/data/music.js.
//
// Instrumente:
//   Blockflöte  – Grundton mit schwachen Obertönen, verzögertes Vibrato, etwas Atemgeräusch
//   Laute/Harfe – gezupfte Saite (Karplus-Strong), je Tonhöhe einmal berechnet
//   Bordun      – Grundton und Quinte, leise, wie Drehleier oder Dudelsack
//   Rahmentrommel – weicher, tiefer Schlag
//   Schellentrommel – kurzes, helles Klirren der Schellen

import { MUSIC, MODES, LUTE_PATTERNS, DRUM_PATTERNS, MOODS, PIECES } from '../data/music.js';

const LOOKAHEAD = 0.6; // Sekunden, die im Voraus geplant werden
const TICK_MS = 150;

const freq = (midi) => 440 * 2 ** ((midi - 69) / 12);

/** Melodie-Text eines Abschnitts in Noten { step, len } (Länge in Achteln, step null = Pause). */
export function parseVoice(text) {
  const bars = text.split('|').map((bar) => bar.trim().split(/\s+/).filter(Boolean).map((tok) => {
    const [s, l] = tok.split(':');
    return { step: s === 'r' ? null : Number(s), len: l ? Number(l) : 2 };
  }));
  return bars;
}

/** Stufe der Tonleiter → MIDI-Ton (Stufen unter 0 bzw. über 6 wechseln die Oktave). */
export function stepToMidi(root, mode, step) {
  const scale = MODES[mode];
  const oct = Math.floor(step / 7);
  const i = ((step % 7) + 7) % 7;
  return root + 12 * oct + scale[i];
}

/**
 * Ein Stück als Liste von Ereignissen { t (Sekunden ab Beginn), inst, midi, dur, vel }
 * und seine Gesamtdauer.
 */
export function arrange(piece) {
  const eighth = 60 / piece.tempo;
  const events = [];
  const chordTones = (deg) => [0, 2, 4, 7].map((k) => stepToMidi(piece.root - 12, piece.mode, deg + k));
  let bar = 0;
  const lute = LUTE_PATTERNS[piece.lute];
  const drum = piece.drum ? DRUM_PATTERNS[piece.drum] : null;
  const accompany = (deg, barStart, soft) => {
    const tones = chordTones(deg);
    for (const [at, tone, v = 1] of lute) {
      const t = barStart + at * eighth;
      if (tone === 's' || tone === 'u') {
        // Akkord geschlagen: abwärts (s) von der tiefsten Saite, aufwärts (u) von der höchsten
        const order = tone === 's' ? tones : [...tones].reverse();
        order.forEach((midi, k) => events.push({ t: t + k * 0.014, inst: 'lute', midi, dur: 2.2, vel: 0.3 * v * soft }));
        continue;
      }
      const midi = tone === 'b' ? tones[0] - 12 : tones[tone];
      events.push({ t, inst: 'lute', midi, dur: 2.2, vel: (tone === 'b' ? 0.75 : 0.55) * v * soft });
    }
    if (drum) for (const [at, v, kind] of drum) events.push({ t: barStart + at * eighth, inst: kind === 'schelle' ? 'schelle' : 'drum', vel: v * soft });
  };
  // Vorspiel: nur Laute (und Bordun) über den ersten Akkorden
  const first = piece.form[0];
  for (let i = 0; i < (piece.intro ?? 0); i++) {
    accompany(piece.chords[first][i % piece.chords[first].length], bar * piece.meter * eighth, 0.8);
    bar++;
  }
  for (const [n, part] of piece.form.entries()) {
    const bars = parseVoice(piece.melody[part]);
    // Bei der Wiederholung am Schluss spielt die Flöte eine Oktave höher, wenn es nicht zu hoch wird
    const top = Math.max(...bars.flat().filter((x) => x.step !== null).map((x) => stepToMidi(piece.root, piece.mode, x.step)));
    const up = n === piece.form.length - 1 && n > 0 && top + 12 <= MUSIC.highestNote ? 12 : 0;
    bars.forEach((notes, i) => {
      const barStart = bar * piece.meter * eighth;
      let pos = 0;
      for (const note of notes) {
        if (note.step !== null) {
          events.push({
            t: barStart + pos * eighth,
            inst: 'flute',
            midi: stepToMidi(piece.root, piece.mode, note.step) + up,
            dur: note.len * eighth,
            vel: pos === 0 ? 0.9 : 0.75,
          });
        }
        pos += note.len;
      }
      accompany(piece.chords[part][i], barStart, 1);
      bar++;
    });
  }
  // Schlussakkord ausklingen lassen
  const end = bar * piece.meter * eighth;
  const last = chordTones(0);
  events.push({ t: end, inst: 'lute', midi: last[0] - 12, dur: 3, vel: 0.7 });
  events.push({ t: end + 0.06, inst: 'lute', midi: last[1], dur: 3, vel: 0.5 });
  events.push({ t: end + 0.12, inst: 'lute', midi: last[2], dur: 3, vel: 0.5 });
  events.sort((a, b) => a.t - b.t);
  return { events, duration: end + 3 };
}

export class Music {
  constructor() {
    this.ctx = null;
    this.level = MUSIC.defaultLevel;
    this.mood = 'titel';
    this.queue = [];
    this.pieceStart = 0;
    this.pieceEnd = 0;
    this.next = 0;
    this.lastPiece = null;
    this.current = null;
    this.strings = new Map();
    this.timer = null;
    // Testhilfe: ?musik=<id> spielt dieses Stück zuerst (beim Laden gelesen, main.js räumt die Adresse auf)
    this.wish = new URLSearchParams(location.search).get('musik');
  }

  /** Muss aus einer Benutzeraktion heraus aufgerufen werden (Browser erlauben Ton erst dann). */
  unlock() {
    if (MUSIC.volumes[this.level] <= 0) return;
    if (!this.ctx) this.init();
    if (this.ctx.state === 'suspended' && !document.hidden) this.ctx.resume().catch(() => {});
  }

  init() {
    const AC = window.AudioContext ?? window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 3;
    this.master.connect(comp).connect(ctx.destination);
    // Hall: abklingendes Rauschen als Raumantwort
    this.dry = ctx.createGain();
    this.wet = ctx.createGain();
    this.wet.gain.value = MUSIC.reverb.wet;
    const verb = ctx.createConvolver();
    verb.buffer = this.impulse(MUSIC.reverb.seconds);
    this.dry.connect(this.master);
    this.wet.connect(verb).connect(this.master);
    this.bus = ctx.createGain();
    this.bus.connect(this.dry);
    this.bus.connect(this.wet);
    this.noise = this.noiseBuffer(1);
    this.fluteWave = ctx.createPeriodicWave(new Float32Array([0, 1, 0.32, 0.12, 0.05, 0.02]), new Float32Array(6));
    this.setLevel(this.level);
    this.next = ctx.currentTime + 1;
    this.timer = setInterval(() => this.schedule(), TICK_MS);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.ctx.suspend();
      else if (MUSIC.volumes[this.level] > 0) this.ctx.resume().catch(() => {});
    });
  }

  setLevel(level) {
    this.level = level;
    if (!this.ctx) return;
    const g = this.master.gain;
    const now = this.ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(MUSIC.volumes[level], now + MUSIC.fadeSeconds);
    if (MUSIC.volumes[level] > 0 && this.ctx.state === 'suspended' && !document.hidden) this.ctx.resume().catch(() => {});
  }

  /** Stimmung für die Wahl des nächsten Stücks: titel, tag, abend, winter. */
  setMood(mood) {
    this.mood = mood;
  }

  pickPiece() {
    if (this.wish && PIECES[this.wish] && !this.lastPiece) return this.wish;
    const pool = (MOODS[this.mood] ?? MOODS.tag).filter((id) => PIECES[id]);
    const choices = pool.length > 1 ? pool.filter((id) => id !== this.lastPiece) : pool;
    return choices[Math.floor(Math.random() * choices.length)];
  }

  schedule() {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    if (!this.queue.length && now + LOOKAHEAD >= this.next && now >= this.pieceEnd) {
      const id = this.pickPiece();
      const { events, duration } = arrange(PIECES[id]);
      this.current = id;
      this.lastPiece = id;
      this.queue = events;
      this.pieceStart = Math.max(now + 0.1, this.next);
      this.pieceEnd = this.pieceStart + duration;
      const [a, b] = MUSIC.gap;
      this.next = this.pieceEnd + a + Math.random() * (b - a);
      if (PIECES[id].drone) this.drone(PIECES[id], this.pieceStart, duration);
    }
    const { time, velocity } = MUSIC.humanize;
    while (this.queue.length && this.pieceStart + this.queue[0].t < now + LOOKAHEAD) {
      const e = this.queue.shift();
      const t = Math.max(now, this.pieceStart + e.t + (Math.random() - 0.5) * 2 * time);
      const vel = e.vel * (1 - velocity / 2 + Math.random() * velocity);
      if (e.inst === 'flute') this.flute(t, e.midi, e.dur, vel);
      else if (e.inst === 'lute') this.pluck(t, e.midi, vel);
      else if (e.inst === 'drum') this.drum(t, vel);
      else if (e.inst === 'schelle') this.schelle(t, vel);
    }
  }

  // --- Instrumente -------------------------------------------------------------------------

  flute(t, midi, dur, vel) {
    const ctx = this.ctx;
    const f = freq(midi);
    const osc = ctx.createOscillator();
    osc.setPeriodicWave(this.fluteWave);
    osc.frequency.value = f;
    // Vibrato setzt bei längeren Tönen verzögert ein
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = 4.8 + Math.random() * 0.6;
    depth.gain.setValueAtTime(0, t);
    depth.gain.linearRampToValueAtTime(dur > 0.5 ? f * 0.006 : 0, t + Math.min(0.5, dur * 0.6));
    lfo.connect(depth).connect(osc.frequency);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2600;
    const g = ctx.createGain();
    const peak = 0.16 * vel;
    const end = t + Math.max(0.12, dur * 0.94);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.05);
    g.gain.linearRampToValueAtTime(peak * 0.82, t + 0.18);
    g.gain.setValueAtTime(peak * 0.82, end - 0.06);
    g.gain.linearRampToValueAtTime(0, end + 0.08);
    osc.connect(lp).connect(g).connect(this.bus);
    // Atemgeräusch beim Ansatz
    const n = ctx.createBufferSource();
    n.buffer = this.noise;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = f * 2;
    bp.Q.value = 1.5;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.05 * vel, t);
    ng.gain.exponentialRampToValueAtTime(0.004 * vel, t + 0.12);
    ng.gain.linearRampToValueAtTime(0, end + 0.05);
    n.connect(bp).connect(ng).connect(this.bus);
    osc.start(t);
    lfo.start(t);
    n.start(t);
    osc.stop(end + 0.1);
    lfo.stop(end + 0.1);
    n.stop(end + 0.1);
  }

  /** Gezupfte Saite: Karplus-Strong, einmal je Tonhöhe berechnet. */
  string(midi) {
    if (this.strings.has(midi)) return this.strings.get(midi);
    const rate = this.ctx.sampleRate;
    const len = Math.floor(rate * 2.4);
    const buf = this.ctx.createBuffer(1, len, rate);
    const out = buf.getChannelData(0);
    const period = Math.round(rate / freq(midi));
    const ring = new Float32Array(period);
    // Anzupfen: gefiltertes Rauschen (weicher Anschlag mit dem Finger)
    let prev = 0;
    for (let i = 0; i < period; i++) {
      prev = prev * 0.5 + (Math.random() * 2 - 1) * 0.5;
      ring[i] = prev;
    }
    const decay = midi < 50 ? 0.9975 : 0.9962;
    let idx = 0;
    for (let i = 0; i < len; i++) {
      const next = (idx + 1) % period;
      const v = ring[idx];
      ring[idx] = decay * 0.5 * (v + ring[next]);
      out[i] = v;
      idx = next;
    }
    this.strings.set(midi, buf);
    return buf;
  }

  pluck(t, midi, vel) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.string(midi);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2200;
    const g = ctx.createGain();
    g.gain.value = 0.32 * vel;
    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    let node = src.connect(lp).connect(g);
    if (pan) {
      pan.pan.value = -0.25;
      node = node.connect(pan);
    }
    node.connect(this.bus);
    src.start(t);
  }

  drone(piece, t, dur) {
    const ctx = this.ctx;
    const g = ctx.createGain();
    const level = 0.045 * piece.drone;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(level, t + 2.5);
    g.gain.setValueAtTime(level, t + dur - 4);
    g.gain.linearRampToValueAtTime(0, t + dur);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 700;
    lp.Q.value = 0.7;
    // langsames „Atmen" des Filters wie bei einer Drehleier
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.15;
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain).connect(lp.frequency);
    lp.connect(g).connect(this.bus);
    const root = piece.root - 24;
    const oscs = [[root, 0], [root + 7, 3], [root, -4]].map(([m, cents]) => {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = freq(m);
      o.detune.value = cents;
      o.connect(lp);
      return o;
    });
    for (const o of [...oscs, lfo]) {
      o.start(t);
      o.stop(t + dur + 0.1);
    }
  }

  drum(t, vel) {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(115, t);
    o.frequency.exponentialRampToValueAtTime(58, t + 0.22);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.21 * vel, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
    o.connect(g).connect(this.dry);
    // Fell: kurzes, dumpfes Rauschen
    const n = ctx.createBufferSource();
    n.buffer = this.noise;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 900;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.08 * vel, t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    n.connect(lp).connect(ng).connect(this.dry);
    o.start(t);
    o.stop(t + 0.45);
    n.start(t);
    n.stop(t + 0.12);
  }

  /** Schellentrommel: helles, kurzes Rauschen mit Klirren um 8 kHz, leicht rechts. */
  schelle(t, vel) {
    const ctx = this.ctx;
    const n = ctx.createBufferSource();
    n.buffer = this.noise;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 5200;
    const ring = ctx.createBiquadFilter();
    ring.type = 'peaking';
    ring.frequency.value = 7800 + Math.random() * 600;
    ring.Q.value = 3;
    ring.gain.value = 8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.09 * vel, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
    let node = n.connect(hp).connect(ring).connect(g);
    if (ctx.createStereoPanner) {
      const pan = ctx.createStereoPanner();
      pan.pan.value = 0.3;
      node = node.connect(pan);
    }
    node.connect(this.bus);
    n.start(t, Math.random() * 0.7);
    n.stop(t + 0.2);
  }

  // --- Hilfen ------------------------------------------------------------------------------

  noiseBuffer(seconds) {
    const rate = this.ctx.sampleRate;
    const buf = this.ctx.createBuffer(1, Math.floor(rate * seconds), rate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  impulse(seconds) {
    const rate = this.ctx.sampleRate;
    const len = Math.floor(rate * seconds);
    const buf = this.ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        // gedämpftes Rauschen: Holzstube statt Kathedrale
        lp = lp * 0.6 + (Math.random() * 2 - 1) * 0.4;
        d[i] = lp * (1 - i / len) ** 3;
      }
    }
    return buf;
  }
}
