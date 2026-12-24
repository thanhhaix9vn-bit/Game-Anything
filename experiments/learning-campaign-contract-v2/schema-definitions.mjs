import { writeFileSync } from 'node:fs';

// Experimental JSON Schema 2020-12. No production schema is changed.
const str = { type: 'string', minLength: 1 };
const id = { type: 'string', pattern: '^[A-Za-z][A-Za-z0-9._-]{0,99}$' };
const ref = { type: 'string', pattern: '^[A-Za-z][A-Za-z0-9._-]{0,99}@r[1-9][0-9]*$' };
const hash = { type: 'string', pattern: '^[a-f0-9]{64}$' };
const nat = { type: 'integer', minimum: 0 };
const pos = { type: 'integer', minimum: 1 };
const en = (...values) => ({ enum: values });
const arr = (items, minItems = 0) => ({ type: 'array', items, minItems, uniqueItems: true });
const obj = (properties, optional = []) => ({ type: 'object', properties,
  required: Object.keys(properties).filter(k => !optional.includes(k)), additionalProperties: false });
const link = name => ({ $ref: '#/$defs/' + name });
const flags = { type: 'object', propertyNames: id, additionalProperties: str };
const version = { contractVersion: { const: '2.0-experimental' } };
const identity = { id, ...version };
const receiptIdentity = { attemptId: id, publicationId: id, activityRef: ref, packageDigest: hash };
const snapshotMeta = { ...receiptIdentity, adapterVersion: str, snapshotVersion: str,
  seed: nat, snapshotDigest: hash, snapshotRef: id };
const evidence = obj({ objectiveRef: ref, knowledgeRefs: arr(ref, 1), criterionId: id });
const score = { type: 'number', minimum: 0, maximum: 100 };
const defs = {
  contentNode: obj({ kind: en('campaign', 'arc', 'chapter', 'quest', 'activity', 'knowledge', 'objective', 'source', 'evidence'),
    ref, body: { type: 'object' }, dependencies: arr(obj({ kind: en('campaign', 'arc', 'chapter', 'quest', 'activity',
      'knowledge', 'objective', 'source', 'evidence'), ref })) }),
  learningRun: obj({ ...identity, publicationId: id, arcRef: ref, subjectRef: id, createdAt: str,
    reducerVersion: { const: '1' } }),
  checkpoint: obj(snapshotMeta),
  runtimeSnapshot: obj({ ...identity, ...receiptIdentity, adapterVersion: str, snapshotVersion: str,
    seed: nat, state: { type: 'object' } }),
  claimedReceipt: obj({ ...identity, ...receiptIdentity, status: en('completed', 'abandoned'),
    score, evidence: arr(evidence), actionLogDigest: hash, checkpoint: link('checkpoint') },
    ['score', 'actionLogDigest', 'checkpoint']),
  verifiedResult: obj({ ...identity, receiptId: id, receiptHash: hash, method: en('trusted_replay', 'trusted_evaluator'),
    verifierVersion: str, verificationEvidenceRef: id, recordedAt: str }),
  attempt: obj({ ...identity, sessionId: id, mode: en('classroom', 'adventure'),
    receipt: link('claimedReceipt'), recordedAt: str, runId: id, questRef: ref }, ['runId', 'questRef']),
  reservation: obj({ attemptId: id, sessionId: id, publicationId: id, activityRef: ref,
    packageDigest: hash, adapterVersion: str, seed: nat, mode: en('classroom', 'adventure'),
    runId: id, questRef: ref }, ['runId', 'questRef']),
  event: { oneOf: Object.entries({
    RunStarted: obj({ run: link('learningRun'), entryQuestRef: ref }),
    AttemptOpened: obj({ reservation: link('reservation') }),
    AttemptRecorded: obj({ attempt: link('attempt') }),
    QuestCompleted: obj({ questRef: ref, attemptIds: arr(id, 1) }),
    ChoiceApplied: obj({ questRef: ref, choiceId: id }),
    CheckpointLinked: obj({ checkpoint: link('checkpoint') }),
    RunClosed: obj({ reason: str }),
  }).map(([type, payload]) => obj({ ...version, eventId: id, requestId: id, runId: id, seq: pos,
    reducerVersion: { const: '1' }, recordedAt: str, type: { const: type }, payload })) },
  projection: obj({ ...version, runId: id, publicationId: id, arcRef: ref, lastSeq: pos,
    currentQuestRef: ref, endingId: id, completedQuestRefs: arr(ref), attemptIds: arr(id),
    reservations: arr(link('reservation')), completedAttempts: { type: 'object', propertyNames: id, additionalProperties: ref },
    flags, checkpoint: link('checkpoint'), closed: { type: 'boolean' } },
    ['currentQuestRef', 'endingId', 'checkpoint']),
  review: obj({ ...identity, targetType: en('campaign', 'arc', 'chapter', 'quest', 'activity', 'knowledge', 'objective'),
    targetRef: ref, targetHash: hash, dependencyHash: hash, decision: en('approved', 'rejected', 'changes_requested'),
    reviewerRef: id, recordedAt: str, supersedesId: id }, ['supersedesId']),
  publication: obj({ ...identity, campaignRef: ref, manifestHash: hash, reviewIds: arr(id, 1), recordedAt: str }),
  lifecycle: obj({ ...identity, publicationId: id, type: en('Published', 'Revoked'), reason: str, recordedAt: str }),
  assessment: obj({ ...identity, attemptId: id, objectiveRef: ref, criterionId: id,
    status: en('demonstrated', 'not_demonstrated', 'pending'), reviewerRef: id, recordedAt: str,
    supersedesId: id }, ['supersedesId']),
};
function dependencies(name) {
  const selected = {};
  function visit(n) {
    if (selected[n]) return;
    selected[n] = defs[n];
    function walk(value) {
      if (!value || typeof value !== 'object') return;
      if (value.$ref) visit(value.$ref.slice('#/$defs/'.length));
      for (const child of Object.values(value)) walk(child);
    }
    walk(defs[n]);
  }
  visit(name);
  return selected;
}
export const schemas = Object.fromEntries(Object.keys(defs).map(name => [name, {
  $schema: 'https://json-schema.org/draft/2020-12/schema', title: 'Experimental v2 ' + name,
  $ref: '#/$defs/' + name, $defs: dependencies(name),
}]));
if (process.argv.includes('--write')) {
  for (const [name, schema] of Object.entries(schemas))
    writeFileSync(new URL('./schemas/' + name + '.schema.json', import.meta.url), JSON.stringify(schema, null, 2) + '\n');
}
