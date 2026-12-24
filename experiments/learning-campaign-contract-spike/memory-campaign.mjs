import { canonical, copy, digest, refOf, requireThat, validateBundle } from './contract.mjs';

const validId = id => typeof id === 'string' && /^[A-Za-z][A-Za-z0-9._-]{0,99}$/.test(id);

// In-memory experiment only. The caller supplies a synthetic learner identity.
export class MemoryCampaign {
  #validate; #clock; #publications = new Map(); #content = new Map(); #sessions = new Map();
  #attempts = new Map(); #reservations = new Map(); #checkpoints = new Map(); #choices = new Map(); #assessments = new Map();
  constructor(validateShape, clock = () => new Date().toISOString()) {
    this.#validate = validateShape; this.#clock = clock;
  }
  register(input) {
    const bundle = copy(input), graph = validateBundle(bundle, this.#validate);
    const pending = [];
    for (const [type, rows] of Object.entries(graph.groups)) for (const row of rows) {
      const key = type + ':' + refOf(row), hash = digest(row);
      requireThat(!this.#content.has(key) || this.#content.get(key) === hash, 'immutable content conflict ' + key);
      pending.push([key, hash]);
    }
    for (const p of bundle.publications) {
      const old = this.#publications.get(p.id);
      requireThat(!old || canonical(old.bundle) === canonical(bundle), 'immutable publication conflict');
    }
    for (const [k, v] of pending) this.#content.set(k, v);
    for (const p of bundle.publications) this.#publications.set(p.id, { bundle, graph });
  }
  #publication(id) {
    const p = this.#publications.get(id);
    requireThat(p, 'publication unavailable');
    return p;
  }
  #session(id, learnerId, revision) {
    const s = this.#sessions.get(id);
    requireThat(s && s.learnerId === learnerId, 'session owner mismatch');
    if (revision !== undefined) requireThat(s.progress.revision === revision, 'progress revision conflict');
    return s;
  }
  #writeSession(id, learnerId, revision) {
    requireThat(Number.isSafeInteger(revision) && revision > 0, 'progress revision required');
    return this.#session(id, learnerId, revision);
  }
  #eligible(q, s, graph) {
    const ch = graph.get('chapter', q.chapterRef);
    const completed = s.progress.attemptIds.map(id => this.#attempts.get(id)?.attempt)
      .filter(a => a?.status === 'completed' && a.mode === 'adventure');
    return [...ch.prerequisites, ...q.prerequisites].every(p => p.kind === 'quest_completed' ?
      s.progress.completedQuestRefs.includes(p.ref) : p.kind === 'activity_completed' ?
        completed.some(a => a.activityRef === p.ref) : s.progress.flags[p.key] === p.value);
  }
  open({ learnerId, progressId, publicationId, mode, arcRef }) {
    requireThat(validId(learnerId) && validId(progressId) && !this.#sessions.has(progressId), 'invalid or duplicate session');
    requireThat(mode === 'classroom' || mode === 'adventure', 'invalid mode');
    const { bundle, graph } = this.#publication(publicationId);
    let cursor = null;
    if (mode === 'adventure') {
      requireThat(bundle.campaign.arcRefs.includes(arcRef), 'arc unavailable');
      cursor = graph.get('arc', arcRef).entryQuestRef;
    } else requireThat(arcRef === undefined, 'classroom cannot require arc');
    const progress = { id: progressId, publicationId, mode, revision: 1,
      completedQuestRefs: [], flags: {}, attemptIds: [] };
    const s = { learnerId, progress, cursor, ending: null };
    if (cursor) requireThat(this.#eligible(graph.get('quest', cursor), s, graph), 'entry locked');
    this.#sessions.set(progressId, s);
    return copy(progress);
  }
  progress(progressId, learnerId) { return copy(this.#session(progressId, learnerId).progress); }
  position(progressId, learnerId) {
    const s = this.#session(progressId, learnerId);
    return copy({ cursor: s.cursor, ending: s.ending });
  }
  begin({ progressId, learnerId, attemptId, activityRef, questRef, revision }) {
    const s = this.#writeSession(progressId, learnerId, revision), { bundle, graph } = this.#publication(s.progress.publicationId);
    requireThat(validId(attemptId) && !this.#reservations.has(attemptId), 'attempt ID already reserved or invalid');
    requireThat(bundle.campaign.activityRefs.includes(activityRef), 'activity unavailable');
    if (s.progress.mode === 'adventure') {
      requireThat(questRef && s.cursor === questRef, 'quest not current');
      const q = graph.get('quest', questRef);
      requireThat(q.activityRefs.includes(activityRef) && this.#eligible(q, s, graph), 'quest locked or activity outside quest');
    } else requireThat(questRef === undefined, 'classroom cannot require quest');
    const activity = graph.get('activity', activityRef);
    this.#reservations.set(attemptId, { progressId, learnerId, activityRef, questRef, packageDigest: activity.packageDigest });
    return copy(activity);
  }
  submit({ learnerId, receipt, revision }) {
    const r = this.#reservations.get(receipt.attemptId);
    requireThat(r && r.learnerId === learnerId, 'attempt owner mismatch');
    const previous = this.#attempts.get(receipt.attemptId);
    if (previous) {
      requireThat(previous.receiptHash === digest(receipt), 'duplicate attempt with different payload');
      return copy(previous.attempt);
    }
    const s = this.#writeSession(r.progressId, learnerId, revision), p = s.progress;
    const { graph } = this.#publication(p.publicationId), a = graph.get('activity', r.activityRef);
    requireThat(receipt.activityRef === r.activityRef && receipt.packageDigest === r.packageDigest &&
      ['completed', 'abandoned'].includes(receipt.status), 'receipt identity or status');
    requireThat(receipt.score === undefined || (Number.isFinite(receipt.score) && receipt.score >= 0 && receipt.score <= 100), 'invalid score');
    requireThat(Array.isArray(receipt.evidence), 'invalid evidence');
    // This spike has no trusted automatic grader. Only a teacher assessment
    // can resolve pending evidence; a browser receipt cannot assert mastery.
    for (const e of receipt.evidence) requireThat(e.status === 'pending' &&
      a.bindings.some(b => b.criterionId === e.criterionId && b.objectiveRef === e.objectiveRef &&
        Array.isArray(e.knowledgeRefs) && e.knowledgeRefs.length && e.knowledgeRefs.every(k => b.knowledgeRefs.includes(k))), 'invalid evidence binding');
    if (p.mode === 'adventure') requireThat(s.cursor === r.questRef, 'quest changed');
    const attempt = { id: receipt.attemptId, progressId: p.id, publicationId: p.publicationId,
      activityRef: r.activityRef, mode: p.mode, status: receipt.status, evidence: copy(receipt.evidence), recordedAt: this.#clock() };
    if (receipt.score !== undefined) attempt.score = receipt.score;
    if (p.mode === 'adventure') { attempt.runId = p.id; attempt.questRef = r.questRef; }
    this.#attempts.set(attempt.id, { attempt: copy(attempt), receiptHash: digest(receipt) });
    p.attemptIds.push(attempt.id);
    if (p.mode === 'adventure' && attempt.status === 'completed') {
      const q = graph.get('quest', r.questRef);
      const completed = p.attemptIds.map(id => this.#attempts.get(id).attempt)
        .filter(x => x.questRef === r.questRef && x.status === 'completed').map(x => x.activityRef);
      if (q.activityRefs.every(ref => completed.includes(ref)) && !p.completedQuestRefs.includes(r.questRef))
        p.completedQuestRefs.push(r.questRef);
    }
    if (p.checkpoint?.attemptId === attempt.id) { delete p.checkpoint; this.#checkpoints.delete(attempt.id); }
    p.revision++;
    return copy(attempt);
  }
  attempt(id, learnerId) {
    const r = this.#reservations.get(id);
    requireThat(r && r.learnerId === learnerId && this.#attempts.has(id), 'attempt unavailable');
    return copy(this.#attempts.get(id).attempt);
  }
  // The caller represents a trusted teacher in this experiment. No authentication
  // or authorization service is implemented here.
  assess({ id, attemptId, objectiveRef, criterionId, status, reviewerId, supersedesId }) {
    requireThat(validId(id) && validId(reviewerId) && !this.#assessments.has(id), 'invalid assessment identity');
    const a = this.#attempts.get(attemptId)?.attempt;
    requireThat(a?.evidence.some(e => e.objectiveRef === objectiveRef && e.criterionId === criterionId),
      'assessment evidence missing');
    requireThat(['demonstrated', 'not_demonstrated'].includes(status), 'invalid assessment status');
    const prior = [...this.#assessments.values()].filter(x => x.attemptId === attemptId &&
      x.objectiveRef === objectiveRef && x.criterionId === criterionId);
    const superseded = new Set(prior.map(x => x.supersedesId).filter(Boolean));
    const heads = prior.filter(x => !superseded.has(x.id));
    requireThat(heads.length ? heads.length === 1 && heads[0].id === supersedesId : supersedesId === undefined,
      'assessment revision conflict');
    const record = { id, attemptId, objectiveRef, criterionId, status, reviewerId, recordedAt: this.#clock(),
      ...(supersedesId === undefined ? {} : { supersedesId }) };
    this.#assessments.set(id, copy(record));
    return copy(record);
  }
  choose({ progressId, learnerId, eventId, choiceId, revision }) {
    requireThat(validId(eventId), 'invalid event ID');
    const payload = { progressId, learnerId, choiceId }, old = this.#choices.get(eventId);
    if (old) {
      requireThat(old.hash === digest(payload), 'choice event conflict');
      return copy(old.position);
    }
    const s = this.#writeSession(progressId, learnerId, revision), p = s.progress;
    requireThat(p.mode === 'adventure' && s.cursor && p.completedQuestRefs.includes(s.cursor), 'quest not complete');
    const { graph } = this.#publication(p.publicationId), q = graph.get('quest', s.cursor);
    const choice = q.choices.find(c => c.id === choiceId);
    requireThat(choice, 'unknown choice');
    const flags = { ...p.flags, ...choice.setFlags };
    if (choice.targetType === 'quest') {
      const next = graph.get('quest', choice.target);
      requireThat(this.#eligible(next, { ...s, progress: { ...p, flags } }, graph), 'target locked');
    }
    p.flags = flags; s.cursor = choice.targetType === 'quest' ? choice.target : null;
    s.ending = choice.targetType === 'ending' ? choice.target : null; p.revision++;
    const position = { cursor: s.cursor, ending: s.ending };
    this.#choices.set(eventId, { hash: digest(payload), position: copy(position) });
    return copy(position);
  }
  saveCheckpoint({ progressId, learnerId, revision, snapshot }) {
    const s = this.#writeSession(progressId, learnerId, revision), r = this.#reservations.get(snapshot.attemptId);
    requireThat(r && r.progressId === progressId && !this.#attempts.has(snapshot.attemptId) &&
      r.activityRef === snapshot.activityRef && r.packageDigest === snapshot.packageDigest, 'checkpoint identity');
    requireThat(!s.progress.checkpoint || s.progress.checkpoint.attemptId === snapshot.attemptId, 'another checkpoint is active');
    this.#checkpoints.set(snapshot.attemptId, copy(snapshot));
    s.progress.checkpoint = { attemptId: snapshot.attemptId, activityRef: snapshot.activityRef, seed: snapshot.seed,
      snapshotVersion: snapshot.snapshotVersion, snapshotDigest: digest(snapshot) };
    s.progress.revision++;
  }
  resume(progressId, learnerId) {
    const p = this.#session(progressId, learnerId).progress, cp = p.checkpoint;
    requireThat(cp && this.#checkpoints.has(cp.attemptId), 'checkpoint unavailable');
    const snapshot = this.#checkpoints.get(cp.attemptId);
    requireThat(digest(snapshot) === cp.snapshotDigest, 'checkpoint digest mismatch');
    return copy(snapshot);
  }
}
