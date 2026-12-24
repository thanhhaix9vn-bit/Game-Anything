(function (root) {
  function validate(c) {
    const fail = message => { throw Error(message); };
    if (!c?.revision || !c.source?.id || !Array.isArray(c.cases) || c.cases.length !== 4) fail('Incomplete content');
    const ids = new Set();
    for (const [id, card] of Object.entries(c.cards)) {
      const page = value => Number.isInteger(value) && value > 0 ||
        Array.isArray(value) && value.length === 2 && value.every(n => Number.isInteger(n) && n > 0) && value[0] <= value[1];
      if (card.id !== id || !/^U6-[KR]\d\d$/.test(id) || card.sourceId !== c.source.id ||
        !card.section || !page(card.printedPage) || !page(card.pdfPage) || !card.text ||
        card.origin !== 'textbook_evidence' || card.evidenceStatus !== 'map_reviewed' ||
        card.teacherReview !== 'pending') fail('Invalid source card ' + id);
    }
    for (const d of c.cases) {
      if (ids.has(d.id) || !d.options.some(([id]) => id === d.answer) ||
        new Set(d.options.map(([id]) => id)).size !== d.options.length ||
        !d.slots.length || d.accepted.length !== d.slots.length ||
        !d.cards.every(id => c.cards[id]) || new Set(d.cards).size !== d.cards.length ||
        !d.accepted.every(slot => slot.length && slot.every(id => d.cards.includes(id)))) fail('Invalid dossier ' + d.id);
      ids.add(d.id);
    }
    return true;
  }
  function createRules(content) {
    validate(content);
    const dossier = s => content.cases[s.index];
    const action = (id, type, data = {}) => ({ id, type, ...data });
    function actions(s) {
      if (s.phase === 'briefing') return [action('start', 'start')];
      if (s.phase === 'feedback') return [action(s.feedback.correct ? 'next' : 'edit', s.feedback.correct ? 'next' : 'edit')];
      if (s.phase !== 'editing') return [];
      const d = dossier(s), list = [];
      for (const id of d.cards) list.push(action('inspect-' + id, 'inspect', { card: id }));
      for (const [id] of d.options) list.push(action('classify-' + id, 'classify', { choice: id }));
      for (let slot = 0; slot < d.slots.length; slot++) for (const id of s.seen)
        if (!s.links.some((v, i) => i !== slot && v === id))
          list.push(action('link-' + slot + '-' + id, 'link', { slot, card: id }));
      if (s.choice && s.links.length === d.slots.length && Array.from(s.links).every(Boolean) &&
        new Set(s.links).size === s.links.length) list.push(action('submit', 'submit'));
      return list;
    }
    return {
      init: () => ({ phase: 'briefing', index: 0, seen: [], openCard: null, choice: null,
        links: [], submissions: [], feedback: null }),
      actions,
      status: s => s.phase === 'completed' ? 'won' : 'playing',
      progress: s => (s.index + Number(s.phase === 'feedback' && s.feedback?.correct)) / content.cases.length,
      phase: s => s.phase,
      tags: (s, a) => a.type === 'submit' ? ['dossier:' + dossier(s).id] : [],
      apply(s, a) {
        if (a.type === 'start') s.phase = 'editing';
        if (a.type === 'inspect') {
          if (!s.seen.includes(a.card)) s.seen.push(a.card);
          s.openCard = a.card;
        }
        if (a.type === 'classify') s.choice = a.choice;
        if (a.type === 'link') s.links[a.slot] = a.card;
        if (a.type === 'submit') {
          const d = dossier(s), classification = s.choice === d.answer;
          const slots = d.accepted.map((allowed, i) => allowed.includes(s.links[i]));
          const correct = classification && slots.every(Boolean);
          const index = s.submissions.filter(x => x.caseId === d.id).length + 1;
          const score = (classification ? 10 : 0) + (correct ? 15 : 0);
          const entry = { caseId: d.id, submissionIndex: index, choice: s.choice, links: [...s.links],
            correct, ...(index === 1 ? { firstScore: score } : {}) };
          s.submissions.push(entry);
          s.feedback = { classification, slots, correct, score };
          s.phase = 'feedback';
        }
        if (a.type === 'edit') { s.phase = 'editing'; s.feedback = null; }
        if (a.type === 'next') {
          s.index++;
          s.phase = s.index === content.cases.length ? 'completed' : 'editing';
          s.seen = []; s.openCard = null; s.choice = null; s.links = []; s.feedback = null;
        }
      },
    };
  }
  function report(state, content) {
    const cases = content.cases.map(d => {
      const rows = state.submissions.filter(s => s.caseId === d.id);
      return { caseId: d.id, firstScore: rows[0]?.firstScore ?? 0, submissions: rows.length,
        completed: rows.some(x => x.correct), linkedIds: rows.findLast(x => x.correct)?.links ?? [],
        objectives: [...d.objectives] };
    });
    return { score: cases.reduce((sum, c) => sum + c.firstScore, 0), cases,
      completed: cases.every(c => c.completed), trust: 'claimed', mastery: 'not_assessed' };
  }
  root.HeritageRules = { version: '1', validate, createRules, report };
})(globalThis);
