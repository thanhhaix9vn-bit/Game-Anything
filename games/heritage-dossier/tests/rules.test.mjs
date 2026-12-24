import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import '../game/content.js';
import '../game/rules.js';

const content = globalThis.HeritageContent, rules = globalThis.HeritageRules;
const window = {};
runInNewContext(readFileSync(new URL('../game/ga-kernel.js', import.meta.url), 'utf8'), { window });
function game(c = content) {
  const api = window.GAKernel(rules.createRules(c)).api;
  api.reset(42); return api;
}
const step = (g, id) => assert.equal(g.step(id), true, id);
function fill(g, d, { answer = d.answer, links = d.accepted.map(a => a[0]) } = {}) {
  for (const id of links) step(g, 'inspect-' + id);
  step(g, 'classify-' + answer);
  links.forEach((id, i) => step(g, 'link-' + i + '-' + id));
  step(g, 'submit');
}
const state = g => JSON.parse(JSON.stringify(g.state()));

test('T01 all four correct dossiers score 100 on first submission', () => {
  const g = game(); step(g, 'start');
  for (const d of content.cases) { fill(g, d); assert.equal(state(g).feedback.correct, true); step(g, 'next'); }
  assert.equal(g.status(), 'won'); assert.equal(rules.report(state(g), content).score, 100);
  assert.equal(rules.report(state(g), content).mastery, 'not_assessed');
});
test('T02 wrong first finding can be corrected without changing first score', () => {
  const g = game(); step(g, 'start'); fill(g, content.cases[0], { answer: 'cultural' });
  assert.equal(state(g).feedback.correct, false); assert.equal(state(g).submissions[0].firstScore, 0);
  step(g, 'edit'); step(g, 'classify-mixed'); step(g, 'submit');
  assert.equal(state(g).feedback.correct, true); assert.equal(state(g).submissions[0].firstScore, 0);
  assert.equal(state(g).submissions[1].firstScore, undefined);
});
test('T03 alternative evidence cards are accepted', () => {
  const g = game(); step(g, 'start'); fill(g, content.cases[0]); step(g, 'next');
  fill(g, content.cases[1], { links: ['U6-K06'] }); step(g, 'next');
  fill(g, content.cases[2], { links: ['U6-R03', 'U6-R05'] }); step(g, 'next');
  fill(g, content.cases[3], { links: ['U6-R08'] }); assert.equal(state(g).feedback.correct, true);
});
test('T04 ordered evidence slots reject duplicates and reversed links', () => {
  const g = game(); step(g, 'start');
  for (const d of content.cases.slice(0, 2)) { fill(g, d); step(g, 'next'); }
  step(g, 'inspect-U6-R01'); step(g, 'inspect-U6-R04'); step(g, 'classify-social_group');
  step(g, 'link-1-U6-R01'); assert.equal(g.step('submit'), false);
  assert.equal(g.step('link-0-U6-R01'), false);
  step(g, 'link-0-U6-R04'); step(g, 'submit');
  assert.deepEqual(state(g).feedback.slots, [false, false]);
});
test('T05 correct classification with wrong evidence earns 10 first-pass points', () => {
  const g = game(); step(g, 'start'); fill(g, content.cases[0], { links: ['U6-K03'] });
  assert.equal(state(g).submissions[0].firstScore, 10); step(g, 'edit');
  step(g, 'inspect-U6-K01'); step(g, 'link-0-U6-K01'); step(g, 'submit');
  assert.equal(state(g).feedback.correct, true); assert.equal(state(g).submissions[0].firstScore, 10);
});
test('T06 wrong classification does not permit advancing', () => {
  const g = game(); step(g, 'start'); fill(g, content.cases[0], { answer: 'natural' });
  assert.equal(g.step('next'), false); step(g, 'edit'); assert.equal(state(g).index, 0);
});
test('T07 double submit and invalid actions cannot duplicate scores', () => {
  const g = game(); step(g, 'start'); assert.equal(g.step('submit'), false);
  assert.equal(g.step('inspect-U6-R01'), false); fill(g, content.cases[0]);
  assert.equal(g.step('submit'), false); assert.equal(state(g).submissions.length, 1);
});
test('T08 corrections preserve first-pass total and a reset starts fresh', () => {
  const g = game(); step(g, 'start');
  fill(g, content.cases[0]); step(g, 'next');
  fill(g, content.cases[1], { links: ['U6-K01'] }); step(g, 'edit');
  step(g, 'inspect-U6-K05'); step(g, 'link-0-U6-K05'); step(g, 'submit'); step(g, 'next');
  fill(g, content.cases[2], { answer: 'social_club' }); step(g, 'edit'); step(g, 'classify-social_group'); step(g, 'submit'); step(g, 'next');
  fill(g, content.cases[3]); step(g, 'next');
  assert.equal(rules.report(state(g), content).score, 60);
  const old = state(g); g.reset(42); assert.equal(state(g).submissions.length, 0); assert.equal(old.submissions.length, 6);
});
test('T09 missing source or invalid accepted card blocks preflight', () => {
  const c = structuredClone(content); delete c.cards['U6-K01']; assert.throws(() => rules.createRules(c));
  const d = structuredClone(content); d.cases[0].accepted = [['U6-K99']]; assert.throws(() => rules.createRules(d));
});
test('T10 invalid source locations and unverified claims are blocked', () => {
  const c = structuredClone(content); c.cards['U6-K01'].pdfPage = 0; assert.throws(() => rules.validate(c));
  const d = structuredClone(content); d.cards['U6-R01'].evidenceStatus = 'unverified'; assert.throws(() => rules.validate(d));
});
test('T11 every scored card retains source identity and page ranges', () => {
  for (const d of content.cases) for (const id of d.cards) {
    const c = content.cards[id]; assert.equal(c.sourceId, content.source.id);
    assert.ok(c.printedPage && c.pdfPage && c.section); assert.equal(c.teacherReview, 'pending');
  }
});
test('T12 replaying an action log restores the same kernel state', () => {
  const g = game(), log = ['start', 'inspect-U6-K01', 'classify-mixed', 'link-0-U6-K01', 'submit', 'next'];
  for (const id of log) step(g, id);
  const restored = game(); for (const id of log) step(restored, id);
  assert.deepEqual(state(restored), state(g));
});
test('T13 unavailable audio and private source material are not in the playable cards', () => {
  assert.equal(Object.keys(content.cards).some(id => id.startsWith('U6-L')), false);
  assert.ok(Object.values(content.cards).every(c => c.origin === 'textbook_evidence'));
});
