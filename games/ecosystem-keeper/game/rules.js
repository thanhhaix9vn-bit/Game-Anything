/* Ecosystem Keeper model. All state transitions are deterministic and independent of the DOM. */
export const RULES_VERSION = '0.1.0';
export const CONTENT_REVISION = 'g2-r1-provisional';
export const MAX_SEASONS = 8;
export const ACTIONS_PER_SEASON = 2;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const round = Math.round;

export function createState(seed = 'reserve-01') {
  const hash = [...String(seed)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
  const forecast = Array.from({ length: MAX_SEASONS }, (_, i) => {
    const value = (hash + i * 37 + i * i * 13) % 100;
    return value < 22 ? 'dry' : value < 48 ? 'low' : 'steady';
  });
  return {
    seed: String(seed), turn: 0, actionsLeft: ACTIONS_PER_SEASON,
    vegetation: 64, herbivores: 42, predators: 8, water: 66, habitat: 68,
    forecast, usedActions: [], events: [], history: [], objectives: [false, false, false],
    status: 'playing', lastReport: null
  };
}

export const ACTIONS = Object.freeze({
  restore: { knowledge: ['ECO-K02'], objective: 'habitat', cost: 1 },
  water: { knowledge: ['ECO-K02'], objective: 'water', cost: 1 },
  protect: { knowledge: ['ECO-K01', 'ECO-K03'], objective: 'foodweb', cost: 1 },
  reduce: { knowledge: ['ECO-K02'], objective: 'balance', cost: 1 }
});

export function forecastFor(state) { return state.forecast[Math.min(state.turn, MAX_SEASONS - 1)]; }
export function canAct(state, action) {
  return state.status === 'playing' && state.actionsLeft > 0 && !state.usedActions.includes(action) && Boolean(ACTIONS[action]);
}

export function applyAction(state, action) {
  if (!canAct(state, action)) throw new Error('Action is unavailable in this season.');
  const next = structuredClone(state);
  const before = { vegetation: next.vegetation, herbivores: next.herbivores, predators: next.predators, water: next.water, habitat: next.habitat };
  if (action === 'restore') {
    next.vegetation = clamp(next.vegetation + 12, 0, 100);
    next.habitat = clamp(next.habitat + 4, 0, 100);
    next.water = clamp(next.water - 3, 0, 100);
  } else if (action === 'water') {
    next.water = clamp(next.water + 16, 0, 100);
    next.habitat = clamp(next.habitat - 2, 0, 100);
  } else if (action === 'protect') {
    next.habitat = clamp(next.habitat + 7, 0, 100);
    next.predators = clamp(next.predators + (next.predators < 5 ? 1 : 0), 0, 20);
  } else if (action === 'reduce') {
    next.herbivores = Math.max(8, next.herbivores - 8);
    next.habitat = clamp(next.habitat + 2, 0, 100);
  }
  next.actionsLeft -= 1;
  next.usedActions.push(action);
  next.events.push({ kind: 'action', action, before, after: { vegetation: next.vegetation, herbivores: next.herbivores, predators: next.predators, water: next.water, habitat: next.habitat } });
  return next;
}

export function advanceSeason(state) {
  if (state.status !== 'playing') throw new Error('This run is finished.');
  const next = structuredClone(state);
  const forecast = forecastFor(next);
  const before = { vegetation: next.vegetation, herbivores: next.herbivores, predators: next.predators, water: next.water, habitat: next.habitat };
  const waterLoss = forecast === 'dry' ? 12 : forecast === 'low' ? 6 : 2;
  next.water = clamp(next.water - waterLoss, 0, 100);
  const regrowth = next.water < 25 ? 3 : next.water < 50 ? 7 : 12;
  const grazing = Math.ceil(next.herbivores / 8);
  next.vegetation = clamp(next.vegetation + regrowth - grazing, 0, 100);
  const resourceRatio = clamp((next.vegetation + next.water) / 130, 0.35, 1.15);
  const births = next.herbivores < 8 ? 0 : Math.floor(next.herbivores * 0.12 * resourceRatio);
  const predation = Math.min(next.herbivores - 1, Math.floor(next.predators * 0.42));
  const starvation = next.vegetation < 20 ? Math.ceil(next.herbivores * 0.12) : next.vegetation < 34 ? Math.ceil(next.herbivores * 0.05) : 0;
  next.herbivores = Math.max(0, next.herbivores + births - predation - starvation);
  // Predator response trails prey/resources: this is a deliberately simplified one-season lag.
  const predatorFood = before.herbivores >= 30 && before.vegetation >= 25;
  next.predators = clamp(next.predators + (predatorFood ? (next.turn % 2 === 1 ? 1 : 0) : -1), 0, 20);
  const pressure = next.herbivores / Math.max(10, next.vegetation * 0.9);
  if (pressure > 1.25) next.habitat = clamp(next.habitat - 7, 0, 100);
  else if (pressure < 0.7 && next.vegetation > 35) next.habitat = clamp(next.habitat + 3, 0, 100);
  if (next.water < 15) next.habitat = clamp(next.habitat - 4, 0, 100);
  next.turn += 1;
  next.actionsLeft = ACTIONS_PER_SEASON;
  next.usedActions = [];
  next.history.push({ turn: next.turn, before, after: { vegetation: next.vegetation, herbivores: next.herbivores, predators: next.predators, water: next.water, habitat: next.habitat }, forecast, births, predation, starvation, regrowth, grazing });
  next.lastReport = { turn: next.turn, forecast, before, after: next.history.at(-1).after, births, predation, starvation, regrowth, grazing, waterLoss };
  next.objectives = [
    state.objectives[0] || (next.turn >= 2 && next.herbivores >= 12 && next.vegetation >= 22),
    state.objectives[1] || (state.objectives[0] && next.turn >= 4 && next.predators >= 2 && next.herbivores >= 12 && next.vegetation >= 20),
    state.objectives[2] || (state.objectives[1] && next.turn >= MAX_SEASONS && next.habitat >= 35 && next.water >= 10 && next.herbivores >= 8 && next.predators >= 1)
  ];
  next.events.push({ kind: 'season-advanced', turn: next.turn, report: structuredClone(next.lastReport) });
  if (next.turn >= MAX_SEASONS) next.status = next.objectives[2] ? 'completed' : 'ended';
  return next;
}

export function claimedResult(state) {
  return {
    status: state.status,
    score: state.objectives.filter(Boolean).length,
    scoreTrust: 'claimed-client-result',
    mastery: 'not-assessed',
    objectives: state.objectives.map((complete, index) => ({ id: `MISSION-${index + 1}`, complete })),
    finalState: { vegetation: state.vegetation, herbivores: state.herbivores, predators: state.predators, water: state.water, habitat: state.habitat }
  };
}
