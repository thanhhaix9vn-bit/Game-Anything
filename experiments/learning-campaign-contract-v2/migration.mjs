import { readFileSync } from 'node:fs';
import { compileSubset } from './schema-subset.mjs';
import { ContentGraph, clone, hash, insist } from './contract.mjs';

const v1Schema = JSON.parse(readFileSync(new URL('../../docs/architecture/learning-campaign.schema.json', import.meta.url), 'utf8'));
const validateV1 = compileSubset(v1Schema);
const ref = x => x.id + '@r' + x.revision;

// Produces candidate content nodes only. The original v1 bundle remains the archive.
export function assessMigration(bundle) {
  const errors = validateV1(bundle);
  insist(!errors.length, 'invalid v1 shape: ' + errors.slice(0, 3).join('; '));
  const nodes = [], reviewRequired = [];
  function add(kind, row, dependencies) {
    const body = clone(row);
    if (kind === 'knowledge') delete body.reviewState;
    nodes.push({ kind, ref: ref(row), body, dependencies });
    if (!['source', 'evidence'].includes(kind)) reviewRequired.push({ kind, ref: ref(row) });
  }
  const links = (kind, refs) => refs.map(ref => ({ kind, ref }));
  for (const s of bundle.sources) add('source', s, []);
  for (const e of bundle.evidence) add('evidence', e, links('source', [e.sourceRef]));
  for (const k of bundle.knowledge) add('knowledge', k, links('evidence', k.evidenceRefs));
  for (const o of bundle.objectives) add('objective', o, links('knowledge', o.knowledgeRefs));
  for (const a of bundle.activities) add('activity', a, [
    ...links('objective', a.objectiveRefs), ...links('knowledge', a.knowledgeRefs)]);
  for (const q of bundle.quests) add('quest', q, links('activity', q.activityRefs));
  for (const c of bundle.chapters) add('chapter', c, links('quest', c.questRefs));
  for (const a of bundle.storyArcs) add('arc', a, links('chapter', a.chapterRefs));
  const c = bundle.campaign;
  add('campaign', c, [...links('knowledge', c.knowledgeRefs), ...links('objective', c.objectiveRefs),
    ...links('activity', c.activityRefs), ...links('arc', c.arcRefs)]);
  // Graph validation detects missing dependencies and cycles, not full v1 semantic validity.
  const graph = new ContentGraph(nodes);
  const historical = [
    ['review', bundle.reviews], ['publication', bundle.publications], ['attempt', bundle.attempts],
    ['progress', bundle.progress], ['assessment', bundle.assessments],
  ].flatMap(([kind, rows]) => rows.map(row => ({ kind, id: row.id })));
  return { nodes, report: {
    sourceVersion: '1.0', targetVersion: '2.0-experimental', sourceHash: hash(bundle),
    candidateManifestHash: graph.dependencyHash('campaign', ref(c)),
    candidateContentCount: nodes.length, reviewRequired,
    convertible: nodes.map(n => ({ kind: n.kind, ref: n.ref, scope: 'candidate_content_only' })),
    needsConfirmation: historical.map(r => ({ ...r, reason: 'retain legacy record; confirm provenance before any new record' })),
    notConvertible: historical.map(r => ({ ...r, reason: {
      review: 'no inferred supersession or current approval head',
      publication: 'no reconstructed approved v2 snapshot',
      attempt: 'no verified result inferred from legacy score',
      progress: 'no historical run events or cursor can be inferred',
      assessment: 'no inferred assessment head or reviewer authority',
    }[r.kind] })),
    requiresConfirmation: { reviews: bundle.reviews.length, publications: bundle.publications.length,
      assessments: bundle.assessments.length, attempts: bundle.attempts.length, progress: bundle.progress.length },
    notConverted: ['reviews', 'publications', 'assessments', 'attempts', 'progress'],
    legacyTrust: 'unverified',
    notes: ['Archive original v1 bytes separately. No historical events or approval heads are inferred.',
      'Candidate nodes require semantic reference, source, rights and teacher review before publication.',
      'The report hash is over parsed JSON, not the original file bytes.'],
  } };
}
if (process.argv[2]) {
  const bundle = JSON.parse(readFileSync(process.argv[2], 'utf8'));
  console.log(JSON.stringify(assessMigration(bundle).report, null, 2));
}
