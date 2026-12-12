// Einstieg: lädt die Karten, verbindet Renderer, Kamera, Eingabe und HUD, startet die Schleife.

import { loadManifest, loadMap } from './map/loader.js';
import { Renderer } from './render/renderer.js';
import { Camera } from './render/camera.js';
import { Minimap } from './render/minimap.js';
import { TILE } from './render/sprites/terrain.js';
import { Input } from './ui/input.js';
import { Hud } from './ui/hud.js';
import { createState } from './core/state.js';
import { PLACES_BY_ID } from './data/places.js';
import { BUILDINGS } from './data/buildings.js';
import { layoutSettlement, objectAt } from './buildings/settlement.js';
import { TEXT } from './data/texts.js';

const canvas = document.getElementById('game');
const minimapCanvas = document.getElementById('minimap');

const state = createState();
const renderer = new Renderer(canvas);
const camera = new Camera();
const minimap = new Minimap(minimapCanvas);
let manifest = null;
let current = null; // { map, mode, settlement }
let overviewCamera = null;
let hover = null; // { tile: [x, y], region, place, cssX, cssY }

const hud = new Hud({ onBack: () => showOverview(), onHelp: () => hud.toggleHelp() });
hud.setYear(state.year);

function defaultZoom() {
  return Math.max(1, Math.round(renderer.dpr * 2));
}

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

function activate(map, mode) {
  const settlement = mode === 'local' ? layoutSettlement(map, PLACES_BY_ID[map.placeId]) : null;
  current = { map, mode, settlement };
  renderer.setMap(map, viewFor(map, mode, settlement));
  minimap.setMap(map, renderer);
  camera.setWorld(map.width * TILE, map.height * TILE);
  hud.setView(map);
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
  overviewCamera = { x: camera.x, y: camera.y, zoom: camera.zoom };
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
    hud.hideTooltip();
    return;
  }
  hover = {
    tile: [tx, ty],
    region: map.regionIndexAt(tx, ty),
    place: renderer.placeAt(wx, wy),
    cssX: sx / dpr,
    cssY: sy / dpr,
  };
  hud.showTooltip(tooltipLines(map, hover), hover.cssX, hover.cssY);
}

function tooltipLines(map, h) {
  const lines = [];
  const [tx, ty] = h.tile;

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
    lines.push({ text: building.name ?? BUILDINGS[building.type].name, cls: 'head' });
    if (building.name) lines.push({ text: BUILDINGS[building.type].name });
    return lines;
  }
  const onPath = current.settlement?.path[map.index(tx, ty)];

  const t = map.terrainAt(tx, ty);
  lines.push({ text: onPath ? `${TEXT.path} · ${t.name}` : t.name, cls: 'head' });
  lines.push({ text: TEXT.heightAsl(map.elevationAt(tx, ty)) });
  const region = map.regionAt(tx, ty);
  if (region) {
    const own = state.ownedPlaceIds.has(region.id);
    lines.push({ text: `${TEXT.region(region.name)} (${own ? TEXT.own : TEXT.foreign})`, cls: own ? 'good' : null });
  } else if (!t.water) {
    lines.push({ text: TEXT.regionNone });
  }
  if (current.mode === 'local') {
    const ok = t.buildable && !onPath && h.region === map.regionIndexOf(map.placeId);
    lines.push({ text: TEXT.buildable(ok), cls: ok ? 'good' : 'bad' });
  }
  return lines;
}

// ---------------------------------------------------------------------------
// Eingabe

function onAction(action) {
  if (hud.helpOpen && (action === 'back' || action === 'help')) {
    hud.toggleHelp(false);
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
      showOverview();
      break;
    case 'center':
      centerOnPlace(current.map, current.mode === 'local' ? current.map.placeId : state.playerPlaceId);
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
    hud.hideTooltip();
  },
  onClick: (sx, sy) => {
    updateHover(sx, sy);
    if (current?.mode === 'overview' && hover?.place && PLACES_BY_ID[hover.place.id]?.playable) {
      openPlace(hover.place.id);
    }
  },
  onRightClick: () => {
    if (current?.mode === 'local') showOverview();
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

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (input.update(dt) && hover) updateHover(hover.cssX * renderer.dpr, hover.cssY * renderer.dpr);
  renderer.draw(camera, now / 1000, hover);
  minimap.draw(camera);
  requestAnimationFrame(frame);
}

async function boot() {
  onResize();
  hud.setLoading(TEXT.loading);
  try {
    manifest = await loadManifest();
    await showOverview();
    hud.setLoading(null);
    requestAnimationFrame(frame);
  } catch (err) {
    console.error(err);
    hud.setLoading(`${TEXT.loadError} (${err.message})`);
  }
}

boot();

// Für die Fehlersuche in der Browser-Konsole
window.bernensis = { state, camera, renderer, openPlace, showOverview };
