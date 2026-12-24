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
  let fingerprint = null, approved = false, active = null, api, persistent = true, hintCase = null;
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
  const sceneInfo = {
    H1: { icon: 'land', points: [['Landscape', 'U6-K03', 70, 28], ['Built heritage', 'U6-K06', 23, 39]] },
    H2: { icon: 'music', points: [['Performance', 'U6-K05', 48, 48], ['Community', 'U6-K06', 13, 72]] },
    H3: { icon: 'online', points: [['Online activity', 'U6-R01', 25, 42], ['Student group', 'U6-R04', 74, 48]] },
    H4: { icon: 'art', points: [['Arts experience', 'U6-R07', 24, 42], ['Learning together', 'U6-R08', 72, 51]] },
  };
  function art(symbol, viewBox = '0 0 100 70', cls = 'clue-art') {
    const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', viewBox); svg.setAttribute('class', cls); svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS(ns, 'use');
    use.setAttribute('href', 'field-scenes.svg#' + symbol); svg.append(use); return svg;
  }
  function clueIcon(id) {
    if (['U6-K01', 'U6-K03'].includes(id)) return 'land';
    if (['U6-K02', 'U6-K04', 'U6-K06'].includes(id)) return 'building';
    if (id === 'U6-K05') return 'music';
    if (['U6-R01', 'U6-R02', 'U6-R03'].includes(id)) return 'online';
    if (['U6-R04', 'U6-R05', 'U6-R06'].includes(id)) return 'group';
    return 'art';
  }
  function scene(d, s) {
    const info = sceneInfo[d.id], wrap = el('section', undefined, 'field-scene');
    const stage = el('div', undefined, 'scene-stage');
    add(stage, art(d.id.toLowerCase(), '0 0 800 340', 'scene-art'));
    for (const [label, card, x, y] of info.points) {
      const b = actionButton('Inspect ' + label, 'inspect-' + card, 'hotspot');
      b.style.left = x + '%'; b.style.top = y + '%';
      b.setAttribute('aria-pressed', String(s.openCard === card)); add(stage, b);
    }
    add(wrap, stage, el('p', 'Illustrated scenario · Select a marker to open a source card. Artwork is fictional.', 'scene-caption'));
    return wrap;
  }
  function dossierBoard(current, completed = false) {
    const board = el('div', undefined, 'dossier-board');
    content.cases.forEach((d, i) => {
      const status = completed || i < current ? 'Filed' : i === current ? 'Current file' : 'Locked';
      const card = el('div', undefined, 'file-tile');
      add(card, art('clue-' + sceneInfo[d.id].icon), add(el('div', undefined, 'file-copy'),
        el('span', d.id + ' · ' + status, 'file-status'), el('b', d.title)));
      add(board, card);
    });
    return board;
  }
  const optionArt = {
    natural: 'land', cultural: 'building', mixed: 'mixed', insufficient: null,
    social_group: 'online group', social_club: 'online art', group_club: 'group art',
    social: 'online', group: 'group', folk_club: 'art',
  };
  function teacherLogic() {
    const list = $('logic-list');
    for (const d of content.cases) {
      const row = el('section', undefined, 'teacher-file');
      const answer = d.options.find(([id]) => id === d.answer)[1];
      add(row, art('clue-' + sceneInfo[d.id].icon), el('h3', d.id + ' · ' + d.title),
        el('p', d.scenario), el('p', 'Expected finding · ' + answer));
      d.slots.forEach((slot, i) => add(row, el('p', slot + ' · ' + d.accepted[i].join(' / '), 'meta')));
      add(row, el('p', d.rationale), el('p', 'Scenario, accepted links and scoring are design interpretations. Direct textbook review remains pending.', 'meta'));
      add(list, row);
    }
  }
  let trained = false;
  try { trained = sessionStorage.getItem(prefix + 'trained') === 'yes'; } catch { /* optional preference */ }
  function guide() {
    const dialog = $('guide'), body = $('guide-body');
    let picked = '', linked = false;
    function draw(message = '') {
      body.replaceChildren();
      add(body, el('p', 'You are a field investigator. Inspect a source card, choose a finding, then link the evidence that supports it.'));
      add(body, el('p', 'Practice · A fictional archive contains a drawing and an unrelated travel ticket.', 'notice'));
      const choices = el('div', undefined, 'choices');
      for (const [id, label, icon] of [['drawing', 'Drawing of the archive', 'art'], ['ticket', 'Travel ticket', 'online']]) {
        const b = button('', () => { picked = id; linked = false; draw(); }, 'practice-card');
        b.setAttribute('aria-pressed', String(picked === id)); add(b, art('clue-' + icon), el('span', label)); add(choices, b);
      }
      add(body, el('p', '1 · Select evidence that shows what the archive looks like.'), choices);
      const link = button(linked ? 'Evidence linked ✓' : 'Link selected evidence', () => {
        if (picked === 'drawing') { linked = true; draw('The drawing supports the finding. Submit to finish practice.'); }
        else draw('The ticket does not show the archive. Try the drawing.');
      }, 'primary');
      link.disabled = !picked; add(body, el('p', '2 · Link your evidence to the finding.'), link);
      if (message) add(body, el('p', message, 'notice'));
      if (linked) add(body, button('Submit practice and finish', () => dialog.close(), 'primary'));
      add(body, el('p', 'In each dossier, submit your finding. If it needs revision, inspect the feedback and try again. Only your first submission counts toward the score.', 'meta'));
    }
    draw(); if (!dialog.open) dialog.showModal();
  }
  $('help').addEventListener('click', guide);
  $('close-guide').addEventListener('click', () => $('guide').close());
  $('guide').addEventListener('close', () => {
    trained = true; try { sessionStorage.setItem(prefix + 'trained', 'yes'); } catch { /* optional preference */ }
  });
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
    if (!trained) guide();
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
    document.body.dataset.phase = active ? s.phase : 'home';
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
      add(panel, el('p', 'Your assignment · ' + content.objective), dossierBoard(0),
        el('p', 'Inspect the scenes, connect evidence to a finding, and file each dossier. Your first submission sets the score; you can revise to complete a file.', 'muted'));
      const actions = el('div', undefined, 'actions');
      add(actions, button('Teacher preview · Xem thử', () => start('preview'), 'primary'));
      const play = button('Classroom play', () => start('classroom')); play.disabled = !approved;
      add(actions, play); add(panel, actions);
      if (!approved) {
        add(panel, el('p', 'Classroom play requires local teacher confirmation. Open the teacher desk below.', 'notice'),
          button('Open teacher desk', () => { $('teacher').open = true; $('teacher').scrollIntoView(); }));
      }
    } else if (s.phase === 'briefing') {
      heading(panel, 'Open the first dossier', 'Mission control · Review the four files in sequence. No time limit.');
      add(panel, dossierBoard(0));
      add(panel, actionButton('Begin investigation', 'start', 'primary'));
    } else if (s.phase === 'editing') {
      const d = content.cases[s.index];
      heading(panel, d.id + ' · ' + d.title, d.titleVi);
      add(panel, el('p', d.scenario, 'mission-text'), scene(d, s));
      const strip = el('div', undefined, 'mission-tools');
      const hint = button(hintCase === d.id ? 'Hide hint' : 'Need a hint?', () => {
        hintCase = hintCase === d.id ? null : d.id; render();
      });
      hint.setAttribute('aria-expanded', String(hintCase === d.id));
      add(strip, hint, el('span', s.seen.length + ' / ' + d.cards.length + ' source cards inspected', 'meta'));
      add(panel, strip);
      if (hintCase === d.id) add(panel, el('p', d.hints.join(' '), 'notice'));
      const layout = el('div', undefined, 'layout'), evidence = el('section', undefined, 'box'), finding = el('section', undefined, 'box');
      add(evidence, el('span', '01 · EXPLORE', 'eyebrow'), el('h3', 'Evidence drawer'),
        el('p', 'Open a card to read its source. Link it using a button or drag it to a slot.', 'meta'));
      const cards = el('div', undefined, 'cards');
      for (const id of d.cards) {
        const b = actionButton('', 'inspect-' + id, 'evidence-card');
        add(b, art('clue-' + clueIcon(id)), el('span', (s.seen.includes(id) ? '✓ ' : '') + id));
        b.setAttribute('aria-pressed', String(s.openCard === id));
        if (s.seen.includes(id)) {
          b.draggable = true;
          b.addEventListener('dragstart', e => { e.dataTransfer.setData('text/plain', id); e.dataTransfer.effectAllowed = 'link'; });
        }
        add(cards, b);
      }
      add(evidence, cards);
      if (s.openCard) {
        const c = content.cards[s.openCard], detail = el('div', undefined, 'card-detail');
        add(detail, el('span', 'SOURCE PARAPHRASE', 'eyebrow'), el('b', c.id), el('p', c.text), el('p', locationText(c), 'meta'));
        d.slots.forEach((slot, i) => {
          const id = 'link-' + i + '-' + c.id;
          const b = actionButton('Link to ' + slot, id); b.disabled = !isLegal(api, id);
          add(detail, b);
        });
        add(evidence, detail);
      }
      add(finding, el('span', '02 · CONNECT', 'eyebrow'), el('h3', 'Evidence board'),
        el('p', '1 · Choose the classification or main idea.', 'meta'));
      const choices = el('div', undefined, 'choices');
      for (const [id, label] of d.options) {
        const b = actionButton('', 'classify-' + id, 'finding-choice');
        if (optionArt[id]) {
          const pictures = el('span', undefined, 'choice-art');
          for (const icon of optionArt[id].split(' ')) add(pictures, art('clue-' + icon));
          add(b, pictures);
        }
        add(b, el('span', label)); b.setAttribute('aria-pressed', String(s.choice === id)); add(choices, b);
      }
      add(finding, choices, el('p', '2 · Link inspected evidence to each slot.', 'meta'));
      d.slots.forEach((slot, i) => {
        const target = add(el('div', undefined, 'slot drop-slot'), el('b', slot), el('span', s.links[i] || 'Drop or link a source card'));
        target.addEventListener('dragover', e => { e.preventDefault(); target.classList.add('drag-over'); });
        target.addEventListener('dragleave', () => target.classList.remove('drag-over'));
        target.addEventListener('drop', e => {
          e.preventDefault(); target.classList.remove('drag-over');
          const id = 'link-' + i + '-' + e.dataTransfer.getData('text/plain');
          if (isLegal(api, id)) perform(id);
        });
        add(finding, target);
      });
      const submit = actionButton('Submit finding', 'submit', 'primary'); submit.disabled = !isLegal(api, 'submit');
      add(finding, add(el('div', undefined, 'actions'), submit));
      add(layout, evidence, finding); add(panel, layout);
    } else if (s.phase === 'feedback') {
      const d = content.cases[s.index], f = s.feedback;
      heading(panel, f.correct ? 'Finding supported' : 'Review your finding', d.id + ' · Submission feedback');
      const box = el('div', undefined, 'feedback' + (f.correct ? ' good' : ''));
      if (f.correct) add(box, el('span', 'FILE SUPPORTED', 'stamp'));
      add(box, el('b', 'Classification · ' + (f.classification ? 'Correct' : 'Needs revision')));
      if (!f.classification) add(box, el('p', d.hints[0], 'error'));
      f.slots.forEach((ok, i) => {
        add(box, el('p', d.slots[i] + ' · ' + (ok ? 'Linked correctly' : 'Needs revision'), ok ? '' : 'error'));
        if (!ok) {
          const card = content.cards[s.links[i]];
          add(box, el('p', card.id + ' describes ' + card.section + '. ' + d.hints[1]),
            el('p', locationText(card), 'meta'));
        }
        if (ok) add(box, el('p', s.links[i] + ' · ' + content.cards[s.links[i]].text, 'meta'));
      });
      if (f.correct) {
        add(box, el('p', d.rationale));
        for (const id of s.links) add(box, el('p', id + ' · ' + locationText(content.cards[id]), 'meta'));
      }
      add(panel, box, el('p', 'First-pass points for this dossier: ' + s.submissions.find(x => x.caseId === d.id).firstScore + ' / 25'));
      add(panel, f.correct ? actionButton('Continue', 'next', 'primary') : actionButton('Revise finding', 'edit', 'primary'));
    } else if (s.phase === 'completed') {
      heading(panel, 'Investigation report', 'All four dossiers have a supported finding.');
      add(panel, el('span', 'INVESTIGATION COMPLETE', 'stamp'), dossierBoard(4, true));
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
      teacherLogic();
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
