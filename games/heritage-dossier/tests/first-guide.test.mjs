import test from 'node:test';
import assert from 'node:assert/strict';
import '../game/first-guide.js';

const guide = globalThis.HeritageGuide;
const editing = { index: 0, phase: 'editing' };
const feedback = correct => ({ index: 0, phase: 'feedback', feedback: { correct, classification: correct } });
test('scene, card and read require distinct interactions', () => {
  const g = guide.fresh();
  assert.equal(guide.allows(g, 'inspect-U6-K01', 'card', editing), false);
  const card = guide.after(g, 'inspect-U6-K03', 'scene', editing);
  assert.equal(card.step, 'card');
  const read = guide.after(card, 'inspect-U6-K01', 'card', editing);
  assert.equal(read.step, 'read');
  assert.equal(guide.allows(read, 'classify-mixed', 'other', editing), false);
  assert.equal(guide.finish(read, feedback(true)).status, 'active');
});
test('wrong findings return to the appropriate step and cannot finish guidance', () => {
  const g = { status: 'active', step: 'feedback' };
  assert.equal(guide.finish(g, feedback(false)).status, 'active');
  assert.equal(guide.after(g, 'edit', 'other', feedback(false)).step, 'choose');
  assert.equal(guide.after(g, 'edit', 'other', { ...feedback(false), feedback: { classification: true } }).step, 'link');
  assert.equal(guide.finish(g, feedback(true)).status, 'completed');
});
test('paused and skipped guides do not claim completion or restrict play', () => {
  for (const status of ['paused', 'skipped']) {
    const g = { status, step: 'scene' };
    assert.equal(guide.allows(g, 'classify-natural', 'other', editing), true);
    assert.equal(guide.finish(g, feedback(true)).status, status);
  }
  assert.equal(guide.reconcile(null, editing).status, 'paused');
  assert.equal(guide.resume(guide.reconcile(null, feedback(true)), feedback(true)).status, 'paused');
  assert.equal(guide.reconcile(guide.fresh(), feedback(true)).status, 'paused');
  assert.equal(guide.reconcile({ status: 'active', step: 'submit' }, feedback(true)).step, 'feedback');
  const skipped = { status: 'skipped', step: 'scene' };
  assert.equal(guide.resume(skipped, feedback(true)).status, 'skipped');
  assert.equal(guide.resume(skipped, editing).step, 'scene');
  assert.equal(guide.finish(skipped, feedback(true)).status, 'skipped');
});
