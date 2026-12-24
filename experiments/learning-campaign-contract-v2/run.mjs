import { VERSION, clone, hash, insist, shape } from './contract.mjs';

const sameIdentity = (r, c) => r.attemptId === c.attemptId && r.publicationId === c.publicationId &&
  r.activityRef === c.activityRef && r.packageDigest === c.packageDigest;

function validateReservation(r, ledger) {
  shape('reservation', r);
  insist(r.mode === 'adventure' ? r.runId && r.questRef : !r.runId && !r.questRef, 'reservation mode');
  const activity = ledger.content('activity', r.activityRef, r.publicationId);
  insist(activity.packageDigest === r.packageDigest && activity.adapterVersion === r.adapterVersion, 'build mismatch');
  return activity;
}
function validateReceipt(receipt, r, ledger) {
  shape('claimedReceipt', receipt);
  const a = validateReservation(r, ledger);
  insist(sameIdentity(receipt, r), 'receipt identity mismatch');
  const seen = new Set();
  for (const e of receipt.evidence) {
    const k = e.objectiveRef + ':' + e.criterionId;
    insist(!seen.has(k), 'duplicate evidence'); seen.add(k);
    insist(a.bindings.some(b => b.objectiveRef === e.objectiveRef && b.criterionId === e.criterionId &&
      e.knowledgeRefs.every(ref => b.knowledgeRefs.includes(ref))), 'evidence outside binding');
  }
  if (receipt.checkpoint) validateCheckpoint(receipt.checkpoint, r);
}
function validateCheckpoint(cp, r) {
  shape('checkpoint', cp);
  insist(sameIdentity(cp, r) && cp.adapterVersion === r.adapterVersion && cp.seed === r.seed, 'checkpoint identity mismatch');
}
// Integrity and identity checks do not authenticate client-controlled state.
export function checkSnapshot(snapshot, checkpoint) {
  shape('runtimeSnapshot', snapshot); shape('checkpoint', checkpoint);
  insist(snapshot.id === checkpoint.snapshotRef && sameIdentity(snapshot, checkpoint) &&
    snapshot.adapterVersion === checkpoint.adapterVersion && snapshot.snapshotVersion === checkpoint.snapshotVersion &&
    snapshot.seed === checkpoint.seed && hash(snapshot) === checkpoint.snapshotDigest, 'snapshot metadata mismatch');
  return clone(snapshot.state);
}
function eligible(p, q, ledger) {
  return (q.prerequisites || []).every(c => c.kind === 'quest_completed' ? p.completedQuestRefs.includes(c.ref) :
    c.kind === 'activity_completed' ? Object.values(p.completedAttempts).includes(c.ref) :
      c.kind === 'flag_equals' && p.flags[c.key] === c.value);
}
function getQuest(p, ref, ledger) {
  const q = ledger.content('quest', ref, p.publicationId);
  const chapter = ledger.content('chapter', q.chapterRef, p.publicationId);
  const arc = ledger.content('arc', p.arcRef, p.publicationId);
  insist(chapter.arcRef === p.arcRef && chapter.questRefs.includes(ref) && arc.chapterRefs.includes(q.chapterRef), 'quest outside arc');
  return { ...q, prerequisites: [...chapter.prerequisites, ...q.prerequisites] };
}

// Pure reducer. Events must come from an authoritative append log in production.
export function replay(events, ledger) {
  let p = null;
  const ids = new Set();
  for (const e of events) {
    shape('event', e);
    insist(!ids.has(e.eventId), 'duplicate event ID'); ids.add(e.eventId);
    insist(e.seq === (p?.lastSeq || 0) + 1 && (!p || e.runId === p.runId), 'event sequence or run mismatch');
    const x = e.payload;
    if (e.type === 'RunStarted') {
      insist(!p && x.run.id === e.runId, 'invalid start');
      const arc = ledger.content('arc', x.run.arcRef, x.run.publicationId);
      insist(arc.entryQuestRef === x.entryQuestRef, 'invalid entry');
      p = { contractVersion: VERSION, runId: e.runId, publicationId: x.run.publicationId, arcRef: x.run.arcRef,
        lastSeq: e.seq, currentQuestRef: x.entryQuestRef, completedQuestRefs: [], attemptIds: [],
        reservations: [], completedAttempts: {}, flags: {}, closed: false };
      insist(eligible(p, getQuest(p, p.currentQuestRef, ledger), ledger), 'entry locked');
      continue;
    }
    insist(p && !p.closed, 'run unavailable or closed');
    p = clone(p);
    if (e.type === 'AttemptOpened') {
      const r = x.reservation, q = getQuest(p, p.currentQuestRef, ledger);
      validateReservation(r, ledger);
      insist(r.mode === 'adventure' && r.runId === p.runId && r.sessionId === p.runId &&
        r.publicationId === p.publicationId && r.questRef === p.currentQuestRef &&
        q.activityRefs.includes(r.activityRef) && eligible(p, q, ledger) &&
        !p.reservations.some(v => v.attemptId === r.attemptId), 'invalid attempt reservation');
      p.reservations.push(clone(r));
    } else if (e.type === 'AttemptRecorded') {
      const a = x.attempt, r = p.reservations.find(v => v.attemptId === a.id);
      insist(r && a.mode === 'adventure' && a.runId === p.runId && a.sessionId === r.sessionId &&
        a.questRef === r.questRef && p.currentQuestRef === r.questRef &&
        !p.attemptIds.includes(a.id), 'attempt outside run or quest');
      validateReceipt(a.receipt, r, ledger);
      p.attemptIds.push(a.id);
      if (p.checkpoint?.attemptId === a.id) delete p.checkpoint;
    } else if (e.type === 'QuestCompleted') {
      insist(x.questRef === p.currentQuestRef && !p.completedQuestRefs.includes(x.questRef), 'quest not current');
      const q = getQuest(p, x.questRef, ledger);
      insist(eligible(p, q, ledger) && x.attemptIds.every(id => p.attemptIds.includes(id) &&
        p.reservations.some(r => r.attemptId === id && r.questRef === x.questRef)), 'invalid quest attempts');
      // Successful completion is supplied by recorded attempts, including their status.
      const completed = p.completedAttempts || {};
      insist(q.activityRefs.every(ref => x.attemptIds.some(id => completed[id] === ref)), 'missing completed activity');
      p.completedQuestRefs.push(x.questRef);
    } else if (e.type === 'ChoiceApplied') {
      insist(x.questRef === p.currentQuestRef && p.completedQuestRefs.includes(x.questRef), 'quest not completed');
      const q = getQuest(p, x.questRef, ledger), choice = q.choices.find(c => c.id === x.choiceId);
      insist(choice, 'unknown choice');
      p.flags = { ...p.flags, ...choice.setFlags };
      if (choice.targetType === 'quest') {
        insist(!p.completedQuestRefs.includes(choice.target) && eligible(p, getQuest(p, choice.target, ledger), ledger), 'target locked or revisited');
        p.currentQuestRef = choice.target;
      } else {
        const arc = ledger.content('arc', p.arcRef, p.publicationId);
        insist(choice.targetType === 'ending' && arc.endingIds.includes(choice.target), 'invalid ending');
        delete p.currentQuestRef; p.endingId = choice.target; p.closed = true;
      }
    } else if (e.type === 'CheckpointLinked') {
      const r = p.reservations.find(v => v.attemptId === x.checkpoint.attemptId);
      insist(r && !p.attemptIds.includes(r.attemptId) && r.questRef === p.currentQuestRef, 'checkpoint attempt closed');
      validateCheckpoint(x.checkpoint, r); p.checkpoint = clone(x.checkpoint);
    } else if (e.type === 'RunClosed') p.closed = true;
    // Completion status is reconstructed from the immutable receipt, never from score.
    if (e.type === 'AttemptRecorded' && x.attempt.receipt.status === 'completed') {
      p.completedAttempts = { ...(p.completedAttempts || {}), [x.attempt.id]: x.attempt.receipt.activityRef };
    }
    p.lastSeq = e.seq;
  }
  return p;
}

function publicProjection(p) {
  return p ? clone(shape('projection', p)) : p;
}

export class RunExperiment {
  #ledger; #clock; #runs = new Map(); #attempts = new Map(); #classroom = new Map();
  #verified = new Map(); #assessments = new Map(); #heads = new Map(); #verifier; #revokedPolicy;
  constructor(ledger, { clock = () => new Date().toISOString(), verifier = null, revokedRunPolicy } = {}) {
    this.#ledger = ledger; this.#clock = clock; this.#verifier = verifier; this.#revokedPolicy = revokedRunPolicy;
  }
  #available(pub, existing = false) {
    this.#ledger.publication(pub);
    if (!this.#ledger.isRevoked(pub)) return;
    insist(existing && this.#revokedPolicy === 'allow_pinned', 'publication revoked or policy not supplied');
  }
  #uniqueAttempt(id) {
    insist(!this.#attempts.has(id) && !this.#classroom.has(id) &&
      ![...this.#runs.values()].some(r => r.projection.reservations.some(v => v.attemptId === id)), 'attempt ID conflict');
  }
  execute(runId, requestId, expectedSeq, command) {
    insist(typeof requestId === 'string' && /^[A-Za-z][A-Za-z0-9._-]{0,99}$/.test(requestId), 'request ID');
    insist(Number.isSafeInteger(expectedSeq) && expectedSeq >= 0, 'expected sequence required');
    const old = this.#runs.get(runId), fingerprint = hash({ expectedSeq, command });
    if (old) this.#available(old.projection.publicationId, true);
    if (old?.requests.has(requestId)) {
      const prior = old.requests.get(requestId);
      insist(prior.fingerprint === fingerprint, 'request payload conflict');
      return clone(prior.result);
    }
    insist(expectedSeq === (old?.projection.lastSeq || 0), 'sequence conflict');
    const p = old?.projection;
    let type, payload, newAttempt;
    if (command.type === 'start') {
      insist(!old, 'run exists'); shape('learningRun', command.run);
      insist(command.run.id === runId, 'run identity');
      this.#available(command.run.publicationId);
      const arc = this.#ledger.content('arc', command.run.arcRef, command.run.publicationId);
      type = 'RunStarted'; payload = { run: clone(command.run), entryQuestRef: arc.entryQuestRef };
    } else {
      insist(p, 'unknown run'); this.#available(p.publicationId, true);
      if (command.type === 'openAttempt') {
        const r = clone(command.reservation); this.#uniqueAttempt(r.attemptId);
        type = 'AttemptOpened'; payload = { reservation: r };
      } else if (command.type === 'recordAttempt') {
        const r = p.reservations.find(v => v.attemptId === command.receipt?.attemptId);
        insist(r, 'attempt not reserved');
        newAttempt = { contractVersion: VERSION, id: r.attemptId, sessionId: r.sessionId, mode: 'adventure',
          runId, questRef: r.questRef, receipt: clone(command.receipt), recordedAt: this.#clock() };
        shape('attempt', newAttempt);
        type = 'AttemptRecorded'; payload = { attempt: newAttempt };
      } else if (command.type === 'completeQuest') {
        type = 'QuestCompleted'; payload = { questRef: command.questRef, attemptIds: clone(command.attemptIds) };
      } else if (command.type === 'choose') {
        type = 'ChoiceApplied'; payload = { questRef: command.questRef, choiceId: command.choiceId };
      } else if (command.type === 'checkpoint') {
        type = 'CheckpointLinked'; payload = { checkpoint: clone(command.checkpoint) };
      } else if (command.type === 'close') {
        type = 'RunClosed'; payload = { reason: command.reason };
      } else throw Error('unknown command');
    }
    const seq = expectedSeq + 1;
    const event = { contractVersion: VERSION, eventId: 'ev-' + hash({ runId, seq }).slice(0, 32),
      requestId, runId, seq, reducerVersion: '1', recordedAt: this.#clock(), type, payload };
    const events = [...(old?.events || []), event];
    const projection = replay(events, this.#ledger);
    const result = { eventId: event.eventId, seq, projection: publicProjection(projection) };
    const requests = new Map(old?.requests || []);
    requests.set(requestId, { fingerprint, expectedSeq, command: clone(command), result: clone(result) });
    // Single synchronous replacement is the atomic commit in this single-process model.
    const attempts = new Map(this.#attempts);
    if (newAttempt) {
      insist(!attempts.has(newAttempt.id) && ![...attempts.values()].some(a => a.receipt.id === newAttempt.receipt.id), 'attempt or receipt already recorded');
      attempts.set(newAttempt.id, clone(newAttempt));
    }
    this.#runs.set(runId, { events: clone(events), projection, requests });
    this.#attempts = attempts;
    return clone(result);
  }
  events(id) { insist(this.#runs.has(id), 'unknown run'); return clone(this.#runs.get(id).events); }
  // Trusted storage export/import only. This is not a client receipt or an authenticated backup.
  exportRun(id) {
    const r = this.#runs.get(id); insist(r, 'unknown run');
    return clone({ runId: id, events: r.events, requests: [...r.requests] });
  }
  restoreRun(archive) {
    const { runId, events, requests } = clone(archive);
    insist(!this.#runs.has(runId) && events.length > 0 && events.every(e => e.runId === runId), 'invalid archive run');
    const projection = replay(events, this.#ledger);
    const restored = new Map(requests);
    insist(restored.size === requests.length && restored.size === events.length, 'invalid request history');
    for (let i = 0; i < events.length; i++) {
      const e = events[i], r = restored.get(e.requestId);
      insist(r && r.expectedSeq === i && r.fingerprint === hash({ expectedSeq: i, command: r.command }) &&
        r.result.eventId === e.eventId && r.result.seq === e.seq &&
        hash(r.result.projection) === hash(publicProjection(replay(events.slice(0, i + 1), this.#ledger))),
        'invalid request history');
    }
    const attempts = new Map(this.#attempts);
    for (const r of projection.reservations) this.#uniqueAttempt(r.attemptId);
    for (const e of events.filter(e => e.type === 'AttemptRecorded')) {
      const a = e.payload.attempt;
      insist(![...attempts.values()].some(v => v.receipt.id === a.receipt.id), 'receipt ID conflict');
      attempts.set(a.id, clone(a));
    }
    this.#runs.set(runId, { events, projection, requests: restored }); this.#attempts = attempts;
    return publicProjection(projection);
  }
  projection(id) { insist(this.#runs.has(id), 'unknown run'); return publicProjection(this.#runs.get(id).projection); }
  resume(id) {
    const p = this.projection(id); this.#available(p.publicationId, true);
    insist(p.checkpoint && !p.closed, 'no active checkpoint');
    return { publicationId: p.publicationId, lastSeq: p.lastSeq, checkpoint: clone(p.checkpoint) };
  }
  openClassroom(input) {
    const r = clone(input); validateReservation(r, this.#ledger);
    insist(r.mode === 'classroom', 'classroom only'); this.#available(r.publicationId);
    this.#uniqueAttempt(r.attemptId); this.#classroom.set(r.attemptId, r);
    return clone(r);
  }
  submitClassroom(receipt) {
    const r = this.#classroom.get(receipt?.attemptId);
    insist(r, 'classroom attempt not reserved'); this.#available(r.publicationId, true);
    validateReceipt(receipt, r, this.#ledger);
    const old = this.#attempts.get(r.attemptId);
    if (old) { insist(hash(old.receipt) === hash(receipt), 'attempt payload conflict'); return clone(old); }
    const a = shape('attempt', { contractVersion: VERSION, id: r.attemptId, sessionId: r.sessionId,
      mode: 'classroom', receipt: clone(receipt), recordedAt: this.#clock() });
    insist(![...this.#attempts.values()].some(v => v.receipt.id === receipt.id), 'receipt ID conflict');
    this.#attempts.set(a.id, clone(a)); return clone(a);
  }
  attempt(id) { insist(this.#attempts.has(id), 'unknown attempt'); return clone(this.#attempts.get(id)); }
  verify(attemptId) {
    const a = this.attempt(attemptId);
    insist(typeof this.#verifier === 'function', 'trusted verifier unavailable');
    const result = this.#verifier(clone(a));
    insist(result && result.receiptHash === hash(a.receipt) &&
      ['trusted_replay', 'trusted_evaluator'].includes(result.method), 'verification failed');
    const record = shape('verifiedResult', { contractVersion: VERSION, id: 'verified-' + hash(a.receipt.id).slice(0, 24),
      receiptId: a.receipt.id, receiptHash: hash(a.receipt), method: result.method,
      verifierVersion: result.verifierVersion, verificationEvidenceRef: result.evidenceRef, recordedAt: this.#clock() });
    const previous = this.#verified.get(record.id);
    if (previous) return clone(previous);
    this.#verified.set(record.id, clone(record)); return clone(record);
  }
  assess(input) {
    const a = clone(shape('assessment', input)), attempt = this.attempt(a.attemptId);
    insist(attempt.receipt.evidence.some(e => e.objectiveRef === a.objectiveRef && e.criterionId === a.criterionId), 'assessment criterion missing');
    const scope = a.attemptId + ':' + a.objectiveRef + ':' + a.criterionId;
    insist(!this.#assessments.has(a.id) && this.#heads.get(scope) === a.supersedesId, 'assessment head conflict');
    this.#assessments.set(a.id, a); this.#heads.set(scope, a.id); return clone(a);
  }
  assessment(id) { insist(this.#assessments.has(id), 'unknown assessment'); return clone(this.#assessments.get(id)); }
}
