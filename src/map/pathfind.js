// Wegsuche auf dem Tile-Raster (A*). cost(i) liefert die Kosten, ein Tile zu betreten, oder
// Infinity für unpassierbar. Gibt die Tile-Indizes vom Start bis zum Ziel zurück oder null,
// wenn kein Weg innerhalb von maxNodes Schritten gefunden wird.
// diagonal: auch schräg gehen (ohne Ecken abzuschneiden) – natürlichere Linien für Strassen;
// das Ergebnis ist dann nur 8-verbunden (siehe staircase()).
// water(i): Tiles, die nur auf geraden Brücken gequert werden – dort geht es in der Richtung
// weiter, in der man hineingekommen ist, und schräg darf man weder hinein noch hinaus.

export function findPath(width, height, start, goal, cost, maxNodes = 8000, diagonal = false, water = null) {
  if (start === goal) return [start];
  const gx = goal % width;
  const gy = Math.floor(goal / width);
  const h = diagonal
    ? (i) => {
      const dx = Math.abs((i % width) - gx);
      const dy = Math.abs(Math.floor(i / width) - gy);
      return Math.max(dx, dy) + (Math.SQRT2 - 1) * Math.min(dx, dy);
    }
    : (i) => Math.abs((i % width) - gx) + Math.abs(Math.floor(i / width) - gy);
  const dirs = diagonal ? NEIGHBOURS8 : NEIGHBOURS;
  const g = new Map([[start, 0]]);
  const prev = new Map();
  const heap = new Heap();
  heap.push(start, h(start));
  let expanded = 0;
  while (heap.size) {
    const i = heap.pop();
    if (i === goal) {
      const out = [i];
      for (let k = prev.get(i); k !== undefined; k = prev.get(k)) out.push(k);
      return out.reverse();
    }
    if (++expanded > maxNodes) return null;
    const x = i % width;
    const y = Math.floor(i / width);
    const gi = g.get(i);
    const from = prev.get(i);
    const onBridge = water && from !== undefined && water(i);
    for (const [dx, dy] of dirs) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
      const j = ny * width + nx;
      if (onBridge && j - i !== i - from) continue; // Brücken laufen gerade
      let c = j === goal ? 1 : cost(j);
      if (c === Infinity) continue;
      if (dx && dy) {
        // schräg nur, wenn beide Nachbarn passierbar sind (und kein Wasser im Spiel ist)
        const p = y * width + nx;
        const q = ny * width + x;
        if (cost(p) === Infinity || cost(q) === Infinity) continue;
        if (water && (water(i) || water(j) || water(p) || water(q))) continue;
        c *= Math.SQRT2;
      }
      const ng = gi + c;
      if (ng >= (g.get(j) ?? Infinity)) continue;
      g.set(j, ng);
      prev.set(j, i);
      heap.push(j, ng + h(j));
    }
  }
  return null;
}

const NEIGHBOURS = [[0, 1], [1, 0], [0, -1], [-1, 0]];
const NEIGHBOURS8 = [...NEIGHBOURS, [1, 1], [1, -1], [-1, 1], [-1, -1]];

/** Schräge Schritte in Treppenstufen auflösen (über das günstigere Zwischen-Tile). */
export function staircase(width, path, cost) {
  const out = [path[0]];
  for (let k = 1; k < path.length; k++) {
    const a = path[k - 1];
    const b = path[k];
    const ax = a % width;
    const ay = Math.floor(a / width);
    const bx = b % width;
    const by = Math.floor(b / width);
    if (ax !== bx && ay !== by) {
      const p = ay * width + bx;
      const q = by * width + ax;
      out.push(cost(p) <= cost(q) ? p : q);
    }
    out.push(b);
  }
  return out;
}

/** Kleiner Binär-Heap (kleinste Priorität zuerst). */
class Heap {
  constructor() {
    this.items = [];
    this.prios = [];
  }

  get size() {
    return this.items.length;
  }

  push(item, prio) {
    const a = this.items;
    const p = this.prios;
    let k = a.length;
    a.push(item);
    p.push(prio);
    while (k > 0) {
      const parent = (k - 1) >> 1;
      if (p[parent] <= prio) break;
      a[k] = a[parent];
      p[k] = p[parent];
      k = parent;
    }
    a[k] = item;
    p[k] = prio;
  }

  pop() {
    const a = this.items;
    const p = this.prios;
    const top = a[0];
    const lastItem = a.pop();
    const lastPrio = p.pop();
    if (a.length) {
      let k = 0;
      for (;;) {
        let c = 2 * k + 1;
        if (c >= a.length) break;
        if (c + 1 < a.length && p[c + 1] < p[c]) c++;
        if (p[c] >= lastPrio) break;
        a[k] = a[c];
        p[k] = p[c];
        k = c;
      }
      a[k] = lastItem;
      p[k] = lastPrio;
    }
    return top;
  }
}
