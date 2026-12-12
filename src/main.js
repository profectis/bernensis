// Einstieg: lädt Karten und Spielstand, zeigt den Startbildschirm, verbindet Renderer, Kamera,
// Eingabe, HUD, Wirtschaft und Story und startet die Schleife.

import { loadManifest, loadMap } from './map/loader.js';
import { Renderer } from './render/renderer.js';
import { Camera } from './render/camera.js';
import { Minimap } from './render/minimap.js';
import { TILE } from './render/sprites/terrain.js';
import { Input } from './ui/input.js';
import { Hud } from './ui/hud.js';
import { BuildBar } from './ui/buildbar.js';
import { Inspector } from './ui/inspect.js';
import { createState } from './core/state.js';
import { Clock, dateOf } from './core/time.js';
import { Effects, lightAt, daylight } from './render/effects.js';
import { snowyMonth } from './render/seasons.js';
import { townStats, dayTick, canAfford, pay, forecast, influence, firewoodShare } from './core/economy.js';
import { saveGame, loadGame, savePreview } from './core/save.js';
import { advanceStage, stageOf, nextStageOf, stageChecks } from './core/stages.js';
import { storyTick, resolveEffects, applyEffects, canChoose, fillText } from './story/events.js';
import { Screens } from './ui/screens.js';
import { PLACES, PLACES_BY_ID } from './data/places.js';
import { BUILDINGS, BUILD_ORDER } from './data/buildings.js';
import { BALANCE, RESOURCES, SEASONAL, STAGES } from './data/balance.js';
import { INTROS, START_INFO, STAGE_TEXTS, EVENTS } from './data/story.js';
import { layoutSettlement, objectAt } from './buildings/settlement.js';
import { createTown, indexTown, addBuilding, removeBuilding } from './buildings/town.js';
import { coverage, isGuarded } from './buildings/security.js';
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

const inspector = new Inspector({ onClose: () => select(null) });
const screens = new Screens();
let titleTarget = null; // Kamera-Ziel auf dem Startbildschirm
let storyResume = null; // Geschwindigkeit vor einem Story-Dialog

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
  const owned = state?.ownedPlaceIds ?? new Set(); // ohne Spielstand (Startbildschirm): keiner
  const ownedRegions = new Set([...owned].map((id) => map.regionIndexOf(id)).filter(Boolean));
  return {
    mode,
    homeRegion: mode === 'local' ? map.regionIndexOf(map.placeId) : 0,
    ownedRegions,
    ownedPlaces: owned,
    settlement,
  };
}

function townView() {
  return { objects: state.town.buildings, occupied: townIdx.occupied, path: townIdx.path, field: townIdx.field };
}

function activate(map, mode) {
  const own = Boolean(state) && mode === 'local' && map.placeId === state.playerPlaceId;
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
  select(null);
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
    centerOnPlace(map, state?.playerPlaceId ?? 'bern');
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
  if (!s.stage) {
    // Siedlungsstufe beim Spielbeginn (oder nach dem Laden eines älteren Stands) still bestimmen
    s.stage = STAGES[0].id;
    while (advanceStage(s, influence(s).total));
  }
  state = s;
  tool = null;
  select(null);
  current = null;
  overviewCamera = null;
  titleTarget = null;
  storyResume = null;
  resumeSpeed = state.speed || 1;
  screens.hideStart();
  await openPlace(state.playerPlaceId);
  updateHud();
  if (!state.introSeen) showIntro();
}

/** Neues Spiel im gewählten Ort mit der gewählten Spielweise. */
async function startNew(placeId, mode) {
  hud.setLoading(TEXT.loading);
  try {
    await enter(createState(placeId, mode));
    doSave(true);
  } finally {
    hud.setLoading(null);
  }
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
  await showTitle();
}

// ---------------------------------------------------------------------------
// Startbildschirm und Story

/** Startbildschirm über der Übersichtskarte; mit laufendem Spiel als Pause mit „Zurück zum Spiel". */
async function showTitle() {
  const running = Boolean(state);
  const back = current?.mode === 'local' ? current.map.placeId : null; // Ansicht für „Zurück zum Spiel"
  if (running) {
    setTool(null);
    select(null);
    if (state.speed) resumeSpeed = state.speed;
    state.speed = 0;
    doSave(true);
  }
  await showOverview();
  const saved = running ? null : savePreview();
  let resume = null;
  if (running) resume = TEXT.backToGame;
  else if (saved && PLACES_BY_ID[saved.placeId]) {
    const d = dateOf(saved.day);
    resume = TEXT.resumeSave(PLACES_BY_ID[saved.placeId].name, `${TEXT.months[d.month]} ${d.year}`);
  }
  hud.hideTooltip();
  screens.showStart({
    places: PLACES.filter((p) => p.playable).map((p) => ({
      id: p.id, name: p.name, icon: p.icon, difficulty: p.difficulty,
      info: START_INFO[p.id] ?? '', population: p.start.population,
    })),
    resume,
    note: running || saved ? TEXT.startOverwrite : '',
    onResume: async () => {
      if (running) {
        screens.hideStart();
        if (back) await openPlace(back);
        setSpeed(resumeSpeed || 1);
        updateHud();
      } else {
        await doLoad();
      }
    },
    onStart: (placeId, mode) => startNew(placeId, mode),
    onFocus: (placeId) => {
      const p = current?.mode === 'overview' && current.map.places.find((q) => q.id === placeId);
      if (!p) return;
      // Ort rechts vom Startfenster zeigen
      titleTarget = [(p.x + 0.5) * TILE - (0.2 * camera.vw) / camera.zoom, (p.y + 0.5) * TILE];
    },
  });
}

/** Story-Dialog anzeigen; das Spiel ruht, bis alle Dialoge geschlossen sind. */
function story(content) {
  hud.hideTooltip();
  if (storyResume === null) {
    storyResume = state.speed;
    if (state.speed) resumeSpeed = state.speed;
    state.speed = 0;
    hud.setSpeed(0);
  }
  return screens.story(content);
}
screens.onIdle = () => {
  if (storyResume === null || !state) return;
  setSpeed(storyResume);
  storyResume = null;
  updateHud();
};

function showIntro() {
  const intro = INTROS[state.playerPlaceId];
  if (!intro) {
    state.introSeen = true;
    return;
  }
  story({
    title: intro.title,
    text: intro.text,
    art: PLACES_BY_ID[state.playerPlaceId].icon,
    choices: [{
      label: TEXT.introGo,
      onChoose: () => {
        state.introSeen = true;
        doSave(true);
      },
    }],
  });
}

/** Folgen einer Wahl als kurze Zeile: „−20 Bauholz · +30 Nahrung · +10 Einfluss". */
function effectSummary(delta) {
  const sign = (n) => `${n > 0 ? '+' : '−'}${fmt(Math.abs(n))}`;
  const parts = Object.entries(delta.resources).map(([r, n]) => `${sign(n)} ${TEXT.resources[r]}`);
  if (delta.population) parts.push(TEXT.effectPopulation(sign(delta.population)));
  if (delta.influence) parts.push(TEXT.effectInfluence(sign(delta.influence)));
  return parts.join(' · ');
}

function showEvent(ev) {
  const choices = ev.choices ?? [{ label: TEXT.storyNext, effects: ev.effects }];
  story({
    title: fillText(ev.title, state),
    text: [fillText(ev.text, state)],
    choices: choices.map((c) => {
      const ok = canChoose(state, c);
      const delta = resolveEffects(state, c.effects, c.cost);
      const lacking = Object.entries(c.cost ?? {}).filter(([r, n]) => state.resources[r] < n);
      return {
        label: c.label,
        detail: ok ? effectSummary(delta) || TEXT.noEffect : TEXT.notEnough(costText(Object.fromEntries(lacking))),
        disabled: !ok,
        onChoose: () => {
          const d = resolveEffects(state, c.effects, c.cost);
          applyEffects(state, d);
          const text = effectSummary(d);
          const all = [...Object.values(d.resources), d.population, d.influence];
          const gains = all.some((n) => n > 0);
          const losses = all.some((n) => n < 0);
          if (text) hud.toast(text, gains && losses ? null : gains ? 'good' : 'bad');
          updateHud();
        },
      };
    }),
  });
}

function showStage(stage) {
  const t = STAGE_TEXTS[stage.id];
  hud.toast(TEXT.stageReached(TEXT.stages[stage.id]), 'good');
  if (!t) return;
  story({
    title: fillText(t.title, state),
    text: [fillText(t.text, state), TEXT.stageBonus(Math.round((stage.bonus?.growth ?? 0) * 100), stage.bonus?.influence ?? 0)],
    art: PLACES_BY_ID[state.playerPlaceId].icon,
    choices: [{ label: TEXT.storyNext }],
  });
}

function stageTooltip() {
  if (!state) return [];
  const stage = stageOf(state);
  const lines = [{ text: TEXT.stageHead(TEXT.stages[stage.id]), cls: 'head' }];
  if (stage.bonus) lines.push({ text: TEXT.stageBonus(Math.round(stage.bonus.growth * 100), stage.bonus.influence) });
  const next = nextStageOf(state);
  if (!next) {
    lines.push({ text: TEXT.stageMax, cls: 'good' });
    return lines;
  }
  lines.push({ text: TEXT.stageNext(TEXT.stages[next.id]) });
  for (const c of stageChecks(state, next, influence(state).total)) {
    const what = c.kind === 'building'
      ? TEXT.stageChecks.building(c.types.map((t) => BUILDINGS[t].name))
      : TEXT.stageChecks[c.kind](c);
    lines.push({ text: `${c.ok ? '✓' : '✗'} ${what}`, cls: c.ok ? 'good' : 'bad' });
  }
  return lines;
}
hud.hoverTooltip(document.getElementById('hud-stage'), stageTooltip);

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
  if (!state) return;
  const s = townStats(state);
  const res = state.resources;
  const low = new Set();
  const full = new Set();
  const fc = forecast(state);
  for (const r of RESOURCES) {
    const net = s.production[r] - s.consumption[r];
    if (net < 0 && res[r] < -net * 4) low.add(r);
    if (res[r] >= s.capacity) full.add(r);
  }
  for (const r of ['nahrung', 'brennholz']) if (fc[r]) low.add(r);
  if (state.warnings.hunger || state.warnings.cold) low.add('einwohner');
  const values = Object.fromEntries(RESOURCES.map((r) => [r, fmt(Math.floor(res[r]))]));
  values.einwohner = `${fmt(state.population)} / ${fmt(s.housing)}`;
  values.einfluss = fmt(influence(state).total);
  hud.setResources(values, low, full);
  const d = dateOf(state.day);
  hud.setDate(`${TEXT.date(d, TEXT.months[d.month])} · ${TEXT.seasons[d.season]}`);
  hud.setStage(TEXT.stages[stageOf(state).id]);
  hud.setSpeed(state.speed);
  buildbar.update((t) => canAfford(state, BUILDINGS[t].cost));
  updateInspector();
}

function resourceTooltip(id) {
  const s = townStats(state);
  if (id === 'einwohner') {
    return [
      { text: `${TEXT.resources.einwohner}: ${fmt(state.population)}`, cls: 'head' },
      { text: TEXT.housing(fmt(state.population), fmt(s.housing)) },
      { text: TEXT.workforce(fmt(s.workforce), fmt(s.jobs)) },
      { text: TEXT.employment(Math.round(s.employment * 100)), cls: s.employment < 1 ? 'bad' : null },
      ...(s.yearlyFood < s.consumption.nahrung * BALANCE.growthFoodMargin && state.population < s.housing
        ? [{ text: TEXT.noGrowthFood, cls: 'bad' }] : []),
      { text: TEXT.popHint, cls: 'hint' },
    ];
  }
  if (id === 'einfluss') {
    const inf = influence(state);
    return [
      { text: `${TEXT.resources.einfluss}: ${fmt(inf.total)}`, cls: 'head' },
      ...Object.entries(inf.parts).map(([k, n]) => ({ text: TEXT.influencePart(TEXT.influenceParts[k], fmt(n)) })),
      { text: TEXT.influenceHint, cls: 'hint' },
    ];
  }
  const net = s.production[id] - s.consumption[id];
  const have = state.resources[id];
  const lines = [
    { text: `${TEXT.resources[id]}: ${fmt(Math.floor(have))}`, cls: 'head' },
    { text: TEXT.stock(fmt(Math.floor(have)), fmt(s.capacity)), cls: have >= s.capacity ? 'bad' : null },
    { text: TEXT.production(fmt(s.production[id], 1)) },
  ];
  if (s.consumption[id]) lines.push({ text: TEXT.consumption(fmt(s.consumption[id], 1)) });
  lines.push({ text: TEXT.balance(`${net >= 0 ? '+' : '−'}${fmt(Math.abs(net), 1)}`), cls: net < 0 ? 'bad' : 'good' });
  if (have >= s.capacity && net > 0) lines.push({ text: TEXT.storageFullLine, cls: 'bad' });
  if (id === 'nahrung' || id === 'brennholz') {
    const until = forecast(state)[id];
    lines.push(until
      ? { text: TEXT.lastsUntil(TEXT.months[until.month], until.year), cls: 'bad' }
      : { text: TEXT.lastsYear, cls: 'good' });
  }
  if (id === 'nahrung') lines.push({ text: TEXT.foodHint(fmt(BALANCE.foodPerPerson, 1)), cls: 'hint' });
  if (id === 'brennholz') lines.push({ text: TEXT.heatingHint(fmt(BALANCE.heatingWood + BALANCE.cookingWood, 2)), cls: 'hint' });
  if (id === 'holz') lines.push({ text: TEXT.buildHint, cls: 'hint' });
  const safe = Math.round(coverage(state.town.buildings) * 100);
  lines.push({ text: TEXT.protectedShare(safe), cls: safe >= 75 ? 'good' : 'bad' });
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

/** Kennzahlen eines Gebäudetyps – mit b (und stats) für ein bestimmtes Gebäude. */
function buildingFacts(def, b = null, stats = null) {
  const lines = [];
  if (def.housing) {
    lines.push({ text: TEXT.housingInfo(def.housing + (b?.served ?? 0)) });
    if (b?.served) lines.push({ text: TEXT.servedInfo(b.served), cls: 'good' });
  }
  if (def.storage) lines.push({ text: TEXT.storageInfo(def.storage) });
  if (def.guards) lines.push({ text: TEXT.guardsInfo(def.guards.radius, def.guards.watchmen) });
  if (b && def.guards) lines.push({ text: TEXT.coverageInfo(Math.round(coverage(state.town.buildings) * 100)) });
  if (b && def.storage) {
    lines.push(isGuarded(b, state.town.buildings)
      ? { text: TEXT.guardedYes, cls: 'good' }
      : { text: TEXT.guardedNo, cls: 'bad' });
  }
  if (def.workers) lines.push({ text: TEXT.workers(def.workers) });
  if (def.produces) {
    const factor = b ? (b.eff ?? 1) * (stats?.employment ?? 1) : 1;
    const out = {};
    for (const [r, n] of Object.entries(def.produces)) {
      if (def.firewood) {
        const fw = b ? firewoodShare(b) : def.firewood.default;
        if (fw < 1) out.holz = n * factor * (1 - fw);
        if (fw > 0) out.brennholz = n * factor * fw;
      } else {
        out[r] = n * factor;
      }
    }
    const parts = Object.entries(out).map(([r, n]) => TEXT.amount(fmt(n, 1), TEXT.resources[r])).join(', ');
    lines.push({ text: TEXT.producesPerWeek(parts) });
    if (def.season) {
      const d = dateOf(state.day);
      const f = SEASONAL[def.season][d.month];
      lines.push({ text: TEXT.seasonFactor(TEXT.seasons[d.season], Math.round(f * 100)), cls: f < 0.5 ? 'bad' : null });
    }
  }
  return lines;
}

// ---------------------------------------------------------------------------
// Gebäude-Info

let selected = null; // angeklicktes Gebäude im eigenen Ort

function select(b) {
  selected = b;
  renderer.selected = b;
  if (!b) inspector.hide();
  updateInspector();
}

function updateInspector() {
  if (!selected || !current?.own || !state.town.buildings.includes(selected)) {
    if (selected) select(null);
    return;
  }
  const b = selected;
  const def = BUILDINGS[b.type];
  const lines = [];
  if (b.fields) lines.push({ text: TEXT.fields(b.fields.length, def.needs.fields) });
  if (b.eff !== undefined) lines.push({ text: TEXT.efficiency(Math.round(b.eff * 100)), cls: b.eff < 1 ? 'bad' : 'good' });
  lines.push(...buildingFacts(def, b, townStats(state)));
  if (def.info && !b.name) lines.push({ text: def.info, cls: 'hint' });
  const content = {
    id: `${b.type}@${b.x},${b.y}`,
    title: b.name ?? def.name,
    subtitle: b.name ? def.name : null,
    lines,
  };
  if (def.firewood) {
    content.choice = {
      label: TEXT.firewoodLabel,
      options: def.firewood.modes.map((m, k) => ({
        text: TEXT.firewoodModes[k],
        active: firewoodShare(b) === m,
        onClick: () => {
          b.firewood = m;
          updateHud();
        },
      })),
    };
  }
  if (def.buildable) {
    content.action = {
      text: TEXT.demolishButton,
      onClick: () => {
        demolish(b);
        select(null);
      },
    };
  }
  inspector.show(content);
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
  const areaKind = needs.fields ? 'field' : needs.near ? 'near' : def.serves || def.guards ? 'serves' : null;
  return { ...p, type: tool, ok: p.ok && !poor, placeable: p.ok, poor, areaKind, variant: tool === 'haus' ? 1 : 0 };
}

function demolish(b) {
  const def = BUILDINGS[b.type];
  if (!def.buildable) {
    hud.toast(TEXT.cannotDemolish, 'bad');
    return;
  }
  townIdx = removeBuilding(current.map, state.town, b);
  pay(state, def.cost, -BALANCE.demolishRefund);
  hud.toast(TEXT.demolished(def.name));
  afterTownChange();
}

function afterTownChange() {
  current.settlement = townView();
  renderer.setSettlement(current.settlement);
  updateHud();
  if (hover) updateHover(hover.cssX * renderer.dpr, hover.cssY * renderer.dpr);
}

function applyTool() {
  const p = hover?.preview;
  if (!p) return;
  const map = current.map;
  if (p.demolish) {
    demolish(p.demolish);
    return;
  } else {
    if (!p.ok) {
      hud.toast(p.placeable ? TEXT.tooPoor(TEXT.resources[p.poor]) : TEXT.reasons[p.reason], 'bad');
      return;
    }
    pay(state, BUILDINGS[p.type].cost);
    townIdx = addBuilding(map, state.town, p.type, p.rect.x, p.rect.y).idx;
  }
  afterTownChange();
}

// ---------------------------------------------------------------------------
// Hover & Tooltip

function updateHover(sx, sy) {
  if (!current || !state || screens.modalOpen) return;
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
  const road = map.roadAt(tx, ty);
  const ground = road ? `${road.name} · ${t.name}` : onPath ? `${TEXT.path} · ${t.name}` : onField ? `${TEXT.field} · ${t.name}` : t.name;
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
  if (!state || screens.modalOpen) return; // Startbildschirm oder Story-Dialog offen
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
      else if (selected) select(null);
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
    if (!state || screens.modalOpen) return;
    updateHover(sx, sy);
    if (current?.own && tool) {
      applyTool();
    } else if (current?.own) {
      select(objectAt(current.settlement, current.map, ...(hover?.tile ?? [-1, -1])));
    } else if (current?.mode === 'overview' && hover?.place && PLACES_BY_ID[hover.place.id]?.playable) {
      openPlace(hover.place.id);
    }
  },
  onRightClick: () => {
    if (!state || screens.modalOpen) return;
    if (tool) setTool(null);
    else if (selected) select(null);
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

const BAD_EVENTS = new Set(['hunger', 'cold', 'storageFull', 'theft']);
const GOOD_EVENTS = new Set(['goodWinter', 'theftPrevented']);
function onEvent(ev) {
  let text = TEXT.events[ev.id];
  if (ev.id === 'newYear') text = text(ev.year);
  else if (ev.id === 'theft') text = text(ev, TEXT.resources[ev.resource]);
  hud.toast(text, BAD_EVENTS.has(ev.id) ? 'bad' : GOOD_EVENTS.has(ev.id) ? 'good' : null);
  if (ev.id === 'theft') updateHud();
}

/** Jahreszeit, Licht, Rauch und Schneefall für das aktuelle Bild. */
function atmosphere(dt) {
  if (!state) {
    // Startbildschirm ohne Spielstand: ein Frühlingstag
    renderer.setSeason(4, null);
    return { dt, paused: true, phase: clock.dayPhase, daylight: daylight(4), town: { month: 4 }, light: lightAt(clock.dayPhase, 4, false), smoke: 0.3, snowfall: 0 };
  }
  const { month } = dateOf(state.day);
  const climate = current.mode === 'local' ? PLACES_BY_ID[current.map.placeId]?.climate : null;
  renderer.setSeason(month, climate);
  const snowy = snowyMonth(month, climate);
  // Rauch: Kochfeuer das ganze Jahr, im Winter wird geheizt – ohne Brennholz bleiben die Kamine kalt
  const heat = Math.min(1, SEASONAL.heizen[month] * (climate?.heating ?? 1));
  const cold = current.own && state.resources.brennholz < 1;
  const s = current.own ? townStats(state, month) : null;
  return {
    dt,
    paused: !BALANCE.speeds[state.speed],
    phase: clock.dayPhase,
    daylight: daylight(month),
    town: { month, employment: s?.employment, population: s ? state.population : null },
    light: lightAt(clock.dayPhase, month, snowy),
    smoke: cold ? 0.04 : 0.2 + 0.8 * heat,
    snowfall: snowy ? Effects.snowfall(state.day) : 0,
  };
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  const ticks = state && !screens.modalOpen ? clock.update(dt, state.speed) : 0;
  for (let k = 0; k < ticks; k++) {
    for (const ev of dayTick(state)) onEvent(ev);
    if (state.day % BALANCE.daysPerWeek === 0) {
      const stage = advanceStage(state, influence(state).total);
      if (stage) showStage(stage);
    }
    const ev = storyTick(state);
    if (ev) showEvent(ev);
    if (screens.storyOpen) break; // Rest des Bildes ruht, bis der Dialog geschlossen ist
  }
  if (ticks) updateHud();
  if ((input.update(dt) || ticks) && hover) updateHover(hover.cssX * renderer.dpr, hover.cssY * renderer.dpr);
  if (titleTarget && screens.startOpen) {
    // Kamera gleitet zum gewählten Ort
    const k = Math.min(1, dt * 3);
    camera.centerOn(camera.x + (titleTarget[0] - camera.x) * k, camera.y + (titleTarget[1] - camera.y) * k);
  }
  saveTimer += dt;
  if (saveTimer >= BALANCE.autosaveSeconds) {
    saveTimer = 0;
    if (state && !screens.startOpen) doSave(true);
  }
  renderer.draw(camera, now / 1000, hover, atmosphere(dt));
  minimap.draw(camera);
  requestAnimationFrame(frame);
}

async function boot() {
  onResize();
  hud.setLoading(TEXT.loading);
  try {
    manifest = await loadManifest();
    // Testhilfe: ?ort=thun beginnt sofort ein neues Spiel in Thun (ohne Startbildschirm und Einleitung).
    const forced = new URLSearchParams(location.search).get('ort');
    if (forced) history.replaceState(null, '', location.pathname);
    if (PLACES_BY_ID[forced]?.playable) {
      const s = createState(forced);
      s.introSeen = true;
      await enter(s);
    } else {
      clock.dayPhase = 0.3; // Startbildschirm am hellen Vormittag
      await showTitle();
    }
    hud.setLoading(null);
    requestAnimationFrame(frame);
  } catch (err) {
    console.error(err);
    hud.setLoading(`${TEXT.loadError} (${err.message})`);
  }
}

window.addEventListener('pagehide', () => state && !screens.startOpen && doSave(true));
document.addEventListener('visibilitychange', () => {
  if (document.hidden && state && !screens.startOpen) doSave(true);
});

boot();

// Für die Fehlersuche in der Browser-Konsole
window.bernensis = {
  get state() {
    return state;
  },
  camera,
  clock,
  renderer,
  openPlace,
  showOverview,
  screens,
  /** Ereignis zum Ausprobieren auslösen, z. B. bernensis.showEvent('haendler') */
  showEvent: (id) => showEvent(EVENTS.find((e) => e.id === id)),
};
