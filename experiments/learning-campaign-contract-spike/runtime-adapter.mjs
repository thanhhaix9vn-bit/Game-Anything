import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { copy, digest, requireThat } from './contract.mjs';

// Load the actual upstream kernel without a DOM. The rules supplied to it
// below are synthetic test rules, not G1–G3 or a production game package.
export function loadKernel() {
  const source = readFileSync(new URL('../../modes/guided/templates/_shared/ga-kernel.js', import.meta.url), 'utf8');
  const context = { window: {} };
  runInNewContext(source, context, { filename: 'ga-kernel.js' });
  return context.window.GAKernel;
}

export function createAdapter(kernel, activity, attemptId, seed) {
  requireThat(Number.isSafeInteger(seed) && seed > 0 && seed <= 0xffffffff, 'invalid seed');
  const pinned = copy(activity);
  const rules = {
    init: () => ({ observed: false, submitted: false }),
    actions: s => [...(s.observed ? [] : [{ id: 'observe' }]), { id: 'submit' }, { id: 'wait', idle: true }],
    status: s => s.submitted ? 'won' : 'playing',
    apply: (s, a) => { if (a.id === 'observe') s.observed = true; if (a.id === 'submit') s.submitted = true; },
    progress: s => s.submitted ? 1 : 0,
    tags: (_s, a) => a.id === 'observe' ? ['observe:follow'] : [],
    phase: s => s.submitted ? 'done' : 'observe',
  };
  const api = kernel(rules).api;
  api.reset(seed);
  let tags = [];
  const activityRef = pinned.id + '@r' + pinned.revision;
  const identity = { attemptId, activityRef, packageDigest: pinned.packageDigest, snapshotVersion: 'spike-kernel/1' };
  return {
    inspect: () => copy({ state: api.state(), status: api.status(), actions: api.legalActions(), phase: api.phase() }),
    step(action) {
      const actionId = typeof action === 'string' ? action : action?.id;
      requireThat(api.legalActions().some(a => a.id === actionId), 'illegal action');
      const observed = copy(api.actionTags(actionId));
      requireThat(api.step(actionId), 'step rejected');
      tags.push(...observed);
    },
    checkpoint() {
      const body = copy({ ...identity, seed, state: api.snapshot(), tags });
      return { ...body, checksum: digest(body) };
    },
    restore(snapshot) {
      const { checksum, ...body } = copy(snapshot);
      requireThat(checksum === digest(body), 'snapshot checksum');
      for (const k of Object.keys(identity)) requireThat(body[k] === identity[k], 'snapshot identity ' + k);
      requireThat(body.seed === seed && Array.isArray(body.tags) && body.state?.seed === seed, 'snapshot seed');
      api.restore(body.state);
      tags = body.tags;
    },
    result() {
      requireThat(api.status() === 'won', 'game not finished');
      // Explicit test rubric: a matching action is recorded as pending review.
      // A high score alone never generates a demonstrated objective.
      const evidence = pinned.bindings.filter(b => tags.includes(b.actionTag)).map(b => ({
        objectiveRef: b.objectiveRef, knowledgeRefs: b.knowledgeRefs,
        criterionId: b.criterionId, status: 'pending',
      }));
      return copy({ attemptId, activityRef, packageDigest: pinned.packageDigest, status: 'completed',
        score: api.state().observed ? 100 : 0, evidence });
    },
  };
}
