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
import { Clock, dateOf, DAYS_PER_MONTH } from './core/time.js';
import { Effects, lightAt, daylight } from './render/effects.js';
import { snowyMonth } from './render/seasons.js';
import { townStats, dayTick, canAfford, pay, forecast, influence, firewoodShare } from './core/economy.js';
import { saveGame, loadGame, savePreview } from './core/save.js';
import { advanceStage, stageOf, nextStageOf, stageChecks, stageIndex } from './core/stages.js';
import { storyTick, resolveEffects, applyEffects, canChoose, fillText } from './story/events.js';
import { questTick, questWeek, acceptQuest, refuseQuest, deliverQuest, progressOf, forceOffer, QUESTS_BY_ID } from './story/quests.js';
import { GIVERS, QUEST_RULES } from './data/quests.js';
import { QuestPanel } from './ui/quests.js';
import { RealmPanel } from './ui/realm.js';
import { realmOptions, chanceryCount, chanceryMode } from './core/chancery.js';
import { armsUrl } from './render/sprites/arms.js';
import { RIVAL_RULES } from './data/rivals.js';
import { initRivals, rivalsFor, rivalAt, rivalRight, buyBackRight, buyBackPrice, activeRivals, RIVALS_BY_ID } from './core/rivals.js';
import { Screens } from './ui/screens.js';
import { PLACES_BY_ID, cantonOf, placesOf, isMountain } from './data/places.js';
import { CANTONS, CANTONS_BY_ID } from './data/cantons.js';
import { BUILDINGS, GROUP_OF } from './data/buildings.js';
import { isUnlocked, checkUnlocks, resourceShown } from './core/unlocks.js';
import {
  governedPlaces, adminCapacity, adminCost, loyaltyOf, loyaltyTarget, taxesOf, holdFeast, feastCost, feastReady,
  restlessPlaces,
} from './core/governance.js';
import { fireCoverage, fireCovered, fireChance, fireRisk } from './buildings/fire.js';
import { BALANCE, RESOURCES, SEASONAL, STAGES, TRADE, PLEDGE, PATHS, CHANCERY, LOYALTY, TAXES, ADMIN, VICTORY } from './data/balance.js';
import { dominance } from './core/victory.js';
import { device } from './ui/device.js';
import { settings, saveSettings, uiScale, UI_SCALES, PATH_MODES, MINIMAP_SIZES, MINIMAP_PX, MUSIC_LEVELS } from './core/settings.js';
import { Music } from './audio/music.js';
import { INTROS, START_INFO, STAGE_TEXTS, EVENTS, REALM_TEXTS } from './data/story.js';
import { RIGHTS } from './data/rights.js';
import { TUTORIAL } from './data/tutorial.js';
import { allBuildings } from './core/towns.js';
import { levelOf, needsStatus, levelCounts, isHouse, settleHouses, refreshHouseLooks } from './core/housing.js';
import { HOUSE_LEVELS, PAVING } from './data/housing.js';
import {
  statusOf, distanceKm, burgrechtNeeds, makeBurgrecht, rightsOf, heldRight, rightPrice, pledgeSum,
  pledgeBuyout, buyRight, pledgeRight, buyOutPledge, checkTakeovers, placeSize,
} from './core/realm.js';
import { layoutSettlement, objectAt } from './buildings/settlement.js';
import { createTown, rebuildTown, indexTown, addBuilding, removeBuilding, routePath, addPaths, removePath, pathTileOk, addMissingSights } from './buildings/town.js';
import { coverage, isGuarded } from './buildings/security.js';
import { checkPlacement } from './buildings/placement.js';
import { TEXT } from './data/texts.js';

const byId = (id) => document.getElementById(id);
const TOUCH_TIP_MS = 3500; // so lange bleibt ein Tooltip nach dem Tippen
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
let tapTimer = 0; // Finger: Tooltip und Rahmen nach dem Tippen ausblenden
let armed = null; // Finger: Feld, für das die Vorschau steht [x, y] (nochmals tippen = bauen)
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
  onTutorial: () => startTutorial(),
  resourceTooltip: (id) => resourceTooltip(id),
});

// × schliesst das Fenster – Gebäude wie Orte der Regionskarte
const inspector = new Inspector({
  onClose: () => {
    if (selectedPlace) selectPlace(null);
    else select(null);
  },
});
const questPanel = new QuestPanel(hud, (a) => {
  const ev = deliverQuest(state, a);
  if (ev) showQuestResult(ev);
  updateHud();
});
const realmPanel = new RealmPanel(hud, (id) => pickRealmPlace(id), () => cycleTaxes());
const screens = new Screens();
let titleTarget = null; // Kamera-Ziel auf dem Startbildschirm
let storyResume = null; // Geschwindigkeit vor einem Story-Dialog

const buildbar = new BuildBar({
  sprites: renderer.buildings,
  hud,
  onSelect: (t) => setTool(tool === t ? null : t),
  describe: (t) => describeTool(t),
  unlocked: (t) => isUnlocked(state, t),
});

function defaultZoom() {
  return Math.max(1, Math.round(renderer.dpr * 2 * uiScale(settings)));
}

// ---------------------------------------------------------------------------
// Einstellungen (src/core/settings.js): Grösse der Oberfläche, Wege automatisch oder selbst

function applyUiScale() {
  const s = uiScale(settings);
  document.documentElement.style.setProperty('--ui', String(s));
  renderer.uiScale = s;
  minimap.uiScale = s;
  applyMinimap();
  if (screens.startOpen) fitLand(); // Startfenster wurde grösser oder kleiner
}

/** Grösse der Minikarte aus den Einstellungen (normal, klein, aus). */
function applyMinimap() {
  minimapCanvas.hidden = settings.minimap === 'aus';
  // Handy: die normale Minikarte wäre zu gross, dort gilt die kleine
  const size = device.phone && settings.minimap === 'normal' ? 'klein' : settings.minimap;
  minimap.size = MINIMAP_PX[size] ?? MINIMAP_PX.normal;
  if (current) minimap.setMap(current.map, renderer);
}

// ---------------------------------------------------------------------------
// Musik (src/audio/music.js): startet mit der ersten Eingabe, weil Browser Ton erst dann erlauben

const music = new Music();
music.level = settings.music;
for (const type of ['pointerdown', 'keydown']) window.addEventListener(type, () => music.unlock(), { capture: true });

function setMusicLevel(level) {
  settings.music = level;
  saveSettings(settings);
  music.setLevel(level);
  music.unlock();
}

/** Stimmung für das nächste Stück: Titel, Tag, Abend/Nacht oder Winter. */
function musicMood() {
  if (!state || screens.startOpen) return 'titel';
  const { month } = dateOf(state.day);
  const place = current?.mode === 'local' ? PLACES_BY_ID[current.map.placeId] : null;
  if (snowyMonth(month, place?.climate)) return 'winter';
  if (clock.dayPhase > daylight(month) - 0.08) return 'abend';
  return place && isMountain(place) ? 'berg' : 'tag';
}

function openSettings() {
  const $ = (id) => document.getElementById(id);
  const seg = (el, options, value, label, onPick) => {
    el.replaceChildren(...options.map((o) => {
      const b = document.createElement('button');
      b.className = 'btn';
      b.textContent = label(o);
      b.classList.toggle('active', o === value);
      b.addEventListener('click', () => onPick(o));
      return b;
    }));
  };
  const render = () => {
    $('settings-title').textContent = TEXT.settings;
    $('settings-ui-label').textContent = TEXT.settingsUi;
    $('settings-paths-label').textContent = TEXT.settingsPaths;
    $('settings-close').textContent = TEXT.close;
    seg($('settings-ui'), UI_SCALES, settings.ui, (o) => TEXT.uiScales[o], (o) => {
      settings.ui = o;
      saveSettings(settings);
      applyUiScale();
      render();
    });
    $('settings-ui-info').textContent = TEXT.uiInfo(Math.round(uiScale(settings) * 100));
    seg($('settings-paths'), PATH_MODES, settings.paths, (o) => TEXT.pathModes[o], (o) => {
      settings.paths = o;
      saveSettings(settings);
      render();
      if (state) updateHud();
    });
    $('settings-paths-info').textContent = TEXT.pathInfo[settings.paths];
    $('settings-minimap-label').textContent = TEXT.settingsMinimap;
    seg($('settings-minimap'), MINIMAP_SIZES, settings.minimap, (o) => TEXT.minimapSizes[o], (o) => {
      settings.minimap = o;
      saveSettings(settings);
      applyMinimap();
      render();
    });
    $('settings-music-label').textContent = TEXT.settingsMusic;
    seg($('settings-music'), MUSIC_LEVELS, settings.music, (o) => TEXT.musicLevels[o], (o) => {
      setMusicLevel(o);
      render();
    });
    $('settings-music-info').textContent = TEXT.musicInfo;
  };
  render();
  hud.toggleMenu(false);
  $('settings').hidden = false;
  $('settings-close').onclick = () => {
    $('settings').hidden = true;
  };
  $('settings').onclick = (e) => {
    if (e.target === $('settings')) $('settings').hidden = true;
  };
}
document.getElementById('menu-settings').textContent = TEXT.settings;
document.getElementById('menu-settings').addEventListener('click', openSettings);
// auch im Startfenster, damit die Grösse vor dem ersten Spiel passt
document.getElementById('start-settings').textContent = TEXT.settings;
document.getElementById('start-settings').addEventListener('click', (e) => {
  e.preventDefault();
  openSettings();
});

// ---------------------------------------------------------------------------
// Vollbild (Handy, Tablet): ohne Adress- und Tableiste. iPhones kennen es im Browser nicht –
// dort hilft nur „Zum Home-Bildschirm" (manifest.webmanifest, Meta-Tags in index.html).

const fullscreen = {
  can: Boolean(document.fullscreenEnabled || document.webkitFullscreenEnabled),
  get on() {
    return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  },
  /** Als App vom Startbildschirm gestartet: schon ohne Browserleisten. */
  get app() {
    return window.matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone === true;
  },
};

async function toggleFullscreen() {
  try {
    if (fullscreen.on) {
      await (document.exitFullscreen?.() ?? document.webkitExitFullscreen?.());
    } else {
      const el = document.documentElement;
      await (el.requestFullscreen?.({ navigationUI: 'hide' }) ?? el.webkitRequestFullscreen?.());
      // Quer festhalten, wo der Browser es im Vollbild erlaubt (Android); sonst egal
      await screen.orientation?.lock?.('landscape').catch(() => {});
    }
  } catch {
    hud.toast(TEXT.fullscreenFailed, 'bad');
    // im Startfenster sind die Meldungen verborgen: dort direkt neben dem Knopf
    byId('start-home').textContent = TEXT.fullscreenFailed;
    byId('start-home').hidden = false;
  }
  hud.toggleMenu(false);
}

function updateFullscreenButtons() {
  const offer = fullscreen.can && !fullscreen.app && (device.touch || device.phone);
  const label = fullscreen.on ? TEXT.fullscreenOff : TEXT.fullscreenOn;
  byId('menu-full').hidden = !offer;
  byId('menu-full').textContent = label;
  byId('start-full').hidden = !offer;
  byId('start-full').textContent = label;
  // iPhone: kein Vollbild im Browser – dafür der Hinweis auf den Home-Bildschirm
  byId('start-home').hidden = offer || fullscreen.app || !device.phone;
  byId('start-home').textContent = TEXT.homeScreenHint;
}
byId('menu-full').addEventListener('click', toggleFullscreen);
byId('start-full').addEventListener('click', toggleFullscreen);
for (const type of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(type, updateFullscreenButtons);
updateFullscreenButtons();

// ---------------------------------------------------------------------------
// Ansichten

function viewFor(map, mode, settlement) {
  const owned = state?.ownedPlaceIds ?? new Set(); // ohne Spielstand (Startbildschirm): keiner
  const ownedRegions = new Set([...owned].map((id) => map.regionIndexOf(id)).filter(Boolean));
  const alliedRegions = new Set((state?.realm.allies ?? []).map((id) => map.regionIndexOf(id)).filter(Boolean));
  // Rivalen: Region → { color, owned } und Ort → Farbe (src/core/rivals.js)
  const rivalRegions = new Map();
  const rivalPlaces = new Map();
  for (const [kind, table] of [['ally', state?.realm.rivalAllies], ['owned', state?.realm.rivalOwned]]) {
    for (const [placeId, rivalId] of Object.entries(table ?? {})) {
      const color = RIVALS_BY_ID[rivalId]?.color;
      const r = map.regionIndexOf(placeId);
      if (!color) continue;
      if (r) rivalRegions.set(r, { color, owned: kind === 'owned' });
      rivalPlaces.set(placeId, color);
    }
  }
  return {
    mode,
    rivalRegions,
    rivalPlaces,
    homeRegion: mode === 'local' ? map.regionIndexOf(map.placeId) : 0,
    ownedRegions,
    alliedRegions,
    alliedPlaces: new Set(state?.realm.allies ?? []),
    ownedPlaces: owned,
    settlement,
  };
}

/** Der eigene Ort der offenen Ortskarte (oder null). */
const ownTown = () => (current?.own ? state.towns[current.map.placeId] : null);

function townView() {
  const town = ownTown();
  return {
    objects: town.buildings, occupied: townIdx.occupied, path: townIdx.path, field: townIdx.field,
    // Stadt (für das Pflaster um die Bürgerhäuser): Ortskern einer Stadt oder Siedlungsstufe erreicht
    get city() {
      return town.layout === 'stadt' || stageIndex(state) >= STAGES.findIndex((s) => s.id === PAVING.stage);
    },
  };
}

function activate(map, mode) {
  const own = Boolean(state) && mode === 'local' && Boolean(state.towns[map.placeId]) && state.ownedPlaceIds.has(map.placeId);
  let settlement = null;
  if (own) {
    addMissingSights(map, state.towns[map.placeId], PLACES_BY_ID[map.placeId]); // ältere Spielstände
    townIdx = indexTown(map, state.towns[map.placeId]);
    current = { map, mode, own };
    settlement = townView();
  } else if (mode === 'local') {
    settlement = layoutSettlement(map, PLACES_BY_ID[map.placeId]);
  }
  current = { map, mode, settlement, own };
  renderer.setMap(map, viewFor(map, mode, settlement));
  minimap.setMap(map, renderer);
  camera.small = mode === 'land';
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

/** Kanton des Spielers (ohne Spielstand: Bern). */
const playerCanton = () => (state ? cantonOf(state.playerPlaceId) : 'bern');

async function showOverview(canton = playerCanton()) {
  if (current?.mode === 'overview' && current.canton === canton) return;
  const map = await loadMap(manifest.overviews?.[canton] ?? manifest.overview);
  activate(map, 'overview');
  current.canton = canton;
  if (overviewCamera?.canton !== canton) overviewCamera = null;
  if (overviewCamera) {
    camera.setZoom(overviewCamera.zoom);
    camera.centerOn(overviewCamera.x, overviewCamera.y);
  } else {
    camera.setZoom(defaultZoom());
    const first = state?.playerPlaceId ?? placesOf(canton).find((p) => p.suggested)?.id;
    centerOnPlace(map, first);
  }
}

/** Schweizer Karte (Startbildschirm): Kantone mit ihren Wappen. */
async function showLand() {
  if (!manifest.land) return false;
  if (current?.mode !== 'land') {
    const map = await loadMap(manifest.land);
    activate(map, 'land');
    camera.setZoom(1);
    camera.centerOn((map.width / 2) * TILE, (map.height / 2) * TILE);
  }
  return true;
}

/**
 * Schweizer Karte so gross wie möglich neben das Startfenster legen; passt sie dort nicht ganz hin,
 * wenigstens ganz ins Bild. Gibt zurück, ob sie ganz neben dem Fenster liegt.
 */
function fitLand() {
  if (current?.mode !== 'land') return false;
  const dpr = renderer.dpr;
  const panel = document.querySelector('#start:not([hidden]) .start-panel');
  const left = panel ? Math.ceil(panel.getBoundingClientRect().right * dpr) : 0;
  const margin = 12 * dpr;
  camera.padLeft = left; // Karte darf rechts vom Startfenster beginnen (Genf, Waadt)
  const W = current.map.width * TILE;
  const H = current.map.height * TILE;
  const room = (w) => [...camera.levels()].reverse().find((z) => W * z <= w - 2 * margin && H * z <= camera.vh - 2 * margin);
  let zoom = room(camera.vw - left);
  const beside = zoom !== undefined;
  if (!beside) zoom = room(camera.vw) ?? camera.levels()[0];
  camera.setZoom(zoom);
  // Mitte der Karte in die Mitte des freien Raums rechts vom Fenster (die Kamera hält sie im Bild)
  const sx = beside ? (left + camera.vw) / 2 : camera.vw - margin - (W * zoom) / 2;
  titleTarget = null;
  camera.centerOn(W / 2 - (sx - camera.vw / 2) / zoom, H / 2);
  return beside;
}

/** Kanton auf der Schweizer Karte hervorheben und ins Bild rücken (rechts vom Startfenster). */
function focusCanton(id) {
  if (current?.mode !== 'land') return;
  const r = current.map.regionIndexOf(id);
  renderer.view.focusRegion = r;
  if (fitLand()) return; // ganze Karte sichtbar: nicht verschieben
  const reg = current.map.regions[r - 1];
  if (reg?.x !== undefined) titleTarget = [(reg.x + 0.5) * TILE - (0.2 * camera.vw) / camera.zoom, (reg.y + 0.5) * TILE];
}

async function openPlace(placeId) {
  const path = manifest.local[placeId];
  if (!path) return;
  if (current?.mode === 'overview') overviewCamera = { x: camera.x, y: camera.y, zoom: camera.zoom, canton: current.canton };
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
  const edition = manifest.edition ?? 1;
  let mapNote = null;
  hud.clearLog();
  if (!s.towns[s.playerPlaceId]) {
    const map = await loadMap(manifest.local[s.playerPlaceId]);
    s.towns[s.playerPlaceId] = createTown(map, PLACES_BY_ID[s.playerPlaceId]);
    s.mapEdition = edition;
  }
  // Neue Karten (z. B. echte Daten statt Platzhalter): Orte auf der neuen Ortskarte neu aufstellen
  if ((s.mapEdition ?? 1) !== edition) {
    let lost = 0;
    for (const [id, old] of Object.entries(s.towns)) {
      const res = rebuildTown(await loadMap(manifest.local[id]), PLACES_BY_ID[id], old);
      s.towns[id] = res.town;
      lost += res.lost;
    }
    s.mapEdition = edition;
    s.housingSettled = false;
    mapNote = lost ? TEXT.mapRebuiltLost(lost) : TEXT.mapRebuilt;
  }
  // Übernommene Orte mit Ortskarte sind bebaubar (falls ihr Ort noch fehlt: nur der Ortskern)
  for (const id of s.ownedPlaceIds) {
    if (!s.towns[id] && manifest.local[id]) s.towns[id] = createTown(await loadMap(manifest.local[id]), PLACES_BY_ID[id], false);
  }
  // Rivalen nach Spielweise (neues Spiel oder Stand vor 0.5.5)
  if (!s.realm.rivals) initRivals(s);
  // Wohnstufen beim Spielbeginn (oder in älteren Ständen) ohne Wartezeit bestimmen
  if (!s.housingSettled) {
    settleHouses(s);
    s.housingSettled = true;
  }
  if (s.houseLooks !== 2) {
    refreshHouseLooks(s); // Hausgrössen nach Stufe (seit 0.5.5)
    s.houseLooks = 2;
  }
  if (!s.stage) {
    // Siedlungsstufe beim Spielbeginn (oder nach dem Laden eines älteren Stands) still bestimmen
    s.stage = STAGES[0].id;
    while (advanceStage(s, influence(s).total));
  }
  checkUnlocks(s); // Bauleiste: was schon gebraucht wird, ohne Meldung freischalten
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
  if (mapNote) hud.toast(mapNote, 'good');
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
  const saved = running ? null : savePreview();
  let resume = null;
  if (running) resume = TEXT.backToGame;
  else if (saved && PLACES_BY_ID[saved.placeId]) {
    const d = dateOf(saved.day);
    resume = TEXT.resumeSave(PLACES_BY_ID[saved.placeId].name, `${TEXT.months[d.month]} ${d.year}`);
  }
  hud.hideTooltip();
  questPanel.render([]);
  realmPanel.render(null);
  const common = {
    resume,
    note: running || saved ? TEXT.startOverwrite : '',
    onResume: async () => {
      if (running) {
        screens.hideStart();
        if (back) await openPlace(back);
        else await showOverview();
        setSpeed(resumeSpeed || 1);
        updateHud();
      } else {
        await doLoad();
      }
    },
  };
  const playable = CANTONS.filter((c) => c.playable && (manifest.overviews?.[c.id] ?? (c.id === 'bern' && manifest.overview)));

  // Schritt 2: Ort im gewählten Kanton (Regionskarte im Hintergrund)
  const showPlaces = async (cantonId) => {
    await showOverview(cantonId);
    screens.showStart({
      ...common,
      step: 'place',
      canton: CANTONS_BY_ID[cantonId].name,
      places: placesOf(cantonId).filter((p) => p.playable).map((p) => ({
        id: p.id, name: p.name, icon: p.icon, difficulty: p.difficulty, suggested: Boolean(p.suggested),
        info: START_INFO[p.id] ?? TEXT.startLord(p.lord), population: p.start.population,
      })),
      onStart: (placeId, mode) => startNew(placeId, mode),
      rivals: (mode) => rivalsFor(cantonId, mode).map((r) => r.short),
      onFocus: (placeId) => {
        const p = current?.mode === 'overview' && current.map.places.find((q) => q.id === placeId);
        if (!p) return;
        // Ort rechts vom Startfenster zeigen
        titleTarget = [(p.x + 0.5) * TILE - (0.2 * camera.vw) / camera.zoom, (p.y + 0.5) * TILE];
      },
      onBack: playable.length > 1 && manifest.land ? showCantons : null,
    });
  };
  // Schritt 1: Kanton auf der Schweizer Karte
  async function showCantons() {
    if (playable.length < 2 || !(await showLand())) {
      await showPlaces(playable[0]?.id ?? 'bern');
      return;
    }
    screens.showStart({
      ...common,
      step: 'canton',
      cantons: playable.map((c) => ({
        id: c.id, name: c.name, arms: c.arms, short: TEXT.cantonPlaces(placesOf(c.id).length),
        info: `${c.lage} ${TEXT.cantonStarts(placesOf(c.id).filter((p) => p.suggested).map((p) => p.name).join(', '), placesOf(c.id).length)}`,
      })),
      others: CANTONS.filter((c) => !playable.includes(c)).map((c) => ({ id: c.id, name: c.name, arms: c.arms, lage: c.lage })),
      onCanton: (id) => showPlaces(id),
      onFocus: focusCanton,
      // Liste in der Rangfolge der alten Orte (Zürich zuerst), gewählt ist der Kanton des laufenden bzw. gespeicherten Spiels, sonst Bern
      initial: running ? playerCanton() : PLACES_BY_ID[saved?.placeId] ? cantonOf(saved.placeId) : 'bern',
    });
    fitLand();
  }
  await showCantons();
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
        // Beim ersten Spiel in diesem Browser: kurzer Rundgang über die Oberfläche
        if (!localStorage.getItem(TUTORIAL_KEY)) setTimeout(startTutorial, 0);
      },
    }],
  });
}

const TUTORIAL_KEY = 'bernensis.rundgang';

/** Rundgang (src/data/tutorial.js) auf der eigenen Ortskarte zeigen; das Spiel ruht so lange. */
async function startTutorial() {
  if (!state || screens.tutorialOpen) return;
  if (!current?.own) await openPlace(state.playerPlaceId);
  select(null);
  setTool(null);
  hud.hideTooltip();
  if (storyResume === null) {
    storyResume = state.speed;
    state.speed = 0;
    hud.setSpeed(0);
  }
  const fill = (t) => fillText(t, state);
  const steps = TUTORIAL.map((s) => ({ ...s, title: fill(s.title), text: Array.isArray(s.text) ? s.text.map(fill) : fill(s.text) }));
  await screens.tutorial(steps);
  try {
    localStorage.setItem(TUTORIAL_KEY, '1');
  } catch {
    // ohne Speicher: Rundgang erscheint beim nächsten Mal wieder
  }
}

/** Folgen einer Wahl als kurze Zeile: „−20 Bauholz · +30 Nahrung · +10 Einfluss". */
function effectSummary(delta) {
  const sign = (n) => `${n > 0 ? '+' : '−'}${fmt(Math.abs(n))}`;
  const parts = Object.entries(delta.resources).map(([r, n]) => `${sign(n)} ${TEXT.resources[r]}`);
  if (delta.population) parts.push(TEXT.effectPopulation(sign(delta.population)));
  if (delta.influence) parts.push(TEXT.effectInfluence(sign(delta.influence)));
  if (delta.money) parts.push(`${delta.money > 0 ? '+' : '−'}${TEXT.money(Math.abs(delta.money))}`);
  return parts.join(' · ');
}

// ---------------------------------------------------------------------------
// Herrschaft: Burgrecht, Rechte, Übernahme (src/core/realm.js)

/** Platzhalter in Herrschafts-Texten: {ort} eigener Ort, {platz} anderer Ort, {herr}, {recht}. */
function realmText(text, placeId, right = null) {
  const p = PLACES_BY_ID[placeId];
  return fillText(text, state)
    .replaceAll('{platz}', p.name)
    .replaceAll('{herr}', p.lord ?? TEXT.lordDefault)
    .replaceAll('{recht}', right ? RIGHTS[right].name : '');
}

/** Ertrag eines Rechts pro Woche als Text. */
function rightYieldText(place, right) {
  const def = RIGHTS[right];
  const k = placeSize(place);
  const parts = Object.entries(def.yields ?? {}).map(([r, n]) => `+${fmt(n * k)} ${TEXT.resources[r]}`);
  if (def.money) parts.push(`+${TEXT.money(def.money * k)}`);
  const week = parts.length ? TEXT.rightYield(parts.join(', ')) : '';
  const inf = def.influence ? TEXT.rightInfluence(fmt(def.influence * k)) : '';
  return [week, inf].filter(Boolean).join(TEXT.rightAnd);
}

/** Ansicht nach einer Änderung der Herrschaft auffrischen (Färbung, eigene Orte). */
function refreshRealm(changedPlace = null) {
  if (!current) return;
  if (current.mode === 'local' && current.map.placeId === changedPlace) {
    const cam = [camera.x, camera.y, camera.zoom];
    activate(current.map, 'local');
    camera.setZoom(cam[2]);
    camera.centerOn(cam[0], cam[1]);
    return;
  }
  renderer.view = viewFor(current.map, current.mode, current.settlement);
  minimap.setMap(current.map, renderer);
}

function doBurgrecht(id) {
  const before = rivalAt(state, id);
  if (!makeBurgrecht(state, id, influence(state).total)) return;
  if (before) hud.toast(TEXT.rivalLost(cap(before.rival.name), PLACES_BY_ID[id].name), 'good');
  for (const ev of checkTakeovers(state)) onEvent(ev); // ein Rivale kann damit seinen letzten Halt verlieren
  const t = REALM_TEXTS.burgrecht;
  hud.toast(TEXT.burgrechtMade(PLACES_BY_ID[id].name), 'good');
  story({ title: realmText(t.title, id), text: [realmText(t.text, id)], art: PLACES_BY_ID[id].icon, choices: [{ label: TEXT.storyNext }] });
  refreshRealm();
  updateHud();
}

function doRight(kind, id, right) {
  const p = PLACES_BY_ID[id];
  const name = RIGHTS[right].name;
  const ok = kind === 'buy' ? buyRight(state, id, right)
    : kind === 'pledge' ? pledgeRight(state, id, right)
      : kind === 'buyback' ? buyBackRight(state, id, right) : buyOutPledge(state, id, right);
  if (!ok) return;
  if (kind === 'pledge') hud.toast(TEXT.rightPledged(name, p.name, dateOf(heldRight(state, id, right).until).year), 'good');
  else hud.toast(TEXT.rightBought(name, p.name), 'good');
  for (const ev of checkTakeovers(state)) onEvent(ev);
  updateHud();
}

function onRivalEvent(ev) {
  const rival = RIVALS_BY_ID[ev.rival];
  if (ev.id === 'rivalDefeated') {
    const t = REALM_TEXTS.rivalDefeated;
    const fill = (x) => fillText(x, state).replaceAll('{rivale}', rival.name).replaceAll('{Rivale}', cap(rival.name));
    const text = [fill(t.text), TEXT.rivalDefeatedGain(RIVAL_RULES.defeatInfluence)];
    text.push(ev.left ? TEXT.rivalsLeft(ev.left) : TEXT.rivalsNoneLeft);
    // nach dem Dialog der Übernahme, die ihn besiegt hat (der lädt erst noch die Ortskarte)
    takeoverBusy.then(() => {
      hud.toast(fill(TEXT.rivalDefeatedToast), 'good');
      story({ title: fill(t.title), text, art: PLACES_BY_ID[state.playerPlaceId].icon, choices: [{ label: TEXT.storyNext }] });
      refreshRealm();
      updateHud();
    });
    return;
  }
  const place = PLACES_BY_ID[ev.placeId];
  const fill = (t) => realmText(t, ev.placeId, ev.right).replaceAll('{rivale}', rival.name).replaceAll('{Rivale}', cap(rival.name));
  if (ev.id === 'rivalCourting') hud.toast(fill(TEXT.rivalCourting), 'bad');
  else if (ev.id === 'rivalRight') hud.toast(fill(TEXT.rivalRight), 'bad');
  else {
    const t = REALM_TEXTS[ev.id];
    hud.toast(fill(ev.id === 'rivalBurgrecht' ? TEXT.rivalBurgrechtToast : TEXT.rivalTakeoverToast), 'bad');
    story({ title: fill(t.title), text: [fill(t.text), fill(TEXT.rivalHint)], art: place.icon, choices: [{ label: TEXT.storyNext }] });
  }
  refreshRealm();
  if (selectedPlace === ev.placeId) updateInspector();
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** Brand in einem eigenen Ort (src/buildings/fire.js): Meldung, bei grossen Bränden ein Dialog. */
function onFire(ev) {
  const p = PLACES_BY_ID[ev.placeId];
  if (!ev.burned.length) {
    hud.toast(TEXT.fireStopped[ev.by](p.name), 'good');
    return;
  }
  const names = ev.burned.map((t) => BUILDINGS[t].name).join(', ');
  if (current?.own && current.map.placeId === ev.placeId) {
    townIdx = indexTown(current.map, ownTown());
    if (selected && !ownTown().buildings.includes(selected)) select(null);
    afterTownChange();
  }
  if (ev.burned.length >= 3) {
    story({ title: TEXT.fireBig.title(p.name), text: [TEXT.fireBig.text(ev.burned.length, names), TEXT.fireHint], art: p.icon, choices: [{ label: TEXT.storyNext }] });
  } else {
    hud.toast(`${TEXT.fireBurned(p.name, names)} ${TEXT.fireHint}`, 'bad');
  }
  updateHud();
}

// Übernahmen laden ihre Ortskarte nach: Dialoge danach (Rivale besiegt, Sieg) warten darauf
let takeoverBusy = Promise.resolve();

async function onTakeover(id) {
  const p = PLACES_BY_ID[id];
  const t = REALM_TEXTS.takeover;
  const text = [realmText(t.text, id)];
  if (manifest.local[id] && !state.towns[id]) {
    // Orte mit Ortskarte werden bebaubar: Der Ortskern wird zum eigenen Ort, die Leute zu deinen
    const map = await loadMap(manifest.local[id]);
    state.towns[id] = createTown(map, p, false);
    settleHouses(state, [state.towns[id]]);
    state.population += p.start?.population ?? 0;
    text.push(realmText(REALM_TEXTS.takeoverMap, id));
  }
  text.push(TEXT.realmSummary(state.ownedPlaceIds.size, placesOf(playerCanton()).length));
  if (selectedPlace === id) selectPlace(null);
  story({ title: realmText(t.title, id), text, art: p.icon, choices: [{ label: TEXT.storyNext }] });
  refreshRealm(id);
  updateHud();
}

/** Orts-Fenster (Übersicht): Status, Burgrecht, Rechte kaufen oder verpfänden, Ortskarte. */
function placePanel(id) {
  const p = PLACES_BY_ID[id];
  const status = statusOf(state, id);
  const lines = [{ text: TEXT.statusNames[status], cls: status === 'fremd' ? null : 'good' }];
  lines.push({ text: id === state.playerPlaceId ? TEXT.homePlace : TEXT.lord(p.lord ?? TEXT.lordDefault) });
  if (status !== 'eigen') lines.push({ text: TEXT.distance(fmt(distanceKm(state, p), 1)) });
  const rv = status === 'eigen' ? null : rivalAt(state, id);
  if (rv) {
    const share = rv.kind === 'courting' ? Math.round(rv.share * 100) : 0;
    lines.push({ arms: armsUrl(rv.rival.id), text: TEXT.rivalStatus[rv.kind](cap(rv.rival.name), share), cls: 'bad' });
    lines.push({ text: rv.rival.info, cls: 'hint' });
  }
  const mark = (ok) => (ok ? '✓' : '✗');
  if (status === 'fremd') {
    const need = burgrechtNeeds(state, p);
    const inf = influence(state).total;
    const okInf = inf >= need.influence;
    const okMoney = state.money >= need.gift;
    lines.push({ text: TEXT.burgrechtInfo, cls: 'hint' });
    if (need.contest > 1) lines.push({ text: TEXT.rivalContest(Math.round((need.contest - 1) * 100)), cls: 'bad' });
    else if (rv?.kind === 'courting') lines.push({ text: TEXT.rivalRace, cls: 'hint' });
    lines.push({ text: TEXT.burgrechtNeeds, cls: 'label' });
    lines.push({ text: `${mark(okInf)} ${TEXT.needInfluence(fmt(need.influence), fmt(inf))}`, cls: okInf ? 'good' : 'bad' });
    lines.push({ text: `${mark(okMoney)} ${TEXT.needMoney(TEXT.money(need.gift), TEXT.money(state.money))}`, cls: okMoney ? 'good' : 'bad' });
    lines.push({ button: { text: TEXT.burgrechtButton(TEXT.money(need.gift)), disabled: !(okInf && okMoney), onClick: () => doBurgrecht(id) } });
  } else if (status === 'burgrecht') {
    const rights = rightsOf(p);
    const bought = rights.filter((r) => heldRight(state, id, r)?.held === 'kauf').length;
    lines.push({ text: TEXT.rightsHead, cls: 'label' });
    lines.push({ text: TEXT.rightsProgress(bought, rights.length) });
    for (const r of rights) {
      const def = RIGHTS[r];
      const held = heldRight(state, id, r);
      const byRival = rivalRight(state, id, r);
      const st = byRival ? TEXT.rightStates.rival(RIVALS_BY_ID[byRival].short)
        : !held ? TEXT.rightStates.herr : held.held === 'kauf' ? TEXT.rightStates.kauf : TEXT.rightStates.pfand(dateOf(held.until).year);
      lines.push({ text: TEXT.rightLine(def.name, st), cls: held ? 'right good' : byRival ? 'right bad' : 'right' });
      lines.push({ text: `${def.info} ${rightYieldText(p, r)}.`, cls: 'hint' });
      if (byRival) {
        const price = buyBackPrice(p, r);
        lines.push({ button: { text: TEXT.buyBackRight(def.name, TEXT.money(price)), disabled: state.money < price, onClick: () => doRight('buyback', id, r) } });
      } else if (!held) {
        const price = rightPrice(p, r);
        const sum = pledgeSum(p, r);
        lines.push({ button: { text: TEXT.buyRight(def.name, TEXT.money(price)), disabled: state.money < price, onClick: () => doRight('buy', id, r) } });
        lines.push({ button: { text: TEXT.pledgeRight(def.name, TEXT.money(sum), PLEDGE.years), disabled: state.money < sum, onClick: () => doRight('pledge', id, r) } });
      } else if (held.held === 'pfand') {
        const rest = pledgeBuyout(p, r, held);
        lines.push({ button: { text: TEXT.buyOutPledge(def.name, TEXT.money(rest)), disabled: state.money < rest, onClick: () => doRight('buyout', id, r) } });
      }
    }
    lines.push({ text: TEXT.pledgeHint, cls: 'hint' });
    lines.push({ text: TEXT.takeoverHint, cls: 'hint' });
  }
  if (status === 'eigen' && id !== state.playerPlaceId) {
    // Treue und Fest (src/core/governance.js)
    const l = Math.round(loyaltyOf(state, id));
    const target = loyaltyTarget(state, id);
    lines.push({ text: TEXT.loyaltyTrend(l, Math.round(target.total)), cls: l < LOYALTY.warn ? 'bad' : l < LOYALTY.low ? null : 'good' });
    for (const [k, v] of Object.entries(target.parts)) {
      if (v && k !== 'grund') lines.push({ text: `${TEXT.loyaltyParts[k]}: ${v > 0 ? '+' : '−'}${Math.abs(v)}`, cls: v < 0 ? 'bad' : 'good' });
    }
    if (l < LOYALTY.revolt && !state.towns[id]) lines.push({ text: TEXT.loyaltyRevolt, cls: 'bad' });
    else if (l < LOYALTY.low) lines.push({ text: TEXT.loyaltyLow, cls: 'bad' });
    const cost = feastCost(p);
    const ready = feastReady(state, id);
    lines.push({ text: ready ? TEXT.feastInfo(LOYALTY.feast.gain) : TEXT.feastWait, cls: 'hint' });
    lines.push({
      button: {
        text: TEXT.feastButton(TEXT.money(cost)),
        disabled: !ready || state.money < cost,
        onClick: () => {
          if (holdFeast(state, id)) hud.toast(TEXT.feastDone(p.name), 'good');
          updateHud();
        },
      },
    });
  }
  if (manifest.local[id]) lines.push({ button: { text: TEXT.openMap, onClick: () => openPlace(id) } });
  inspector.show({ id: `place:${id}`, title: p.name, arms: armsUrl(id), subtitle: TEXT.kinds[p.kind] ?? p.kind, lines });
}

let selectedPlace = null; // angeklickter Ort auf der Übersicht

function selectPlace(id) {
  selectedPlace = id;
  if (id) {
    selected = null;
    renderer.selected = null;
  } else {
    inspector.hide();
  }
  updateInspector();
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
  const values = Object.fromEntries(RESOURCES.filter((r) => resourceShown(state, r)).map((r) => [r, fmt(Math.floor(res[r]))]));
  if (s.neglect) low.add('holz');
  values.einwohner = `${fmt(state.population)} / ${fmt(s.housing)}`;
  values.einfluss = fmt(influence(state).total);
  values.muenzen = TEXT.money(state.money);
  hud.setResources(values, low, full);
  const d = dateOf(state.day);
  hud.setDate(`${TEXT.date(d, TEXT.months[d.month])} · ${TEXT.seasons[d.season]}`);
  hud.setStage(TEXT.stages[stageOf(state).id]);
  hud.setSpeed(state.speed);
  buildbar.update((t) => canAfford(state, BUILDINGS[t].cost));
  questPanel.render(screens.startOpen ? [] : questEntries());
  updateRealmPanel();
  updateInspector();
}

// ---------------------------------------------------------------------------
// Herrschaft im Überblick (src/core/chancery.js, src/ui/realm.js)

function optionTitle(o) {
  const name = PLACES_BY_ID[o.placeId].name;
  return o.kind === 'burgrecht' ? TEXT.realmOption.burgrecht(name) : TEXT.realmOption[o.kind](name, RIGHTS[o.right].name);
}

/** Liste links und Marken „!" auf der Regionskarte: was jetzt möglich ist, sonst das nächste Ziel. */
function updateRealmPanel() {
  const opts = screens.startOpen ? [] : realmOptions(state, influence(state).total);
  const ok = opts.filter((o) => o.ok);
  renderer.chances = new Set(ok.map((o) => o.placeId));
  const governed = screens.startOpen ? [] : governedPlaces(state);
  if (screens.startOpen || (!opts.length && !governed.length && !state.realm.won)) {
    realmPanel.render(null);
    return;
  }
  const view = { items: [] };
  // Ziel: Vorherrschaft (src/core/victory.js)
  const dom = dominance(state);
  const cantonPlaces = placesOf(cantonOf(state.playerPlaceId));
  const ownedLine = { text: TEXT.ownedLine(cantonPlaces.filter((p) => state.ownedPlaceIds.has(p.id)).length, cantonPlaces.length) };
  if (state.realm.won) view.goal = { lines: [{ text: TEXT.wonLine, ok: true }, ownedLine] };
  else {
    const lines = [ownedLine, { text: TEXT.dominanceLine(Math.round(dom.share * 100), Math.round(dom.goal * 100)), ok: dom.since !== null }];
    if (dom.since !== null) {
      const months = Math.ceil(dom.daysLeft / DAYS_PER_MONTH);
      lines.push({ text: TEXT.dominanceHold(Math.floor(months / 12), months % 12), ok: true });
    }
    if ((state.realm.rivalsBeaten ?? []).length || dom.rivalsLeft <= 1) lines.push({ text: TEXT.dominanceRivals(dom.rivalsLeft, dom.keysHeld, dom.keys.length) });
    view.goal = { lines, tip: () => TEXT.dominanceTip(Math.round(VICTORY.share * 100), VICTORY.years).map((text) => ({ text })) };
  }
  // Unruhige Orte zuerst (src/core/governance.js)
  const restless = restlessPlaces(state).slice(0, 3);
  if (restless.length) {
    view.warn = {
      label: TEXT.restlessHead,
      items: restless.map((r) => ({ placeId: r.id, bad: true, title: TEXT.restlessItem(PLACES_BY_ID[r.id].name, Math.round(r.loyalty)) })),
    };
  }
  if (governed.length) {
    const cap = adminCapacity(state);
    view.admin = [{ text: TEXT.adminLine(governed.length, cap), bad: governed.length > cap, tip: TEXT.adminTip }];
    if (governed.length > cap) view.admin.push({ text: TEXT.adminOver(governed.length - cap), bad: true });
    const taxes = taxesOf(state);
    view.taxes = {
      text: `${TEXT.taxesLabel}: ${TEXT.taxes[taxes]} ▸`,
      tip: () => [
        { text: `${TEXT.taxesLabel}: ${TEXT.taxes[taxesOf(state)]}`, cls: 'head' },
        ...TAXES.order.map((k) => ({ text: `${TEXT.taxes[k]}: ${TEXT.taxesInfo[k]}`, cls: k === taxesOf(state) ? 'good' : null })),
        { text: TEXT.taxesClick, cls: 'hint' },
      ],
    };
  }
  if (!opts.length) {
    // nichts mehr zu erwerben
  } else if (ok.length) {
    view.items = ok.slice(0, 3).map((o) => ({ placeId: o.placeId, ok: true, title: `${optionTitle(o)} · ${TEXT.money(o.cost)}` }));
    if (ok.length > 3) view.more = TEXT.realmMore(ok.length - 3);
  } else {
    const o = opts[0];
    const parts = [];
    if (o.kind === 'burgrecht') parts.push({ text: TEXT.realmNeedInfluence(fmt(influence(state).total), fmt(o.influence)), ok: o.okInfluence });
    parts.push({ text: TEXT.realmNeedMoney(TEXT.money(state.money), TEXT.money(o.cost)), ok: o.okMoney });
    view.label = TEXT.realmNext;
    view.items = [{ placeId: o.placeId, ok: false, title: optionTitle(o), parts }];
  }
  if (opts.length) view.foot = chanceryCount(state) ? TEXT.realmChancery[chanceryMode(state)] : isUnlocked(state, 'kanzlei') ? TEXT.realmChanceryTip : null;
  realmPanel.render(view);
}

/** Abgaben reihum: milde → üblich → streng. */
function cycleTaxes() {
  const order = TAXES.order;
  state.realm.taxes = order[(order.indexOf(taxesOf(state)) + 1) % order.length];
  hud.toast(`${TEXT.taxesLabel}: ${TEXT.taxes[state.realm.taxes]} – ${TEXT.taxesInfo[state.realm.taxes]}`);
  updateHud();
}

/** Klick in der Herrschafts-Liste: Regionskarte öffnen und den Ort zeigen. */
async function pickRealmPlace(id) {
  await showOverview();
  centerOnPlace(current.map, id);
  selectPlace(id);
}

// Wöchentlicher Hinweis, wenn ein Burgrecht oder Rechte eines Ortes neu erschwinglich sind
let knownChances = null;
let chancesOf = null; // Spielstand, zu dem knownChances gehört (neu geladen: erst still merken)
function checkNewChances() {
  const ok = realmOptions(state, influence(state).total).filter((o) => o.ok);
  const keys = new Map();
  for (const o of ok) {
    const k = `${o.kind === 'burgrecht' ? 'b' : 'r'}:${o.placeId}`;
    if (!keys.has(k)) keys.set(k, o);
  }
  const fresh = chancesOf === state ? [...keys].filter(([k]) => !knownChances.has(k)) : [];
  knownChances = new Set(keys.keys());
  chancesOf = state;
  // Arbeitet eine Kanzlei, melden sich ihre Taten selbst
  const working = chanceryCount(state) && CHANCERY.modes[chanceryMode(state)]?.spend;
  if (fresh.length && !working) hud.toast(TEXT.realmNew(optionTitle(fresh[0][1])), 'good');
}

function doneText(o) {
  return TEXT.chanceryDone[o.kind](PLACES_BY_ID[o.placeId].name, o.right ? RIGHTS[o.right].name : '');
}

function onChanceryEvent(ev) {
  const p = PLACES_BY_ID[ev.placeId];
  if (ev.rival) hud.toast(TEXT.rivalLost(cap(RIVALS_BY_ID[ev.rival].name), p.name), 'good');
  hud.toast(TEXT.chanceryToast(doneText(ev), TEXT.money(ev.cost)), 'good');
  refreshRealm();
  updateHud();
}

// ---------------------------------------------------------------------------
// Aufträge und Bitten (src/story/quests.js)

const dueText = (day, short = false) => {
  const d = dateOf(day - 1);
  return (short ? TEXT.questDueShort : TEXT.questDue)(TEXT.months[d.month], d.year);
};

/** Ziel als Satz, z. B. „Liefere 45 Brennholz". */
function goalText(q, amounts) {
  const g = q.goal;
  const list = (o, name) => Object.entries(o).map(([k, n]) => TEXT.amount(k === 'money' ? TEXT.money(n) : fmt(n), k === 'money' ? '' : name(k)).trim()).join(', ');
  if (g.deliver) return TEXT.questGoals.deliver(list(amounts, (r) => TEXT.resources[r]));
  if (g.build) return TEXT.questGoals.build(list(amounts, (t) => BUILDINGS[t].name));
  if (g.population) return TEXT.questGoals.population(amounts.population);
  if (g.houses) return TEXT.questGoals.houses(amounts.houses, HOUSE_LEVELS[g.houses.level].name);
  return '';
}

function rewardText(reward) {
  return effectSummary(resolveEffects(state, reward)) || TEXT.noEffect;
}

function questEntries() {
  return state.quests.active.map((a) => {
    const q = QUESTS_BY_ID[a.id];
    const p = progressOf(state, a);
    const label = (part) => {
      if (part.key === 'money') return TEXT.resources.muenzen;
      if (part.key === 'population') return TEXT.questPart.population;
      if (part.key === 'houses') return TEXT.questPart.houses(HOUSE_LEVELS[part.level].name);
      return TEXT.resources[part.key] ?? BUILDINGS[part.key]?.name ?? part.key;
    };
    const show = (part, n) => (part.key === 'money' ? TEXT.money(n) : fmt(n));
    return {
      ref: a,
      giver: GIVERS[q.giver].name,
      title: q.title,
      parts: p.parts.map((part) => ({ label: label(part), have: show(part, Math.min(part.have, part.need)), need: show(part, part.need), done: part.have >= part.need })),
      due: dueText(a.due, true),
      urgent: a.due - state.day <= 28,
      deliver: p.deliver,
      ready: p.ready,
      tooltip: [
        { text: q.title, cls: 'head' },
        { text: fillText(q.text, state) },
        { text: TEXT.questGoal(goalText(q, a.amounts)) },
        { text: dueText(a.due) },
        { text: TEXT.questReward(rewardText(a.reward)), cls: 'good' },
        { text: p.deliver ? TEXT.questDeliverHint : TEXT.questAutoHint, cls: 'hint' },
      ],
    };
  });
}

function showQuestOffer(offer) {
  const q = offer.quest;
  const refuse = resolveEffects(state, { influence: QUEST_RULES.refuseInfluence, ...q.refuse });
  const full = state.quests.active.length >= QUEST_RULES.maxActive;
  story({
    title: q.title,
    text: [
      fillText(q.text, state),
      `${TEXT.questGoal(goalText(q, offer.amounts))}. ${dueText(state.day + offer.months * DAYS_PER_MONTH)}.`,
    ],
    art: PLACES_BY_ID[state.playerPlaceId].icon,
    choices: [
      {
        label: TEXT.questAccept,
        detail: full ? TEXT.questFull : TEXT.questReward(rewardText(offer.reward)),
        disabled: full,
        onChoose: () => {
          acceptQuest(state, offer);
          updateHud();
        },
      },
      {
        label: TEXT.questRefuse,
        detail: TEXT.questRefuseDetail(effectSummary(refuse)),
        onChoose: () => {
          const d = refuseQuest(state, offer);
          const text = effectSummary(d);
          if (text) hud.toast(text, 'bad');
          updateHud();
        },
      },
    ],
  });
}

function showQuestResult(ev) {
  const what = effectSummary(ev.delta);
  if (ev.id === 'questFailed') {
    hud.toast(TEXT.questFailed(ev.quest.title, what), 'bad');
    return;
  }
  hud.toast(`${TEXT.questDone}: ${ev.quest.title}`, 'good');
  story({
    title: `${TEXT.questDone}: ${ev.quest.title}`,
    text: [fillText(ev.quest.thanks, state), TEXT.questReward(what || TEXT.noEffect)],
    art: PLACES_BY_ID[state.playerPlaceId].icon,
    choices: [{ label: TEXT.storyNext }],
  });
}

/** Kurzer Stand der Rivalen für den Einfluss-Tooltip. */
function rivalLines() {
  const realm = state.realm;
  const out = [];
  for (const r of activeRivals(state)) {
    const owned = Object.values(realm.rivalOwned).filter((x) => x === r.id).length;
    const allies = Object.values(realm.rivalAllies).filter((x) => x === r.id).length;
    const target = realm.rivals[r.id].target;
    out.push({ text: TEXT.rivalSummary(r.short, owned, allies, target ? PLACES_BY_ID[target].name : null) });
  }
  const beaten = (realm.rivalsBeaten ?? []).map((id) => RIVALS_BY_ID[id]?.short).filter(Boolean);
  if (beaten.length) out.push({ text: TEXT.rivalsBeaten(beaten.join(', ')), cls: 'good' });
  return out.length ? [{ text: TEXT.rivalsHead, cls: 'label' }, ...out] : [];
}

function resourceTooltip(id) {
  const s = townStats(state);
  if (id === 'einwohner') {
    const counts = levelCounts(state);
    return [
      { text: `${TEXT.resources.einwohner}: ${fmt(state.population)}`, cls: 'head' },
      { text: TEXT.housing(fmt(state.population), fmt(s.housing)) },
      { text: counts.map((c, l) => TEXT.levelCount(fmt(c.houses), HOUSE_LEVELS[l].name)).join(' · ') },
      { text: TEXT.workforce(fmt(s.workforce), fmt(s.jobs)) },
      { text: TEXT.employment(Math.round(s.employment * 100)), cls: s.employment < 1 ? 'bad' : null },
      ...(s.yearlyFood < s.consumption.nahrung * BALANCE.growthFoodMargin && state.population < s.housing
        ? [{ text: TEXT.noGrowthFood, cls: 'bad' }] : []),
      { text: TEXT.popHint, cls: 'hint' },
    ];
  }
  if (id === 'muenzen') {
    const t = state.realm.lastTrade;
    const lines = [
      { text: `${TEXT.resources.muenzen}: ${TEXT.money(state.money)}`, cls: 'head' },
      { text: TEXT.moneyHint },
    ];
    if (t) {
      lines.push({ text: `${TEXT.incomeHead}: ${TEXT.money(t.total)}` });
      for (const [k, v] of Object.entries(t.income)) if (v >= 1) lines.push({ text: TEXT.incomePart(TEXT.incomeParts[k], TEXT.money(v)) });
      const sold = Object.entries(t.sold).map(([r, n]) => TEXT.amount(fmt(n), TEXT.resources[r])).join(', ');
      if (sold) lines.push({ text: TEXT.soldLastWeek(sold) });
      const bought = Object.entries(t.bought ?? {}).map(([r, n]) => TEXT.amount(fmt(n), TEXT.resources[r])).join(', ');
      if (bought) lines.push({ text: TEXT.boughtLastWeek(bought, TEXT.money(t.spent)), cls: 'bad' });
    }
    if (!allBuildings(state).some((b) => b.type === 'markt')) lines.push({ text: TEXT.noMarket, cls: 'bad' });
    // Ausgaben: Vögte der übernommenen Orte (src/core/governance.js)
    const cost = adminCost(state);
    lines.push(cost ? { text: TEXT.adminCost(TEXT.money(cost)), cls: state.warnings.vogtUnpaid ? 'bad' : null } : { text: TEXT.adminCostNone });
    lines.push({ text: TEXT.moneyUse, cls: 'hint' });
    return lines;
  }
  if (id === 'einfluss') {
    const inf = influence(state);
    return [
      { text: `${TEXT.resources.einfluss}: ${fmt(inf.total)}`, cls: 'head' },
      ...Object.entries(inf.parts).map(([k, n]) => ({ text: TEXT.influencePart(TEXT.influenceParts[k], fmt(n)) })),
      { text: TEXT.influenceHint, cls: 'hint' },
      ...rivalLines(),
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
  if (s.upkeep[id]) lines.push({ text: TEXT.upkeepLine(TEXT.amount(fmt(s.upkeep[id], 1), TEXT.resources[id])) });
  if (s.neglect && s.upkeep[id]) lines.push({ text: TEXT.neglect, cls: 'bad' });
  const safe = Math.round(coverage(state) * 100);
  lines.push({ text: TEXT.protectedShare(safe), cls: safe >= 75 ? 'good' : 'bad' });
  return lines;
}

/** Tooltip-Zeilen für einen Knopf der Bauleiste. */
function describeTool(t) {
  if (t === 'weg') {
    return [
      { text: TEXT.pathTool, cls: 'head' },
      { text: TEXT.pathToolInfo },
      { text: TEXT.pathCost(''), cls: null },
      { text: TEXT.pathInfo[settings.paths], cls: 'hint' },
      { text: TEXT.hotkey('0'), cls: 'hint' },
    ];
  }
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
  lines.push({ text: TEXT.hotkey(GROUP_OF[t].key), cls: 'hint' });
  return lines;
}

/** Kennzahlen eines Gebäudetyps – mit b (und stats) für ein bestimmtes Gebäude. */
function buildingFacts(def, b = null, stats = null) {
  const lines = [];
  if (def.housing) {
    // Wohnstufe und was für die nächste fehlt (src/core/housing.js)
    const level = b ? levelOf(b) : 0;
    const L = HOUSE_LEVELS[level];
    lines.push({ text: TEXT.houseLevel(L.name, level + 1, HOUSE_LEVELS.length, L.housing), cls: b ? 'good' : null });
    if (b && ownTown()) {
      const st = needsStatus(state, b, ownTown().buildings);
      const missingNow = st.needs.filter((n) => n.level <= level && !n.ok);
      if (missingNow.length) lines.push({ text: TEXT.houseMissing(missingNow.map((n) => n.name).join(', ')), cls: 'bad' });
      if (st.next !== null) {
        lines.push({ text: TEXT.houseNext(HOUSE_LEVELS[st.next].name, HOUSE_LEVELS[st.next].housing) });
        for (const n of st.needs.filter((x) => x.level === st.next)) lines.push({ text: `${n.ok ? '✓' : '✗'} ${n.name}`, cls: n.ok ? 'good' : 'bad' });
      } else {
        lines.push({ text: TEXT.houseTop });
      }
    } else if (!b) {
      lines.push({ text: TEXT.houseLevelsHint, cls: 'hint' });
    }
  }
  if (def.mills) lines.push({ text: TEXT.millInfo(def.mills) });
  if (def.consumes) {
    lines.push({ text: TEXT.consumesPerWeek(Object.entries(def.consumes).map(([r, n]) => TEXT.amount(fmt(n), TEXT.resources[r])).join(', ')) });
  }
  if (b && def.mill && stats?.idle?.has(b)) lines.push({ text: TEXT.noMill, cls: 'bad' });
  if (def.storage) lines.push({ text: TEXT.storageInfo(def.storage) });
  if (def.fire) lines.push({ text: TEXT.fireRange(def.fire.radius) });
  if (b && def.fire && ownTown()) {
    lines.push({ text: TEXT.fireShare(Math.round(fireCoverage(ownTown().buildings) * 100)) });
    lines.push({ text: TEXT.fireChanceLine(fmt(fireChance(state, ownTown().buildings) * 100, 1)) });
  }
  if (b && isHouse(b) && ownTown()) {
    lines.push(fireCovered(b, ownTown().buildings) ? { text: TEXT.fireCovered, cls: 'good' } : { text: TEXT.fireUncovered, cls: 'hint' });
  }
  if (def.chancery) {
    const n = governedPlaces(state).length;
    const cap = adminCapacity(state);
    lines.push({ text: TEXT.adminLine(n, cap), cls: n > cap ? 'bad' : null });
  }
  if (def.guards) lines.push({ text: TEXT.guardsInfo(def.guards.radius, def.guards.watchmen) });
  if (b && def.guards) lines.push({ text: TEXT.coverageInfo(Math.round(coverage(state) * 100)) });
  if (b && def.storage) {
    lines.push(isGuarded(b, ownTown()?.buildings ?? [])
      ? { text: TEXT.guardedYes, cls: 'good' }
      : { text: TEXT.guardedNo, cls: 'bad' });
  }
  if (def === BUILDINGS.markt) {
    lines.push({ text: TEXT.tradeInfo(TRADE.perMarket, Math.round(TRADE.keepShare * 100)) });
    const sold = Object.entries(state.realm.lastTrade?.sold ?? {}).map(([r, n]) => TEXT.amount(fmt(n), TEXT.resources[r])).join(', ');
    if (b && sold) lines.push({ text: TEXT.soldLastWeek(sold), cls: 'good' });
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

/** Wirkungskreis einer Wache bzw. Feuerwache: Radius und welche Gebäude darin geschützt sind. */
function rangeOf(b) {
  const def = BUILDINGS[b.type];
  if (def.guards) return { radius: def.guards.radius, kind: 'guard', covers: (o) => Boolean(BUILDINGS[o.type].storage || BUILDINGS[o.type].housing) };
  if (def.fire) return { radius: def.fire.radius, kind: 'fire', covers: (o) => fireRisk(o) > 0 };
  return null;
}

function select(b) {
  selected = b;
  renderer.selected = b;
  renderer.selectedRange = b ? rangeOf(b) : null;
  if (b) selectedPlace = null;
  if (!b && !selectedPlace) inspector.hide();
  updateInspector();
}

function updateInspector() {
  if (selectedPlace) {
    if (current?.mode === 'overview') placePanel(selectedPlace);
    else selectPlace(null);
    return;
  }
  if (!selected || !current?.own || !ownTown()?.buildings.includes(selected)) {
    if (selected) select(null);
    return;
  }
  const b = selected;
  const def = BUILDINGS[b.type];
  const lines = [];
  if (b.fields) lines.push({ text: TEXT.fields(b.fields.length, def.needs.fields) });
  if (b.eff !== undefined) lines.push({ text: TEXT.efficiency(Math.round(b.eff * 100)), cls: b.eff < 1 ? 'bad' : 'good' });
  if (unlinked(b)) lines.push({ text: TEXT.unlinked, cls: 'bad' });
  lines.push(...buildingFacts(def, b, townStats(state)));
  if (def.chancery) {
    const last = state.realm.chanceryLast;
    lines.push({ text: TEXT.chanceryModeInfo[chanceryMode(state)] });
    lines.push({ text: TEXT.chanceryReach(CHANCERY.maxKm) });
    if (last && PLACES_BY_ID[last.placeId]) {
      const d = dateOf(last.day);
      lines.push({ text: TEXT.chanceryLast(doneText(last), `${TEXT.months[d.month]} ${d.year}`), cls: 'good' });
    } else {
      lines.push({ text: TEXT.chanceryIdle });
    }
  }
  if (def.info && (!b.name || def.sight)) lines.push({ text: def.info, cls: 'hint' });
  if (def.sight) lines.push({ text: TEXT.sight, cls: 'hint' });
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
  if (def.chancery) {
    content.choice = {
      label: TEXT.chanceryLabel,
      options: Object.keys(CHANCERY.modes).map((m) => ({
        text: TEXT.chanceryModes[m],
        active: chanceryMode(state) === m,
        onClick: () => {
          state.realm.chancery = m;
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
  pathStart = null;
  buildbar.setActive(tool);
  renderer.preview = null;
  armed = null;
  updateTouchbar();
  canvas.classList.toggle('building', Boolean(tool));
  if (hover) updateHover(hover.cssX * renderer.dpr, hover.cssY * renderer.dpr);
}

/** Betrieb ohne Weganschluss (zählt nur, wenn Wege selbst gebaut werden). */
const unlinked = (b) => settings.paths === 'manuell' && b.linked === false && Boolean(BUILDINGS[b.type].workers);

let pathStart = null; // Anfang des Weges, der gerade gezogen wird (Tile-Index)

/** Kosten eines Wegverlaufs: Brücken kosten Bauholz pro Feld. */
function pathCost(tiles) {
  const map = current.map;
  const bridges = tiles.filter((i) => map.terrainAt(i % map.width, Math.floor(i / map.width)).water && !townIdx.path[i]).length;
  const cost = Object.fromEntries(Object.entries(PATHS.bridgeCost).map(([r, n]) => [r, n * bridges]));
  return { bridges, cost };
}

function computePreview(tx, ty) {
  const map = current.map;
  if (tool === 'abreissen') {
    const b = objectAt(current.settlement, map, tx, ty);
    if (b) return { demolish: b };
    const i = map.index(tx, ty);
    if (townIdx.path[i]) return { demolishPath: i, road: Boolean(map.road[i]) };
    return null;
  }
  if (tool === 'weg') {
    const i = map.index(tx, ty);
    if (pathStart === null) return { path: [i], ok: pathTileOk(map, townIdx, i), start: true };
    const route = routePath(map, townIdx, pathStart, i);
    if (!route) return { path: [i], ok: false, noRoute: true };
    const { bridges, cost } = pathCost(route);
    const poor = missing(cost);
    return { path: route, ok: !poor, poor, bridges, cost, fresh: route.filter((k) => !townIdx.path[k]).length };
  }
  const def = BUILDINGS[tool];
  const [w, h] = def.size;
  const p = checkPlacement(map, townIdx, tool, tx - Math.floor((w - 1) / 2), ty - Math.floor((h - 1) / 2));
  const poor = missing(def.cost);
  const needs = def.needs ?? {};
  const areaKind = needs.fields ? 'field' : needs.near ? 'near' : def.serves || def.guards ? 'serves' : null;
  const touchesPath = p.ok && Array.from({ length: p.rect.w + 2 }, (_, k) => k).some((k) => [-1, p.rect.h].some((dy) => {
    const x = p.rect.x - 1 + k;
    const y = p.rect.y + dy;
    return map.inBounds(x, y) && townIdx.path[map.index(x, y)];
  })) || Array.from({ length: p.rect.h }, (_, k) => k).some((k) => [-1, p.rect.w].some((dx) => {
    const x = p.rect.x + dx;
    const y = p.rect.y + k;
    return map.inBounds(x, y) && townIdx.path[map.index(x, y)];
  }));
  const noPath = settings.paths === 'manuell' && def.workers && !touchesPath;
  return { ...p, type: tool, ok: p.ok && !poor, placeable: p.ok, poor, areaKind, noPath, variant: tool === 'haus' ? 1 : 0 };
}

function demolish(b) {
  const def = BUILDINGS[b.type];
  if (!def.buildable) {
    hud.toast(TEXT.cannotDemolish, 'bad');
    return;
  }
  townIdx = removeBuilding(current.map, ownTown(), b);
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
  } else if (p.demolishPath !== undefined) {
    if (p.road) {
      hud.toast(TEXT.roadKeep, 'bad');
      return;
    }
    townIdx = removePath(map, ownTown(), p.demolishPath);
    hud.toast(TEXT.pathRemoved);
  } else if (p.path) {
    if (!p.ok) {
      hud.toast(p.poor ? TEXT.tooPoor(TEXT.resources[p.poor]) : p.noRoute ? TEXT.pathNoRoute : TEXT.pathBlocked, 'bad');
      return;
    }
    if (p.start) {
      pathStart = p.path[0];
      updateHover(hover.cssX * renderer.dpr, hover.cssY * renderer.dpr);
      return;
    }
    pay(state, p.cost);
    townIdx = addPaths(map, ownTown(), p.path);
    if (p.fresh) hud.toast(TEXT.pathBuilt(p.fresh));
    pathStart = p.path[p.path.length - 1]; // gleich weiterbauen
  } else {
    if (!p.ok) {
      hud.toast(p.placeable ? TEXT.tooPoor(TEXT.resources[p.poor]) : TEXT.reasons[p.reason], 'bad');
      return;
    }
    pay(state, BUILDINGS[p.type].cost);
    townIdx = addBuilding(map, ownTown(), p.type, p.rect.x, p.rect.y, settings.paths === 'auto').idx;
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

/** Hinweis im Tooltip: mit dem Finger „Tippen" statt „Klick" (TEXT.touchHints). */
const hint = (key) => (device.touch && TEXT.touchHints[key]) || TEXT[key];

function tooltipLines(map, h) {
  const lines = [];
  const [tx, ty] = h.tile;

  if (h.preview?.path) {
    const p = h.preview;
    lines.push({ text: TEXT.pathTool, cls: 'head' });
    if (p.start) {
      lines.push(p.ok ? { text: hint('pathStart'), cls: 'hint' } : { text: TEXT.pathBlocked, cls: 'bad' });
    } else if (p.noRoute) {
      lines.push({ text: TEXT.pathNoRoute, cls: 'bad' });
    } else {
      lines.push({ text: TEXT.pathTiles(p.fresh, p.bridges) });
      lines.push({ text: TEXT.pathCost(p.bridges ? costText(p.cost) : ''), cls: p.poor ? 'bad' : null });
      lines.push({ text: hint('pathEnd'), cls: 'hint' });
    }
    return lines;
  }
  if (h.preview?.demolishPath !== undefined) {
    lines.push({ text: TEXT.path, cls: 'head' });
    lines.push(h.preview.road ? { text: TEXT.roadKeep, cls: 'bad' } : { text: hint('clickToRemovePath'), cls: 'hint' });
    return lines;
  }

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
    if (p.placeable && p.noPath) lines.push({ text: TEXT.unlinkedHint, cls: 'bad' });
    lines.push({ text: hint('clickToBuild'), cls: 'hint' });
    return lines;
  }

  if (h.place) {
    const p = PLACES_BY_ID[h.place.id];
    const status = statusOf(state, p.id);
    lines.push({ text: p.name, cls: 'head' });
    lines.push({ text: TEXT.kinds[p.kind] ?? p.kind });
    lines.push({ text: TEXT.statusNames[status], cls: status === 'fremd' ? null : 'good' });
    if (p.id !== state.playerPlaceId) lines.push({ text: TEXT.lord(p.lord ?? TEXT.lordDefault) });
    const rv = status === 'eigen' ? null : rivalAt(state, p.id);
    if (rv) lines.push({ text: TEXT.rivalStatus[rv.kind](cap(rv.rival.name), Math.round((rv.share ?? 0) * 100)), cls: 'bad' });
    if (current.mode === 'overview') {
      lines.push({ text: state.towns[p.id] ? hint('clickToOpen') : hint('clickForDetails'), cls: 'hint' });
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
      if (unlinked(building)) lines.push({ text: TEXT.unlinked, cls: 'bad' });
      lines.push(...buildingFacts(def, building, stats));
      if (!def.buildable && !def.housing) lines.push({ text: def.sight ? TEXT.sight : TEXT.landmark, cls: 'hint' });
      if (tool === 'abreissen') {
        lines.push(def.buildable ? { text: hint('clickToDemolish'), cls: 'hint' } : { text: TEXT.cannotDemolish, cls: 'bad' });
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
  if (action.startsWith('group:')) {
    if (!current?.own) return;
    const t = buildbar.next(action.slice(6));
    if (t) setTool(t);
    return;
  }
  switch (action) {
    case 'zoomIn':
      camera.zoomStep(1);
      break;
    case 'zoomOut':
      camera.zoomStep(-1);
      break;
    case 'path':
      setTool(tool === 'weg' ? null : 'weg');
      break;
    case 'back':
      if (tool === 'weg' && pathStart !== null) pathStart = null;
      else if (tool) setTool(null);
      else if (selected) select(null);
      else if (selectedPlace) selectPlace(null);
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
      // M: normal → klein → aus → normal
      settings.minimap = MINIMAP_SIZES[(MINIMAP_SIZES.indexOf(settings.minimap) + 1) % MINIMAP_SIZES.length];
      saveSettings(settings);
      applyMinimap();
      break;
    case 'music': {
      // L: aus → leise → mittel → laut → aus
      const level = MUSIC_LEVELS[(MUSIC_LEVELS.indexOf(settings.music) + 1) % MUSIC_LEVELS.length];
      setMusicLevel(level);
      hud.toast(TEXT.musicToast(TEXT.musicLevels[level]));
      break;
    }
    default:
      break;
  }
}

/** Klick bzw. Tippen auf die Karte (ohne Werkzeug: auswählen; mit Werkzeug: bauen, abreissen). */
function clickAt(sx, sy) {
  if (!state || screens.modalOpen) return;
  updateHover(sx, sy);
  if (current?.own && tool) {
    applyTool();
  } else if (current?.own) {
    select(objectAt(current.settlement, current.map, ...(hover?.tile ?? [-1, -1])));
  } else if (current?.mode === 'overview') {
    // Eigene bebaubare Orte direkt öffnen, sonst das Orts-Fenster
    const id = hover?.place?.id ?? null;
    if (id && state.towns[id]) openPlace(id);
    else selectPlace(id);
  }
}

/** Rechtsklick bzw. ✗: Weg neu ansetzen, Werkzeug ablegen, Auswahl schliessen, zurück zur Regionskarte. */
function cancelAction() {
  if (!state || screens.modalOpen) return;
  if (tool === 'weg' && pathStart !== null) {
    pathStart = null;
    if (hover) updateHover(hover.cssX * renderer.dpr, hover.cssY * renderer.dpr);
  } else if (tool) setTool(null);
  else if (selected) select(null);
  else if (selectedPlace) selectPlace(null);
  else if (current?.mode === 'local') showOverview();
}

// ---------------------------------------------------------------------------
// Finger (src/ui/device.js): Tippen zeigt die Vorschau, nochmals Tippen oder ✓ baut, ✗ bricht ab


function tileAt(sx, sy) {
  const [wx, wy] = camera.screenToWorld(sx, sy);
  return [Math.floor(wx / TILE), Math.floor(wy / TILE)];
}

function updateTouchbar() {
  const show = device.touch && Boolean(tool) && Boolean(state) && !screens.modalOpen;
  byId('touchbar').hidden = !show;
  if (!show) return;
  byId('touch-ok').disabled = !(armed && hover?.preview);
  byId('touch-ok').textContent = tool === 'weg' && pathStart === null ? TEXT.touchStart : tool === 'abreissen' ? TEXT.touchDemolish : TEXT.touchBuild;
}

function confirmTool() {
  if (!armed || !hover) return;
  clearTimeout(hud.tipTimer);
  applyTool();
  armed = null;
  hud.hideTooltip();
  updateTouchbar();
}

function onTap(sx, sy) {
  if (!state || screens.modalOpen) return;
  if (current?.own && tool) {
    const [tx, ty] = tileAt(sx, sy);
    if (armed && armed[0] === tx && armed[1] === ty) {
      confirmTool();
      return;
    }
    clearTimeout(hud.tipTimer);
    updateHover(sx, sy);
    armed = hover?.preview ? hover.tile : null;
    updateTouchbar();
    return;
  }
  clickAt(sx, sy);
  // Wer etwas ausgewählt hat, sieht das Fenster; sonst den Tooltip kurz
  clearTimeout(tapTimer);
  const clear = () => {
    if (tool) return; // inzwischen ein Werkzeug gewählt: dessen Vorschau bleibt
    hover = null; // ohne Finger auf der Karte kein Rahmen und kein Tooltip
    hud.hideTooltip();
  };
  if (selected || selectedPlace || screens.modalOpen) clear();
  else tapTimer = setTimeout(clear, TOUCH_TIP_MS);
}

// Handy: Herrschaft und Aufträge links sind eingeklappt, ein Tippen auf die Überschrift klappt sie auf
for (const id of ['realm', 'quests']) {
  byId(id).addEventListener('click', (e) => {
    if (device.phone && e.target.closest('.r-head, .q-head')) byId(id).classList.toggle('open');
  });
}

byId('touch-ok').addEventListener('click', confirmTool);
byId('touch-cancel').addEventListener('click', () => {
  cancelAction();
  // Ohne Finger auf der Karte gibt es kein Überfahren: Vorschau, Rahmen und Tooltip weg
  armed = null;
  hover = null;
  renderer.preview = null;
  hud.hideTooltip();
  updateTouchbar();
});
byId('touch-ok').textContent = TEXT.touchBuild;
byId('touch-cancel').textContent = TEXT.touchCancel;
byId('portrait-text').textContent = TEXT.portraitHint;
let lastLayout = device.phone;
device.onChange(() => {
  updateTouchbar();
  updateFullscreenButtons();
  hud.renderHelp(device.touch);
  // Nur bei anderem Layout neu anordnen – ein Wechsel Finger/Maus mitten im Tippen soll nichts verschieben
  if (device.phone !== lastLayout) {
    lastLayout = device.phone;
    applyMinimap();
    onResize();
  }
});

const input = new Input(canvas, {
  camera,
  onHover: updateHover,
  onLeave: () => {
    hover = null;
    renderer.preview = null;
    hud.hideTooltip();
  },
  onClick: clickAt,
  onRightClick: cancelAction,
  onTap,
  onDragStart: () => {
    // Beim Verschieben die Vorschau stehen lassen, nur den Tooltip ausblenden
    if (!tool) hud.hideTooltip();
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
  if (settings.ui === 'auto') applyUiScale();
  const [w, h] = renderer.resize();
  camera.setViewport(w, h);
  if (current) minimap.setMap(current.map, renderer);
  if (screens.startOpen) fitLand();
}
window.addEventListener('resize', onResize);

const BAD_EVENTS = new Set(['hunger', 'cold', 'storageFull', 'theft', 'housesDown', 'vogtUnpaid']);
const GOOD_EVENTS = new Set(['goodWinter', 'theftPrevented', 'housesUp']);
function onEvent(ev) {
  // Rivalen (src/core/rivals.js)
  if (ev.id.startsWith('rival')) {
    onRivalEvent(ev);
    return;
  }
  if (ev.id === 'chancery') {
    onChanceryEvent(ev);
    return;
  }
  if (ev.id === 'unlock') {
    buildbar.markNew(ev.type);
    hud.toast(TEXT.unlockToast(BUILDINGS[ev.type].name, TEXT.unlockWhy[ev.type]), 'good');
    updateHud();
    return;
  }
  if (ev.id === 'fire') {
    onFire(ev);
    return;
  }
  if (ev.id === 'unrest') {
    hud.toast(TEXT.unrestToast(PLACES_BY_ID[ev.placeId].name), 'bad');
    return;
  }
  if (ev.id === 'revolt') {
    const p = PLACES_BY_ID[ev.placeId];
    const text = [TEXT.revolt.text(p.name)];
    if (ev.rival) text.push(TEXT.revolt.rival(RIVALS_BY_ID[ev.rival].name));
    text.push(TEXT.revolt.hint);
    story({ title: TEXT.revolt.title(p.name), text, art: p.icon, choices: [{ label: TEXT.storyNext }] });
    refreshRealm();
    updateHud();
    return;
  }
  // Herrschaft: Dialoge bzw. Meldungen
  if (ev.id === 'takeover') {
    takeoverBusy = takeoverBusy.then(() => onTakeover(ev.placeId)).catch((e) => console.error(e));
    return;
  }
  if (ev.id === 'pledgeFallen') {
    const t = REALM_TEXTS.pledgeFallen;
    story({ title: t.title, text: [realmText(t.text, ev.placeId, ev.right)], art: PLACES_BY_ID[ev.placeId].icon, choices: [{ label: TEXT.storyNext }] });
    return;
  }
  if (ev.id === 'pledgeRedeemed') {
    hud.toast(TEXT.pledgeRedeemed(RIGHTS[ev.right].name, PLACES_BY_ID[ev.placeId].name, TEXT.money(ev.paid)));
    updateHud();
    return;
  }
  if (ev.id === 'dominanceStart' || ev.id === 'dominanceLost') {
    hud.toast(ev.id === 'dominanceStart' ? TEXT.dominanceStart(ev.years) : TEXT.dominanceLost, ev.id === 'dominanceStart' ? 'good' : 'bad');
    refreshRealm();
    return;
  }
  if (ev.id === 'victory') {
    const t = ev.reason === 'anteil' ? REALM_TEXTS.victoryDominance : ev.reason === 'rivalen' ? REALM_TEXTS.victoryRivals
      : REALM_TEXTS.victoryByCanton?.[playerCanton()] ?? REALM_TEXTS.victory;
    takeoverBusy.then(() => story({ title: t.title, text: t.text.map((x) => fillText(x, state)), art: PLACES_BY_ID[state.playerPlaceId].icon, choices: [{ label: TEXT.storyNext }] }));
    return;
  }
  let text = TEXT.events[ev.id];
  if (ev.id === 'newYear') text = text(ev.year);
  else if (ev.id === 'housesUp' || ev.id === 'housesDown') text = text(ev.n, HOUSE_LEVELS[ev.level].name);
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
  const climate = current?.mode === 'local' ? PLACES_BY_ID[current.map.placeId]?.climate : null; // current fehlt kurz beim Laden
  renderer.setSeason(month, climate);
  const snowy = snowyMonth(month, climate);
  // Rauch: Kochfeuer das ganze Jahr, im Winter wird geheizt – ohne Brennholz bleiben die Kamine kalt
  const heat = Math.min(1, SEASONAL.heizen[month] * (climate?.heating ?? 1));
  const cold = current?.own && state.resources.brennholz < 1;
  const s = current?.own ? townStats(state, month) : null;
  return {
    dt,
    paused: !BALANCE.speeds[state.speed],
    phase: clock.dayPhase,
    daylight: daylight(month),
    town: { month, employment: s?.employment, population: s ? state.population : null },
    light: lightAt(clock.dayPhase, month, snowy),
    smoke: cold ? 0.04 : 0.2 + 0.8 * heat,
    snowfall: snowy ? Effects.snowfall(state.day) : 0,
    fires: current?.mode === 'local' ? (state.fires ?? []).filter((f) => f.placeId === current.map.placeId && f.until > state.day) : [],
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
      for (const q of questWeek(state)) showQuestResult(q);
      checkNewChances();
    }
    const ev = storyTick(state);
    if (ev) showEvent(ev);
    else {
      const offer = questTick(state);
      if (offer) showQuestOffer(offer);
    }
    if (screens.storyOpen) break; // Rest des Bildes ruht, bis der Dialog geschlossen ist
  }
  if (ticks) updateHud();
  if ((input.update(dt) || ticks) && hover) updateHover(hover.cssX * renderer.dpr, hover.cssY * renderer.dpr);
  if (camera.padLeft && !(screens.startOpen && current?.mode === 'land')) {
    camera.padLeft = 0;
    camera.clamp();
  }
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
  music.setMood(musicMood());
  renderer.draw(camera, now / 1000, hover, atmosphere(dt));
  minimap.draw(camera);
  requestAnimationFrame(frame);
}

// Ortswahl: Klick auf die Regions- bzw. Schweizer Karte neben dem Startfenster wählt den Ort bzw. sein Gebiet (Kanton)
document.getElementById('start').addEventListener('click', (e) => {
  if (e.target.id !== 'start' || !screens.pickStartPlace || !['overview', 'land'].includes(current?.mode)) return;
  const [wx, wy] = camera.screenToWorld(e.clientX * renderer.dpr, e.clientY * renderer.dpr);
  const tx = Math.floor(wx / TILE);
  const ty = Math.floor(wy / TILE);
  const place = renderer.placeAt(wx, wy) ?? (current.map.inBounds(tx, ty) ? current.map.regionAt(tx, ty) : null);
  if (place) screens.pickStartPlace(place.id);
});

async function boot() {
  applyUiScale();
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
  /** Auftrag zum Ausprobieren anbieten, z. B. bernensis.showQuest('rat_brunnen') */
  showQuest: (id) => showQuestOffer(forceOffer(state, id)),
  music,
};
