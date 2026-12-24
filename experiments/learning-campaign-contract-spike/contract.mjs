import { createHash } from 'node:crypto';

export const canonical = x => Array.isArray(x) ? '[' + x.map(canonical).join(',') + ']' :
  x !== null && typeof x === 'object' ? '{' + Object.keys(x).sort().map(k =>
    JSON.stringify(k) + ':' + canonical(x[k])).join(',') + '}' : JSON.stringify(x);
export const digest = x => createHash('sha256').update(canonical(x)).digest('hex');
export const refOf = x => x.id + '@r' + x.revision;
export const copy = x => JSON.parse(JSON.stringify(x));
export function requireThat(ok, message) { if (!ok) throw Error(message); }
const index = (rows, key) => {
  const result = new Map();
  for (const row of rows) {
    const id = key(row);
    requireThat(!result.has(id), 'duplicate ' + id);
    result.set(id, row);
  }
  return result;
};

export function validateBundle(bundle, validateShape) {
  const errors = validateShape(bundle);
  requireThat(!errors.length, 'schema: ' + errors.slice(0, 5).join('; '));
  const groups = { campaign: [bundle.campaign], source: bundle.sources, evidence: bundle.evidence,
    knowledge: bundle.knowledge, objective: bundle.objectives, activity: bundle.activities,
    arc: bundle.storyArcs, chapter: bundle.chapters, quest: bundle.quests };
  const maps = Object.fromEntries(Object.entries(groups).map(([k, rows]) => [k, index(rows, refOf)]));
  const get = (type, ref) => {
    const row = maps[type]?.get(ref);
    requireThat(row, 'missing ' + type + ' ' + ref);
    return row;
  };
  const c = bundle.campaign, campaignRef = refOf(c);
  const member = (refs, ref, label) => requireThat(refs.includes(ref), 'outside ' + label + ': ' + ref);
  for (const [type, refs] of [['knowledge', c.knowledgeRefs], ['objective', c.objectiveRefs],
    ['activity', c.activityRefs], ['arc', c.arcRefs]]) for (const ref of refs) get(type, ref);
  for (const e of bundle.evidence) get('source', e.sourceRef);
  for (const k of bundle.knowledge) {
    requireThat(k.origin !== 'textbook_evidence' || k.evidenceRefs.length, 'missing evidence ' + k.id);
    for (const r of k.evidenceRefs) get('evidence', r);
  }
  for (const o of bundle.objectives) for (const r of o.knowledgeRefs) {
    get('knowledge', r); member(c.knowledgeRefs, r, 'campaign knowledge');
  }
  for (const a of bundle.activities) {
    member(c.activityRefs, refOf(a), 'campaign activities');
    for (const r of a.objectiveRefs) { get('objective', r); member(c.objectiveRefs, r, 'campaign objectives'); }
    for (const r of a.knowledgeRefs) { get('knowledge', r); member(c.knowledgeRefs, r, 'campaign knowledge'); }
    for (const b of a.bindings) {
      member(a.objectiveRefs, b.objectiveRef, 'activity objectives');
      const o = get('objective', b.objectiveRef);
      for (const r of b.knowledgeRefs) {
        member(a.knowledgeRefs, r, 'activity knowledge'); member(o.knowledgeRefs, r, 'objective knowledge');
      }
    }
  }
  const condition = p => {
    if (p.kind === 'quest_completed') get('quest', p.ref);
    if (p.kind === 'activity_completed') member(c.activityRefs, p.ref, 'campaign activities');
  };
  const usedChapters = new Set(), usedQuests = new Set();
  for (const ar of c.arcRefs) {
    const arc = get('arc', ar), quests = new Set();
    for (const chr of arc.chapterRefs) {
      const ch = get('chapter', chr);
      requireThat(ch.arcRef === ar && !usedChapters.has(chr), 'chapter parent ' + chr);
      usedChapters.add(chr); ch.prerequisites.forEach(condition);
      for (const qr of ch.questRefs) {
        const q = get('quest', qr);
        requireThat(q.chapterRef === chr && !usedQuests.has(qr), 'quest parent ' + qr);
        usedQuests.add(qr); quests.add(qr);
      }
    }
    requireThat(quests.has(arc.entryQuestRef), 'arc entry outside arc');
    for (const qr of quests) {
      const q = get('quest', qr);
      q.prerequisites.forEach(condition);
      for (const p of q.prerequisites) if (p.kind === 'quest_completed') member([...quests], p.ref, 'arc quests');
      for (const r of q.activityRefs) member(c.activityRefs, r, 'campaign activities');
      index(q.choices, x => x.id);
      for (const choice of q.choices) requireThat(
        choice.targetType === 'quest' ? quests.has(choice.target) : arc.endingIds.includes(choice.target),
        'invalid choice target ' + choice.target);
    }
    for (const chr of arc.chapterRefs) for (const p of get('chapter', chr).prerequisites)
      if (p.kind === 'quest_completed') member([...quests], p.ref, 'arc quests');
    const visiting = new Set(), done = new Set();
    function visit(r) {
      if (done.has(r)) return;
      requireThat(!visiting.has(r), 'prerequisite cycle');
      visiting.add(r);
      for (const p of get('quest', r).prerequisites) if (p.kind === 'quest_completed') visit(p.ref);
      visiting.delete(r); done.add(r);
    }
    for (const r of quests) visit(r);
    // Bounded exploration assumes each visited quest can be completed successfully.
    const seen = new Set(), reachable = new Set(), endings = new Set();
    const queue = [{ quest: arc.entryQuestRef, completed: [], activities: [], flags: {} }];
    while (queue.length) {
      const s = queue.shift(), key = canonical(s);
      if (seen.has(key)) continue;
      requireThat(seen.size < 10000, 'graph exploration limit');
      seen.add(key);
      const q = get('quest', s.quest), ch = get('chapter', q.chapterRef);
      const ok = p => p.kind === 'quest_completed' ? s.completed.includes(p.ref) :
        p.kind === 'activity_completed' ? s.activities.includes(p.ref) : s.flags[p.key] === p.value;
      if (![...ch.prerequisites, ...q.prerequisites].every(ok)) continue;
      reachable.add(s.quest);
      const completed = [...new Set([...s.completed, s.quest])].sort();
      const activities = [...new Set([...s.activities, ...q.activityRefs])].sort();
      for (const choice of q.choices) {
        if (choice.targetType === 'ending') endings.add(choice.target);
        else queue.push({ quest: choice.target, completed, activities, flags: { ...s.flags, ...choice.setFlags } });
      }
    }
    requireThat(reachable.size === quests.size && endings.size === arc.endingIds.length, 'unreachable quest or ending');
  }
  requireThat(usedChapters.size === bundle.chapters.length && usedQuests.size === bundle.quests.length, 'orphan chapter or quest');
  const reviews = index(bundle.reviews, r => r.id);
  for (const r of reviews.values()) {
    requireThat(digest(get(r.targetType, r.targetRef)) === r.targetHash, 'review hash mismatch');
    requireThat(Number.isFinite(Date.parse(r.recordedAt)), 'invalid review time');
  }
  const publications = index(bundle.publications, p => p.id);
  for (const p of publications.values()) {
    requireThat(p.campaignRef === campaignRef, 'publication campaign mismatch');
    const approved = p.reviewIds.map(id => { requireThat(reviews.has(id), 'missing review'); return reviews.get(id); });
    requireThat(approved.every(r => r.decision === 'approved'), 'publication contains non-approved review');
    index(approved, r => r.targetType + ':' + r.targetRef);
    for (const [type, rows] of Object.entries(groups)) if (!['source', 'evidence'].includes(type))
      for (const row of rows) requireThat(approved.some(r => r.targetType === type &&
        r.targetRef === refOf(row) && r.decision === 'approved'), 'missing approval ' + type + ' ' + refOf(row));
    for (const k of bundle.knowledge) {
      requireThat(k.reviewState === 'approved', 'knowledge not approved');
      if (k.origin === 'textbook_evidence') for (const r of k.evidenceRefs)
        requireThat(get('evidence', r).verification !== 'unverified', 'unverified textbook evidence');
    }
    requireThat(p.manifestHash === manifestHash(c, get), 'manifest hash mismatch');
  }
  const attempts = index(bundle.attempts, a => a.id), progress = index(bundle.progress, p => p.id);
  for (const a of attempts.values()) {
    requireThat(publications.has(a.publicationId), 'missing attempt publication');
    member(c.activityRefs, a.activityRef, 'campaign activities');
    const act = get('activity', a.activityRef), p = progress.get(a.progressId);
    requireThat(p && p.publicationId === a.publicationId && p.mode === a.mode && p.attemptIds.includes(a.id), 'attempt progress mismatch');
    if (a.mode === 'adventure') requireThat(a.runId === p.id &&
      get('quest', a.questRef).activityRefs.includes(a.activityRef), 'attempt quest mismatch');
    for (const e of a.evidence) {
      requireThat(act.objectiveRefs.includes(e.objectiveRef) && e.knowledgeRefs.every(r => act.knowledgeRefs.includes(r)) &&
        act.bindings.some(b => b.criterionId === e.criterionId && b.objectiveRef === e.objectiveRef &&
          e.knowledgeRefs.every(r => b.knowledgeRefs.includes(r))), 'invalid learning evidence');
    }
    requireThat(Number.isFinite(Date.parse(a.recordedAt)), 'invalid attempt time');
  }
  for (const p of progress.values()) {
    requireThat(publications.has(p.publicationId), 'missing progress publication');
    for (const r of p.completedQuestRefs) get('quest', r);
    for (const id of p.attemptIds) requireThat(attempts.get(id)?.progressId === p.id, 'missing progress attempt');
    if (p.mode === 'classroom') requireThat(!p.completedQuestRefs.length && !Object.keys(p.flags).length, 'classroom has story state');
  }
  const assessments = index(bundle.assessments, a => a.id), superseded = new Set();
  for (const a of assessments.values()) {
    requireThat(attempts.get(a.attemptId)?.evidence.some(e => e.objectiveRef === a.objectiveRef &&
      e.criterionId === a.criterionId), 'assessment evidence missing');
    const seen = new Set([a.id]); let current = a;
    while (current.supersedesId) {
      const prev = assessments.get(current.supersedesId);
      requireThat(prev && !seen.has(prev.id) && prev.attemptId === a.attemptId &&
        prev.objectiveRef === a.objectiveRef && prev.criterionId === a.criterionId, 'invalid assessment chain');
      seen.add(prev.id); current = prev;
    }
    if (a.supersedesId) { requireThat(!superseded.has(a.supersedesId), 'assessment fork'); superseded.add(a.supersedesId); }
  }
  return { get, campaignRef, groups };
}

export function manifestHash(c, get) {
  return digest({ campaignRef: refOf(c), activityPackages: [...c.activityRefs].sort()
    .map(r => ({ activityRef: r, packageDigest: get('activity', r).packageDigest })) });
}
