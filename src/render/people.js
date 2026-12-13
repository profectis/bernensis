// Leute im Ort – reine Darstellung, nichts davon steht im Spielstand.
// Am Morgen gehen Bauern, Holzfäller, Fischer und Steinbrecher aus den Häusern zur Arbeit,
// am Abend wieder heim; tagsüber sind Leute zum Markt, zur Kirche oder zu Nachbarn unterwegs.
// Nachts gehen die Nachtwächter der Wachen (guards in buildings.js) mit Laternen durch die Gassen.
// Wie viele unterwegs sind, hängt von Einwohnern, besetzten Arbeitsplätzen und Jahreszeit ab.
// Fischer am See rudern morgens mit dem Boot einige Felder hinaus und abends zurück an den Steg.

import { BUILDINGS } from '../data/buildings.js';
import { SEASONAL } from '../data/balance.js';
import { findPath } from '../map/pathfind.js';
import { hash2 } from '../map/noise.js';
import { PeopleSprites, OUTFITS } from './sprites/people.js';
import { TILE } from './sprites/terrain.js';
import { hex } from './palette.js';

const SPEED = 11; // Welt-Pixel pro Sekunde
const GUARD_SPEED = 7;
const MAX_PEOPLE = 70;
const ROUTES_PER_FRAME = 3;
const ROLE_OF = { hof: 'bauer', holzfaeller: 'holz', fischer: 'fischer', steinbruch: 'stein', markt: 'markt', jagd: 'holz', schaeferei: 'bauer' };
const WORKS = new Set(['bauer', 'holz', 'fischer', 'stein']); // Arme hoch beim Arbeiten
const BOAT_TRIP = 0.05; // Anteil des Tageslaufs für die Fahrt hinaus bzw. zurück
const BOAT_REACH = 7; // so viele Felder rudert ein Boot höchstens hinaus

export class People {
  constructor() {
    this.sprites = new PeopleSprites();
    this.agents = new Map();
    this.map = null;
    this.settlement = null;
    this.rosterKey = null;
  }

  /** Ort wechseln oder geändert (Bauen, Abreissen): Wege neu berechnen, Leute bleiben, wo möglich. */
  setSettlement(map, settlement) {
    if (map !== this.map || !settlement) this.agents.clear();
    this.map = map;
    this.settlement = settlement;
    this.costGrid = null;
    this.routes = new Map();
    this.spots = new Map();
    this.rosterKey = null;
    this.boatList = null;
    for (const a of this.agents.values()) a.route = null;
  }

  // ---------------------------------------------------------------------------
  // Ruderboote der Fischer (nur am See)

  /** Je Fischerhütte am See ein Boot: Steg (See-Feld am Ufer) und Fangplatz draussen. */
  boats() {
    if (this.boatList) return this.boatList;
    const m = this.map;
    const lake = (x, y) => m.inBounds(x, y) && m.terrainAt(x, y).id === 'see';
    const list = [];
    for (const b of this.settlement.objects) {
      if (b.type !== 'fischer') continue;
      let dock = null;
      let best = Infinity;
      for (let y = b.y - 2; y < b.y + b.h + 2; y++) {
        for (let x = b.x - 2; x < b.x + b.w + 2; x++) {
          const d = Math.hypot(x - b.x, y - b.y);
          if (lake(x, y) && d < best) {
            best = d;
            dock = [x, y];
          }
        }
      }
      if (!dock) continue;
      // Hinaus Richtung Seemitte: Schwerpunkt des Wassers im Umkreis
      let sx = 0;
      let sy = 0;
      for (let y = dock[1] - 8; y <= dock[1] + 8; y++) {
        for (let x = dock[0] - 8; x <= dock[0] + 8; x++) {
          if (lake(x, y)) {
            sx += x - dock[0];
            sy += y - dock[1];
          }
        }
      }
      const len = Math.hypot(sx, sy) || 1;
      const seed = hash2(b.x, b.y, 53);
      // Fangplatz: leicht schräg, damit nicht alle Boote auf einer Linie liegen
      const ang = Math.atan2(sy, sx) + (seed - 0.5) * 0.8;
      let out = dock;
      for (let k = 1; k <= BOAT_REACH; k++) {
        const x = Math.round(dock[0] + Math.cos(ang) * k);
        const y = Math.round(dock[1] + Math.sin(ang) * k);
        if (!lake(x, y)) break;
        out = [x, y];
      }
      const outfits = OUTFITS.fischer;
      const [hair, coat] = outfits[Math.floor(seed * outfits.length)];
      list.push({ dock, out, seed, hair, coat, along: Math.abs(sx / len) >= Math.abs(sy / len) });
    }
    this.boatList = list;
    return list;
  }

  /** Boote zeichnen: am Steg vertäut, unterwegs rudernd, draussen beim Fischen. */
  drawBoats(ctx, env, time) {
    if (!this.settlement) return;
    const { phase, daylight: dl } = env;
    const working = (env.town?.employment ?? 1) > 0;
    for (const boat of this.boats()) {
      const start = 0.03 + boat.seed * 0.06;
      const end = dl - 0.14 + boat.seed * 0.04;
      const px = (t) => [t[0] * TILE + 8, t[1] * TILE + 8];
      const [ax, ay] = px(boat.dock);
      const [bx, by] = px(boat.out);
      let x = ax;
      let y = ay;
      let rowing = false;
      let manned = false;
      if (working && phase >= start && phase < end + BOAT_TRIP) {
        manned = true;
        let f = 1;
        if (phase < start + BOAT_TRIP) f = (phase - start) / BOAT_TRIP;
        else if (phase >= end) f = 1 - (phase - end) / BOAT_TRIP;
        rowing = f < 1;
        x = ax + (bx - ax) * f;
        y = ay + (by - ay) * f;
        if (!rowing) {
          // beim Fischen treibt das Boot langsam hin und her
          const drift = Math.sin(time * 0.25 + boat.seed * 6) * 5;
          x += boat.along ? 0 : drift;
          y += boat.along ? drift : 0;
        }
      }
      this.drawBoat(ctx, Math.round(x), Math.round(y), boat, rowing, manned, time);
    }
  }

  drawBoat(ctx, x, y, boat, rowing, manned, time) {
    const px = (key, dx, dy, w = 1, h = 1) => {
      ctx.fillStyle = hex(key);
      if (boat.along) ctx.fillRect(x + dx, y + dy, w, h);
      else ctx.fillRect(x + dy, y + dx, h, w); // um 90° gedreht
    };
    const stroke = Math.floor(time * 4 + boat.seed * 4) % 2;
    // Kielwasser beim Rudern
    if (rowing) {
      ctx.globalAlpha = 0.6;
      px('B', -7 - stroke, -1, 2, 1);
      px('B', -7 - stroke, 1, 2, 1);
      ctx.globalAlpha = 1;
    }
    // Schatten, Rumpf (spitz an beiden Enden), Duchten
    ctx.globalAlpha = 0.3;
    px('w', -4, 2, 9, 1);
    ctx.globalAlpha = 1;
    px('l', -4, -1, 9, 3);
    px('l', -5, 0, 11, 1);
    px('n', -3, 0, 7, 1);
    px('m', -1, -1, 1, 3);
    if (manned) {
      // Fischer mit Hut, Ruder links und rechts
      px(boat.coat, 0, 0, 2, 1);
      px(boat.hair, 1, 0);
      const ox = rowing ? (stroke ? -1 : 1) : 0;
      px('k', ox, -3, 1, 2);
      px('k', ox, 2, 1, 2);
      if (!rowing) px('u', 3, 2, 2, 1); // Netz im Wasser
    } else {
      px('k', -2, 2, 4, 1); // Ruder eingezogen
    }
  }

  // ---------------------------------------------------------------------------
  // Gelände

  cost(i) {
    if (!this.costGrid) {
      const m = this.map;
      const s = this.settlement;
      const N = m.width * m.height;
      const g = new Float32Array(N);
      for (let k = 0; k < N; k++) {
        const t = m.terrainAt(k % m.width, Math.floor(k / m.width));
        if (s.path[k]) g[k] = 1; // Wege und Brücken
        else if (t.water || s.occupied[k] >= 0) g[k] = Infinity;
        else g[k] = t.id === 'wald' ? 3 : t.id === 'fels' || t.id === 'gebirge' ? 4 : 2;
      }
      this.costGrid = g;
    }
    return this.costGrid[i];
  }

  route(from, to) {
    const key = `${from}>${to}`;
    if (!this.routes.has(key)) {
      const m = this.map;
      this.routes.set(key, findPath(m.width, m.height, from, to, (i) => this.cost(i)));
    }
    return this.routes.get(key);
  }

  /** Tile vor dem Gebäude (Süden zuerst), auf dem man stehen kann. */
  door(b) {
    const key = `door:${b.x},${b.y}`;
    if (this.spots.has(key)) return this.spots.get(key);
    const m = this.map;
    const cand = [];
    for (let x = b.x; x < b.x + b.w; x++) cand.push([x, b.y + b.h], [x, b.y - 1]);
    for (let y = b.y; y < b.y + b.h; y++) cand.push([b.x - 1, y], [b.x + b.w, y]);
    const mid = b.x + (b.w - 1) / 2;
    cand.sort((p, q) => (p[1] < b.y) - (q[1] < b.y) || Math.abs(p[0] - mid) - Math.abs(q[0] - mid));
    const ok = cand.filter(([x, y]) => m.inBounds(x, y) && this.cost(m.index(x, y)) < Infinity);
    const prefer = ok.find(([x, y]) => this.settlement.path[m.index(x, y)]) ?? ok[0];
    const tile = prefer ? m.index(prefer[0], prefer[1]) : m.index(b.x, b.y);
    this.spots.set(key, tile);
    return tile;
  }

  /** Arbeitsplätze rund um ein Gebäude: Äcker, Waldrand, Ufer … */
  workSpots(b, role) {
    const key = `work:${b.x},${b.y}:${role}`;
    if (this.spots.has(key)) return this.spots.get(key);
    const m = this.map;
    const free = (i) => this.cost(i) < Infinity && !this.settlement.path[i];
    let spots = [];
    const around = (r, test) => {
      for (let y = b.y - r; y < b.y + b.h + r; y++) {
        for (let x = b.x - r; x < b.x + b.w + r; x++) {
          if (!m.inBounds(x, y)) continue;
          const i = m.index(x, y);
          if (free(i) && test(x, y, i)) spots.push(i);
        }
      }
    };
    if (role === 'bauer') spots = (b.fields ?? []).filter(free);
    else if (role === 'holz') around(4, (x, y) => m.terrainAt(x, y).id === 'wald');
    else if (role === 'fischer') {
      around(2, (x, y) => [[0, 1], [1, 0], [0, -1], [-1, 0]].some(([dx, dy]) => m.inBounds(x + dx, y + dy) && m.terrainAt(x + dx, y + dy).water));
    } else if (role === 'stein') around(2, () => true);
    else if (role === 'markt') around(1, () => true);
    if (!spots.length) spots = [this.door(b)];
    this.spots.set(key, spots);
    return spots;
  }

  patrolSpots(g) {
    const key = `patrol:${g.x},${g.y}`;
    if (this.spots.has(key)) return this.spots.get(key);
    const m = this.map;
    const r = BUILDINGS[g.type].guards.radius;
    const spots = [];
    for (let y = g.y - r; y <= g.y + g.h + r; y++) {
      for (let x = g.x - r; x <= g.x + g.w + r; x++) {
        if (!m.inBounds(x, y) || Math.hypot(x - g.x, y - g.y) > r) continue;
        const i = m.index(x, y);
        if (this.settlement.path[i] && !m.terrainAt(x, y).water) spots.push(i);
      }
    }
    if (!spots.length) spots.push(this.door(g));
    this.spots.set(key, spots);
    return spots;
  }

  // ---------------------------------------------------------------------------
  // Wer ist heute unterwegs?

  /** town: { month, employment, population } – für fremde Orte geschätzt. */
  roster(town) {
    const objects = this.settlement.objects;
    const houses = objects.filter((o) => BUILDINGS[o.type]?.housing);
    const pop = town.population ?? houses.length * 4;
    const emp = town.employment ?? 1;
    const key = `${town.month}:${Math.round(emp * 10)}:${Math.round(pop / 10)}:${objects.length}`;
    if (key === this.rosterKey) return null;
    this.rosterKey = key;
    if (!houses.length) return [];

    const centerOf = (b) => [b.x + b.w / 2, b.y + b.h / 2];
    const homeNear = (b, seed) => {
      const [cx, cy] = centerOf(b);
      const near = houses
        .map((h) => [h, Math.hypot(h.x - cx, h.y - cy)])
        .sort((p, q) => p[1] - q[1])
        .slice(0, 5);
      return near[Math.floor(seed * near.length)][0];
    };
    const specs = [];
    const guards = [];
    for (const b of objects) {
      const def = BUILDINGS[b.type];
      if (!def) continue;
      if (def.guards) {
        const n = def.workers ? Math.round(def.guards.watchmen * emp) : def.guards.watchmen;
        for (let k = 0; k < n; k++) {
          const seed = hash2(b.x * 7 + k, b.y, 41);
          guards.push({ key: `wache:${b.x},${b.y}:${k}`, role: 'wache', post: b, home: homeNear(b, seed), seed, k });
        }
      }
      const role = ROLE_OF[b.type];
      if (!role) continue;
      const season = def.season ? SEASONAL[def.season][town.month] : 1;
      if (season < 0.15 || !emp) continue; // im Winter ruhen die Felder
      const n = Math.max(1, Math.round(def.workers * emp * 0.6));
      for (let k = 0; k < n; k++) {
        const seed = hash2(b.x * 7 + k, b.y, 43);
        specs.push({ key: `${role}:${b.x},${b.y}:${k}`, role, work: b, home: homeNear(b, seed), seed, busy: season });
      }
    }
    // Leute, die tagsüber zum Markt, zur Kirche oder zu Nachbarn gehen
    const places = objects.filter((o) => ['markt', 'kapelle', 'kirche', 'schloss', 'turm', 'lagerhaus'].includes(o.type));
    const strollers = Math.min(16, Math.round(pop / 25));
    for (let k = 0; k < strollers; k++) {
      const seed = hash2(k, 3, 47);
      specs.push({ key: `leute:${k}`, role: 'leute', home: houses[Math.floor(seed * houses.length)], places, houses, seed });
    }
    return [...guards, ...specs].slice(0, MAX_PEOPLE);
  }

  applyRoster(specs) {
    const keep = new Set(specs.map((s) => s.key));
    for (const k of this.agents.keys()) if (!keep.has(k)) this.agents.delete(k);
    for (const spec of specs) {
      const a = this.agents.get(spec.key);
      if (a) {
        a.spec = spec;
        continue;
      }
      const outfits = OUTFITS[spec.role];
      const [hair, coat] = outfits[Math.floor(spec.seed * outfits.length)];
      this.agents.set(spec.key, {
        spec, hair, coat, state: 'new', x: 0, y: 0, goal: null, route: null, ri: 0,
        wait: 0, anim: spec.seed * 3, carry: false, toggle: false, homeward: false,
        ox: Math.round((spec.seed * 7) % 5) - 2, oy: Math.round((spec.seed * 13) % 5) - 2,
      });
    }
  }

  // ---------------------------------------------------------------------------
  // Tagesablauf

  /** Ist die Figur gerade draussen? (Phase 0 = Sonnenaufgang, dl = Ende des Tageslichts) */
  outside(a, phase, dl) {
    const { role, seed, k } = a.spec;
    if (role === 'wache') return k === 0 || this.night(phase, dl); // tagsüber steht einer vor dem Wachthaus
    if (role === 'leute') return phase > 0.06 + seed * 0.12 && phase < dl - 0.02 + seed * 0.06;
    return phase > 0.02 + seed * 0.08 && phase < dl - 0.1 + seed * 0.07;
  }

  night(phase, dl) {
    return phase > dl - 0.03 || phase < 0.03;
  }

  nextGoal(a, phase, dl) {
    const s = a.spec;
    const pick = (list) => list[Math.floor(Math.random() * list.length)];
    a.carry = false;
    switch (s.role) {
      case 'wache':
        return this.night(phase, dl) ? pick(this.patrolSpots(s.post)) : this.door(s.post);
      case 'leute': {
        // Spaziergänge bleiben in der Nachbarschaft
        const h = s.home;
        const near = (list) => list.filter((o) => Math.hypot(o.x - h.x, o.y - h.y) < 18);
        const places = near(s.places);
        const houses = near(s.houses);
        const p = places.length && Math.random() < 0.5 ? pick(places) : pick(houses.length ? houses : [h]);
        return p.type === 'markt' ? pick(this.workSpots(p, 'markt')) : this.door(p);
      }
      case 'holz':
      case 'bauer': {
        // Holzfäller pendeln zwischen Wald und Holzplatz; in der Ernte tragen Bauern Garben heim
        const haul = s.role === 'holz' || s.busy >= 1.2;
        a.toggle = haul ? !a.toggle : false;
        if (a.toggle) {
          a.carry = true;
          return this.door(s.work);
        }
        return pick(this.workSpots(s.work, s.role));
      }
      default:
        return pick(this.workSpots(s.work, s.role));
    }
  }

  placeAt(a, tile) {
    const W = this.map.width;
    a.x = (tile % W) * TILE + 8 + a.ox;
    a.y = Math.floor(tile / W) * TILE + 10 + a.oy;
  }

  tileOf(a) {
    return this.map.index(
      Math.max(0, Math.min(this.map.width - 1, Math.floor(a.x / TILE))),
      Math.max(0, Math.min(this.map.height - 1, Math.floor(a.y / TILE))),
    );
  }

  /** dt in Sekunden (0 in der Pause); env: { phase, daylight, town }. */
  update(dt, env) {
    if (!this.settlement) return;
    const specs = this.roster(env.town);
    if (specs) this.applyRoster(specs);
    const { phase, daylight: dl } = env;
    let budget = ROUTES_PER_FRAME;

    for (const a of this.agents.values()) {
      const out = this.outside(a, phase, dl);
      a.anim += dt;
      if (a.state === 'new') {
        // Beim Laden: wer gerade draussen ist, steht schon an seinem Platz
        if (out) {
          this.placeAt(a, this.nextGoal(a, phase, dl));
          a.state = 'stay';
          a.wait = 1 + Math.random() * 6;
        } else {
          a.state = 'home';
        }
        continue;
      }
      if (a.state === 'home') {
        if (!out || !dt) continue;
        this.placeAt(a, this.door(a.spec.home));
        a.homeward = false;
        a.goal = this.nextGoal(a, phase, dl);
        a.state = 'go';
      }
      if (!out && a.spec.role !== 'wache') {
        // Feierabend: wer noch unterwegs ist, kehrt um
        if (a.state === 'stay') a.wait = Math.min(a.wait, 0.5 + a.spec.seed);
        if (a.state === 'go' && !a.homeward) {
          a.goal = this.door(a.spec.home);
          a.homeward = true;
          a.route = null;
          a.carry = false;
        }
      }
      if (a.state === 'stay') {
        a.wait -= dt;
        if (a.wait > 0) continue;
        if (out) {
          a.goal = this.nextGoal(a, phase, dl);
          a.homeward = false;
        } else {
          a.goal = this.door(a.spec.home);
          a.homeward = true;
          a.carry = false;
        }
        a.route = null;
        a.state = 'go';
      }
      if (a.state === 'go') {
        if (!a.route) {
          if (budget <= 0) continue;
          budget--;
          const r = this.route(this.tileOf(a), a.goal);
          if (!r) {
            // kein Weg (z. B. zugebaut): direkt ans Ziel setzen
            this.placeAt(a, a.goal);
            this.arrive(a);
            continue;
          }
          a.route = r;
          a.ri = 1;
        }
        this.walk(a, dt);
      }
    }
  }

  walk(a, dt) {
    const W = this.map.width;
    let step = (a.spec.role === 'wache' ? GUARD_SPEED : SPEED) * dt;
    while (step > 0 && a.ri < a.route.length) {
      const t = a.route[a.ri];
      const tx = (t % W) * TILE + 8 + a.ox;
      const ty = Math.floor(t / W) * TILE + 10 + a.oy;
      const dx = tx - a.x;
      const dy = ty - a.y;
      const d = Math.hypot(dx, dy);
      if (d <= step) {
        a.x = tx;
        a.y = ty;
        step -= d;
        a.ri++;
      } else {
        a.x += (dx / d) * step;
        a.y += (dy / d) * step;
        step = 0;
      }
    }
    if (a.ri >= a.route.length) this.arrive(a);
  }

  arrive(a) {
    a.route = null;
    if (a.homeward) {
      a.state = 'home';
      return;
    }
    a.state = 'stay';
    const role = a.spec.role;
    a.wait = role === 'wache' ? 2 + Math.random() * 4 : a.carry ? 1 + Math.random() : 4 + Math.random() * 8;
    a.carry = false;
  }

  // ---------------------------------------------------------------------------
  // Zeichnen

  draw(ctx, tx0, ty0, tx1, ty1) {
    const list = [];
    for (const a of this.agents.values()) {
      if (a.state === 'home' || a.state === 'new') continue;
      const x = a.x / TILE;
      const y = a.y / TILE;
      if (x < tx0 - 1 || y < ty0 - 1 || x > tx1 + 2 || y > ty1 + 2) continue;
      list.push(a);
    }
    list.sort((p, q) => p.y - q.y);
    ctx.fillStyle = 'rgba(30, 23, 18, 0.25)';
    for (const a of list) ctx.fillRect(Math.round(a.x) - 1, Math.round(a.y) + 2, 4, 1);
    for (const a of list) {
      const guard = a.spec.role === 'wache';
      let frame = 'stand';
      if (a.state === 'go') frame = a.carry ? 'carry' : Math.floor(a.anim * 5) % 2 ? 'walk' : 'stand';
      else if (WORKS.has(a.spec.role) && a.state === 'stay') frame = Math.floor(a.anim * 2.2) % 2 ? 'work' : 'stand';
      ctx.drawImage(this.sprites.get(a.hair, a.coat, frame, guard), Math.round(a.x) - 2, Math.round(a.y) - 4);
    }
  }

  /** Laternen der Nachtwächter (Welt-Pixel), wenn es dunkel ist. */
  lanterns(phase, dl) {
    if (!this.night(phase, dl)) return [];
    const out = [];
    for (const a of this.agents.values()) {
      if (a.spec.role !== 'wache' || a.state === 'home' || a.state === 'new') continue;
      out.push([Math.round(a.x) + 3, Math.round(a.y) - 1]);
    }
    return out;
  }
}
