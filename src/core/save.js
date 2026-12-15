// Speichern und Laden über localStorage. Der Spielstand trägt eine Versionsnummer;
// ältere Stände werden über MIGRATIONS schrittweise auf die aktuelle Version gebracht.

const KEY = 'bernensis.spielstand';
export const SAVE_VERSION = 9;

// MIGRATIONS[n] wandelt einen Stand der Version n in Version n + 1 um.
const MIGRATIONS = {
  // 1 → 2: Tage statt Wochen, Brennholz als eigene Ressource, Jahreszeiten und Einfluss
  1: (data) => {
    const s = { ...data.state };
    s.day = (s.week ?? 0) * 7;
    delete s.week;
    s.resources = { ...s.resources, brennholz: s.resources.brennholz ?? 60 };
    s.shortage = {};
    s.stats = { goodWinters: 0, winterTrouble: false };
    s.speed = Math.min(s.speed ?? 1, 1);
    return { ...data, version: 2, state: s };
  },
  // 2 → 3: Spielweise, Siedlungsstufe (wird beim Laden bestimmt) und Story-Ereignisse
  2: (data) => {
    const s = {
      ...data.state,
      difficulty: 'normal',
      stage: null,
      story: { seen: {}, last: null, influence: 0, flags: {} },
      introSeen: true,
    };
    return { ...data, version: 3, state: s };
  },
  // 3 → 4: mehrere eigene Orte (towns statt town), Münzen und Herrschaft
  3: (data) => {
    const { town, ...rest } = data.state;
    const s = {
      ...rest,
      towns: town ? { [rest.playerPlaceId]: town } : {},
      money: 0,
      realm: { allies: [], rights: {}, won: false, lastTrade: null },
    };
    return { ...data, version: 4, state: s };
  },
  // 4 → 5: Brot und Wohnstufen (Häuser bekommen ihre Stufe beim Laden, housingSettled fehlt)
  4: (data) => {
    const s = { ...data.state, resources: { ...data.state.resources, brot: 0 } };
    return { ...data, version: 5, state: s };
  },
  // 5 → 6: Aufträge und Bitten
  5: (data) => ({ ...data, version: 6, state: { ...data.state, quests: { active: [], seen: {}, last: null, done: 0, failed: 0 } } }),
  // 6 → 7: Rivalen (werden beim Laden nach der Spielweise angelegt, siehe initRivals)
  6: (data) => ({ ...data, version: 7 }),
  // 7 → 8: Fleisch, Wolle, Tuch; Unterhalt, Treue und Abgaben; Brände; freigeschaltete Gebäude
  // (Treue übernommener Orte beginnt bei LOYALTY.initial, unlocked wird beim Laden bestimmt)
  7: (data) => {
    const s = data.state;
    return {
      ...data,
      version: 8,
      state: {
        ...s,
        resources: { fleisch: 0, wolle: 0, tuch: 0, ...s.resources },
        realm: { loyalty: {}, taxes: 'ueblich', feasts: {}, ...s.realm },
        fires: [],
        unlocked: null,
        stats: { fires: 0, ...s.stats },
      },
    };
  },
  // 8 → 9: Käse (Sennhütte); Vorherrschaft wird beim Spielen angelegt
  8: (data) => ({ ...data, version: 9, state: { ...data.state, resources: { kaese: 0, ...data.state.resources } } }),
};

function toJSON(state) {
  return { ...state, ownedPlaceIds: [...state.ownedPlaceIds] };
}

function fromJSON(data) {
  return { ...data, ownedPlaceIds: new Set(data.ownedPlaceIds) };
}

export function saveGame(state) {
  const data = { version: SAVE_VERSION, savedAt: new Date().toISOString(), state: toJSON(state) };
  localStorage.setItem(KEY, JSON.stringify(data));
  return data.savedAt;
}

/** Spielstand laden oder null, wenn keiner vorhanden ist. Wirft bei unlesbaren Ständen. */
export function loadGame() {
  const raw = localStorage.getItem(KEY);
  if (!raw) return null;
  return parseSave(raw);
}

/** Kurzinfo zum gespeicherten Stand (Ort, Tag) für den Startbildschirm, oder null. */
export function savePreview() {
  try {
    const s = loadGame()?.state;
    return s ? { placeId: s.playerPlaceId, day: s.day, population: s.population, stage: s.stage } : null;
  } catch {
    return null;
  }
}

function parseSave(raw) {
  if (!raw) return null;
  let data = JSON.parse(raw);
  if (typeof data.version !== 'number' || data.version > SAVE_VERSION) {
    throw new Error(`Unbekannte Spielstand-Version ${data.version}`);
  }
  while (data.version < SAVE_VERSION) {
    const migrate = MIGRATIONS[data.version];
    if (!migrate) throw new Error(`Keine Umwandlung für Version ${data.version}`);
    data = migrate(data);
  }
  return { state: fromJSON(data.state), savedAt: data.savedAt };
}

export function hasSave() {
  return localStorage.getItem(KEY) !== null;
}

export function deleteSave() {
  localStorage.removeItem(KEY);
}
