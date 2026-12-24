(function () {
  'use strict';
  const content = window.HeritageContent, rules = window.HeritageRules, $ = id => document.getElementById(id);
  const prefix = 'heritage-dossier:v1:', memory = new Map(), training = window.HeritageGuide;
  let locale = window.HeritageLocale.create('vi'), fingerprint = null, active = null, api = null, persistent = true;
  const text = value => locale.text(value), feedbackText = value => locale.feedback(value);
  const el = (tag, value, cls) => { const n = document.createElement(tag); if (value != null) n.textContent = text(value); if (cls) n.className = cls; return n; };
  const raw = (tag, value, cls) => { const n = document.createElement(tag); n.textContent = value; n.lang = 'en'; if (cls) n.className = cls; return n; };
  const add = (parent, ...children) => { parent.append(...children); return parent; };
  const button = (label, fn, cls) => { const b = el('button', label, cls); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const page = p => Array.isArray(p) ? p.join('–') : String(p);
  const loc = c => c.section + (c.paragraph ? ', paragraph ' + c.paragraph : '') + ' · print ' + page(c.printedPage) + ' / PDF ' + page(c.pdfPage);
  const uuid = () => crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, '0')).join('');
  const keys = () => { const found = new Set(memory.keys()); try { for (let i = 0; i < localStorage.length; i++) found.add(localStorage.key(i)); } catch { persistent = false; } return [...found].filter(k => k?.startsWith(prefix)); };
  const get = key => { const v = memory.get(key) ?? (() => { try { return localStorage.getItem(key); } catch { return null; } })(); try { return v ? JSON.parse(v) : null; } catch { return null; } };
  function writeOnce(key, value) {
    if (memory.has(key) || get(key) !== null) throw Error('Record already exists');
    const data = JSON.stringify(value); memory.set(key, data);
    if (persistent) try { localStorage.setItem(key, data); } catch { persistent = false; }
    $('storage-note').textContent = text(persistent ? 'Anonymous history is stored in this browser. Results are client-reported.' : 'Storage unavailable. New actions are kept in memory for this page only. Copy the report before closing.');
  }
  const metaKey = id => prefix + 'attempt:' + id + ':meta';
  const eventPrefix = id => prefix + 'attempt:' + id + ':event:';
  const eventKey = (id, seq, eventId) => eventPrefix(id) + String(seq).padStart(8, '0') + ':' + eventId;
  const records = () => keys().filter(k => k.endsWith(':meta')).map(get).filter(Boolean).sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  const events = id => keys().filter(k => k.startsWith(eventPrefix(id))).sort().map(get).filter(Boolean);
  function makeApi() { const game = window.GAKernel(rules.createRules(content)).api; game.reset(1); return game; }
  const state = () => api.state(), legal = id => api.legalActions().some(a => a.id === id);
  const attemptFingerprint = async () => {
    const bytes = new TextEncoder().encode(JSON.stringify({ content, rulesVersion: rules.version }));
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
  };
  function restore(meta) {
    if (meta.revision !== content.revision || meta.fingerprint !== fingerprint) throw Error('Historical attempt uses a previous game revision and is read-only.');
    const game = makeApi(), log = events(meta.id);
    for (let i = 0; i < log.length; i++) {
      const event = log[i];
      if (event.attemptId !== meta.id || event.seq !== i + 1 || event.type !== 'action' || !game.legalActions().some(a => a.id === event.action) || !game.step(event.action)) throw Error('History cannot be replayed');
    }
    return { game, next: log.length + 1 };
  }
  function guideState(id) { try { return JSON.parse(sessionStorage.getItem(prefix + 'guide:' + id)); } catch { return null; } }
  function saveGuide() { if (active?.guide) try { sessionStorage.setItem(prefix + 'guide:' + active.meta.id, JSON.stringify(active.guide)); } catch { /* optional UI state */ } }
  function guideChange(value) { if (!active?.guide) return; active.guide = value === 'active' ? training.resume(active.guide, state()) : { ...active.guide, status: value }; saveGuide(); render(); }

  const coach = window.ContextualGuide.mount($('contextual-guide'), {
    steps: training.steps, order: training.order, language: () => locale.language, idleDelay: 18000,
    placement: (r, size, view) => ({ placement: view.width <= 480 ? 'bottom' : 'top', left: 12, top: view.width <= 480 ? Math.max(12, view.height - size.height - 12) : Math.max(12, Math.min(view.height * .08, view.height - size.height - 12)), width: Math.min(340, view.width - 24) }),
    labels: () => locale.language === 'vi' ? { step: 'Bước', hint: 'Gợi ý thêm', moreHint: 'Gợi ý tiếp', idleHint: 'Cần gợi ý?', dismiss: 'Ẩn hướng dẫn', skip: 'Bỏ qua hướng dẫn', aria: 'Hướng dẫn theo ngữ cảnh' } : { step: 'Step', hint: 'More help', moreHint: 'Another hint', idleHint: 'Need a hint?', dismiss: 'Hide guidance', skip: 'Skip guidance', aria: 'Contextual guidance' },
    onDismiss: () => guideChange('paused'), onSkip: () => guideChange('skipped'),
  });
  function announce(value) { $('announce').textContent = text(value); }
  function fail(error) { $('error').hidden = false; $('error').textContent = text(error); }
  function actionButton(label, id, cls, guideStep) {
    const b = button(label, () => perform(id), cls); b.dataset.action = id;
    if (guideStep && active?.guide?.status === 'active' && active.guide.step === guideStep) { b.dataset.guideStep = guideStep; b.classList.add('guide-target'); }
    return b;
  }
  function perform(id) {
    if (!active || !legal(id)) return;
    try {
      const before = state();
      const eventId = uuid();
      const list = events(active.meta.id);
      if (list.length !== active.next - 1 || list.some((e, i) => e.seq !== i + 1)) throw Error('History changed in another tab. Reopen the attempt from history.');
      writeOnce(eventKey(active.meta.id, active.next, eventId), { type: 'action', action: id, eventId, attemptId: active.meta.id, seq: active.next, at: new Date().toISOString() });
      if (events(active.meta.id).filter(e => e.seq === active.next).length !== 1) throw Error('Concurrent history conflict. Records were preserved for review.');
      if (!api.step(id)) throw Error('Action rejected');
      active.next++;
      active.guide = id === 'continue' ? training.finish(active.guide, before) : training.after(active.guide, id, 'game', state()); saveGuide();
      render(id);
    } catch (error) { fail(error.message); }
  }
  function start() {
    const id = uuid(), meta = { id, mode: 'home', revision: content.revision, rulesVersion: rules.version, fingerprint, startedAt: new Date().toISOString() };
    try { writeOnce(metaKey(id), meta); } catch (error) { fail(error.message); return; }
    api = makeApi(); window.__GA__ = api; active = { meta, next: 1, guide: training.fresh() }; saveGuide(); render();
  }
  function resume(meta) {
    try { const restored = restore(meta); api = restored.game; window.__GA__ = api; active = { meta, next: restored.next, guide: training.reconcile(guideState(meta.id), api.state()) }; render(); }
    catch (error) { fail(error.message); }
  }
  function endAttempt() {
    if (!active) return;
    active = null; api = makeApi(); window.__GA__ = api; render();
  }
  function art(symbol) { const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), use = document.createElementNS(ns, 'use'); svg.setAttribute('viewBox', '0 0 800 340'); svg.classList.add('scene-art'); svg.setAttribute('aria-hidden', 'true'); use.setAttribute('href', 'field-scenes.svg#' + symbol); svg.append(use); return svg; }
  function heading(parent, title, subtitle) { const h = el('h2', title); h.tabIndex = -1; add(parent, h); if (subtitle) add(parent, el('p', subtitle, 'muted')); return h; }
  function missionMap(current, done = false) {
    const nav = el('nav', undefined, 'mission-map'); nav.setAttribute('aria-label', text('Mission journey'));
    content.cases.forEach((d, i) => { const item = el('div', undefined, 'journey-stop ' + (done || i < current ? 'filed' : i === current ? 'current' : 'locked')); add(item, el('span', String(i + 1).padStart(2, '0'), 'stop-number'), el('b', d.title), el('small', done || i < current ? 'Field note filed' : i === current ? 'Active mission' : 'Not visited')); nav.append(item); });
    return nav;
  }
  function scene(d, s) {
    const wrap = el('section', undefined, 'adventure-scene');
    const stage = el('div', undefined, 'illustrated-stage'); stage.append(art(d.id.toLowerCase()));
    add(stage, el('span', 'FICTIONAL FIELD SCENE', 'fiction-tag'));
    for (const [index, location] of d.locations.entries()) {
      const label = locale.language === 'vi' ? location.labelVi : location.label;
      const b = actionButton((s.discovered.includes(location.id) ? '✓ ' : '◉ ') + label, 'discover-' + location.id, 'scene-hotspot', 'scene');
      b.setAttribute('aria-pressed', String(s.discovered.includes(location.id)));
      const spots = [[22, 63], [72, 49], [52, 24], [80, 72]]; b.style.left = spots[index % spots.length][0] + '%'; b.style.top = spots[index % spots.length][1] + '%';
      b.disabled = s.discovered.includes(location.id); stage.append(b);
    }
    wrap.append(stage);
    const places = el('div', undefined, 'location-strip');
    for (const location of d.locations) {
      const panel = el('section', undefined, 'location-card' + (s.discovered.includes(location.id) ? ' found' : ''));
      const label = locale.language === 'vi' ? location.labelVi : location.label;
      add(panel, el('b', label), el('span', s.discovered.includes(location.id) ? 'Location searched' : 'Unsearched location', 'meta'));
      if (s.discovered.includes(location.id)) for (const id of location.cards) {
        const card = content.cards[id], cardButton = actionButton((s.collected.includes(id) ? '✓ ' + text('Collected') + ' · ' : '+ ' + text('Collect clue') + ' · ') + id, 'collect-' + id, 'clue-pick', 'collect');
        cardButton.disabled = s.collected.includes(id); add(panel, cardButton, raw('small', card.text));
      }
      places.append(panel);
    }
    wrap.append(places); return wrap;
  }
  function sourceCard(id, selected = false) {
    const card = content.cards[id], box = el('article', undefined, 'source-clue' + (selected ? ' selected' : ''));
    add(box, el('span', 'SOURCE CLUE · ' + id, 'eyebrow'), raw('p', card.text), el('small', loc(card)), el('small', card.sourceId + ' · ' + card.teacherReview.replace('_', ' ')));
    return box;
  }
  function feedbackNode(value, cls = '') { const node = el('p', undefined, cls); node.textContent = feedbackText(value); node.lang = locale.feedbackLanguage; return node; }
  function board(d, s) {
    const wrap = el('section', undefined, 'mission-board');
    if (d.id === 'H1') {
      add(wrap, el('span', 'FIELD SURVEY', 'eyebrow'), el('h3', 'Classify the site', 'board-title'), el('p', 'Use the observed landscape and built heritage, then check the general rule.', 'meta'));
    } else if (d.id === 'H2') {
      add(wrap, el('span', 'EVIDENCE WEAVE', 'eyebrow'), el('h3', 'Build the cultural finding', 'board-title'), el('p', 'Compare the specific singing clue with a broader Unit 6 example before linking a supporting card.', 'meta'));
      const weave = el('div', undefined, 'weave-board');
      for (const id of d.compareCards) {
        const card = content.cards[id], b = actionButton((s.compared.includes(id) ? '✓ ' + text('Compared') + ' · ' : text('Compare') + ' · ') + id, 'compare-' + id, 'weave-clue');
        b.disabled = s.compared.includes(id); add(weave, b, raw('small', card.text));
      }
      wrap.append(weave);
    } else if (d.id === 'H3') {
      add(wrap, el('span', 'CAMPAIGN BOARD', 'eyebrow'), el('h3', 'Build two participation lanes', 'board-title'), el('p', 'Connect an online activity and a student-group idea to their own lanes.', 'meta'));
    } else {
      add(wrap, el('span', 'PROPOSAL WORKBENCH', 'eyebrow'), el('h3', 'Arrange the folk-club proposal', 'board-title'), el('p', 'Place both proposal parts, choose the approach, then attach supporting evidence.', 'meta'));
      const steps = el('div', undefined, 'proposal-steps');
      for (const item of d.planSteps) {
        const b = actionButton((s.plan.includes(item.id) ? '✓ ' : '+ ') + item.label, 'arrange-' + item.id);
        b.disabled = s.plan.includes(item.id); steps.append(b);
      }
      const ordered = el('ol', undefined, 'plan-track');
      for (const item of s.plan) { const def = d.planSteps.find(x => x.id === item); if (def) ordered.append(el('li', def.label)); }
      add(wrap, steps, ordered);
    }
    const choices = el('div', undefined, 'finding-track');
    for (const [id, label] of d.options) { const b = actionButton(label, 'finding-' + id, 'finding-chip', 'finding'); b.setAttribute('aria-pressed', String(s.choice === id)); choices.append(b); }
    add(wrap, choices);
    const evidence = el('div', undefined, 'evidence-connectors');
    d.slots.forEach((slot, i) => {
      const column = el('section', undefined, 'evidence-slot'); add(column, el('b', slot));
      if (s.links[i]) column.append(sourceCard(s.links[i], true));
      else add(column, el('p', 'Choose a collected clue below.', 'meta'));
      const connect = el('div', undefined, 'connect-actions');
      for (const cardId of s.collected) {
        if (s.links.some((value, index) => index !== i && value === cardId)) continue;
        const b = actionButton(text('Connect') + ' ' + cardId + ' ' + text('to') + ' ' + text(slot), 'connect-' + i + '-' + cardId, 'connect-button', 'link'); b.disabled = s.links[i] === cardId; connect.append(b);
      }
      column.append(connect); evidence.append(column);
    });
    wrap.append(evidence);
    const test = actionButton(d.id === 'H3' ? 'Test participation plan' : d.id === 'H4' ? 'Present proposal' : 'Test finding', 'test-finding', 'primary', 'test');
    test.disabled = !legal('test-finding'); add(wrap, test);
    return wrap;
  }
  function missionHints(d, s) {
    const level = s.hints[d.id] || 0, box = el('div', undefined, 'hint-box');
    if (level) add(box, el('b', 'Field note ' + level + ' / 2'), el('p', text(d.hints[Math.min(level - 1, d.hints.length - 1)])));
    const h = button(level ? (level >= 2 ? 'Hide field note' : 'Another hint') : 'Need a hint?', () => {
      if (level >= 2) { /* hint history remains; hide is view state only */ box.hidden = true; }
      else perform('hint');
    }); h.setAttribute('aria-expanded', String(level > 0)); add(box, h); return box;
  }
  function feedback(d, s) {
    const f = s.feedback, panel = el('section', undefined, 'resolution-scene ' + (f.correct ? 'resolved' : 'needs-work'));
    add(panel, el('span', f.correct ? 'FIELD NOTE FILED' : 'RECHECK THE EVIDENCE', 'resolution-stamp'), heading(panel, f.correct ? 'Finding supported' : 'Something does not line up', d.title));
    const sceneEcho = art(d.id.toLowerCase()); sceneEcho.classList.add('resolution-art'); panel.append(sceneEcho);
    if (f.correct) add(panel, feedbackNode(d.rationale, 'feedback-copy'));
    else {
      const hintIndex = Math.min((s.hints[d.id] || 0), d.hints.length - 1);
      add(panel, feedbackNode(f.classification ? d.hints[hintIndex] : d.hints[0], 'feedback-copy'));
      if (f.slots.some(ok => !ok)) add(panel, el('p', 'One connected clue does not support the role shown on the board. Compare the source location and wording, then revise.', 'feedback-copy'));
      add(panel, el('p', 'Your collected clues stay available. You can change the finding or reconnect a clue.', 'meta'));
    }
    for (const id of s.links.filter(Boolean)) panel.append(sourceCard(id));
    const revise = f.correct ? actionButton('Continue journey', 'continue', 'primary', 'feedback') : actionButton('Revise mission', 'revise', 'primary', 'feedback');
    add(panel, revise, el('p', 'First-pass points: ' + s.submissions.find(x => x.caseId === d.id).firstScore + ' / 25 · Claimed result; mastery not assessed.', 'meta'));
    return panel;
  }
  function reportPanel(s) {
    const summary = rules.report(s, content), panel = el('section', undefined, 'final-report');
    add(panel, el('span', 'INVESTIGATION COMPLETE', 'resolution-stamp'), heading(panel, 'The field report', 'Four missions completed. Review the evidence trail and your first-pass performance.'));
    for (const row of summary.cases) { const d = content.cases.find(c => c.id === row.caseId); add(panel, add(el('div', undefined, 'report-line'), el('b', row.caseId + ' · ' + d.title), el('span', row.completed ? 'Finding filed' : 'Not complete'), el('small', row.linkedIds.join(', ') || 'No final evidence link'), el('strong', row.firstScore + ' / 25'))); }
    add(panel, el('p', 'First-pass score ' + summary.score + ' / 100. This local, client-reported score does not establish mastery.', 'notice'));
    const out = el('textarea'); out.readOnly = true; out.hidden = true; out.setAttribute('aria-label', 'Copyable result');
    add(panel, button('Show copyable report', () => { out.hidden = false; out.value = JSON.stringify({ attempt: active.meta, result: summary, submissions: s.submissions, eventCount: active.next - 1 }, null, 2); out.focus(); out.select(); }), button('New investigation', endAttempt, 'primary'), out);
    return panel;
  }
  function render(focus) {
    $('error').hidden = true; $('error').textContent = ''; const app = $('app'), panel = el('section', undefined, 'panel'); app.replaceChildren(panel);
    const s = state(); document.body.dataset.phase = active ? s.phase : 'home';
    $('mode').textContent = text(active ? 'Home learning' : 'Home learning · self-guided');
    $('progress').value = Math.min(4, s.index + Number(s.phase === 'feedback' && s.feedback?.correct));
    $('progress-label').textContent = s.phase === 'briefing' ? text('Ready for the field') : s.phase === 'completed' ? text('Four missions filed') : text('Mission') + ' ' + Math.min(4, s.index + 1) + ' / 4';
    $('score').textContent = text('First-pass score') + ' ' + rules.report(s, content).score + ' / 100';
    if (!active) {
      heading(panel, 'A field archive needs an investigator', 'Explore four fictional learning scenes. Use source clues to support each finding.');
      add(panel, missionMap(0), el('p', 'The settings are fictional. Source clues are paraphrases with printed and PDF locations; teacher verification is pending.', 'notice'));
      add(panel, button('Start a guided investigation', start, 'primary'));
      const latest = records().find(meta => meta.revision === content.revision && meta.fingerprint === fingerprint && !events(meta.id).some(e => e.type === 'abandoned') && (() => { try { return restore(meta).game.status() === 'playing'; } catch { return false; } })());
      if (latest) add(panel, button('Continue investigation', () => resume(latest)));
    } else if (s.phase === 'briefing') {
      heading(panel, 'Mission 1 · Survey the field', 'No timer. Explore a location, collect a source clue and build your own supported finding.');
      add(panel, missionMap(0), art('h1'), el('p', 'This illustrated site is fictional. Evidence cards are sourced paraphrases; the game scenario is a design inference.', 'notice'), actionButton('Enter the field', 'begin', 'primary', 'scene'));
    } else if (s.phase === 'mission') {
      const d = content.cases[s.index]; heading(panel, 'Mission ' + (s.index + 1) + ' · ' + d.title, d.mission);
      add(panel, missionMap(s.index), scene(d, s), missionHints(d, s), board(d, s));
    } else if (s.phase === 'feedback') panel.append(feedback(content.cases[s.index], s));
    else if (s.phase === 'completed') panel.append(reportPanel(s));
    if (active && !['completed'].includes(s.phase)) add(panel, button('Pause and leave investigation', endAttempt));
    if (focus) {
      const target = panel.querySelector('[data-guide-step]:not(:disabled)') || [...panel.querySelectorAll('[data-action]')].find(n => n.dataset.action === focus && !n.disabled) || panel.querySelector('h2');
      target?.focus({ preventScroll: true });
    }
    renderHistory();
    const step = active?.guide?.status === 'active' ? active.guide.step : null;
    const guideTarget = step ? panel.querySelector(training.steps[step].target + ':not(:disabled)') : null;
    coach.update(guideTarget ? step : null, guideTarget);
  }
  function renderHistory() {
    const list = $('history-list'); list.replaceChildren();
    const all = records(); if (!all.length) { list.append(el('p', 'No attempts yet.', 'muted')); return; }
    for (const meta of all) {
      const oldRevision = meta.revision !== content.revision || meta.fingerprint !== fingerprint;
      const log = events(meta.id), row = el('div', undefined, 'result-row');
      const label = oldRevision ? 'Historical · previous revision · read-only' : log.some(e => e.type === 'abandoned') ? 'Ended' : 'In progress';
      const status = el('span'); status.append(document.createTextNode(meta.startedAt + ' · '), el('b', label)); row.append(status);
      if (!oldRevision && !active && !log.some(e => e.type === 'abandoned')) add(row, button('Resume', () => resume(meta)));
      const rawLog = el('textarea'); rawLog.hidden = true; rawLog.readOnly = true; rawLog.setAttribute('aria-label', 'Attempt history');
      add(row, button(oldRevision ? 'View preserved history' : 'View event log', () => { rawLog.hidden = false; rawLog.value = JSON.stringify({ attempt: meta, events: log }, null, 2); rawLog.focus(); rawLog.select(); }), rawLog);
      list.append(row);
    }
  }
  function openHelp() {
    if (active && active.guide?.status !== 'completed') { if (active.guide.status !== 'active') guideChange('active'); else coach.position(); return; }
    const body = $('guide-body'); body.replaceChildren(); add(body, el('p', 'Explore each place, collect source clues, and use them to build a finding or plan. The setting is fictional; source cards show their origin and page.'));
    const list = el('ol'); for (const d of content.cases) list.append(el('li', d.title + ' · ' + d.mission)); add(body, list);
    if (!$('guide').open) $('guide').showModal();
  }
  $('help').addEventListener('click', openHelp);
  $('language').addEventListener('click', () => { locale.setLanguage(locale.language === 'vi' ? 'en' : 'vi'); try { sessionStorage.setItem('heritage-ui-language', locale.language); } catch {} applyStaticLanguage(); render(); });
  $('feedback-language').addEventListener('change', event => { locale.setFeedbackLanguage(event.target.value || null); try { sessionStorage.setItem('heritage-feedback-language', event.target.value); } catch {} if (active) render(); });
  $('close-guide').addEventListener('click', () => $('guide').close());
  function applyStaticLanguage() {
    document.documentElement.lang = locale.language;
    document.querySelectorAll('[data-ui]').forEach(node => { if (!node.dataset.original) node.dataset.original = node.textContent; node.textContent = text(node.dataset.original); });
    $('language').textContent = locale.language === 'vi' ? 'EN' : 'VI';
    $('feedback-language').setAttribute('aria-label', text('Feedback language'));
  }
  const checks = ['Source identity and page locations remain attached to every clue.', 'Fictional scenes and design inferences are not presented as textbook facts.', 'Every answer relationship and feedback item has been checked.', 'Content rights and local result limitations have been reviewed.'];
  function reviewDesk() {
    for (const label of checks) { const input = el('input'); input.type = 'checkbox'; const line = el('label', undefined, 'check'); add(line, input, el('span', label)); $('checks').append(line); }
    $('logic-list').replaceChildren();
    for (const d of content.cases) { const item = el('article', undefined, 'teacher-file'); add(item, el('h3', d.id + ' · ' + d.title), el('p', d.mission), el('p', 'Design inference · fictional scene'), el('p', 'Accepted source IDs: ' + d.accepted.map(row => row.join(' / ')).join(' · '), 'meta')); $('logic-list').append(item); }
    $('approve').addEventListener('click', () => {
      if ($('approve').disabled || !fingerprint) return;
      try { writeOnce(prefix + 'review-event:' + uuid(), { fingerprint, decision: 'confirmed', at: new Date().toISOString() }); localStorage.setItem(prefix + 'review:' + fingerprint, JSON.stringify({ confirmed: true })); updateReview(); } catch { $('review-status').textContent = text('Local confirmation could not be stored.'); }
    });
    $('revoke').addEventListener('click', () => { if (!fingerprint) return; try { writeOnce(prefix + 'review-event:' + uuid(), { fingerprint, decision: 'removed', at: new Date().toISOString() }); localStorage.removeItem(prefix + 'review:' + fingerprint); } catch { return; } for (const box of $('checks').querySelectorAll('input')) box.checked = false; updateReview(); });
    for (const input of $('checks').querySelectorAll('input')) input.addEventListener('change', updateReview);
  }
  function updateReview() {
    const valid = $('checks').querySelectorAll('input:checked').length === checks.length;
    $('approve').disabled = !fingerprint || !valid;
    $('review-status').textContent = text('Teacher review is pending. Local confirmation is not authenticated publication.');
  }
  function populateSources() {
    $('source-title').textContent = content.source.title + ' · ' + content.source.id;
    for (const card of Object.values(content.cards)) $('source-list').append(sourceCard(card.id));
    for (const item of content.vocabulary) add($('vocabulary-list'), add(el('article', undefined, 'source-clue'), raw('b', item.id + ' · ' + item.term), raw('p', item.meaning), el('small', 'Print ' + item.printedPage + ' / PDF ' + item.pdfPage)));
  }
  function applySavedLocales() {
    try { const uiLanguage = sessionStorage.getItem('heritage-ui-language') || 'vi', feedbackLanguage = sessionStorage.getItem('heritage-feedback-language') || ''; locale = window.HeritageLocale.create(uiLanguage, feedbackLanguage || null); $('feedback-language').value = feedbackLanguage; } catch { locale = window.HeritageLocale.create('vi'); }
  }
  async function boot() {
    try {
      rules.validate(content); api = makeApi(); window.__GA__ = api; applySavedLocales(); applyStaticLanguage(); populateSources(); reviewDesk();
      if (crypto.subtle) fingerprint = await attemptFingerprint();
      updateReview(); render(); document.documentElement.dataset.heritageReady = 'true';
    } catch (error) { $('app').replaceChildren(add(el('section', undefined, 'panel'), el('h2', 'Content blocked'), el('p', 'Teacher action required: ' + error.message, 'notice'))); }
  }
  window.addEventListener('storage', event => { if (event.key?.startsWith(prefix)) renderHistory(); });
  void boot();
})();
