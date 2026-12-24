import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { digest, refOf } from './contract.mjs';

export const root = new URL('../../', import.meta.url);
export const readJson = path => JSON.parse(readFileSync(new URL(path, root), 'utf8'));
export const baseFixture = () => readJson('docs/architecture/learning-campaign.fixture.json');

// Unit 6 IDs and locations are from the local knowledge map. All packages,
// approvals, objectives and results below are synthetic test records.
export function unit6Fixture(revision = 1, story = true) {
  const map = readFileSync(new URL('docs/learning-materials/grade-11/unit-06-preserving-our-heritage/knowledge-map.md', root));
  const source = { id: 'u6-map', revision: 1, title: 'Unit 6 knowledge map',
    access: 'restricted', contentDigest: createHash('sha256').update(map).digest('hex') };
  const rows = [
    ['U6-K01', 66, 67, 'Getting Started'], ['U6-K03', 66, 67, 'Getting Started'],
    ['U6-R04', 69, 70, 'Reading B'], ['U6-R07', 69, 70, 'Reading C'],
    ['U6-W01', 72, 73, 'Writing'], ['U6-C01', 73, 74, 'Communication'],
    ['U6-C02', 73, 74, 'Communication'],
  ];
  const evidence = rows.map(([id, printedPage, pdfPage, section]) => ({
    id: 'ev-' + id, revision: 1, sourceRef: refOf(source),
    locator: { printedPage, pdfPage, section }, verification: 'map_reviewed',
  }));
  const knowledge = rows.map(([id]) => ({ id, revision: 1,
    statement: 'Fixture reference to ' + id + ' in the Unit 6 map.',
    origin: 'textbook_evidence', evidenceRefs: ['ev-' + id + '@r1'], reviewState: 'approved' }));
  const definitions = [
    ['u6-g1', 'Hồ sơ di sản', ['U6-K01', 'U6-K03', 'U6-R04', 'U6-R07']],
    ['u6-g2', 'Hội đồng bảo tồn', ['U6-R04', 'U6-R07', 'U6-W01']],
    ['u6-g3', 'Dẫn đường và leaflet', ['U6-W01', 'U6-C01', 'U6-C02']],
  ];
  const objectives = definitions.map(([id, title, ks]) => ({ id: 'obj-' + id, revision: 1,
    description: 'Synthetic objective for ' + title, knowledgeRefs: ks.map(k => k + '@r1') }));
  const activities = definitions.map(([id, title, ks], i) => {
    const objectiveRef = refOf(objectives[i]), knowledgeRefs = ks.map(k => k + '@r1');
    const rev = i === 0 ? revision : 1;
    return { id, revision: rev, title, packageId: 'mock-' + id,
      packageDigest: digest('synthetic-package:' + id + ':r' + rev), adapterVersion: '1',
      objectiveRefs: [objectiveRef], knowledgeRefs,
      bindings: [{ mechanicId: 'fixture-action', actionTag: 'observe:follow',
        objectiveRef, knowledgeRefs, criterionId: 'criterion-' + id }] };
  });
  const campaign = { id: story ? 'u6-campaign' : 'u6-classroom', revision,
    unitId: 'unit-06', title: 'Unit 6 compatibility fixture',
    knowledgeRefs: knowledge.map(refOf), objectiveRefs: objectives.map(refOf),
    activityRefs: activities.map(refOf), arcRefs: [] };
  const storyArcs = [], chapters = [], quests = [];
  if (story) {
    const arcRef = 'u6-arc@r' + revision, chapterRef = 'u6-chapter@r' + revision;
    const q = name => 'u6-q-' + name + '@r' + revision;
    const choice = (id, target, targetType = 'quest', setFlags = {}) => ({ id, target, targetType, setFlags });
    campaign.arcRefs.push(arcRef);
    storyArcs.push({ id: 'u6-arc', revision, chapterRefs: [chapterRef], entryQuestRef: q('g1'), endingIds: ['end'] });
    chapters.push({ id: 'u6-chapter', revision, arcRef,
      questRefs: ['g1', 'g2', 'revisit', 'g3'].map(q), prerequisites: [] });
    const quest = (name, activity, prerequisites, choices) => ({ id: 'u6-q-' + name, revision,
      chapterRef, activityRefs: [refOf(activities[activity])], prerequisites, choices });
    quests.push(
      quest('g1', 0, [], [choice('next', q('g2'))]),
      quest('g2', 1, [{ kind: 'quest_completed', ref: q('g1') }],
        [choice('review', q('revisit'), 'quest', { route: 'review' }), choice('direct', q('g3'), 'quest', { route: 'direct' })]),
      quest('revisit', 0, [{ kind: 'quest_completed', ref: q('g2') }], [choice('next', q('g3'))]),
      quest('g3', 2, [{ kind: 'quest_completed', ref: q('g2') }], [choice('finish', 'end', 'ending')])
    );
  }
  const bundle = { schemaVersion: '1.0', campaign, sources: [source], evidence, knowledge, objectives,
    activities, storyArcs, chapters, quests, reviews: [], publications: [], attempts: [], progress: [], assessments: [] };
  for (const [targetType, records] of Object.entries({ campaign: [campaign], knowledge, objective: objectives,
    activity: activities, arc: storyArcs, chapter: chapters, quest: quests })) {
    for (const row of records) bundle.reviews.push({ id: 'review-' + row.id + '-r' + row.revision,
      targetType, targetRef: refOf(row), targetHash: digest(row), decision: 'approved',
      reviewerId: 'synthetic-teacher', recordedAt: '2026-01-01T00:00:00Z' });
  }
  const manifest = { campaignRef: refOf(campaign), activityPackages: activities.map(a =>
    ({ activityRef: refOf(a), packageDigest: a.packageDigest })).sort((a, b) => a.activityRef < b.activityRef ? -1 : 1) };
  bundle.publications.push({ id: (story ? 'u6-pub-r' : 'u6-class-pub-r') + revision,
    campaignRef: refOf(campaign), reviewIds: bundle.reviews.map(r => r.id), manifestHash: digest(manifest) });
  return bundle;
}
