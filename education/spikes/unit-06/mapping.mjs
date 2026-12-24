import { createHash } from 'node:crypto';

const text = (value) => typeof value === 'string' && value.trim().length > 0;
const check = (condition, message) => { if (!condition) throw new Error(message); };
const object = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const recordId = /^U6-[A-Z]+[0-9]+$/u;
const ruleId = /^K[1-9][0-9]*$/u;
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;
const statuses = ['textbook_page_reviewed', 'audio_or_transcript_pending', 'external_source_required', 'design_inference'];

// Sorting object keys makes digests independent of JSON property order.
function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (object(value)) return Object.fromEntries(Object.keys(value).sort().map((key) => [key, canonical(value[key])]));
  return value;
}

export function recordDigest(record, source) {
  const { teacherReview, sourceReview, ...content } = record;
  return createHash('sha256').update(JSON.stringify(canonical({ content, source: source ?? null }))).digest('hex');
}

function webUrl(value) {
  try {
    const url = new URL(value);
    return text(value) && ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password;
  } catch { return false; }
}

function validateSource(source) {
  check(object(source) && text(source.id) && slug.test(source.id) && text(source.publisher) && text(source.summary) &&
    (text(source.version) || text(source.date)) && ['public', 'private'].includes(source.scope), 'Invalid source metadata');
  check((source.url === undefined) !== (source.file === undefined), 'Source needs exactly one URL or file');
  if (source.url !== undefined) check(webUrl(source.url), 'Invalid source URL');
  if (source.file !== undefined) {
    check(text(source.file) && source.file.split('/').every((part) => part && part !== '.' && part !== '..' &&
      !/[\\:\0]/u.test(part)), 'Invalid source file path');
    check(source.scope !== 'private' || source.file.split('/')[0].toLowerCase() !== 'game', 'Private file inside game');
  }
}

function allocateIds(records, previous) {
  check(object(previous), 'Invalid ID ledger');
  const entries = Object.entries(previous);
  const used = new Set();
  let highest = 0;
  for (const [id, mapped] of entries) {
    check(recordId.test(id) && typeof mapped === 'string' && ruleId.test(mapped) && !used.has(mapped), 'Invalid or duplicate ledger ID');
    const n = Number(mapped.slice(1));
    check(Number.isSafeInteger(n), 'Unsafe ledger number');
    used.add(mapped);
    highest = Math.max(highest, n);
  }
  const ids = records.map((record) => {
    check(object(record) && typeof record.id === 'string' && recordId.test(record.id), 'Invalid Unit 6 ID');
    return record.id;
  });
  check(new Set(ids).size === ids.length, 'Duplicate Unit 6 ID');
  const ledger = new Map(entries);
  for (const id of [...ids].sort()) {
    if (!ledger.has(id)) {
      check(highest < Number.MAX_SAFE_INTEGER, 'ID ledger exhausted');
      ledger.set(id, 'K' + ++highest);
    }
  }
  return Object.fromEntries([...ledger].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0));
}

function reviewState(record, source) {
  const digest = recordDigest(record, source);
  const sr = record.sourceReview, tr = record.teacherReview;
  const verified = sr?.status === 'verified' && text(sr.reviewer) && sr.digest === digest;
  const approved = tr?.status === 'approved' && text(tr.reviewer) && tr.digest === digest;
  const checks = { digest, sourceVerified: verified, teacherApproved: approved };
  if (tr?.status === 'rejected') return { ...checks, state: 'rejected' };
  if (record.origin === 'design_inference') return { ...checks, state: 'design_only' };
  if (record.evidenceStatus !== 'textbook_page_reviewed' || record.boundary === 'contested') return { ...checks, state: 'evidence_pending' };
  return { ...checks, state: verified && approved ? 'confirmed' : 'review_pending' };
}

// Produces internal drafts and a provenance sidecar, never a game package.
export function mapUnit6({ records, sources, idMap = {} }) {
  check(Array.isArray(records) && Array.isArray(sources), 'Records and sources must be arrays');
  const registry = new Map();
  for (const source of sources) {
    validateSource(source);
    check(!registry.has(source.id), 'Duplicate source ID');
    registry.set(source.id, source);
  }
  const ledger = allocateIds(records, idMap);
  const byId = new Map(records.map((record) => [record.id, record]));
  const rules = [], provenance = [];
  for (const record of [...records].sort((a, b) => Number(ledger[a.id].slice(1)) - Number(ledger[b.id].slice(1)))) {
    check(text(record.statement) && statuses.includes(record.evidenceStatus) &&
      ['textbook_evidence', 'design_inference'].includes(record.origin), 'Invalid record content: ' + record.id);
    check(['pending', 'approved', 'rejected'].includes(record.teacherReview?.status), 'Invalid teacher review: ' + record.id);
    check(['pending', 'verified'].includes(record.sourceReview?.status) ||
      (record.origin === 'design_inference' && record.sourceReview === undefined), 'Invalid source review: ' + record.id);
    const source = registry.get(record.sourceId);
    if (record.origin === 'textbook_evidence') {
      check(source && record.evidenceStatus !== 'design_inference', 'Missing or invalid evidence source: ' + record.id);
      check(!/^U6-L0[234]$/u.test(record.id) || record.evidenceStatus === 'audio_or_transcript_pending',
        'Listening answer evidence is unavailable in this spike: ' + record.id);
      const loc = record.location;
      check(object(loc) && Number.isSafeInteger(loc.printedPage) && loc.printedPage > 0 &&
        Number.isSafeInteger(loc.pdfPage) && loc.pdfPage > 0 && text(loc.section), 'Invalid source location: ' + record.id);
      for (const key of ['paragraph', 'task']) if (loc[key] !== undefined) check(text(loc[key]), 'Invalid location detail: ' + record.id);
    } else {
      check(record.evidenceStatus === 'design_inference' && record.sourceId === undefined, 'Design inference cannot claim a textbook source');
    }
    const refs = record.knowledgeRefs ?? [];
    check(Array.isArray(refs) && refs.every((id) => byId.has(id)), 'Unknown knowledge reference: ' + record.id);
    const review = reviewState(record, source);
    const eligible = record.origin === 'textbook_evidence' && ['confirmed', 'review_pending'].includes(review.state);
    const entry = { id: record.id, ruleId: ledger[record.id], origin: record.origin,
      evidenceStatus: record.evidenceStatus, teacherStatus: record.teacherReview.status,
      sourceStatus: record.sourceReview?.status ?? 'not_applicable', ...review,
      ...(source && { sourceId: source.id, scope: source.scope, location: { ...record.location } }),
      knowledgeRefs: [...refs], hasDraftRule: eligible };
    provenance.push(entry);
    if (!eligible) continue;
    check(['fact', 'skill'].includes(record.kind) && ['deciding', 'fixed', 'background'].includes(record.role) &&
      (record.kind !== 'skill' || record.role === 'deciding') &&
      ['exact', 'simplified'].includes(record.boundary), 'Invalid rule shape: ' + record.id);
    check(record.role !== 'fixed' || text(record.fixedReason), 'Fixed rule needs a reason: ' + record.id);
    check(record.misconception === undefined || typeof record.misconception === 'string', 'Invalid misconception: ' + record.id);
    check(record.kind !== 'skill' || text(record.misconception), 'Skill needs a misconception: ' + record.id);
    check(record.boundary === 'exact' || text(record.boundaryNote), 'Boundary needs a note: ' + record.id);
    const dependencies = record.dependsOn ?? [];
    check(Array.isArray(dependencies) && dependencies.every((id) => byId.has(id) && id !== record.id) &&
      new Set(dependencies).size === dependencies.length, 'Invalid dependencies: ' + record.id);
    const loc = record.location;
    const section = [loc.section, ...(loc.paragraph ? ['paragraph ' + loc.paragraph] : []),
      ...(loc.task ? ['task ' + loc.task] : []), 'printed p. ' + loc.printedPage, 'PDF p. ' + loc.pdfPage].join(' | ');
    rules.push({ id: ledger[record.id], statement: record.statement, kind: record.kind, role: record.role,
      boundary: record.boundary, ...(text(record.boundaryNote) && { boundaryNote: record.boundaryNote }),
      ...(record.role === 'fixed' && { fixedReason: record.fixedReason }),
      misconception: record.misconception ?? '', dependsOn: dependencies.map((id) => ledger[id]),
      sourceId: source.id, section });
  }
  const draftIds = new Set(rules.map(({ id }) => id));
  check(rules.every((rule) => rule.dependsOn.every((id) => draftIds.has(id))), 'Dependency lacks a draft rule');
  const edges = new Map(rules.map((rule) => [rule.id, rule.dependsOn]));
  const visiting = new Set(), done = new Set();
  function visit(id) {
    check(!visiting.has(id), 'Cyclic knowledge dependency: ' + id);
    if (done.has(id)) return;
    visiting.add(id);
    for (const next of edges.get(id)) visit(next);
    visiting.delete(id);
    done.add(id);
  }
  for (const id of draftIds) visit(id);
  return { idMap: ledger, provenance, ruleSources: [...registry.values()].sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
    knowledge: rules.length ? { version: 1, goal: 'Plan a source-grounded heritage activity.',
      player: 'Grade 11 learners', rules } : null };
}

// Conservative projection only. Does not build or publish a game or copy source files.
export function buildPublicDraft(input, selectedIds) {
  const mapped = mapUnit6(input);
  check(Array.isArray(selectedIds) && selectedIds.length && new Set(selectedIds).size === selectedIds.length,
    'Select unique Unit 6 IDs');
  const entries = selectedIds.map((id) => {
    const entry = mapped.provenance.find((row) => row.id === id);
    check(entry?.hasDraftRule && entry.state === 'confirmed' && entry.scope === 'public', 'Rule is not confirmed and public: ' + id);
    return entry;
  });
  const selected = new Set(entries.map(({ ruleId: id }) => id));
  const rules = mapped.knowledge.rules.filter(({ id }) => selected.has(id));
  check(rules.every((rule) => rule.dependsOn.every((id) => selected.has(id))), 'Public selection omits a dependency');
  const sourceIds = new Set(rules.map(({ sourceId }) => sourceId));
  const ruleSources = mapped.ruleSources.filter(({ id }) => sourceIds.has(id)).map((source) => {
    check(source.scope === 'public' && webUrl(source.url) && source.file === undefined, 'Public projection requires a public URL source');
    const url = new URL(source.url);
    check(!url.search && !url.hash, 'Public URL must not contain query or fragment');
    return { id: source.id, publisher: source.publisher, summary: source.summary, scope: 'public', url: source.url,
      ...(source.version !== undefined && { version: source.version }), ...(source.date !== undefined && { date: source.date }) };
  });
  return { knowledge: { ...mapped.knowledge, rules }, ruleSources };
}
