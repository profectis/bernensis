// Einstieg: lädt Karten und Spielstand, verbindet Renderer, Kamera, Eingabe, HUD und Wirtschaft
// und startet die Schleife.

import { loadManifest, loadMap } from './map/loader.js';
import { Renderer } from './render/renderer.js';
import { Camera } from './render/camera.js';
import { Minimap } from './render/minimap.js';
import { TILE } from './render/sprites/terrain.js';
import { Input } from './ui/input.js';
import { Hud } from './ui/hud.js';
import { BuildBar } from './ui/buildbar.js';
import { createState } from './core/state.js';
import { Clock, dateOf } from './core/time.js';
import { townStats, weekTick, canAfford, pay } from './core/economy.js';
import { saveGame, loadGame } from './core/save.js';
import { PLACES_BY_ID } from './data/places.js';
import { BUILDINGS, BUILD_ORDER } from './data/buildings.js';
import { BALANCE, RESOURCES } from './data/balance.js';
import { layoutSettlement, objectAt } from './buildings/settlement.js';
import { createTown, indexTown, addBuilding, removeBuilding } from './buildings/town.js';
import { checkPlacement } from './buildings/placement.js';
import { TEXT } from './data/texts.js';

const canvas = document.getElementById('game');
const minimapCanvas = document.getElementById('minimap');

const renderer = new Renderer(canvas);
const camera = new Camera();
const minimap = new Minimap(minimapCanvas);
const clock = new Clock();
let manifest = null;
let state = null;
let townIdx = null; // Laufzeit-Index des eigenen Ortes (src/buildings/town.js)
let current = null; // { map, mode, settlement, own }
let overviewCamera = null;
let hover = null; // { tile: [x, y], region, place, preview, cssX, cssY }
let tool = null; // Gebäudetyp oder 'abreissen'
let resumeSpeed = 1;
let lastSave = null;
let saveTimer = 0;

const fmt = (n, digits = 0) =>
  n.toLocaleString('de-CH', { minimumFractionDigits: digits, maximumFractionDigits: digits });
const costText = (cost = {}) => Object.entries(cost).map(([r, n]) => TEXT.amount(n, TEXT.resources[r])).join(', ');
const missing = (cost = {}) => Object.entries(cost).find(([r, n]) => state.resources[r] < n)?.[0] ?? null;

const hud = new Hud({
  onBack: () => showOverview(),
  onHelp: () => hud.toggleHelp(),
  onSpeed: (i) => setSpeed(i),
  onMenu: () => openMenu(),
  onSave: () => {
    doSave();
    openMenu();
  },
  onLoad: () => doLoad(),
  onNew: () => doNew(),
  resourceTooltip: (id) => resourceTooltip(id),
});

const buildbar = new BuildBar({
  sprites: renderer.buildings,
  hud,
  onSelect: (t) => setTool(tool === t ? null : t),
  describe: (t) => describeTool(t),
});

function defaultZoom() {
  return Math.max(1, Math.round(renderer.dpr * 2));
}

// ---------------------------------------------------------------------------
// Ansichten

function viewFor(map, mode, settlement) {
  const ownedRegions = new Set([...state.ownedPlaceIds].map((id) => map.regionIndexOf(id)).filter(Boolean));
  return {
    mode,
    homeRegion: mode === 'local' ? map.regionIndexOf(map.placeId) : 0,
    ownedRegions,
    ownedPlaces: state.ownedPlaceIds,
    settlement,
  };
}

function townView() {
  return { objects: state.town.buildings, occupied: townIdx.occupied, path: townIdx.path, field: townIdx.field };
}

function activate(map, mode) {
  const own = mode === 'local' && map.placeId === state.playerPlaceId;
  let settlement = null;
  if (own) {
    townIdx = indexTown(map, state.town);
    settlement = townView();
  } else if (mode === 'local') {
    settlement = layoutSettlement(map, PLACES_BY_ID[map.placeId]);
  }
  current = { map, mode, settlement, own };
  renderer.setMap(map, viewFor(map, mode, settlement));
  minimap.setMap(map, renderer);
  camera.setWorld(map.width * TILE, map.height * TILE);
  hud.setView(map);
  buildbar.show(own);
  if (!own) setTool(null);
  hover = null;
  hud.hideTooltip();
}

function centerOnPlace(map, placeId) {
  const p = map.places.find((q) => q.id === placeId);
  if (p) camera.centerOn((p.x + 0.5) * TILE, (p.y + 0.5) * TILE);
}

async function showOverview() {
  if (current?.mode === 'overview') return;
  const map = await loadMap(manifest.overview);
  activate(map, 'overview');
  if (overviewCamera) {
    camera.setZoom(overviewCamera.zoom);
    camera.centerOn(overviewCamera.x, overviewCamera.y);
  } else {
    camera.setZoom(defaultZoom());
    centerOnPlace(map, state.playerPlaceId);
  }
}

async function openPlace(placeId) {
  const path = manifest.local[placeId];
  if (!path) return;
  if (current?.mode === 'overview') overviewCamera = { x: camera.x, y: camera.y, zoom: camera.zoom };
  hud.setLoading(TEXT.loading);
  try {
    const map = await loadMap(path);
    activate(map, 'local');
    camera.setZoom(defaultZoom());
    centerOnPlace(map, placeId);
  } finally {
    hud.setLoading(null);
  }
}

// ---------------------------------------------------------------------------
// Spielstand

/** Spiel mit einem Zustand beginnen (neu oder geladen) und den eigenen Ort öffnen. */
async function enter(s) {
  if (!s.town) {
    const map = await loadMap(manifest.local[s.playerPlaceId]);
    s.town = createTown(map, PLACES_BY_ID[s.playerPlaceId]);
  }
  state = s;
  tool = null;
  current = null;
  overviewCamera = null;
  resumeSpeed = state.speed || 1;
  await openPlace(state.playerPlaceId);
  updateHud();
}

function doSave(silent = false) {
  try {
    lastSave = saveGame(state);
    if (!silent) hud.toast(TEXT.saved, 'good');
  } catch (err) {
    console.error(err);
    if (!silent) hud.toast(TEXT.saveError, 'bad');
  }
}

function tryLoad() {
  try {
    return loadGame();
  } catch (err) {
    console.error(err);
    hud.toast(TEXT.loadErrorSave, 'bad');
    return null;
  }
}

async function doLoad() {
  const loaded = tryLoad();
  if (!loaded) {
    hud.toggleMenu(true, TEXT.noSave);
    return;
  }
  hud.toggleMenu(false);
  lastSave = loaded.savedAt;
  await enter(loaded.state);
  hud.toast(TEXT.loaded, 'good');
}

async function doNew() {
  hud.toggleMenu(false);
  await enter(createState(state.playerPlaceId));
  doSave(true);
}

function openMenu() {
  const status = lastSave
    ? TEXT.savedAt(new Date(lastSave).toLocaleString('de-CH', { dateStyle: 'short', timeStyle: 'short' }))
    : TEXT.noSave;
  hud.toggleMenu(true, status);
}

// ---------------------------------------------------------------------------
// HUD

function setSpeed(i) {
  if (i === 0 && state.speed) resumeSpeed = state.speed;
  state.speed = i;
  hud.setSpeed(i);
}

function updateHud() {
  const s = townStats(state);
  const res = state.resources;
  const low = new Set();
  for (const r of RESOURCES) {
    const net = s.production[r] - s.consumption[r];
    if (net < 0 && res[r] < -net * 8) low.add(r);
  }
  if (state.warnings.hunger) low.add('einwohner');
  hud.setResources({
    holz: fmt(Math.floor(res.holz)),
    stein: fmt(Math.floor(res.stein)),
    nahrung: fmt(Math.floor(res.nahrung)),
    einwohner: `${fmt(state.population)} / ${fmt(s.housing)}`,
  }, low);
  const d = dateOf(state.week);
  hud.setDate(`${TEXT.months[d.month]} ${d.year}`);
  hud.setSpeed(state.speed);
  buildbar.update((t) => canAfford(state, BUILDINGS[t].cost));
}

function resourceTooltip(id) {
  const s = townStats(state);
  if (id === 'einwohner') {
    return [
      { text: `${TEXT.resources.einwohner}: ${fmt(state.population)}`, cls: 'head' },
      { text: TEXT.housing(fmt(state.population), fmt(s.housing)) },
      { text: TEXT.workforce(fmt(s.workforce), fmt(s.jobs)) },
      { text: TEXT.employment(Math.round(s.employment * 100)), cls: s.employment < 1 ? 'bad' : null },
      ...(s.production.nahrung < s.consumption.nahrung && state.population < s.housing
        ? [{ text: TEXT.noGrowthFood, cls: 'bad' }] : []),
      { text: TEXT.popHint, cls: 'hint' },
    ];
  }
  const net = s.production[id] - s.consumption[id];
  const lines = [
    { text: `${TEXT.resources[id]}: ${fmt(Math.floor(state.resources[id]))}`, cls: 'head' },
    { text: TEXT.production(fmt(s.production[id], 1)) },
  ];
  if (s.consumption[id]) lines.push({ text: TEXT.consumption(fmt(s.consumption[id], 1)) });
  lines.push({ text: TEXT.balance(`${net >= 0 ? '+' : '−'}${fmt(Math.abs(net), 1)}`), cls: net < 0 ? 'bad' : 'good' });
  if (id === 'nahrung') lines.push({ text: TEXT.foodHint(fmt(BALANCE.foodPerPerson, 1)), cls: 'hint' });
  if (id === 'holz') lines.push({ text: TEXT.woodHint(fmt(BALANCE.woodPerPerson, 2)), cls: 'hint' });
  return lines;
}

/** Tooltip-Zeilen für einen Knopf der Bauleiste. */
function describeTool(t) {
  if (t === 'abreissen') {
    return [
      { text: TEXT.demolish, cls: 'head' },
      { text: TEXT.demolishInfo },
      { text: TEXT.hotkey('X'), cls: 'hint' },
    ];
  }
  const def = BUILDINGS[t];
  const lines = [{ text: def.name, cls: 'head' }];
  if (def.info) lines.push({ text: def.info });
  lines.push({ text: TEXT.cost(costText(def.cost)), cls: missing(def.cost) ? 'bad' : null });
  lines.push(...buildingFacts(def));
  lines.push({ text: TEXT.hotkey(BUILD_ORDER.indexOf(t) + 1), cls: 'hint' });
  return lines;
}

function buildingFacts(def, b = null, stats = null) {
  const lines = [];
  if (def.housing) {
    lines.push({ text: TEXT.housingInfo(def.housing + (b?.served ?? 0)) });
    if (b?.served) lines.push({ text: TEXT.servedInfo(b.served), cls: 'good' });
  }
  if (def.workers) lines.push({ text: TEXT.workers(def.workers) });
  if (def.produces) {
    const factor = b ? (b.eff ?? 1) * (stats?.employment ?? 1) : 1;
    const parts = Object.entries(def.produces)
      .map(([r, n]) => TEXT.amount(fmt(n * factor, 1), TEXT.resources[r])).join(', ');
    lines.push({ text: TEXT.producesPerWeek(parts) });
  }
  return lines;
}

// ---------------------------------------------------------------------------
// Bauen und Abreissen

function setTool(t) {
  if (t && !current?.own) {
    hud.toast(TEXT.ownPlaceOnly);
    t = null;
  }
  tool = t;
  buildbar.setActive(tool);
  renderer.preview = null;
  canvas.classList.toggle('building', Boolean(tool));
  if (hover) updateHover(hover.cssX * renderer.dpr, hover.cssY * renderer.dpr);
}

function computePreview(tx, ty) {
  const map = current.map;
  if (tool === 'abreissen') {
    const b = objectAt(current.settlement, map, tx, ty);
    return b ? { demolish: b } : null;
  }
  const def = BUILDINGS[tool];
  const [w, h] = def.size;
  const p = checkPlacement(map, townIdx, tool, tx - Math.floor((w - 1) / 2), ty - Math.floor((h - 1) / 2));
  const poor = missing(def.cost);
  const needs = def.needs ?? {};
  const areaKind = needs.fields ? 'field' : needs.near ? 'near' : def.serves ? 'serves' : null;
  return { ...p, type: tool, ok: p.ok && !poor, placeable: p.ok, poor, areaKind, variant: tool === 'haus' ? 1 : 0 };
}

function applyTool() {
  const p = hover?.preview;
  if (!p) return;
  const map = current.map;
  if (p.demolish) {
    const b = p.demolish;
    const def = BUILDINGS[b.type];
    if (!def.buildable) {
      hud.toast(TEXT.cannotDemolish, 'bad');
      return;
    }
    townIdx = removeBuilding(map, state.town, b);
    pay(state, def.cost, -BALANCE.demolishRefund);
    hud.toast(TEXT.demolished(def.name));
  } else {
    if (!p.ok) {
      hud.toast(p.placeable ? TEXT.tooPoor(TEXT.resources[p.poor]) : TEXT.reasons[p.reason], 'bad');
      return;
    }
    pay(state, BUILDINGS[p.type].cost);
    townIdx = addBuilding(map, state.town, p.type, p.rect.x, p.rect.y).idx;
  }
  current.settlement = townView();
  renderer.setSettlement(current.settlement);
  updateHud();
  updateHover(hover.cssX * renderer.dpr, hover.cssY * renderer.dpr);
}

// ---------------------------------------------------------------------------
// Hover & Tooltip

function updateHover(sx, sy) {
  if (!current) return;
  const map = current.map;
  const [wx, wy] = camera.screenToWorld(sx, sy);
  const tx = Math.floor(wx / TILE);
  const ty = Math.floor(wy / TILE);
  const dpr = renderer.dpr;
  if (!map.inBounds(tx, ty)) {
    hover = null;
    renderer.preview = null;
    hud.hideTooltip();
    return;
  }
  hover = {
    tile: [tx, ty],
    region: map.regionIndexAt(tx, ty),
    place: renderer.placeAt(wx, wy),
    preview: current.own && tool ? computePreview(tx, ty) : null,
    cssX: sx / dpr,
    cssY: sy / dpr,
  };
  renderer.preview = hover.preview;
  hud.showTooltip(tooltipLines(map, hover), hover.cssX, hover.cssY);
}

function tooltipLines(map, h) {
  const lines = [];
  const [tx, ty] = h.tile;

  if (h.preview?.type) {
    const p = h.preview;
    const def = BUILDINGS[p.type];
    lines.push({ text: def.name, cls: 'head' });
    if (!p.placeable) lines.push({ text: TEXT.reasons[p.reason], cls: 'bad' });
    else if (p.eff !== null) {
      if (p.areaKind === 'field') lines.push({ text: TEXT.fields(p.area.length, def.needs.fields) });
      lines.push({ text: TEXT.efficiency(Math.round(p.eff * 100)), cls: p.eff < 1 ? 'bad' : 'good' });
    }
    lines.push({ text: TEXT.cost(costText(def.cost)), cls: p.poor ? 'bad' : null });
    lines.push({ text: TEXT.clickToBuild, cls: 'hint' });
    return lines;
  }

  if (h.place) {
    const p = PLACES_BY_ID[h.place.id];
    lines.push({ text: p.name, cls: 'head' });
    lines.push({ text: TEXT.kinds[p.kind] ?? p.kind });
    if (state.ownedPlaceIds.has(p.id)) lines.push({ text: TEXT.ownPlace, cls: 'good' });
    if (current.mode === 'overview') {
      if (p.playable) {
        lines.push({ text: TEXT.startPlace(TEXT.difficulty[p.difficulty]) });
        lines.push({ text: TEXT.clickToOpen, cls: 'hint' });
      } else {
        lines.push({ text: TEXT.notPlayable, cls: 'hint' });
      }
    }
    return lines;
  }

  const building = objectAt(current.settlement, map, tx, ty);
  if (building) {
    const def = BUILDINGS[building.type];
    lines.push({ text: building.name ?? def.name, cls: 'head' });
    if (building.name) lines.push({ text: def.name });
    if (current.own) {
      const stats = townStats(state);
      if (building.fields) lines.push({ text: TEXT.fields(building.fields.length, def.needs.fields) });
      if (building.eff !== undefined) lines.push({ text: TEXT.efficiency(Math.round(building.eff * 100)) });
      lines.push(...buildingFacts(def, building, stats));
      if (!def.buildable && !def.housing) lines.push({ text: TEXT.landmark, cls: 'hint' });
      if (tool === 'abreissen') {
        lines.push(def.buildable ? { text: TEXT.clickToDemolish, cls: 'hint' } : { text: TEXT.cannotDemolish, cls: 'bad' });
      }
    }
    return lines;
  }
  const i = map.index(tx, ty);
  const onPath = current.settlement?.path[i];
  const onField = current.settlement?.field?.[i];

  const t = map.terrainAt(tx, ty);
  const ground = onPath ? `${TEXT.path} · ${t.name}` : onField ? `${TEXT.field} · ${t.name}` : t.name;
  lines.push({ text: ground, cls: 'head' });
  lines.push({ text: TEXT.heightAsl(map.elevationAt(tx, ty)) });
  const region = map.regionAt(tx, ty);
  if (region) {
    const own = state.ownedPlaceIds.has(region.id);
    lines.push({ text: `${TEXT.region(region.name)} (${own ? TEXT.own : TEXT.foreign})`, cls: own ? 'good' : null });
  } else if (!t.water) {
    lines.push({ text: TEXT.regionNone });
  }
  if (current.mode === 'local') {
    const ok = current.own && t.buildable && !onPath && h.region === map.regionIndexOf(map.placeId);
    lines.push({ text: TEXT.buildable(ok), cls: ok ? 'good' : 'bad' });
  }
  return lines;
}

// ---------------------------------------------------------------------------
// Eingabe

function onAction(action) {
  if (hud.menuOpen && action === 'back') {
    hud.toggleMenu(false);
    return;
  }
  if (hud.helpOpen && (action === 'back' || action === 'help')) {
    hud.toggleHelp(false);
    return;
  }
  if (action.startsWith('build:')) {
    const t = BUILD_ORDER[Number(action.slice(6))];
    if (t) setTool(tool === t ? null : t);
    return;
  }
  switch (action) {
    case 'zoomIn':
      camera.zoomStep(1);
      break;
    case 'zoomOut':
      camera.zoomStep(-1);
      break;
    case 'back':
      if (tool) setTool(null);
      else showOverview();
      break;
    case 'center':
      centerOnPlace(current.map, current.mode === 'local' ? current.map.placeId : state.playerPlaceId);
      break;
    case 'pause':
      setSpeed(state.speed ? 0 : resumeSpeed);
      break;
    case 'demolish':
      setTool(tool === 'abreissen' ? null : 'abreissen');
      break;
    case 'save':
      doSave();
      break;
    case 'help':
      hud.toggleHelp();
      break;
    case 'minimap':
      hud.toggleMinimap();
      break;
    default:
      break;
  }
}

const input = new Input(canvas, {
  camera,
  onHover: updateHover,
  onLeave: () => {
    hover = null;
    renderer.preview = null;
    hud.hideTooltip();
  },
  onClick: (sx, sy) => {
    updateHover(sx, sy);
    if (current?.own && tool) {
      applyTool();
    } else if (current?.mode === 'overview' && hover?.place && PLACES_BY_ID[hover.place.id]?.playable) {
      openPlace(hover.place.id);
    }
  },
  onRightClick: () => {
    if (tool) setTool(null);
    else if (current?.mode === 'local') showOverview();
  },
  onAction,
});

function moveMinimap(e) {
  const r = minimapCanvas.getBoundingClientRect();
  const [wx, wy] = minimap.toWorld(e.clientX - r.left, e.clientY - r.top);
  camera.centerOn(wx, wy);
}
minimapCanvas.addEventListener('pointerdown', (e) => {
  minimapCanvas.setPointerCapture(e.pointerId);
  moveMinimap(e);
});
minimapCanvas.addEventListener('pointermove', (e) => {
  if (e.buttons & 1) moveMinimap(e);
});

// ---------------------------------------------------------------------------
// Schleife

function onResize() {
  const [w, h] = renderer.resize();
  camera.setViewport(w, h);
  if (current) minimap.setMap(current.map, renderer);
}
window.addEventListener('resize', onResize);

function onEvent(ev) {
  if (ev.id === 'newYear') hud.toast(TEXT.events.newYear(dateOf(state.week).year), 'good');
  else hud.toast(TEXT.events[ev.id], ev.id === 'full' ? null : 'bad');
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  const ticks = clock.update(dt, state.speed);
  for (let k = 0; k < ticks; k++) for (const ev of weekTick(state)) onEvent(ev);
  if (ticks) updateHud();
  if ((input.update(dt) || ticks) && hover) updateHover(hover.cssX * renderer.dpr, hover.cssY * renderer.dpr);
  saveTimer += dt;
  if (saveTimer >= BALANCE.autosaveSeconds) {
    saveTimer = 0;
    doSave(true);
  }
  renderer.draw(camera, now / 1000, hover);
  minimap.draw(camera);
  requestAnimationFrame(frame);
}

async function boot() {
  onResize();
  hud.setLoading(TEXT.loading);
  try {
    manifest = await loadManifest();
    // Testhilfe bis zur Startauswahl (M4): ?ort=thun beginnt ein neues Spiel in Thun.
    const forced = new URLSearchParams(location.search).get('ort');
    if (forced) history.replaceState(null, '', location.pathname); // Neuladen setzt das Spiel fort
    const loaded = forced ? null : tryLoad();
    if (loaded) {
      lastSave = loaded.savedAt;
      await enter(loaded.state);
    } else {
      await enter(createState(PLACES_BY_ID[forced]?.playable ? forced : 'bern'));
    }
    hud.setLoading(null);
    requestAnimationFrame(frame);
  } catch (err) {
    console.error(err);
    hud.setLoading(`${TEXT.loadError} (${err.message})`);
  }
}

window.addEventListener('pagehide', () => state && doSave(true));
document.addEventListener('visibilitychange', () => {
  if (document.hidden && state) doSave(true);
});

boot();

// Für die Fehlersuche in der Browser-Konsole
window.bernensis = {
  get state() {
    return state;
  },
  camera,
  renderer,
  openPlace,
  showOverview,
};
