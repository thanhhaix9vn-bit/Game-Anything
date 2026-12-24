import { ContentGraph, VERSION, hash, clone, insist } from './contract.mjs';
import { readFileSync, writeFileSync } from 'node:fs';

// Entirely invented content. The graph is a forward dependency DAG.
export function buildFixture() {
  const node = (kind, ref, body, dependencies = []) => ({ kind, ref, body,
    dependencies: dependencies.map(([kind, ref]) => ({ kind, ref })) });
  const nodes = [
    node('source', 'source@r1', { contentDigest: hash('invented source'), access: 'restricted' }),
    node('evidence', 'evidence@r1', { locator: { printedPage: 1, pdfPage: 2 } }, [['source', 'source@r1']]),
    node('knowledge', 'knowledge@r1', { statement: 'Invented claim', origin: 'textbook_evidence' }, [['evidence', 'evidence@r1']]),
    node('objective', 'objective@r1', { description: 'Link an invented claim' }, [['knowledge', 'knowledge@r1']]),
    node('activity', 'activity@r1', { packageDigest: hash('invented package'), adapterVersion: '1',
      bindings: [{ objectiveRef: 'objective@r1', criterionId: 'link', knowledgeRefs: ['knowledge@r1'] }] },
    [['objective', 'objective@r1'], ['knowledge', 'knowledge@r1']]),
    node('quest', 'quest-one@r1', { chapterRef: 'chapter@r1', activityRefs: ['activity@r1'], prerequisites: [],
      choices: [{ id: 'next', targetType: 'quest', target: 'quest-two@r1', setFlags: { route: 'next' } }] },
    [['activity', 'activity@r1']]),
    node('quest', 'quest-two@r1', { chapterRef: 'chapter@r1', activityRefs: ['activity@r1'],
      prerequisites: [{ kind: 'quest_completed', ref: 'quest-one@r1' }],
      choices: [{ id: 'finish', targetType: 'ending', target: 'end', setFlags: {} }] }, [['activity', 'activity@r1']]),
    node('chapter', 'chapter@r1', { arcRef: 'arc@r1', questRefs: ['quest-one@r1', 'quest-two@r1'], prerequisites: [] },
    [['quest', 'quest-one@r1'], ['quest', 'quest-two@r1']]),
    node('arc', 'arc@r1', { chapterRefs: ['chapter@r1'], entryQuestRef: 'quest-one@r1', endingIds: ['end'] },
    [['chapter', 'chapter@r1']]),
    node('campaign', 'campaign@r1', { title: 'Invented campaign', activityRefs: ['activity@r1'], arcRefs: ['arc@r1'] },
    [['activity', 'activity@r1'], ['arc', 'arc@r1']]),
  ];
  const graph = new ContentGraph(nodes);
  const reviews = nodes.filter(n => !['source', 'evidence'].includes(n.kind)).map(n => ({
    contractVersion: VERSION, id: 'review-' + n.ref.replace('@r', '-r'), targetType: n.kind,
    targetRef: n.ref, targetHash: hash(n.body), dependencyHash: graph.dependencyHash(n.kind, n.ref),
    decision: 'approved', reviewerRef: 'teacher-demo', recordedAt: '2026-01-01T00:00:00Z',
  }));
  const publication = { contractVersion: VERSION, id: 'pub-one', campaignRef: 'campaign@r1',
    manifestHash: graph.dependencyHash('campaign', 'campaign@r1'), reviewIds: reviews.map(r => r.id),
    recordedAt: '2026-01-01T00:00:00Z' };
  const run = { contractVersion: VERSION, id: 'run-one', publicationId: 'pub-one', arcRef: 'arc@r1',
    subjectRef: 'subject-demo', reducerVersion: '1', createdAt: '2026-01-01T00:00:00Z' };
  const reservation = { attemptId: 'attempt-one', sessionId: 'run-one', publicationId: 'pub-one',
    activityRef: 'activity@r1', packageDigest: graph.get('activity', 'activity@r1').body.packageDigest,
    adapterVersion: '1', seed: 42, mode: 'adventure', runId: 'run-one', questRef: 'quest-one@r1' };
  const receipt = { contractVersion: VERSION, id: 'receipt-one', attemptId: reservation.attemptId,
    publicationId: reservation.publicationId, activityRef: reservation.activityRef,
    packageDigest: reservation.packageDigest, status: 'completed', score: 100,
    evidence: [{ objectiveRef: 'objective@r1', criterionId: 'link', knowledgeRefs: ['knowledge@r1'] }] };
  const snapshot = { contractVersion: VERSION, id: 'snapshot-one', attemptId: reservation.attemptId,
    publicationId: reservation.publicationId, activityRef: reservation.activityRef, packageDigest: reservation.packageDigest,
    adapterVersion: '1', snapshotVersion: 'demo/1', seed: 42, state: { position: 1 } };
  const checkpoint = { attemptId: reservation.attemptId, publicationId: reservation.publicationId,
    activityRef: reservation.activityRef, packageDigest: reservation.packageDigest, adapterVersion: '1',
    snapshotVersion: 'demo/1', seed: 42, snapshotDigest: hash(snapshot), snapshotRef: 'snapshot-one' };
  const assessment = { contractVersion: VERSION, id: 'assessment-one', attemptId: 'attempt-one',
    objectiveRef: 'objective@r1', criterionId: 'link', status: 'demonstrated', reviewerRef: 'teacher-demo',
    recordedAt: '2026-01-01T00:00:00Z' };
  return clone({ nodes, reviews, publication, run, reservation, receipt, snapshot, checkpoint, assessment });
}
export const loadFixture = () => JSON.parse(readFileSync(new URL('./fixtures/positive.json', import.meta.url), 'utf8'));
if (process.argv.includes('--write'))
  writeFileSync(new URL('./fixtures/positive.json', import.meta.url), JSON.stringify(buildFixture(), null, 2) + '\n');
