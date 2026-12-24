import test from 'node:test';
import assert from 'node:assert/strict';
import '../game/content.js';
import '../game/rules.js';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const content = globalThis.HeritageContent, rules = globalThis.HeritageRules, window = {};
runInNewContext(readFileSync(new URL('../game/ga-kernel.js', import.meta.url), 'utf8'), { window });
const clone = value => JSON.parse(JSON.stringify(value));
function game(c = content) { const api = window.GAKernel(rules.createRules(c)).api; api.reset(42); return api; }
const step = (g, id) => assert.equal(g.step(id), true, id);
const state = g => clone(g.state());
function collect(g, d, ids) {
  for (const id of ids) {
    const location = d.locations.find(place => place.cards.includes(id));
    if (!state(g).discovered.includes(location.id)) step(g, 'discover-' + location.id);
    if (!state(g).collected.includes(id)) step(g, 'collect-' + id);
  }
}
function solve(g, d, { choice = d.answer, links = d.accepted.map(slot => slot[0]), collectIds = links, plan = d.id === 'H4' ? d.planSteps.map(x => x.id) : [] } = {}) {
  collect(g, d, [...new Set([...collectIds, ...(d.compareCards || [])])]);
  for (const id of d.compareCards || []) step(g, 'compare-' + id);
  step(g, 'finding-' + choice);
  links.forEach((id, i) => step(g, 'connect-' + i + '-' + id));
  for (const id of plan) step(g, 'arrange-' + id);
  step(g, 'test-finding');
}
function begin(g) { step(g, 'begin'); }

test('T01 all four distinct missions complete and keep first-pass score claimed', () => {
  const g = game(); begin(g);
  const ids = [['U6-K01'], ['U6-K05'], ['U6-R03', 'U6-R05'], ['U6-R08']];
  for (let i = 0; i < content.cases.length; i++) { const d = content.cases[i]; solve(g, d, { links: ids[i], collectIds: ids[i] }); assert.equal(state(g).feedback.correct, true, d.id); step(g, 'continue'); }
  assert.equal(g.status(), 'won'); const report = rules.report(state(g), content);
  assert.equal(report.score, 100); assert.equal(report.trust, 'claimed'); assert.equal(report.mastery, 'not_assessed');
});
test('T02 a wrong first finding can be revised without rewriting its score', () => {
  const g = game(); begin(g); solve(g, content.cases[0], { choice: 'cultural' });
  assert.equal(state(g).feedback.correct, false); assert.equal(state(g).submissions[0].firstScore, 0);
  step(g, 'revise'); step(g, 'finding-mixed'); step(g, 'test-finding');
  assert.equal(state(g).feedback.correct, true); assert.equal(state(g).submissions[0].firstScore, 0);
  assert.equal(state(g).submissions[1].firstScore, undefined); assert.equal(state(g).submissions.length, 2);
});
test('T03 existing accepted evidence alternatives remain accepted', () => {
  const g = game(); begin(g);
  const choices = [['U6-K01'], ['U6-K06'], ['U6-R01', 'U6-R04'], ['U6-R07']];
  for (let i = 0; i < 4; i++) { solve(g, content.cases[i], { links: choices[i], collectIds: choices[i] }); assert.equal(state(g).feedback.correct, true); if (i < 3) step(g, 'continue'); }
});
test('T04 evidence cannot be linked before it is discovered and collected', () => {
  const g = game(); begin(g); assert.equal(g.step('connect-0-U6-K01'), false);
  assert.equal(g.step('collect-U6-K01'), false); step(g, 'discover-archive'); step(g, 'collect-U6-K01');
  step(g, 'finding-mixed'); step(g, 'connect-0-U6-K01'); step(g, 'test-finding'); assert.equal(state(g).feedback.correct, true);
});
test('T05 H3 preserves lane order and disallows duplicate card links', () => {
  const g = game(); begin(g); solve(g, content.cases[0]); step(g, 'continue'); solve(g, content.cases[1]); step(g, 'continue'); const d = content.cases[2];
  collect(g, d, ['U6-R01', 'U6-R04']); step(g, 'finding-social_group');
  step(g, 'connect-1-U6-R01'); assert.equal(g.step('connect-0-U6-R01'), false);
  step(g, 'connect-0-U6-R04'); step(g, 'test-finding'); assert.equal(state(g).feedback.slots.includes(false), true);
});
test('T06 H4 proposal needs both arranged parts and source support', () => {
  const g = game(); begin(g); solve(g, content.cases[0]); step(g, 'continue'); solve(g, content.cases[1]); step(g, 'continue'); solve(g, content.cases[2]); step(g, 'continue');
  const d = content.cases[3]; collect(g, d, ['U6-R08']); step(g, 'finding-folk_club'); step(g, 'connect-0-U6-R08');
  assert.equal(g.step('test-finding'), false); step(g, 'arrange-learning-opportunity'); step(g, 'arrange-shared-event'); step(g, 'test-finding');
  assert.equal(state(g).feedback.correct, true);
});
test('T07 hints are logged state changes but do not award points', () => {
  const g = game(); begin(g); step(g, 'hint'); step(g, 'hint'); assert.equal(g.step('hint'), false);
  assert.deepEqual(state(g).hints, { H1: 2 }); assert.equal(rules.report(state(g), content).score, 0);
});
test('T08 invalid or duplicate submissions cannot be made', () => {
  const g = game(); begin(g); assert.equal(g.step('test-finding'), false); assert.equal(g.step('finding-nope'), false);
  solve(g, content.cases[0]); assert.equal(g.step('test-finding'), false); assert.equal(state(g).submissions.length, 1);
});
test('T09 complete state can be reconstructed from the ordered action log', () => {
  const ids = ['begin', 'discover-archive', 'collect-U6-K01', 'finding-mixed', 'connect-0-U6-K01', 'test-finding'];
  const a = game(); for (const id of ids) step(a, id); const b = game(); for (const id of ids) step(b, id);
  assert.deepEqual(state(a), state(b));
});
test('T10 a reset creates fresh runtime state without changing captured history snapshot', () => {
  const g = game(); begin(g); solve(g, content.cases[0]); const saved = state(g); g.reset(42);
  assert.equal(state(g).submissions.length, 0); assert.equal(saved.submissions.length, 1);
});
test('T11 unknown sources, bad locations and non-pending evidence fail preflight', () => {
  const missing = clone(content); delete missing.cards['U6-K01']; assert.throws(() => rules.createRules(missing));
  const bad = clone(content); bad.cards['U6-R01'].pdfPage = 0; assert.throws(() => rules.validate(bad));
  const unverified = clone(content); unverified.cards['U6-R01'].evidenceStatus = 'unverified'; assert.throws(() => rules.validate(unverified));
});
test('T12 design inference cases remain separate from textbook evidence and all source IDs remain stable', () => {
  assert.equal(content.revision, 'u6-g1-r2');
  for (const d of content.cases) { assert.equal(d.origin, 'design_inference'); assert.ok(d.locations.every(location => location.cards.every(id => d.cards.includes(id)))); }
  for (const [id, card] of Object.entries(content.cards)) { assert.equal(card.id, id); assert.equal(card.origin, 'textbook_evidence'); assert.equal(card.teacherReview, 'pending'); assert.ok(card.printedPage && card.pdfPage && card.section); }
  assert.equal(Object.keys(content.cards).some(id => id.startsWith('U6-L')), false);
});
test('T13 only r2 contract is accepted so old attempt logs cannot be reinterpreted', () => {
  const old = clone(content); old.revision = 'u6-g1-r1'; assert.throws(() => rules.createRules(old));
  assert.equal(rules.version, '2');
});
