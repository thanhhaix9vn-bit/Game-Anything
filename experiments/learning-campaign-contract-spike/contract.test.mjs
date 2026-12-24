import test from 'node:test';
import assert from 'node:assert/strict';
import { baseFixture, readJson, unit6Fixture } from './fixtures.mjs';
import { compileSubset } from './schema-subset.mjs';
import { copy, digest, refOf, validateBundle } from './contract.mjs';
import { createAdapter, loadKernel } from './runtime-adapter.mjs';
import { MemoryCampaign } from './memory-campaign.mjs';

const schema = readJson('docs/architecture/learning-campaign.schema.json');
const shape = compileSubset(schema);
const kernel = loadKernel();
const pub = 'u6-pub-r1';
const rev = (store, id, who = 'learner-a') => store.progress(id, who).revision;
function setup() {
  const store = new MemoryCampaign(shape, () => '2026-01-01T00:00:00Z');
  const bundle = unit6Fixture();
  store.register(bundle);
  return { store, bundle };
}
function open(store, progressId, mode = 'classroom', learnerId = 'learner-a', publicationId = pub) {
  return store.open({ learnerId, progressId, publicationId, mode,
    ...(mode === 'adventure' ? { arcRef: 'u6-arc@r1' } : {}) });
}
function start(store, progressId, attemptId, activityRef, questRef, learnerId = 'learner-a') {
  const activity = store.begin({ progressId, learnerId, attemptId, activityRef, questRef,
    revision: rev(store, progressId, learnerId) });
  return createAdapter(kernel, activity, attemptId, 42);
}
function finish(store, adapter, progressId, learnerId = 'learner-a') {
  adapter.step('observe'); adapter.step('submit');
  const receipt = adapter.result();
  return { receipt, attempt: store.submit({ learnerId, receipt, revision: rev(store, progressId, learnerId) }) };
}
function choose(store, progressId, eventId, choiceId) {
  return store.choose({ progressId, learnerId: 'learner-a', eventId, choiceId, revision: rev(store, progressId) });
}
function resign(b) {
  const groups = { campaign: [b.campaign], knowledge: b.knowledge, objective: b.objectives, activity: b.activities,
    arc: b.storyArcs, chapter: b.chapters, quest: b.quests };
  for (const r of b.reviews) r.targetHash = digest(groups[r.targetType].find(x => refOf(x) === r.targetRef));
  for (const p of b.publications) p.manifestHash = digest({ campaignRef: refOf(b.campaign),
    activityPackages: b.campaign.activityRefs.slice().sort().map(ref => ({
      activityRef: ref, packageDigest: b.activities.find(a => refOf(a) === ref).packageDigest })) });
}

test('T01 schema subset accepts architecture and Unit 6 fixtures', () => {
  for (const b of [baseFixture(), unit6Fixture(), unit6Fixture(2), unit6Fixture(1, false)]) {
    assert.deepEqual(shape(b), []); validateBundle(b, shape);
  }
});
test('T02 schema rejects invalid version, revision, mode and unknown fields', () => {
  for (const mutate of [b => b.schemaVersion = '2.0', b => b.campaign.revision = 0,
    b => delete b.attempts[0].runId, b => b.campaign.extra = true]) {
    const b = baseFixture(); mutate(b); assert(shape(b).length);
  }
  assert.throws(() => compileSubset({ ...schema, unsupportedKeyword: true }), /Unsupported/);
});
test('T03 semantic validation rejects missing sources, duplicate IDs and wrong parents', () => {
  for (const mutate of [b => b.evidence[0].sourceRef = 'missing@r1',
    b => b.activities.push(copy(b.activities[0])), b => b.chapters[0].arcRef = 'missing@r1',
    b => b.activities[0].bindings[0].objectiveRef = 'missing@r1']) {
    const b = unit6Fixture(); mutate(b); assert.throws(() => validateBundle(b, shape));
  }
});
test('T04 prerequisite cycles and unreachable quests are rejected', () => {
  const a = unit6Fixture(); a.quests[0].prerequisites = [{ kind: 'quest_completed', ref: 'u6-q-g2@r1' }];
  assert.throws(() => validateBundle(a, shape), /cycle/);
  const b = unit6Fixture(); b.quests[0].choices = [];
  assert.throws(() => validateBundle(b, shape), /unreachable/);
});
test('T05 approvals, hashes and immutable revision collisions are checked', () => {
  const { store } = setup();
  const unapproved = unit6Fixture(); unapproved.publications[0].reviewIds = unapproved.publications[0].reviewIds.filter(x => !x.startsWith('review-u6-g1'));
  assert.throws(() => store.register(unapproved), /approval/);
  const badHash = unit6Fixture(); badHash.reviews[0].targetHash = '0'.repeat(64);
  assert.throws(() => store.register(badHash), /hash/);
  const collision = unit6Fixture(); collision.activities[0].title = 'Changed without revision'; resign(collision);
  assert.throws(() => store.register(collision), /immutable content conflict/);
});
test('T06 draft activity cannot be launched as a student publication', () => {
  const b = unit6Fixture(); b.publications = []; b.reviews = []; b.knowledge[0].reviewState = 'pending';
  const store = new MemoryCampaign(shape); store.register(b);
  assert.throws(() => open(store, 'draft'), /publication unavailable/);
  const c = unit6Fixture(); c.knowledge[0].reviewState = 'pending'; resign(c);
  assert.throws(() => store.register(c), /not approved/);
});
test('T07 G1 runs in Classroom and Adventure using the same activity revision', () => {
  const { store, bundle } = setup(); open(store, 'class-a'); open(store, 'run-a', 'adventure');
  const classroom = start(store, 'class-a', 'try-class', 'u6-g1@r1');
  const adventure = start(store, 'run-a', 'try-adventure', 'u6-g1@r1', 'u6-q-g1@r1');
  assert.equal(finish(store, classroom, 'class-a').attempt.activityRef, refOf(bundle.activities[0]));
  assert.equal(finish(store, adventure, 'run-a').attempt.activityRef, refOf(bundle.activities[0]));
  assert.deepEqual(store.progress('class-a', 'learner-a').completedQuestRefs, []);
  assert.deepEqual(store.progress('run-a', 'learner-a').completedQuestRefs, ['u6-q-g1@r1']);
});
test('T08 three attempts remain immutable after an activity revision is published', () => {
  const { store } = setup(); open(store, 'class-old');
  const old = [];
  for (let i = 1; i <= 3; i++) old.push(finish(store, start(store, 'class-old', 'try-' + i, 'u6-g1@r1'), 'class-old').attempt);
  store.register(unit6Fixture(2)); open(store, 'class-new', 'classroom', 'learner-a', 'u6-pub-r2');
  const next = finish(store, start(store, 'class-new', 'try-new', 'u6-g1@r2'), 'class-new').attempt;
  old[0].evidence[0].status = 'demonstrated';
  for (let i = 1; i <= 3; i++) {
    const a = store.attempt('try-' + i, 'learner-a'); assert.equal(a.activityRef, 'u6-g1@r1');
    assert.equal(a.publicationId, pub); assert.equal(a.evidence[0].status, 'pending');
  }
  assert.equal(next.activityRef, 'u6-g1@r2');
  assert.equal(store.progress('class-old', 'learner-a').attemptIds.length, 3);
});
test('T09 all three Classroom activities work without StoryArc or quests', () => {
  const store = new MemoryCampaign(shape); store.register(unit6Fixture(1, false));
  open(store, 'class-only', 'classroom', 'learner-a', 'u6-class-pub-r1');
  for (const id of ['u6-g3', 'u6-g1', 'u6-g2']) finish(store, start(store, 'class-only', 'try-' + id, id + '@r1'), 'class-only');
  assert.deepEqual(store.position('class-only', 'learner-a'), { cursor: null, ending: null });
  assert.equal(store.progress('class-only', 'learner-a').attemptIds.length, 3);
  assert.throws(() => store.open({ learnerId: 'learner-a', progressId: 'bad-run', publicationId: 'u6-class-pub-r1',
    mode: 'adventure', arcRef: 'u6-arc@r1' }), /arc unavailable/);
});
test('T10 Adventure reuses G1 in a second quest and supports a branch', () => {
  const { store, bundle } = setup(); open(store, 'run-a', 'adventure');
  finish(store, start(store, 'run-a', 'q1-attempt', 'u6-g1@r1', 'u6-q-g1@r1'), 'run-a');
  choose(store, 'run-a', 'ev1', 'next');
  finish(store, start(store, 'run-a', 'q2-attempt', 'u6-g2@r1', 'u6-q-g2@r1'), 'run-a');
  choose(store, 'run-a', 'ev2', 'review');
  const reused = store.begin({ progressId: 'run-a', learnerId: 'learner-a', attemptId: 'revisit',
    activityRef: 'u6-g1@r1', questRef: 'u6-q-revisit@r1', revision: rev(store, 'run-a') });
  assert.deepEqual(reused, bundle.activities[0]);
  finish(store, createAdapter(kernel, reused, 'revisit', 42), 'run-a');
  choose(store, 'run-a', 'ev3', 'next');
  finish(store, start(store, 'run-a', 'q3-attempt', 'u6-g3@r1', 'u6-q-g3@r1'), 'run-a');
  assert.deepEqual(choose(store, 'run-a', 'ev4', 'finish'), { cursor: null, ending: 'end' });
  assert.equal(store.progress('run-a', 'learner-a').flags.route, 'review');
  assert.deepEqual(store.choose({ progressId: 'run-a', learnerId: 'learner-a', eventId: 'ev4', choiceId: 'finish', revision: 1 }),
    { cursor: null, ending: 'end' });
});
test('T11 locked quests do not lock independent Classroom activities', () => {
  const { store } = setup(); open(store, 'run-a', 'adventure'); open(store, 'class-a');
  assert.throws(() => start(store, 'run-a', 'locked', 'u6-g3@r1', 'u6-q-g3@r1'), /quest not current/);
  assert.throws(() => choose(store, 'run-a', 'early', 'next'), /not complete/);
  finish(store, start(store, 'class-a', 'free', 'u6-g3@r1'), 'class-a');
});
test('T12 two learners have independent progress and cannot read each other', () => {
  const { store } = setup(); open(store, 'class-a'); open(store, 'class-b', 'classroom', 'learner-b');
  finish(store, start(store, 'class-a', 'a1', 'u6-g1@r1'), 'class-a');
  assert.equal(store.progress('class-b', 'learner-b').attemptIds.length, 0);
  assert.throws(() => store.progress('class-a', 'learner-b'), /owner/);
  assert.throws(() => store.attempt('a1', 'learner-b'), /unavailable/);
});
test('T13 high game score never implies mastery', () => {
  const { store } = setup(); open(store, 'class-a');
  const { receipt, attempt } = finish(store, start(store, 'class-a', 'score', 'u6-g1@r1'), 'class-a');
  assert.equal(attempt.score, 100); assert.equal(attempt.evidence[0].status, 'pending');
  const forged = copy(receipt); forged.attemptId = 'forged'; forged.evidence[0].status = 'demonstrated';
  start(store, 'class-a', 'forged', 'u6-g1@r1');
  assert.throws(() => store.submit({ learnerId: 'learner-a', receipt: forged, revision: rev(store, 'class-a') }), /evidence/);
});
test('T14 duplicate submissions are idempotent; changed payload and stale revisions fail', () => {
  const { store } = setup(); open(store, 'class-a');
  const { receipt, attempt } = finish(store, start(store, 'class-a', 'once', 'u6-g1@r1'), 'class-a');
  assert.deepEqual(store.submit({ learnerId: 'learner-a', receipt, revision: 1 }), attempt);
  assert.equal(store.progress('class-a', 'learner-a').attemptIds.length, 1);
  assert.throws(() => store.submit({ learnerId: 'learner-a', receipt: { ...receipt, score: 1 }, revision: 2 }), /different payload/);
  assert.throws(() => store.begin({ progressId: 'class-a', learnerId: 'learner-a', attemptId: 'late',
    activityRef: 'u6-g1@r1', revision: 1 }), /revision conflict/);
});
test('T15 kernel API state, actions, tags, phase, reset, snapshot and restore', () => {
  const rules = { init: () => ({ n: 0 }), actions: () => [{ id: 'go' }, { id: 'wait', idle: true }],
    status: s => s.n ? 'won' : 'playing', apply: s => { s.n++; }, progress: s => s.n,
    tags: () => ['go:follow'], phase: s => s.n ? 'end' : 'start' };
  const api = kernel(rules).api; api.reset(42);
  assert.equal(api.version, 1); assert.equal(api.status(), 'playing');
  assert.equal(api.phase(), 'start'); assert.equal(api.legalActions()[0].id, 'go');
  assert.deepEqual(copy(api.actionTags('go')), ['go:follow']);
  const snapshot = copy(api.snapshot()); assert.equal(api.step('invalid'), false);
  assert.equal(api.step('go'), true); assert.equal(api.status(), 'won');
  api.restore(snapshot); assert.equal(api.state().n, 0);
  api.reset(42); assert.deepEqual(copy(api.snapshot()), snapshot);
});
test('T16 checkpoint restores only the same attempt and pinned build', () => {
  const { store, bundle } = setup(); open(store, 'class-a');
  const adapter = start(store, 'class-a', 'resume-a', 'u6-g1@r1'); adapter.step('observe');
  const snapshot = adapter.checkpoint();
  store.saveCheckpoint({ progressId: 'class-a', learnerId: 'learner-a', revision: rev(store, 'class-a'), snapshot });
  const restored = createAdapter(kernel, bundle.activities[0], 'resume-a', 42);
  restored.restore(store.resume('class-a', 'learner-a')); restored.step('submit');
  const attempt = store.submit({ learnerId: 'learner-a', receipt: restored.result(), revision: rev(store, 'class-a') });
  assert.equal(attempt.score, 100); assert.equal(store.progress('class-a', 'learner-a').checkpoint, undefined);
  const wrong = createAdapter(kernel, unit6Fixture(2).activities[0], 'resume-a', 42);
  assert.throws(() => wrong.restore(snapshot), /identity/);
  assert.throws(() => restored.restore({ ...snapshot, seed: 43 }), /checksum/);
});
test('T17 runtime state is not campaign progress and invalid receipt bindings are rejected', () => {
  const { store } = setup(); open(store, 'class-a');
  const adapter = start(store, 'class-a', 'separate', 'u6-g1@r1');
  assert.equal(adapter.inspect().state.seed, 42);
  assert.throws(() => adapter.result(), /not finished/);
  adapter.step('observe'); adapter.step('submit'); const receipt = adapter.result();
  receipt.evidence[0].objectiveRef = 'unknown@r1';
  assert.throws(() => store.submit({ learnerId: 'learner-a', receipt, revision: 1 }), /evidence/);
  assert.equal(store.progress('class-a', 'learner-a').attemptIds.length, 0);
  assert.equal(store.progress('class-a', 'learner-a').seed, undefined);
});
test('T18 direct branch reaches G3 without a revisit', () => {
  const { store } = setup(); open(store, 'run-a', 'adventure');
  finish(store, start(store, 'run-a', 'one', 'u6-g1@r1', 'u6-q-g1@r1'), 'run-a'); choose(store, 'run-a', 'e1', 'next');
  finish(store, start(store, 'run-a', 'two', 'u6-g2@r1', 'u6-q-g2@r1'), 'run-a');
  assert.deepEqual(choose(store, 'run-a', 'e2', 'direct'), { cursor: 'u6-q-g3@r1', ending: null });
});
test('T19 teacher assessment is separate and corrections preserve the original attempt', () => {
  const { store } = setup(); open(store, 'class-a');
  const { attempt } = finish(store, start(store, 'class-a', 'graded', 'u6-g1@r1'), 'class-a');
  const data = { attemptId: 'graded', objectiveRef: 'obj-u6-g1@r1', criterionId: 'criterion-u6-g1',
    reviewerId: 'teacher-a' };
  const first = store.assess({ ...data, id: 'grade-one', status: 'demonstrated' });
  const correction = store.assess({ ...data, id: 'grade-two', status: 'not_demonstrated', supersedesId: first.id });
  assert.equal(correction.supersedesId, first.id);
  assert.throws(() => store.assess({ ...data, id: 'grade-fork', status: 'demonstrated', supersedesId: first.id }), /conflict/);
  assert.deepEqual(store.attempt('graded', 'learner-a'), attempt);
  assert.equal(attempt.evidence[0].status, 'pending');
});
test('T20 an active old publication remains pinned after a new one is registered', () => {
  const { store } = setup(); open(store, 'run-old', 'adventure');
  const active = start(store, 'run-old', 'old-active', 'u6-g1@r1', 'u6-q-g1@r1');
  active.step('observe'); store.register(unit6Fixture(2));
  active.step('submit');
  const old = store.submit({ learnerId: 'learner-a', receipt: active.result(), revision: rev(store, 'run-old') });
  assert.equal(old.publicationId, 'u6-pub-r1'); assert.equal(old.activityRef, 'u6-g1@r1');
  assert.deepEqual(choose(store, 'run-old', 'old-next', 'next'), { cursor: 'u6-q-g2@r1', ending: null });
});
test('T21 publication rejects unverified textbook evidence and contradictory reviews', () => {
  const a = unit6Fixture(); a.evidence[0].verification = 'unverified';
  assert.throws(() => validateBundle(a, shape), /unverified textbook evidence/);
  const b = unit6Fixture(), original = b.reviews[0];
  b.reviews.push({ ...original, id: 'rejected-review', decision: 'rejected' });
  b.publications[0].reviewIds.push('rejected-review');
  assert.throws(() => validateBundle(b, shape), /non-approved review/);
});
