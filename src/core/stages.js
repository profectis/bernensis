// Siedlungsstufen (Dorf → Marktflecken → Stadt → Region), Bedingungen in STAGES (balance.js).
// Erreichte Stufen bleiben; state.stage ist die höchste erreichte.

import { STAGES } from '../data/balance.js';
import { allBuildings } from './towns.js';

export const stageIndex = (state) => Math.max(0, STAGES.findIndex((s) => s.id === state.stage));
export const stageOf = (state) => STAGES[stageIndex(state)];
export const nextStageOf = (state) => STAGES[stageIndex(state) + 1] ?? null;

/**
 * Bedingungen einer Stufe mit Stand: [{ kind, ok, have?, need?, types? }].
 * kind: 'population' | 'influence' | 'building' | 'places'.
 */
export function stageChecks(state, stage, influenceTotal) {
  const n = stage.needs ?? {};
  const checks = [];
  if (n.population) checks.push({ kind: 'population', have: state.population, need: n.population, ok: state.population >= n.population });
  if (n.influence) checks.push({ kind: 'influence', have: influenceTotal, need: n.influence, ok: influenceTotal >= n.influence });
  for (const types of n.buildings ?? []) {
    checks.push({ kind: 'building', types, ok: allBuildings(state).some((b) => types.includes(b.type)) });
  }
  if (n.places) {
    const have = state.ownedPlaceIds.size;
    checks.push({ kind: 'places', have, need: n.places, ok: have >= n.places });
  }
  return checks;
}

/** Nächste Stufe, falls jetzt erreicht – sonst null. Setzt state.stage. */
export function advanceStage(state, influenceTotal) {
  const next = nextStageOf(state);
  if (!next || !stageChecks(state, next, influenceTotal).every((c) => c.ok)) return null;
  state.stage = next.id;
  return next;
}
