// Die bebaubaren Orte des Spielers: state.towns = { placeId: town } (src/buildings/town.js).
// Einwohner und Vorräte teilen sich alle Orte; gerechnet wird über alle Gebäude zusammen.

export const townList = (state) => Object.values(state.towns ?? {});
export const allBuildings = (state) => townList(state).flatMap((t) => t.buildings);
export const homeTown = (state) => state.towns?.[state.playerPlaceId] ?? null;
