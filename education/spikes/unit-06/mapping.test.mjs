import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { buildPublicDraft, mapUnit6, recordDigest } from './mapping.mjs';

const fixture = JSON.parse(await readFile(new URL('./fixture.json', import.meta.url), 'utf8'));
const fresh = () => structuredClone(fixture);
const row = (input, id) => input.records.find((record) => record.id === id);
const attest = (input, id) => {
  const record = row(input, id);
  const digest = recordDigest(record, input.sources.find((source) => source.id === record.sourceId));
  record.sourceReview = { status: 'verified', reviewer: 'Synthetic source reviewer', digest };
  record.teacherReview = { status: 'approved', reviewer: 'Synthetic teacher', digest };
};

test('mapping is deterministic under input reordering', () => {
  const input = fresh(), reversed = fresh();
  reversed.records.reverse();
  reversed.sources.reverse();
  assert.deepEqual(mapUnit6(input), mapUnit6(reversed));
});

test('persisted ledger preserves IDs across additions and removals', () => {
  const input = fresh(), first = mapUnit6(input);
  input.idMap = first.idMap;
  input.records = input.records.filter(({ id }) => id !== 'U6-K01');
  row(input, 'U6-D01').knowledgeRefs = [];
  input.records.push({ ...structuredClone(row(input, 'U6-R01')), id: 'U6-A01' });
  const next = mapUnit6(input);
  for (const [id, mapped] of Object.entries(first.idMap)) assert.equal(next.idMap[id], mapped);
  assert.ok(Number(next.idMap['U6-A01'].slice(1)) > Math.max(...Object.values(first.idMap).map((id) => Number(id.slice(1)))));
});

test('preserves source identity, both pages and detailed location', () => {
  const mapped = mapUnit6(fresh());
  const entry = mapped.provenance.find(({ id }) => id === 'U6-R01');
  const rule = mapped.knowledge.rules.find(({ id }) => id === entry.ruleId);
  assert.equal(entry.sourceId, 'synthetic-private');
  assert.deepEqual(entry.location, { printedPage: 13, pdfPage: 15, section: 'Activity', task: '2' });
  assert.equal(rule.section, 'Activity | task 2 | printed p. 13 | PDF p. 15');
  assert.equal(rule.sourceId, entry.sourceId);
  assert.ok(mapped.ruleSources.some(({ id }) => id === rule.sourceId));
});

test('drafts are not confirmation and no quotes or listening answers are generated', () => {
  const mapped = mapUnit6(fresh());
  assert.equal(mapped.provenance.find(({ id }) => id === 'U6-K01').state, 'review_pending');
  for (const id of ['U6-L03', 'U6-CL01', 'U6-D01']) {
    const entry = mapped.provenance.find((item) => item.id === id);
    assert.equal(entry.hasDraftRule, false);
    assert.ok(!mapped.knowledge.rules.some((rule) => rule.id === entry.ruleId));
  }
  assert.ok(!JSON.stringify(mapped).includes('"quote"'));
  assert.ok(!JSON.stringify(mapped).includes('"transcript"'));
});

test('design inference stays separate even when its teacher status is approved', () => {
  const input = fresh();
  row(input, 'U6-D01').teacherReview = { status: 'approved', reviewer: 'Teacher', digest: 'anything' };
  const entry = mapUnit6(input).provenance.find(({ id }) => id === 'U6-D01');
  assert.equal(entry.state, 'design_only');
  assert.equal(entry.hasDraftRule, false);
  assert.deepEqual(entry.knowledgeRefs, ['U6-K01']);
});

test('confirmation requires both current source and teacher attestations', () => {
  const input = fresh();
  attest(input, 'U6-K01');
  const entry = () => mapUnit6(input).provenance.find(({ id }) => id === 'U6-K01');
  assert.equal(entry().state, 'confirmed');
  row(input, 'U6-K01').statement += ' Changed.';
  assert.equal(entry().state, 'review_pending');
  assert.equal(entry().teacherApproved, false);
  assert.equal(entry().sourceVerified, false);
  attest(input, 'U6-K01');
  input.sources[0].version = 'fixture-2';
  assert.equal(entry().state, 'review_pending');
});

test('pending audio and external evidence remain blocked even with attestations', () => {
  const input = fresh();
  for (const id of ['U6-L03', 'U6-CL01']) {
    attest(input, id);
    const entry = mapUnit6(input).provenance.find((item) => item.id === id);
    assert.equal(entry.state, 'evidence_pending');
    assert.equal(entry.hasDraftRule, false);
    assert.throws(() => buildPublicDraft(input, [id]), /not confirmed and public/);
  }
});

test('cannot relabel the known missing listening answers as reviewed', () => {
  const input = fresh();
  row(input, 'U6-L03').evidenceStatus = 'textbook_page_reviewed';
  attest(input, 'U6-L03');
  assert.throws(() => mapUnit6(input), /Listening answer evidence is unavailable/);
});

test('rejection blocks a draft even if source was verified', () => {
  const input = fresh();
  attest(input, 'U6-K01');
  row(input, 'U6-K01').teacherReview.status = 'rejected';
  assert.equal(mapUnit6(input).provenance.find(({ id }) => id === 'U6-K01').hasDraftRule, false);
});

test('public projection requires explicit confirmation and excludes private sources', () => {
  const input = fresh();
  assert.throws(() => buildPublicDraft(input, ['U6-K01']), /not confirmed and public/);
  attest(input, 'U6-K01');
  attest(input, 'U6-R01');
  assert.throws(() => buildPublicDraft(input, ['U6-R01']), /not confirmed and public/);
  const result = buildPublicDraft(input, ['U6-K01']);
  assert.equal(result.knowledge.rules.length, 1);
  assert.deepEqual(result.ruleSources.map(({ id }) => id), ['synthetic-public']);
  assert.ok(!JSON.stringify(result).includes('synthetic-private'));
  assert.ok(!JSON.stringify(result).includes('Synthetic teacher'));
});

test('public projection rejects local files and URL credentials or query data', () => {
  const input = fresh();
  input.sources[0].url += '?token=example';
  attest(input, 'U6-K01');
  assert.throws(() => buildPublicDraft(input, ['U6-K01']), /query or fragment/);
  delete input.sources[0].url;
  input.sources[0].file = 'design/sources/public.txt';
  attest(input, 'U6-K01');
  assert.throws(() => buildPublicDraft(input, ['U6-K01']), /public URL/);
  delete input.sources[0].file;
  input.sources[0].url = 'https://user:secret@example.org/';
  assert.throws(() => mapUnit6(input), /Invalid source URL/);
});

test('rejects duplicate IDs, ledger collisions and missing sources', () => {
  const input = fresh();
  input.records.push(structuredClone(input.records[0]));
  assert.throws(() => mapUnit6(input), /Duplicate Unit 6 ID/);
  const ledger = fresh();
  ledger.idMap = { 'U6-K01': 'K1', 'U6-R01': 'K1' };
  assert.throws(() => mapUnit6(ledger), /duplicate ledger ID/);
  const missing = fresh();
  row(missing, 'U6-K01').sourceId = 'missing';
  assert.throws(() => mapUnit6(missing), /invalid evidence source/);
});

test('rejects unsafe source paths and missing page locations', () => {
  const input = fresh();
  input.sources[1].file = 'Game/private.txt';
  assert.throws(() => mapUnit6(input), /Private file inside game/);
  input.sources[1].file = '../private.txt';
  assert.throws(() => mapUnit6(input), /Invalid source file path/);
  const missing = fresh();
  delete row(missing, 'U6-K01').location.pdfPage;
  assert.throws(() => mapUnit6(missing), /Invalid source location/);
});

test('rejects dangling dependencies and incomplete public selections', () => {
  const input = fresh();
  row(input, 'U6-K01').dependsOn = ['U6-L03'];
  assert.throws(() => mapUnit6(input), /Dependency lacks a draft rule/);
  row(input, 'U6-K01').dependsOn = ['U6-R01'];
  attest(input, 'U6-K01');
  attest(input, 'U6-R01');
  assert.throws(() => buildPublicDraft(input, ['U6-K01']), /omits a dependency/);
  assert.throws(() => buildPublicDraft(input, ['U6-K01', 'U6-R01']), /not confirmed and public/);
});

test('rejects cyclic knowledge dependencies', () => {
  const input = fresh();
  row(input, 'U6-K01').dependsOn = ['U6-R01'];
  row(input, 'U6-R01').dependsOn = ['U6-K01'];
  assert.throws(() => mapUnit6(input), /Cyclic knowledge dependency/);
});

test('validates skill shape without inventing misconceptions', () => {
  const input = fresh(), record = row(input, 'U6-K01');
  record.kind = 'skill';
  record.role = 'deciding';
  assert.throws(() => mapUnit6(input), /Skill needs a misconception/);
  record.misconception = 'Hypothesised fixture misconception';
  const rule = mapUnit6(input).knowledge.rules.find(({ id }) => id === mapUnit6(input).idMap[record.id]);
  assert.equal(rule.kind, 'skill');
  assert.deepEqual(rule.dependsOn, []);
});
