(function () {
  'use strict';
  const content = window.HeritageContent, rules = window.HeritageRules;
  const $ = id => document.getElementById(id);
  const el = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  const add = (parent, ...children) => { parent.append(...children); return parent; };
  const button = (label, action, cls) => {
    const b = el('button', label, cls); b.type = 'button'; b.addEventListener('click', action); return b;
  };
  const page = value => Array.isArray(value) ? value[0] + '–' + value[1] : String(value);
  const locationText = c => c.section + (c.paragraph ? ', paragraph ' + c.paragraph : '') +
    ' · print ' + page(c.printedPage) + ' / PDF ' + page(c.pdfPage);
  const prefix = 'heritage-dossier:v1:';
  const memory = new Map();
  let fingerprint = null, approved = false, active = null, api, persistent = true;
  const checks = [
    'Đã đối chiếu diễn giải và vị trí trang với nguồn được phép sử dụng.',
    'Đã kiểm tra cả đáp án thay thế, tiêu chí và phản hồi của bốn hồ sơ.',
    'Đã kiểm tra tiếng Anh phù hợp lớp 11 và phân biệt tình huống giả định.',
    'Đã xác nhận quyền sử dụng nội dung và cách lưu kết quả tại máy.',
  ];
  function get(key) { try { return localStorage.getItem(key); } catch { return null; } }
  function writeOnce(key, value) {
    if (memory.has(key) || get(key) !== null) throw Error('Record already exists');
    const text = JSON.stringify(value);
    memory.set(key, text);
    if (persistent) {
      try { localStorage.setItem(key, text); }
      catch { persistent = false; note(); }
    }
  }
  function note() {
    $('storage-note').textContent = persistent
      ? 'Anonymous history is stored in this browser. Results are client-reported.'
      : 'Storage unavailable. New actions are kept in memory for this page only. Copy the report before closing.';
  }
  function read(key) {
    const raw = memory.get(key) ?? get(key);
    try { return raw ? JSON.parse(raw) : null; } catch { return null; }
  }
  function allKeys() {
    const keys = new Set(memory.keys());
    try { for (let i = 0; i < localStorage.length; i++) keys.add(localStorage.key(i)); }
    catch { persistent = false; note(); }
    return [...keys].filter(k => k?.startsWith(prefix));
  }
  const metaKey = id => prefix + 'attempt:' + id + ':meta';
  const eventKey = (id, seq, eventId) => prefix + 'attempt:' + id + ':event:' + String(seq).padStart(8, '0') + ':' + eventId;
  const uuid = () => crypto.randomUUID ? crypto.randomUUID() :
    Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, '0')).join('');
  function makeApi() {
    const game = window.GAKernel(rules.createRules(content)).api;
    game.reset(1); return game;
  }
  function state() { return api.state(); }
  function isLegal(game, id) { return game.legalActions().some(a => a.id === id); }
  function getRecords() {
    return allKeys().filter(k => k.endsWith(':meta')).map(read).filter(Boolean)
      .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  }
  function recordsFor(id) {
    return allKeys().filter(k => k.startsWith(prefix + 'attempt:' + id + ':event:'))
      .sort().map(read).filter(Boolean);
  }
  function appendEvent(value) {
    const events = recordsFor(active.meta.id);
    if (events.length !== active.next - 1 || events.some((e, i) => e.seq !== i + 1))
      throw Error('History changed in another tab. Reopen the attempt from history.');
    const eventId = uuid();
    writeOnce(eventKey(active.meta.id, active.next, eventId), { ...value, eventId,
      attemptId: active.meta.id, seq: active.next, at: new Date().toISOString() });
    if (recordsFor(active.meta.id).filter(e => e.seq === active.next).length !== 1)
      throw Error('Concurrent history conflict. Records were preserved for review.');
  }
  function restore(meta) {
    if (meta.fingerprint !== fingerprint || meta.revision !== content.revision) throw Error('Content revision differs');
    if (meta.mode === 'classroom' && !approved) throw Error('Local teacher confirmation required');
    const game = makeApi(), events = recordsFor(meta.id);
    for (let i = 0; i < events.length; i++) {
      const e = events[i];
      if (e.attemptId !== meta.id || e.seq !== i + 1 || e.type !== 'action' || !isLegal(game, e.action) || !game.step(e.action))
        throw Error('History cannot be replayed');
    }
    return { game, next: events.length + 1 };
  }
  function start(mode) {
    if (mode === 'classroom' && !approved) return;
    const id = uuid();
    const meta = { id, mode, revision: content.revision, fingerprint, startedAt: new Date().toISOString() };
    try { writeOnce(metaKey(id), meta); }
    catch (e) { announce(e.message); return; }
    api = makeApi(); window.__GA__ = api;
    active = { meta, next: 1 };
    render();
  }
  function perform(id) {
    if (!active || !isLegal(api, id)) return;
    if (active.meta.mode === 'classroom' && !approved) {
      fail('Local confirmation removed. Start a teacher preview.'); return;
    }
    try {
      appendEvent({ type: 'action', action: id });
      if (!api.step(id)) throw Error('Action rejected');
      active.next++;
      render(id);
    } catch (e) { fail(e.message); }
  }
  function restart() {
    if (active && api.status() === 'playing') {
      try {
        appendEvent({ type: 'abandoned' });
      } catch (e) { fail(e.message); return; }
    }
    active = null; api = makeApi(); window.__GA__ = api; render();
  }
  function resume(meta) {
    try {
      const restored = restore(meta);
      api = restored.game; window.__GA__ = api; active = { meta, next: restored.next };
      render();
    } catch (e) { fail(e.message); }
  }
  function announce(text) { $('announce').textContent = text; }
  function fail(text) { $('error').textContent = text; $('error').hidden = false; }
  function actionButton(label, id, cls) {
    const b = button(label, () => perform(id), cls);
    b.dataset.action = id; return b;
  }
  function heading(parent, title, subtitle) {
    const h = el('h2', title); h.tabIndex = -1; add(parent, h);
    if (subtitle) add(parent, el('p', subtitle, 'muted'));
    return h;
  }
  function render(focusAction) {
    $('error').hidden = true; $('error').textContent = '';
    const s = state(), app = $('app'), panel = el('section', undefined, 'panel');
    app.replaceChildren(panel);
    $('mode').textContent = active ? (active.meta.mode === 'classroom' ? 'Classroom · local' : 'Teacher preview') : 'Teacher preview';
    $('progress').value = Math.min(s.index, 4) + Number(s.phase === 'feedback' && s.feedback?.correct);
    $('progress').value = Math.min(4, $('progress').value);
    $('progress-label').textContent = s.phase === 'briefing' ? 'Briefing' :
      s.phase === 'completed' ? '4 / 4 complete' : 'Dossier ' + (s.index + 1) + ' / 4';
    const report = rules.report(s, content);
    $('score').textContent = 'First-pass score ' + report.score + ' / 100';
    if (!active) {
      heading(panel, 'Mission briefing', 'Bạn là điều tra viên hồ sơ. Mở thẻ nguồn, phân loại thông tin và nối bằng chứng phù hợp.');
      add(panel, el('p', content.objective), el('p', 'Inspect the cards, choose a finding, then link evidence. You can revise until each dossier is complete. Your first submission determines the game score.', 'muted'));
      const actions = el('div', undefined, 'actions');
      add(actions, button('Teacher preview · Xem thử', () => start('preview'), 'primary'));
      const play = button('Classroom play', () => start('classroom')); play.disabled = !approved;
      add(actions, play); add(panel, actions);
      if (!approved) {
        add(panel, el('p', 'Classroom play requires local teacher confirmation. Open the teacher desk below.', 'notice'),
          button('Open teacher desk', () => { $('teacher').open = true; $('teacher').scrollIntoView(); }));
      }
    } else if (s.phase === 'briefing') {
      heading(panel, 'Open the first dossier', 'Use the source cards to build a finding. No time limit.');
      add(panel, actionButton('Begin investigation', 'start', 'primary'));
    } else if (s.phase === 'editing') {
      const d = content.cases[s.index];
      heading(panel, d.id + ' · ' + d.title, d.titleVi);
      add(panel, el('p', d.scenario));
      const layout = el('div', undefined, 'layout'), evidence = el('section', undefined, 'box'), finding = el('section', undefined, 'box');
      add(evidence, el('h3', 'Evidence drawer'), el('p', 'Open a card to inspect its source and link it to a slot.', 'meta'));
      const cards = el('div', undefined, 'cards');
      for (const id of d.cards) {
        const b = actionButton((s.seen.includes(id) ? '✓ ' : '') + id, 'inspect-' + id);
        b.setAttribute('aria-pressed', String(s.openCard === id)); add(cards, b);
      }
      add(evidence, cards);
      if (s.openCard) {
        const c = content.cards[s.openCard], detail = el('div', undefined, 'card-detail');
        add(detail, el('b', c.id), el('p', c.text), el('p', locationText(c), 'meta'));
        d.slots.forEach((slot, i) => {
          const id = 'link-' + i + '-' + c.id;
          const b = actionButton('Link to ' + slot, id); b.disabled = !isLegal(api, id);
          add(detail, b);
        });
        add(evidence, detail);
      }
      add(finding, el('h3', 'Build your finding'), el('p', '1 · Choose the classification or main idea.', 'meta'));
      const choices = el('div', undefined, 'choices');
      for (const [id, label] of d.options) {
        const b = actionButton(label, 'classify-' + id); b.setAttribute('aria-pressed', String(s.choice === id)); add(choices, b);
      }
      add(finding, choices, el('p', '2 · Link inspected evidence to each slot.', 'meta'));
      d.slots.forEach((slot, i) => add(finding, add(el('div', undefined, 'slot'),
        el('b', slot), el('span', s.links[i] || 'No card linked'))));
      const submit = actionButton('Submit finding', 'submit', 'primary'); submit.disabled = !isLegal(api, 'submit');
      add(finding, add(el('div', undefined, 'actions'), submit));
      add(layout, evidence, finding); add(panel, layout);
    } else if (s.phase === 'feedback') {
      const d = content.cases[s.index], f = s.feedback;
      heading(panel, f.correct ? 'Finding supported' : 'Review your finding', d.id + ' · Submission feedback');
      const box = el('div', undefined, 'feedback' + (f.correct ? ' good' : ''));
      add(box, el('b', 'Classification · ' + (f.classification ? 'Correct' : 'Needs revision')));
      if (!f.classification) add(box, el('p', d.hints[0], 'error'));
      f.slots.forEach((ok, i) => {
        add(box, el('p', d.slots[i] + ' · ' + (ok ? 'Linked correctly' : 'Needs revision'), ok ? '' : 'error'));
        if (!ok) add(box, el('p', d.hints[1]));
      });
      if (f.correct) {
        add(box, el('p', d.rationale));
        for (const id of s.links) add(box, el('p', id + ' · ' + locationText(content.cards[id]), 'meta'));
      }
      add(panel, box, el('p', 'First-pass points for this dossier: ' + s.submissions.find(x => x.caseId === d.id).firstScore + ' / 25'));
      add(panel, f.correct ? actionButton('Continue', 'next', 'primary') : actionButton('Revise finding', 'edit', 'primary'));
    } else if (s.phase === 'completed') {
      heading(panel, 'Investigation report', 'All four dossiers have a supported finding.');
      add(panel, el('p', 'First-pass score ' + report.score + ' / 100. Completion reflects your corrected findings.'));
      for (const c of report.cases) {
        const d = content.cases.find(x => x.id === c.caseId);
        add(panel, add(el('div', undefined, 'result-row'), el('span', c.caseId + ' · ' + d.title + ' · ' +
          c.submissions + ' submission(s) · ' + c.linkedIds.join(', ')), el('b', c.firstScore + ' / 25')));
      }
      add(panel, el('p', 'Practised: ' + content.outcomes.join('; ') + '. This client report does not establish mastery.', 'notice'));
      const output = el('textarea'); output.readOnly = true; output.hidden = true; output.setAttribute('aria-label', 'Copyable result');
      add(panel, add(el('div', undefined, 'actions'), button('Show copyable report', () => {
        output.hidden = false; output.value = JSON.stringify({ attempt: active.meta, result: report, submissions: s.submissions }, null, 2);
        output.focus(); output.select();
      }), button('New attempt', restart, 'primary')), output);
    }
    if (active && s.phase !== 'completed') add(panel, add(el('div', undefined, 'actions'),
      button('End attempt / restart', restart)));
    if (focusAction) {
      const target = [...panel.querySelectorAll('[data-action]')].find(b => b.dataset.action === focusAction && !b.disabled);
      (target || panel.querySelector('h2'))?.focus({ preventScroll: Boolean(target) });
      announce(s.phase === 'feedback' ? (s.feedback.correct ? 'Finding supported' : 'Revision needed') : s.phase);
    }
    renderHistory();
  }
  function renderHistory() {
    const list = $('history-list'); list.replaceChildren();
    const records = getRecords();
    if (!records.length) { add(list, el('p', 'No attempts yet.', 'muted')); return; }
    for (const meta of records) {
      const events = recordsFor(meta.id), abandoned = events.some(e => e.type === 'abandoned');
      let status = abandoned ? 'Ended' : 'In progress', canResume = false;
      if (!abandoned && meta.fingerprint === fingerprint) {
        try {
          const r = restore(meta);
          if (r.game.status() === 'won') status = 'Completed';
          else canResume = !active;
        } catch { status = 'Unavailable'; }
      } else if (!abandoned) status = 'Different revision or confirmation required';
      const row = el('div', undefined, 'result-row');
      add(row, el('span', meta.startedAt + ' · ' + meta.mode + ' · ' + status));
      if (canResume) add(row, button('Resume', () => { resume(meta); $('history').open = false; }));
      if (status === 'Completed') {
        const output = el('textarea'); output.readOnly = true; output.hidden = true;
        output.setAttribute('aria-label', 'Historical result');
        add(row, button('View result', () => {
          const result = rules.report(restore(meta).game.state(), content);
          output.value = JSON.stringify({ attempt: meta, result }, null, 2);
          output.hidden = false; output.focus(); output.select();
        }), output);
      }
      add(list, row);
    }
  }
  function updateReview() {
    approved = Boolean(fingerprint && read(prefix + 'review:' + fingerprint)?.confirmed === true);
    $('review-status').textContent = approved ? 'Local confirmation recorded for this content revision.' :
      'Pending local teacher confirmation.' + (fingerprint ? '' : ' Use a secure local origin to enable confirmation.');
    $('approve').disabled = !fingerprint || !$('checks').querySelectorAll('input:checked').length ||
      $('checks').querySelectorAll('input:checked').length !== checks.length || approved;
    if (!active && api) render();
  }
  window.addEventListener('storage', event => {
    if (event.key?.startsWith(prefix)) updateReview();
  });
  function reviewDesk() {
    for (const label of checks) {
      const input = el('input'); input.type = 'checkbox'; input.addEventListener('change', updateReview);
      add($('checks'), add(el('label', undefined, 'check'), input, el('span', label)));
    }
    $('approve').addEventListener('click', () => {
      if ($('approve').disabled || !fingerprint) return;
      const key = prefix + 'review:' + fingerprint;
      // A new decision is appended; the pointer is local convenience, not trusted authorization.
      try {
        writeOnce(prefix + 'review-event:' + uuid(), { fingerprint, decision: 'confirmed', at: new Date().toISOString() });
        localStorage.setItem(key, JSON.stringify({ confirmed: true }));
        updateReview();
      } catch { $('review-status').textContent = 'Local confirmation could not be stored.'; }
    });
    $('revoke').addEventListener('click', () => {
      if (!fingerprint) return;
      try {
        writeOnce(prefix + 'review-event:' + uuid(), { fingerprint, decision: 'removed', at: new Date().toISOString() });
        localStorage.removeItem(prefix + 'review:' + fingerprint);
      } catch { $('review-status').textContent = 'Could not remove local confirmation.'; return; }
      for (const input of $('checks').querySelectorAll('input')) input.checked = false;
      updateReview();
    });
  }
  async function boot() {
    try {
      rules.validate(content); api = makeApi(); window.__GA__ = api; note();
      $('source-title').textContent = content.source.title + ' · ' + content.source.id;
      for (const c of Object.values(content.cards)) add($('source-list'), add(el('div', undefined, 'source-item'),
        el('b', c.id), el('p', c.text), el('p', locationText(c), 'meta')));
      for (const v of content.vocabulary) add($('vocabulary-list'), add(el('div', undefined, 'source-item'),
        el('b', v.id + ' · ' + v.term), el('p', v.meaning),
        el('p', 'Print ' + v.printedPage + ' / PDF ' + v.pdfPage, 'meta')));
      reviewDesk();
      if (crypto.subtle) {
        const bytes = new TextEncoder().encode(JSON.stringify({ content, rulesVersion: rules.version }));
        const digest = await crypto.subtle.digest('SHA-256', bytes);
        fingerprint = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
      }
      updateReview();
      document.documentElement.dataset.heritageReady = 'true';
    } catch (e) {
      $('app').replaceChildren(add(el('section', undefined, 'panel'), el('h2', 'Content blocked'),
        el('p', 'Teacher action required: ' + e.message, 'notice')));
    }
  }
  void boot();
})();
