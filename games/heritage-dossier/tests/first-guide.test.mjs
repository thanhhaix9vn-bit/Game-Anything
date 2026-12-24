import test from 'node:test';
import assert from 'node:assert/strict';
import '../game/first-guide.js';

const guide = globalThis.HeritageGuide;
const editing = { index: 0, phase: 'editing', links: [] };
const feedback = correct => ({ index: 0, phase: 'feedback', feedback: { correct, classification: correct } });
test('real scene, card and source acknowledgement advance distinct guidance steps', () => {
  const g = guide.fresh();
  assert.equal(guide.after(g, 'inspect-U6-K01', 'card', editing).step, 'scene');
  const card = guide.after(g, 'inspect-U6-K03', 'scene', editing);
  assert.equal(card.step, 'card');
  assert.equal(guide.after(card, 'inspect-U6-K01', 'scene', editing).step, 'card');
  const read = guide.after(card, 'inspect-U6-K01', 'card', editing);
  assert.equal(read.step, 'read');
  assert.equal(guide.after(read, 'classify-mixed', 'other', editing).step, 'read');
  assert.equal(guide.finish(read, feedback(true)).status, 'active');
});
test('finding and every required evidence link precede submission guidance', () => {
  let g = guide.after(guide.fresh(), 'inspect-U6-K03', 'scene', editing);
  g = guide.after(g, 'inspect-U6-K01', 'card', editing);
  g = { ...g, step: 'choose' };
  g = guide.after(g, 'classify-mixed', 'other', editing);
  assert.equal(g.step, 'link');
  g = guide.after(g, 'link-0-U6-K01', 'other', { ...editing, links: ['U6-K01', null] });
  assert.equal(g.step, 'link');
  g = guide.after(g, 'link-1-U6-K03', 'other', { ...editing, links: ['U6-K01', 'U6-K03'] });
  assert.equal(g.step, 'submit');
  assert.equal(guide.after(g, 'submit', 'other', feedback(false)).step, 'feedback');
});
test('wrong feedback returns to revision and only supported feedback completes the guide', () => {
  const g = { status: 'active', step: 'feedback' };
  assert.equal(guide.finish(g, feedback(false)).status, 'active');
  assert.equal(guide.after(g, 'edit', 'other', feedback(false)).step, 'choose');
  assert.equal(guide.after(g, 'edit', 'other', { ...feedback(false), feedback: { classification: true } }).step, 'link');
  assert.equal(guide.finish(g, feedback(true)).status, 'completed');
});
test('pause and skip preserve progress without claiming completion or gating play', () => {
  for (const status of ['paused', 'skipped']) {
    const g = { status, step: 'scene' };
    assert.equal(guide.after(g, 'classify-natural', 'other', editing), g);
    assert.equal(guide.finish(g, feedback(true)).status, status);
  }
  assert.equal(guide.reconcile(null, editing).status, 'paused');
  assert.equal(guide.reconcile(guide.fresh(), feedback(true)).step, 'feedback');
  assert.equal(guide.resume({ status: 'skipped', step: 'scene' }, editing).status, 'active');
});
