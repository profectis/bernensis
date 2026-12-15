// Prüfwerkzeug für alle Startorte (tools/check-places.html, im Browser über den lokalen Server):
// Legt jeden Ort wie ein neues Spiel an (Ortskern, Startbetriebe, Wohnstufen) und rechnet zwei Jahre
// ohne Eingriff. Gemeldet wird, wenn Startbetriebe keinen Platz finden oder der Ort schrumpft.
// Das Ergebnis steht zusätzlich als JSON in <pre id="result"> (für Edge headless).

import { loadManifest, loadMap } from '../src/map/loader.js';
import { PLACES, PLACES_BY_ID, cantonOf } from '../src/data/places.js';
import { START_EXTRA } from '../src/data/balance.js';
import { createState } from '../src/core/state.js';
import { createTown } from '../src/buildings/town.js';
import { initRivals } from '../src/core/rivals.js';
import { settleHouses, refreshHouseLooks } from '../src/core/housing.js';
import { advanceStage } from '../src/core/stages.js';
import { STAGES } from '../src/data/balance.js';
import { influence, dayTick } from '../src/core/economy.js';
import { checkUnlocks } from '../src/core/unlocks.js';
import { DAYS_PER_YEAR } from '../src/core/time.js';

const params = new URLSearchParams(location.search);
const only = params.get('ort');
const canton = params.get('kanton');
const YEARS = Number(params.get('jahre') ?? 2);
// Grenzen für das Ergebnis
const SHRINK_BAD = 0.6; // weniger als 60 % der Anfangsbevölkerung: schlecht
const SHRINK_WARN = 0.85;

const tbody = document.querySelector('#out tbody');
const status = document.getElementById('status');

// Erwartet sind die Startbetriebe des Ortes; Zugaben aus START_EXTRA (ifBuilt) sind ein Bonus
const expectedBuildings = (place) => ({ ...(place.start?.buildings ?? {}) });

async function check(manifest, place) {
  const map = await loadMap(manifest.local[place.id]);
  const s = createState(place.id, 'normal');
  const town = createTown(map, place);
  s.towns[place.id] = town;
  initRivals(s);
  settleHouses(s);
  refreshHouseLooks(s);
  s.housingSettled = true;
  s.houseLooks = 2;
  s.stage = STAGES[0].id;
  while (advanceStage(s, influence(s).total));
  checkUnlocks(s);

  const want = expectedBuildings(place);
  const notes = [];
  const missing = [];
  for (const [t, n] of Object.entries(want)) {
    const have = town.buildings.filter((b) => b.type === t).length;
    // ersetzt durch eine Regel (ifLacking): nur melden, wenn auch der Ersatz fehlt
    const alt = START_EXTRA.find((r) => r.ifLacking === t);
    const covered = alt && Object.keys(alt.add).every((a) => town.buildings.some((b) => b.type === a));
    if (have < n && !covered) missing.push(`${t} ${have}/${n}`);
    else if (have < n) notes.push(`${t} → ${Object.keys(alt.add).join(', ')}`);
  }
  const pop0 = s.population;
  const pops = [];
  const events = {};
  for (let y = 0; y < YEARS; y++) {
    for (let d = 0; d < DAYS_PER_YEAR; d++) {
      for (const ev of dayTick(s)) events[ev.id] = (events[ev.id] ?? 0) + 1;
    }
    pops.push(s.population);
  }
  const end = pops[pops.length - 1];
  const verdict = missing.length || end < pop0 * SHRINK_BAD ? 'bad' : end < pop0 * SHRINK_WARN ? 'warn' : 'ok';
  return { id: place.id, canton: cantonOf(place), missing, notes, pop0, pops, hunger: events.hunger ?? 0, cold: events.cold ?? 0, verdict };
}

function row(r) {
  const tr = document.createElement('tr');
  const cells = [
    PLACES_BY_ID[r.id].name, r.canton, r.error ?? (r.missing.length ? r.missing.join(', ') : r.notes.length ? r.notes.join(', ') : '✓'),
    r.pop0, r.pops?.[0] ?? '', r.pops?.[1] ?? '', r.hunger ?? '', r.cold ?? '',
    { ok: 'gut', warn: 'schrumpft', bad: r.error ? 'Fehler' : r.missing?.length ? 'Betriebe fehlen' : 'schrumpft stark' }[r.verdict],
  ];
  for (const c of cells) {
    const td = document.createElement('td');
    td.textContent = c;
    tr.appendChild(td);
  }
  tr.lastChild.className = r.verdict;
  tbody.appendChild(tr);
}

const manifest = await loadManifest();
const places = PLACES.filter((p) => manifest.local[p.id] && (!only || p.id === only) && (!canton || cantonOf(p) === canton));
const results = [];
for (const [i, p] of places.entries()) {
  status.textContent = `Prüfe ${i + 1}/${places.length}: ${p.name} …`;
  let r;
  try {
    r = await check(manifest, p);
  } catch (e) {
    r = { id: p.id, canton: cantonOf(p), verdict: 'bad', error: String(e) };
  }
  results.push(r);
  row(r);
}
const count = (v) => results.filter((r) => r.verdict === v).length;
status.textContent = `Fertig: ${results.length} Orte – ${count('ok')} gut, ${count('warn')} schrumpfen, ${count('bad')} mit Problemen.`;
const pre = document.getElementById('result');
pre.textContent = JSON.stringify(results);
window.checkResult = results;
