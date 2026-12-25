import test from 'node:test';
import assert from 'node:assert/strict';
import { ACTIONS, applyAction, advanceSeason, canAct, claimedResult, createState, forecastFor } from '../game/rules.js';
import { readFile } from 'node:fs/promises';

test('actions apply visible changes, spend one action, and cannot be repeated in one season', () => {
  const initial = createState('rules-test');
  const restored = applyAction(initial, 'restore');
  assert.equal(restored.vegetation, initial.vegetation + 12);
  assert.equal(restored.habitat, initial.habitat + 4);
  assert.equal(restored.water, initial.water - 3);
  assert.equal(restored.actionsLeft, 1);
  assert.equal(canAct(restored, 'restore'), false);
  assert.equal(canAct(restored, 'water'), true);
  assert.equal(initial.vegetation, 64, 'input state remains unchanged');
});

test('unknown, exhausted and finished-run actions are rejected', () => {
  assert.throws(() => applyAction(createState(), 'invented-action'), /unavailable/);
  let state = applyAction(createState(), 'water');
  state = applyAction(state, 'restore');
  assert.equal(state.actionsLeft, 0);
  assert.throws(() => applyAction(state, 'protect'), /unavailable/);
  state.status = 'ended';
  assert.throws(() => advanceSeason(state), /finished/);
});

test('forecast and simulation are deterministic for the same seed', () => {
  const a = createState('same-seed'), b = createState('same-seed');
  assert.deepEqual(a.forecast, b.forecast);
  assert.equal(forecastFor(a), forecastFor(b));
  for (let i = 0; i < 8; i++) {
    for (const action of ['restore', 'water']) if (canAct(a, action)) { Object.assign(a, applyAction(a, action)); break; }
    for (const action of ['restore', 'water']) if (canAct(b, action)) { Object.assign(b, applyAction(b, action)); break; }
    Object.assign(a, advanceSeason(a)); Object.assign(b, advanceSeason(b));
    assert.deepEqual(a, b);
  }
});

test('season progression records before/after state and explanatory drivers', () => {
  const next = advanceSeason(createState('explain-test'));
  assert.equal(next.turn, 1);
  assert.equal(next.history.length, 1);
  assert.ok(next.lastReport.before && next.lastReport.after);
  assert.ok(['dry','low','steady'].includes(next.lastReport.forecast));
  for (const field of ['waterLoss','regrowth','grazing','births','predation','starvation']) assert.equal(typeof next.lastReport[field], 'number');
});

test('resource pressure can be recovered from and the run remains playable', () => {
  let state = createState('recovery-test');
  state.water = 0; state.vegetation = 5; state.habitat = 18; state.herbivores = 10; state.predators = 1;
  for (let i = 0; i < 3; i++) {
    if (canAct(state, 'water')) Object.assign(state, applyAction(state, 'water'));
    if (canAct(state, 'restore')) Object.assign(state, applyAction(state, 'restore'));
    Object.assign(state, advanceSeason(state));
  }
  assert.equal(state.status, 'playing');
  assert.ok(canAct(state, 'water'));
  assert.ok(state.water > 0);
});

test('missions are ordered and completion requires sustained final conditions', () => {
  let state = createState('mission-test');
  for (let i = 0; i < 8; i++) {
    Object.assign(state, applyAction(state, 'protect'));
    Object.assign(state, applyAction(state, 'water'));
    Object.assign(state, advanceSeason(state));
  }
  assert.equal(state.status, 'completed');
  assert.deepEqual(state.objectives, [true, true, true]);
  const result = claimedResult(state);
  assert.equal(result.scoreTrust, 'claimed-client-result');
  assert.equal(result.mastery, 'not-assessed');
});

test('different repeatable strategies produce meaningfully different reserve outcomes', () => {
  const run = (plan) => {
    let state=createState('mission-test');
    for(let i=0;i<8;i++){
      for(const action of plan)if(canAct(state,action))Object.assign(state,applyAction(state,action));
      Object.assign(state,advanceSeason(state));
    }
    return claimedResult(state);
  };
  const stewarded=run(['protect','water']);
  const unattended=run([]);
  assert.equal(stewarded.status,'completed');
  assert.equal(unattended.status,'ended');
  assert.notDeepEqual(stewarded.finalState,unattended.finalState);
  assert.notEqual(stewarded.score,unattended.score);
});

test('content mapping references only source-backed IDs or explicit simulation assumptions', async () => {
  const knowledge = JSON.parse(await readFile(new URL('../design/knowledge.json', import.meta.url), 'utf8'));
  const rulesText = await readFile(new URL('../game/rules.js', import.meta.url), 'utf8');
  assert.equal(knowledge.contentStatus, 'provisional-pending-teacher-review');
  const ids = new Set(knowledge.knowledge.map((k) => k.id));
  for (const id of Object.keys(ACTIONS)) assert.ok(rulesText.includes(`'${id}'`));
  for (const action of Object.values(ACTIONS)) for (const id of action.knowledge) assert.ok(ids.has(id), `missing source-linked knowledge ${id}`);
  for (const item of knowledge.knowledge) {
    assert.ok(item.source.identity && item.source.url && item.source.location);
    assert.match(item.mappingStatus, /provisional/);
  }
  assert.ok(knowledge.simulationAssumptions.length >= 4);
  assert.match(knowledge.provenanceNote, /not validated against a Vietnamese textbook|No Vietnamese Biology textbook/i);
});

test('source has no unsupported curriculum codes and model does not turn score into mastery', async () => {
  const knowledgeText = await readFile(new URL('../design/knowledge.json', import.meta.url), 'utf8');
  const rulesText = await readFile(new URL('../game/rules.js', import.meta.url), 'utf8');
  assert.doesNotMatch(knowledgeText, /SGK trang|curriculumCode|official standard/i);
  assert.match(rulesText, /mastery: 'not-assessed'/);
  assert.match(rulesText, /scoreTrust: 'claimed-client-result'/);
});

test('package entry and GameHub first-party catalog registration resolve locally', async () => {
  const manifest = JSON.parse(await readFile(new URL('../ga.json', import.meta.url), 'utf8'));
  const catalog = JSON.parse(await readFile(new URL('../../../gamehub/catalog.config.json', import.meta.url), 'utf8'));
  assert.equal(manifest.id, 'ecosystem-keeper');
  assert.equal(manifest.entry, 'game/index.html');
  assert.ok(catalog.firstParty.includes(manifest.id));
  const vi = JSON.parse(await readFile(new URL('../game/i18n/vi.json', import.meta.url), 'utf8'));
  const en = JSON.parse(await readFile(new URL('../game/i18n/en.json', import.meta.url), 'utf8'));
  assert.equal(vi.title, manifest.title);
  assert.equal(en.title, 'Ecosystem Keeper');
});
