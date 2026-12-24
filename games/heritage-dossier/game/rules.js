(function (root) {
  'use strict';
  function validate(c) {
    const fail = message => { throw Error(message); };
    if (c?.revision !== 'u6-g1-r2' || !c.source?.id || !Array.isArray(c.cases) || c.cases.length !== 4) fail('Incomplete or unsupported content revision');
    const allCards = new Set(Object.keys(c.cards || {}));
    for (const [id, card] of Object.entries(c.cards || {})) {
      const page = value => Number.isInteger(value) && value > 0 ||
        Array.isArray(value) && value.length === 2 && value.every(n => Number.isInteger(n) && n > 0) && value[0] <= value[1];
      if (card.id !== id || !/^U6-[KR]\d\d$/.test(id) || card.sourceId !== c.source.id || !card.section ||
        !page(card.printedPage) || !page(card.pdfPage) || !card.text || card.origin !== 'textbook_evidence' ||
        card.evidenceStatus !== 'map_reviewed' || card.teacherReview !== 'pending') fail('Invalid source card ' + id);
    }
    const ids = new Set();
    for (const d of c.cases) {
      if (ids.has(d.id) || !d.fictional || !d.mission || !d.mechanic || !Array.isArray(d.locations) ||
        !d.options.some(([id]) => id === d.answer) || new Set(d.options.map(([id]) => id)).size !== d.options.length ||
        !d.slots.length || d.accepted.length !== d.slots.length || !d.cards.every(id => allCards.has(id)) ||
        new Set(d.cards).size !== d.cards.length || !d.accepted.every(slot => slot.length && slot.every(id => d.cards.includes(id))) ||
        !d.locations.length || d.locations.some(loc => !loc.id || !loc.cards.length || loc.cards.some(id => !d.cards.includes(id))) ||
        d.compareCards && (new Set(d.compareCards).size !== d.compareCards.length || d.compareCards.some(id => !d.cards.includes(id)))) fail('Invalid dossier ' + d.id);
      if (d.id === 'H4' && (!Array.isArray(d.planSteps) || d.planSteps.length !== 2)) fail('H4 proposal steps are required');
      ids.add(d.id);
    }
    return true;
  }
  function createRules(content) {
    validate(content);
    const dossier = s => content.cases[s.index];
    const action = (id, type, data = {}) => ({ id, type, ...data });
    const availableCards = (d, s) => d.locations.filter(l => s.discovered.includes(l.id)).flatMap(l => l.cards);
    const ready = (d, s) => Boolean(s.choice) && s.links.length === d.slots.length && s.links.every(Boolean) &&
      new Set(s.links).size === s.links.length && (!d.compareCards || d.compareCards.every(id => s.compared.includes(id))) &&
      (d.id !== 'H4' || s.plan.length === d.planSteps.length);
    function actions(s) {
      if (s.phase === 'briefing') return [action('begin', 'begin')];
      if (s.phase === 'feedback') return [action(s.feedback.correct ? 'continue' : 'revise', s.feedback.correct ? 'continue' : 'revise')];
      if (s.phase !== 'mission') return [];
      const d = dossier(s), list = [];
      for (const loc of d.locations) if (!s.discovered.includes(loc.id)) list.push(action('discover-' + loc.id, 'discover', { location: loc.id }));
      for (const id of availableCards(d, s)) if (!s.collected.includes(id)) list.push(action('collect-' + id, 'collect', { card: id }));
      for (const id of s.collected) list.push(action('inspect-' + id, 'inspect', { card: id }));
      for (const id of d.compareCards || []) if (s.collected.includes(id) && !s.compared.includes(id)) list.push(action('compare-' + id, 'compare', { card: id }));
      for (const [id] of d.options) list.push(action('finding-' + id, 'finding', { choice: id }));
      for (let slot = 0; slot < d.slots.length; slot++) for (const id of s.collected)
        if (!s.links.some((v, i) => i !== slot && v === id)) list.push(action('connect-' + slot + '-' + id, 'connect', { slot, card: id }));
      if (d.id === 'H4') for (const [i, step] of d.planSteps.entries())
        if (!s.plan.includes(step.id)) list.push(action('arrange-' + step.id, 'arrange', { step: step.id, position: i }));
      if (ready(d, s)) list.push(action('test-finding', 'test'));
      if ((s.hints[d.id] || 0) < 2) list.push(action('hint', 'hint'));
      return list;
    }
    return {
      init: () => ({ revision: content.revision, phase: 'briefing', index: 0, discovered: [], collected: [], compared: [],
        openCard: null, choice: null, links: [], plan: [], hints: {}, submissions: [], feedback: null }),
      actions,
      status: s => s.phase === 'completed' ? 'won' : 'playing',
      progress: s => (s.index + Number(s.phase === 'feedback' && s.feedback?.correct)) / content.cases.length,
      phase: s => s.phase,
      tags: (s, a) => a.type === 'test' ? ['dossier:' + dossier(s).id] : [],
      apply(s, a) {
        if (a.type === 'begin') s.phase = 'mission';
        if (a.type === 'discover' && !s.discovered.includes(a.location)) s.discovered.push(a.location);
        if (a.type === 'collect' && !s.collected.includes(a.card)) s.collected.push(a.card);
        if (a.type === 'inspect') s.openCard = a.card;
        if (a.type === 'compare' && !s.compared.includes(a.card)) s.compared.push(a.card);
        if (a.type === 'finding') s.choice = a.choice;
        if (a.type === 'connect') s.links[a.slot] = a.card;
        if (a.type === 'arrange') s.plan.push(a.step);
        if (a.type === 'hint') s.hints[dossier(s).id] = (s.hints[dossier(s).id] || 0) + 1;
        if (a.type === 'test') {
          const d = dossier(s), classification = s.choice === d.answer;
          const slots = d.accepted.map((allowed, i) => allowed.includes(s.links[i]));
          const correct = classification && slots.every(Boolean) && (d.id !== 'H4' || s.plan.length === d.planSteps.length);
          const count = s.submissions.filter(x => x.caseId === d.id).length + 1;
          const score = (classification ? 10 : 0) + (correct ? 15 : 0);
          const entry = { caseId: d.id, revision: content.revision, submissionIndex: count, choice: s.choice,
            links: [...s.links], arrangement: [...s.plan], correct, ...(count === 1 ? { firstScore: score } : {}) };
          s.submissions.push(entry);
          s.feedback = { classification, slots, correct, score, submissionIndex: count };
          s.phase = 'feedback';
        }
        if (a.type === 'revise') { s.phase = 'mission'; s.feedback = null; }
        if (a.type === 'continue') {
          s.index++;
          s.phase = s.index === content.cases.length ? 'completed' : 'mission';
          s.discovered = []; s.collected = []; s.compared = []; s.openCard = null; s.choice = null; s.links = []; s.plan = []; s.feedback = null;
        }
      },
    };
  }
  function report(state, content) {
    const cases = content.cases.map(d => {
      const rows = state.submissions.filter(s => s.caseId === d.id);
      return { caseId: d.id, firstScore: rows[0]?.firstScore ?? 0, submissions: rows.length,
        completed: rows.some(x => x.correct), linkedIds: rows.findLast(x => x.correct)?.links ?? [], objectives: [...d.objectives] };
    });
    return { revision: content.revision, score: cases.reduce((sum, c) => sum + c.firstScore, 0), cases,
      completed: cases.every(c => c.completed), trust: 'claimed', mastery: 'not_assessed' };
  }
  root.HeritageRules = { version: '2', validate, createRules, report };
})(globalThis);
