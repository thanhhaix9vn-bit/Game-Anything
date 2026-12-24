import test from 'node:test';
import assert from 'node:assert/strict';
import '../game/first-guide.js';

const guide = globalThis.HeritageGuide;
const mission = { index: 0, phase: 'mission', discovered: [], collected: [], links: [] };
const feedback = correct => ({ index: 0, phase: 'feedback', links: ['U6-K01'], feedback: { correct } });
test('field discovery, clue collection, finding, connection and test each advance the guide', () => {
  let s = { ...mission }, g = guide.fresh();
  s.discovered = ['archive']; g = guide.after(g, 'discover-archive', 'game', s); assert.equal(g.step, 'collect');
  s.collected = ['U6-K01']; g = guide.after(g, 'collect-U6-K01', 'game', s); assert.equal(g.step, 'finding');
  g = guide.after(g, 'finding-mixed', 'game', s); assert.equal(g.step, 'link');
  s.links = ['U6-K01']; g = guide.after(g, 'connect-0-U6-K01', 'game', s); assert.equal(g.step, 'test');
  g = guide.after(g, 'test-finding', 'game', feedback(true)); assert.equal(g.step, 'feedback');
  assert.equal(guide.finish(g, feedback(true)).status, 'completed');
});
test('wrong feedback can be revised and does not complete the guide', () => {
  let g = { status: 'active', step: 'test' };
  g = guide.after(g, 'test-finding', 'game', feedback(false)); assert.equal(g.step, 'feedback');
  assert.equal(guide.finish(g, feedback(false)).status, 'active');
  g = guide.after(g, 'revise', 'game', mission); assert.equal(g.step, 'finding');
});
test('pause, skip, resume and reload reconciliation preserve guide state without gating play', () => {
  for (const status of ['paused', 'skipped']) {
    const g = { status, step: 'scene' }; assert.equal(guide.after(g, 'finding-mixed', 'game', mission), g);
    assert.equal(guide.finish(g, feedback(true)).status, status);
  }
  assert.equal(guide.reconcile(null, mission).status, 'paused');
  assert.equal(guide.reconcile(guide.fresh(), feedback(true)).step, 'feedback');
  assert.equal(guide.resume({ status: 'skipped', step: 'scene' }, mission).status, 'active');
});
