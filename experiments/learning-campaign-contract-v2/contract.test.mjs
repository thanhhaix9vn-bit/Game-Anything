import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ContentGraph, PublicationLedger, clone, hash, shape, VERSION } from './contract.mjs';
import { RunExperiment, replay, checkSnapshot } from './run.mjs';
import { loadFixture } from './fixtures.mjs';
import { assessMigration } from './migration.mjs';

const f = loadFixture(), vectors = JSON.parse(readFileSync(new URL('./fixtures/negative.json', import.meta.url), 'utf8')).cases;
const clock = () => '2026-01-01T00:00:00Z';
function setup(options = {}) {
  const graph = new ContentGraph(f.nodes), ledger = new PublicationLedger(graph);
  for (const r of f.reviews) ledger.review(r);
  ledger.publish(f.publication);
  const store = new RunExperiment(ledger, { clock, ...options });
  let n = 0;
  const send = (command, runId = 'run-one') => store.execute(runId, 'request-' + ++n,
    (() => { try { return store.projection(runId).lastSeq; } catch { return 0; } })(), command);
  const start = () => send({ type: 'start', run: f.run });
  const open = (r = f.reservation) => send({ type: 'openAttempt', reservation: r });
  const record = (r = f.receipt) => send({ type: 'recordAttempt', receipt: r });
  const complete = () => send({ type: 'completeQuest', questRef: 'quest-one@r1', attemptIds: ['attempt-one'] });
  return { graph, ledger, store, send, start, open, record, complete };
}
function finished() { const s = setup(); s.start(); s.open(); s.record(); s.complete(); return s; }
function classReservation() {
  const r = clone(f.reservation); delete r.runId; delete r.questRef;
  return { ...r, mode: 'classroom', sessionId: 'class-session', attemptId: 'class-attempt' };
}
function mutate(name) {
  const v = vectors.find(x => x.name === name), x = clone(f[v.record]);
  let parent = x; for (const k of v.path.slice(0, -1)) parent = parent[k];
  parent[v.path.at(-1)] = v.value; return [x, v.expected];
}
test('R01 serialized restart replays projection and preserves retry receipt', () => {
  const s = finished(), archive = JSON.parse(JSON.stringify(s.store.exportRun('run-one')));
  const fresh = new RunExperiment(s.ledger, { clock });
  assert.deepEqual(fresh.restoreRun(archive), s.store.projection('run-one'));
  assert.deepEqual(replay(archive.events, s.ledger), fresh.projection('run-one'));
  const [id, request] = archive.requests[1];
  assert.deepEqual(fresh.execute('run-one', id, request.expectedSeq, request.command), request.result);
  assert.throws(() => fresh.restoreRun(archive), /invalid archive/);
});
test('R02 competing commands with the same expected sequence cannot both append', () => {
  const s = setup(); s.start();
  s.store.execute('run-one', 'first', 1, { type: 'openAttempt', reservation: f.reservation });
  assert.throws(() => s.store.execute('run-one', 'second', 1, { type: 'close', reason: 'stop' }), /sequence conflict/);
  assert.equal(s.store.events('run-one').length, 2);
});
test('R03 identical request returns original result even with an old expected sequence', () => {
  const s = setup(), command = { type: 'start', run: f.run };
  const first = s.store.execute('run-one', 'retry', 0, command);
  s.open(); assert.deepEqual(s.store.execute('run-one', 'retry', 0, command), first);
});
test('R04 reused request with different payload is rejected', () => {
  const s = setup(); s.store.execute('run-one', 'retry', 0, { type: 'start', run: f.run });
  assert.throws(() => s.store.execute('run-one', 'retry', 0, { type: 'close', reason: 'changed' }), /payload conflict/);
});
test('R05 quest completion without recorded successful attempts is rejected atomically', () => {
  const s = setup(); s.start(); s.open();
  assert.throws(s.complete, /invalid quest attempts/);
  assert.equal(s.store.projection('run-one').lastSeq, 2);
});
test('R06 an attempt from another run cannot complete a quest', () => {
  const s = finished();
  s.send({ type: 'start', run: { ...f.run, id: 'run-two' } }, 'run-two');
  assert.throws(() => s.send({ type: 'completeQuest', questRef: 'quest-one@r1', attemptIds: ['attempt-one'] }, 'run-two'), /invalid quest attempts/);
});
test('R07 checkpoint must match the open attempt, build, adapter and seed', () => {
  const s = setup(); s.start(); s.open();
  for (const cp of [{ ...f.checkpoint, packageDigest: '0'.repeat(64) }, { ...f.checkpoint, attemptId: 'other' },
    { ...f.checkpoint, adapterVersion: 'other' }, { ...f.checkpoint, seed: 1 },
    mutate('wrong-checkpoint-build')[0], mutate('wrong-checkpoint-attempt')[0]])
    assert.throws(() => s.send({ type: 'checkpoint', checkpoint: cp }), /checkpoint/);
  s.send({ type: 'checkpoint', checkpoint: f.checkpoint });
  assert.deepEqual(s.store.resume('run-one').checkpoint, f.checkpoint);
});
test('R08 classroom works without any adventure run', () => {
  const s = setup(), r = classReservation(); s.store.openClassroom(r);
  const a = s.store.submitClassroom({ ...f.receipt, attemptId: r.attemptId });
  assert.equal(a.mode, 'classroom'); assert.equal(a.runId, undefined);
  assert.throws(() => s.store.projection('run-one'), /unknown run/);
});
test('P09 superseded approval cannot authorize a new publication', () => {
  const s = setup(), original = f.reviews.find(r => r.targetType === 'knowledge');
  s.ledger.review({ ...original, id: 'reject', decision: 'rejected', supersedesId: original.id });
  assert.throws(() => s.ledger.publish({ ...f.publication, id: 'pub-two' }), /current approval/);
  assert.equal(s.ledger.reviewRecord(original.id).decision, 'approved');
});
test('P10 review for an old revision cannot approve a new revision', () => {
  const s = setup(), r = f.reviews[0];
  assert.throws(() => s.ledger.review({ ...r, id: 'new-review', targetRef: r.targetRef.replace('@r1', '@r2') }), /missing content/);
});
test('P11 source dependency change alters campaign and knowledge manifests', () => {
  const nodes = clone(f.nodes); nodes.find(n => n.kind === 'source').body.contentDigest = hash('changed');
  const graph = new ContentGraph(nodes), original = new ContentGraph(f.nodes);
  assert.notEqual(graph.dependencyHash('campaign', 'campaign@r1'), f.publication.manifestHash);
  assert.notEqual(graph.dependencyHash('knowledge', 'knowledge@r1'), original.dependencyHash('knowledge', 'knowledge@r1'));
  const ledger = new PublicationLedger(graph);
  assert.throws(() => ledger.review(f.reviews.find(r => r.targetType === 'knowledge')), /content mismatch/);
});
test('P12 revocation preserves publication and attempt history', () => {
  const s = finished(), before = s.store.attempt('attempt-one');
  s.ledger.revoke({ contractVersion: VERSION, id: 'revoke-one', publicationId: 'pub-one',
    type: 'Revoked', reason: 'test', recordedAt: clock() });
  assert.deepEqual(s.store.attempt('attempt-one'), before);
  assert.equal(s.ledger.publication('pub-one').publication.id, 'pub-one');
  assert.throws(() => s.send({ type: 'choose', questRef: 'quest-one@r1', choiceId: 'next' }), /revoked/);
});
test('P13 old session remains pinned when another publication is issued', () => {
  const s = setup(); s.start(); s.open();
  s.ledger.publish({ ...f.publication, id: 'pub-two' });
  s.record(); assert.equal(s.store.attempt('attempt-one').receipt.publicationId, 'pub-one');
  assert.equal(s.store.projection('run-one').publicationId, 'pub-one');
});
test('T14 a self-reported score of 100 remains claimed', () => {
  const s = setup(); s.start(); s.open(); s.record();
  assert.equal(s.store.attempt('attempt-one').receipt.score, 100);
  assert.throws(() => s.store.verify('attempt-one'), /trusted verifier unavailable/);
});
test('T15 client cannot set verified or inject verification fields', () => {
  const s = setup(); s.start(); s.open(); const [receipt, expected] = mutate('forged-verified');
  assert.throws(() => s.record(receipt), new RegExp(expected));
});
test('T16 forged snapshot checksum cannot establish verification', () => {
  const s = setup(); s.start(); s.open();
  const forged = { ...f.snapshot, state: { position: 999, won: true } };
  assert.throws(() => checkSnapshot(forged, f.checkpoint), /metadata mismatch/);
  const cp = { ...f.checkpoint, snapshotDigest: hash(forged) };
  assert.deepEqual(checkSnapshot(forged, cp), forged.state);
  s.send({ type: 'checkpoint', checkpoint: cp }); s.record({ ...f.receipt, checkpoint: cp });
  assert.throws(() => s.store.verify('attempt-one'), /trusted verifier unavailable/);
});
test('T17 receipt with a different package digest is rejected', () => {
  const s = setup(); s.start(); s.open(); const [receipt] = mutate('wrong-digest');
  assert.throws(() => s.record(receipt), /receipt identity/);
});
test('T18 no replay verifier leaves a completed game claimed', () => {
  const s = finished(); assert.throws(() => s.store.verify('attempt-one'), /unavailable/);
  assert.equal(s.store.attempt('attempt-one').receipt.status, 'completed');
});
test('T19 teacher assessment is a separate record and does not change the attempt', () => {
  const s = finished(), before = s.store.attempt('attempt-one');
  s.store.assess(f.assessment); assert.deepEqual(s.store.attempt('attempt-one'), before);
  assert.equal(s.store.assessment('assessment-one').status, 'demonstrated');
});
test('A20 two assessment roots for one criterion are rejected', () => {
  const s = finished(); s.store.assess(f.assessment);
  assert.throws(() => s.store.assess({ ...f.assessment, id: 'second-root' }), /head conflict/);
});
test('A21 supersession cycles and forks are rejected', () => {
  const s = finished(); s.store.assess(f.assessment);
  s.store.assess({ ...f.assessment, id: 'second', supersedesId: 'assessment-one' });
  assert.throws(() => s.store.assess({ ...f.assessment, id: 'fork', supersedesId: 'assessment-one' }), /head conflict/);
  assert.throws(() => s.store.assess({ ...f.assessment, id: 'cycle', supersedesId: 'cycle' }), /head conflict/);
  assert.throws(() => s.store.assess({ ...f.assessment, supersedesId: 'second' }), /head conflict/);
});
test('A22 high score does not create mastery or an assessment', () => {
  const s = finished(); assert.equal(s.store.attempt('attempt-one').receipt.score, 100);
  assert.throws(() => s.store.assessment('assessment-one'), /unknown assessment/);
});
test('A23 corrected assessment preserves the original record', () => {
  const s = finished(); s.store.assess(f.assessment);
  s.store.assess({ ...f.assessment, id: 'correction', status: 'not_demonstrated', supersedesId: 'assessment-one' });
  assert.equal(s.store.assessment('assessment-one').status, 'demonstrated');
});
test('M24 classroom opens an activity without arc or quest', () => {
  const s = setup(), r = classReservation(); s.store.openClassroom(r);
  assert.equal(s.store.submitClassroom({ ...f.receipt, attemptId: r.attemptId }).mode, 'classroom');
});
test('M25 adventure reuses the same activity revision as classroom', () => {
  const s = setup(), r = classReservation(); s.store.openClassroom(r);
  const a = s.store.submitClassroom({ ...f.receipt, id: 'class-receipt', attemptId: r.attemptId });
  s.start(); s.open(); s.record();
  assert.equal(a.receipt.activityRef, s.store.attempt('attempt-one').receipt.activityRef);
});
test('M26 classroom completion cannot advance adventure progress', () => {
  const s = setup(), r = classReservation(); s.start(); const before = s.store.projection('run-one');
  s.store.openClassroom(r); s.store.submitClassroom({ ...f.receipt, id: 'class-receipt', attemptId: r.attemptId });
  assert.deepEqual(s.store.projection('run-one'), before);
});
test('S27 invalid score and unexpected fields fail structural validation', () => {
  for (const name of ['bad-score', 'forged-verified']) {
    const [receipt] = mutate(name); assert.throws(() => shape('claimedReceipt', receipt));
  }
});
test('S28 choices use pinned content and ending closes the run', () => {
  const s = finished(); s.send({ type: 'choose', questRef: 'quest-one@r1', choiceId: 'next' });
  const r = { ...f.reservation, attemptId: 'attempt-two', questRef: 'quest-two@r1' };
  s.open(r); s.record({ ...f.receipt, id: 'receipt-two', attemptId: r.attemptId });
  s.send({ type: 'completeQuest', questRef: 'quest-two@r1', attemptIds: [r.attemptId] });
  s.send({ type: 'choose', questRef: 'quest-two@r1', choiceId: 'finish' });
  assert.equal(s.store.projection('run-one').endingId, 'end');
  assert.throws(() => s.send({ type: 'close', reason: 'late' }), /closed/);
});
test('S29 failed commands leave event history and projection unchanged', () => {
  const s = setup(); s.start(); const before = s.store.exportRun('run-one');
  assert.throws(() => s.open({ ...f.reservation, packageDigest: '0'.repeat(64) }), /build mismatch/);
  assert.deepEqual(s.store.exportRun('run-one'), before);
});
test('S30 replay rejects a missing event and an archive with mismatched request history', () => {
  const s = finished(), archive = s.store.exportRun('run-one');
  assert.throws(() => replay(archive.events.filter((_, i) => i !== 1), s.ledger), /sequence/);
  archive.requests[0][1].fingerprint = '0'.repeat(64);
  assert.throws(() => new RunExperiment(s.ledger).restoreRun(archive), /request history/);
});
test('S31 trusted verifier must bind its result to the exact receipt hash', () => {
  const s = setup({ verifier: a => ({ method: 'trusted_evaluator', receiptHash: hash(a.receipt),
    verifierVersion: 'test/1', evidenceRef: 'server-evidence' }) });
  s.start(); s.open(); s.record(); const v = s.store.verify('attempt-one');
  assert.equal(v.receiptHash, hash(f.receipt)); assert.equal(v.method, 'trusted_evaluator');
  const bad = setup({ verifier: () => ({ method: 'trusted_replay', receiptHash: 'wrong' }) });
  bad.start(); bad.open(); bad.record(); assert.throws(() => bad.store.verify('attempt-one'), /verification failed/);
});
test('S32 v1 migration produces candidates without inventing historical events or approvals', () => {
  const v1 = JSON.parse(readFileSync(new URL('../../docs/architecture/learning-campaign.fixture.json', import.meta.url)));
  const { nodes, report } = assessMigration(v1);
  assert.equal(report.legacyTrust, 'unverified'); assert(report.notConverted.includes('progress'));
  assert(!nodes.find(n => n.kind === 'knowledge').body.reviewState);
  assert.equal(report.requiresConfirmation.attempts, v1.attempts.length);
  assert(!nodes.some(n => n.kind === 'event'));
});
