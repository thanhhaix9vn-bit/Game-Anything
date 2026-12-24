(function () {
  'use strict';
  const content = window.HeritageContent, rules = window.HeritageRules;
  const $ = id => document.getElementById(id);
  let savedLanguage;
  try { savedLanguage = sessionStorage.getItem('heritage-ui-language'); } catch { /* optional */ }
  const locale = window.HeritageLocale.create(savedLanguage || 'vi');
  const t = value => locale.text(value);
  const staticUi = [...document.querySelectorAll('[data-ui]')].map(node => [node, node.textContent]);
  function applyLanguage() {
    document.documentElement.lang = locale.language;
    for (const [node, original] of staticUi) node.textContent = t(original);
    $('language').textContent = locale.language === 'vi' ? 'EN' : 'VI';
    $('language').setAttribute('aria-label', locale.language === 'vi' ? 'Switch interface to English' : 'Chuyển giao diện sang tiếng Việt');
  }
  const el = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = t(text);
    if (cls) node.className = cls;
    return node;
  };
  const raw = (tag, text, cls) => { const node = el(tag, undefined, cls); node.textContent = text; node.lang = 'en'; return node; };
  const feedbackText = (text, cls) => {
    const node = el('p', undefined, cls);
    node.textContent = locale.feedback(text); node.lang = locale.feedbackLanguage; return node;
  };
  const linkLabel = slot => locale.language === 'vi' ? 'Nối vào ' + t(slot) : 'Link to ' + slot;
  const add = (parent, ...children) => { parent.append(...children); return parent; };
  const button = (label, action, cls) => {
    const b = el('button', label, cls); b.type = 'button'; b.addEventListener('click', action); return b;
  };
  const page = value => Array.isArray(value) ? value[0] + '–' + value[1] : String(value);
  const locationText = c => c.section + (c.paragraph ? ', paragraph ' + c.paragraph : '') +
    ' · print ' + page(c.printedPage) + ' / PDF ' + page(c.pdfPage);
  const prefix = 'heritage-dossier:v1:';
  const memory = new Map();
  let fingerprint = null, approved = false, active = null, api, persistent = true, hintCase = null, hintLevel = 0;
  const training = window.HeritageGuide;
  const coach = window.ContextualGuide.mount($('contextual-guide'), {
    steps: training.steps, order: training.order, language: () => locale.language,
    idleDelay: 18000,
    placement: (rect, size, viewport) => {
      const width = Math.min(330, viewport.width - 24);
      if (viewport.width <= 480)
        return { placement: 'bottom', left: 12, top: Math.max(12, viewport.height - size.height - 12), width };
      const left = active?.guide?.step === 'feedback'
        ? viewport.width - width - 12
        : Math.max(12, Math.min(viewport.width - width - 12, rect.left + rect.width / 2 - width / 2));
      return { placement: active?.guide?.step === 'feedback' ? 'right' : 'top', left,
        top: Math.max(12, Math.min(viewport.height * 0.08, viewport.height - size.height - 12)), width };
    },
    labels: () => locale.language === 'vi'
      ? { step: 'Bước', hint: 'Gợi ý thêm', moreHint: 'Gợi ý tiếp', idleHint: 'Cần gợi ý?', dismiss: 'Ẩn hướng dẫn', skip: 'Bỏ qua hướng dẫn', aria: 'Hướng dẫn theo ngữ cảnh' }
      : { step: 'Step', hint: 'More help', moreHint: 'Another hint', idleHint: 'Need a hint?', dismiss: 'Hide guidance', skip: 'Skip guidance', aria: 'Contextual guidance' },
    onDismiss: () => guideChange('paused'), onSkip: () => guideChange('skipped'),
  });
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
    $('storage-note').textContent = t(persistent
      ? 'Anonymous history is stored in this browser. Results are client-reported.'
      : 'Storage unavailable. New actions are kept in memory for this page only. Copy the report before closing.');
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
    const illustration = art(d.id.toLowerCase(), '0 0 800 340', 'scene-art');
    if (window.innerWidth <= 480) {
      stage.style.display = 'flex'; stage.style.flexWrap = 'wrap'; stage.style.paddingBottom = '.35rem';
      illustration.style.flex = '0 0 100%';
    }
    add(stage, illustration);
    for (const [label, card, x, y] of info.points) {
      const b = highlight(actionButton('Inspect ' + label, 'inspect-' + card, 'hotspot', 'scene'), 'scene');
      b.style.left = x + '%'; b.style.top = y + '%';
      if (window.innerWidth <= 480) {
        b.style.position = 'static'; b.style.transform = 'none'; b.style.minHeight = '44px';
        b.style.flex = '1 1 40%'; b.style.whiteSpace = 'normal'; b.style.margin = '.15rem';
      }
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
        el('span', d.id + ' · ' + t(status), 'file-status'), el('b', d.title)));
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
  // Guide preferences are separate from immutable attempt events and never imply achievement.
  function saveGuide() {
    if (!active?.guide) return;
    try { sessionStorage.setItem(prefix + 'guide:' + active.meta.id, JSON.stringify(active.guide)); }
    catch { /* guidance remains available in memory */ }
  }
  function loadGuide(id, s) {
    let saved = null;
    try { saved = JSON.parse(sessionStorage.getItem(prefix + 'guide:' + id)); } catch { /* optional UI state */ }
    return training.reconcile(saved, s);
  }
  function guideChange(status) {
    if (!active?.guide) return;
    active.guide = status === 'active' ? training.resume(active.guide, state()) : { ...active.guide, status };
    saveGuide();
    if ($('guide').open) $('guide').close();
    render();
  }
  function inH1() { return active && state().index === 0 && ['editing', 'feedback'].includes(state().phase); }
  function canResumeGuide() {
    return inH1() && (state().phase !== 'feedback' || active.guide.step === 'feedback');
  }
  function help() {
    if (inH1() && active.guide.status !== 'completed' && canResumeGuide()) {
      if (active.guide.status !== 'active') active.guide = training.resume(active.guide, state());
      if (active.guide.status === 'active') { saveGuide(); render(); return; }
    }
    const body = $('guide-body'); body.replaceChildren();
    add(body, el('p', 'You are a field investigator. Explore the scene, read source cards, choose a finding and connect evidence.'));
    if (inH1()) {
      const status = t(active.guide.status === 'active' ? 'In progress' :
        active.guide.status === 'paused' ? 'Guide paused' :
          active.guide.status === 'skipped' ? 'Guide skipped' : 'Guide completed');
      add(body, el('p', (locale.language === 'vi' ? 'Hướng dẫn H1 · ' : 'H1 guide · ') + status, 'notice'));
      if (canResumeGuide()) add(body, button('Resume H1 guide', () => guideChange('active'), 'primary'));
      else add(body, el('p', 'Continue or revise the current finding. Start a new guided play to practise all steps.', 'meta'));
    } else {
      add(body, el('p', 'Start guided play from the briefing to practise inside H1. You can use the same explore, connect and submit steps in every dossier.', 'notice'));
    }
    const list = el('ol');
    for (const id of training.order) {
      const copy = training.steps[id][locale.language] || training.steps[id].vi;
      add(list, el('li', copy.title + ' · ' + copy.text));
    }
    add(body, list, el('p', 'Chọn Inspect để mở chứng cứ, chọn nhận định, nối thẻ rồi nộp. Nếu cần, hãy sửa theo phản hồi.', 'meta'));
    if (!$('guide').open) $('guide').showModal();
  }
  $('help').addEventListener('click', help);
  $('language').addEventListener('click', () => {
    locale.setLanguage(locale.language === 'vi' ? 'en' : 'vi');
    try { sessionStorage.setItem('heritage-ui-language', locale.language); } catch { /* optional */ }
    applyLanguage();
    if ($('guide').open) $('guide').close();
    if (api) render();
  });
  applyLanguage();
  $('close-guide').addEventListener('click', () => $('guide').close());
  function guidedStep(step) { return inH1() && active.guide.status === 'active' && active.guide.step === step; }
  function highlight(node, step) {
    if (guidedStep(step)) { node.classList.add('guide-target'); node.dataset.guideStep = step; }
    return node;
  }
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
    const game = makeApi(), events = recordsFor(meta.id);
    for (let i = 0; i < events.length; i++) {
      const e = events[i];
      if (e.attemptId !== meta.id || e.seq !== i + 1 || e.type !== 'action' || !isLegal(game, e.action) || !game.step(e.action))
        throw Error('History cannot be replayed');
    }
    return { game, next: events.length + 1 };
  }
  function start() {
    const id = uuid();
    const meta = { id, mode: 'home', revision: content.revision, fingerprint, startedAt: new Date().toISOString() };
    try { writeOnce(metaKey(id), meta); }
    catch (e) { announce(e.message); return; }
    api = makeApi(); window.__GA__ = api;
    active = { meta, next: 1, guide: training.fresh() }; saveGuide();
    render();
  }
  function perform(id, origin = 'other') {
    if (!active || !isLegal(api, id)) return;
    try {
      const before = state();
      appendEvent({ type: 'action', action: id });
      if (!api.step(id)) throw Error('Action rejected');
      active.next++;
      if (id === 'next') {
        active.guide = training.finish(active.guide, before);
      } else {
        active.guide = training.after(active.guide, id, origin, id === 'edit' ? before : api.state());
      }
      saveGuide();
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
    if (meta.mode === 'classroom') { fail('Legacy attempt is read-only.'); return; }
    try {
      const restored = restore(meta);
      api = restored.game; window.__GA__ = api;
      active = { meta, next: restored.next, guide: loadGuide(meta.id, api.state()) };
      render();
    } catch (e) { fail(e.message); }
  }
  function announce(text) { $('announce').textContent = t(text); }
  function fail(text) { $('error').textContent = t(text); $('error').hidden = false; }
  function actionButton(label, id, cls, origin = 'other') {
    const b = button(label, () => perform(id, origin), cls);
    b.dataset.action = id; b.dataset.origin = origin; return b;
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
    $('mode').textContent = t(active ? 'Home learning' : 'Player briefing');
    $('progress').value = Math.min(s.index, 4) + Number(s.phase === 'feedback' && s.feedback?.correct);
    $('progress').value = Math.min(4, $('progress').value);
    $('progress-label').textContent = s.phase === 'briefing' ? t('Briefing') :
      s.phase === 'completed' ? (locale.language === 'vi' ? 'Hoàn thành 4 / 4' : '4 / 4 complete') :
        (locale.language === 'vi' ? 'Hồ sơ ' : 'Dossier ') + (s.index + 1) + ' / 4';
    const report = rules.report(s, content);
    $('score').textContent = (locale.language === 'vi' ? 'Điểm lần đầu ' : 'First-pass score ') + report.score + ' / 100';
    if (!active) {
      heading(panel, 'Choose how to start', 'You are a field investigator. Explore the scene and link evidence to support a finding.');
      const actions = el('div', undefined, 'actions start-actions');
      add(actions, button('Start guided play', start, 'primary'));
      const latest = getRecords().find(meta => {
        if (!['home', 'preview'].includes(meta.mode) || recordsFor(meta.id).some(e => e.type === 'abandoned')) return false;
        try { return restore(meta).game.status() === 'playing'; } catch { return false; }
      });
      if (latest) add(actions, button('Continue learning', () => resume(latest)));
      const desk = button('Teacher desk', () => {
        $('teacher').open = true; $('teacher').scrollIntoView(); $('teacher').querySelector('summary').focus();
      });
      add(actions, desk); add(panel, actions, el('p', 'Review is optional for local play. Teacher desk is for content review.', 'notice'));
      add(panel, dossierBoard(0));
    } else if (s.phase === 'briefing') {
      heading(panel, 'Open the first dossier', 'You are the investigator. H1 will guide you through the real task. No time limit.');
      add(panel, dossierBoard(0));
      add(panel, actionButton('Begin investigation', 'start', 'primary'));
    } else if (s.phase === 'editing') {
      const d = content.cases[s.index];
      heading(panel, d.id + ' · ' + d.title, d.titleVi);
      if (s.index === 1 && active.guide.status === 'completed')
        add(panel, el('p', 'H1 guide completed. You can reopen help at any time.', 'notice'));
      add(panel, raw('p', d.scenario, 'mission-text'), scene(d, s));
      const strip = el('div', undefined, 'mission-tools');
      const hint = button(hintCase === d.id ? (hintLevel === 3 ? 'Hide hint' : 'Next hint') : 'Need a hint?', () => {
        hintLevel = hintCase === d.id ? (hintLevel + 1) % 4 : 1;
        hintCase = hintLevel ? d.id : null; render();
      });
      hint.setAttribute('aria-expanded', String(hintCase === d.id));
      add(strip, hint, el('span', s.seen.length + ' / ' + d.cards.length +
        (locale.language === 'vi' ? ' thẻ đã mở' : ' source cards inspected'), 'meta'));
      add(panel, strip);
      if (hintCase === d.id) {
        const lastHint = locale.language === 'vi' ? 'Đọc vị trí nguồn và đối chiếu nội dung thẻ với từng ô.' :
          'Check the source location and compare each card with the slot.';
        const hints = [t(d.hints[0]), t(d.hints[1]), lastHint];
        add(panel, el('p', (locale.language === 'vi' ? 'Gợi ý ' : 'Hint ') + hintLevel + ' / 3 · ' + hints[hintLevel - 1], 'notice'));
        if (hintLevel < 3) add(panel, button('Hide hint', () => { hintCase = null; hintLevel = 0; render(); }));
      }
      const layout = el('div', undefined, 'layout'), evidence = el('section', undefined, 'box'), finding = el('section', undefined, 'box');
      add(evidence, el('span', '01 · EXPLORE', 'eyebrow'), el('h3', 'Evidence drawer'),
        el('p', 'Open a card to read its source. Link it using a button or drag it to a slot.', 'meta'));
      const cards = el('div', undefined, 'cards');
      for (const id of d.cards) {
        const b = highlight(highlight(actionButton('', 'inspect-' + id, 'evidence-card', 'card'), 'card'), 'link');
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
        add(detail, el('span', 'SOURCE PARAPHRASE', 'eyebrow'), el('b', c.id), raw('p', c.text), el('p', locationText(c), 'meta'));
        if (guidedStep('read')) add(detail, highlight(button('I read the source · Continue', () => {
          active.guide = { ...active.guide, step: 'choose' }; saveGuide(); render('guide-read');
        }, 'primary'), 'read'));
        d.slots.forEach((slot, i) => {
          const id = 'link-' + i + '-' + c.id;
          const b = highlight(actionButton(linkLabel(slot), id), 'link'); b.disabled = !isLegal(api, id);
          add(detail, b);
        });
        add(evidence, detail);
      }
      add(finding, el('span', '02 · CONNECT', 'eyebrow'), el('h3', 'Evidence board'),
        el('p', '1 · Choose the classification or main idea.', 'meta'));
      const choices = el('div', undefined, 'choices');
      for (const [id, label] of d.options) {
        const b = highlight(actionButton('', 'classify-' + id, 'finding-choice'), 'choose');
        if (optionArt[id]) {
          const pictures = el('span', undefined, 'choice-art');
          for (const icon of optionArt[id].split(' ')) add(pictures, art('clue-' + icon));
          add(b, pictures);
        }
        add(b, raw('span', label)); b.setAttribute('aria-pressed', String(s.choice === id)); add(choices, b);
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
      const submit = highlight(actionButton('Submit finding', 'submit', 'primary'), 'submit'); submit.disabled = !isLegal(api, 'submit');
      add(finding, add(el('div', undefined, 'actions'), submit));
      add(finding, el('p', (s.choice ? '✓ ' + t('Finding selected') : t('Finding needed')) + ' · ' +
        s.links.filter(Boolean).length + ' / ' + d.slots.length + (locale.language === 'vi' ? ' đã nối · ' : ' links · ') +
        t(isLegal(api, 'submit') ? 'Ready to submit' : 'Select a finding and fill every slot to submit'), 'meta'));
      add(layout, evidence, finding); add(panel, layout);
    } else if (s.phase === 'feedback') {
      const d = content.cases[s.index], f = s.feedback;
      heading(panel, f.correct ? 'Finding supported' : 'Review your finding', d.id + ' · ' + t('Submission feedback'));
      const box = el('div', undefined, 'feedback' + (f.correct ? ' good' : ''));
      if (f.correct) add(box, el('span', 'FILE SUPPORTED', 'stamp'));
      add(box, el('b', t(f.classification ? 'Classification · Correct' : 'Classification · Needs revision')));
      if (!f.classification) {
        let explanation = d.hints[0];
        if (d.id === 'H1') {
          const reasons = {
            natural: 'Natural alone leaves out the old temple.',
            cultural: 'Cultural alone leaves out the natural landscape.',
            insufficient: 'The scene describes both a landscape and a temple, so there is evidence to classify.',
          };
          add(box, feedbackText(reasons[s.choice], 'error'));
        }
        add(box, feedbackText(explanation, 'error'));
      }
      f.slots.forEach((ok, i) => {
        add(box, el('p', t(d.slots[i]) + ' · ' + t(ok ? 'Linked correctly' : 'Needs revision'), ok ? '' : 'error'));
        if (!ok) {
          const card = content.cards[s.links[i]];
          add(box, raw('p', card.id + ' · ' + card.text),
            el('p', (d.id === 'H1' ? t('This slot asks for the general rule, so a place or example alone does not establish it.') + ' ' : '') + t(d.hints[1])),
            el('p', locationText(card), 'meta'));
        }
        if (ok) add(box, raw('p', s.links[i] + ' · ' + content.cards[s.links[i]].text, 'meta'));
      });
      if (f.correct) {
        add(box, feedbackText(d.rationale));
        for (const id of s.links) add(box, el('p', id + ' · ' + locationText(content.cards[id]), 'meta'));
      }
      add(panel, box, el('p', (locale.language === 'vi' ? 'Điểm lần đầu của hồ sơ: ' : 'First-pass points for this dossier: ') +
        s.submissions.find(x => x.caseId === d.id).firstScore + ' / 25'));
      const next = f.correct ? actionButton(guidedStep('feedback') ? 'Finish H1 guide and continue' : 'Continue', 'next', 'primary') :
        actionButton('Revise finding', 'edit', 'primary');
      add(panel, highlight(next, 'feedback'));
    } else if (s.phase === 'completed') {
      heading(panel, 'Investigation report', 'All four dossiers have a supported finding.');
      add(panel, el('span', 'INVESTIGATION COMPLETE', 'stamp'), dossierBoard(4, true));
      add(panel, el('p', (locale.language === 'vi' ? 'Điểm lần đầu ' : 'First-pass score ') + report.score +
        (locale.language === 'vi' ? ' / 100. Tiến độ hoàn thành dựa trên các nhận định đã sửa.' : ' / 100. Completion reflects your corrected findings.')));
      for (const c of report.cases) {
        const d = content.cases.find(x => x.id === c.caseId);
        add(panel, add(el('div', undefined, 'result-row'), el('span', c.caseId + ' · ' + d.title + ' · ' +
          c.submissions + ' submission(s) · ' + c.linkedIds.join(', ')), el('b', c.firstScore + ' / 25')));
      }
      add(panel, el('p', (locale.language === 'vi' ? 'Đã luyện tập: ' : 'Practised: ') + content.outcomes.join('; ') +
        (locale.language === 'vi' ? '. Báo cáo này chưa xác nhận mức thành thạo.' : '. This client report does not establish mastery.'), 'notice'));
      const output = el('textarea'); output.readOnly = true; output.hidden = true; output.setAttribute('aria-label', 'Copyable result');
      add(panel, add(el('div', undefined, 'actions'), button('Show copyable report', () => {
        output.hidden = false; output.value = JSON.stringify({ attempt: active.meta, result: report, submissions: s.submissions }, null, 2);
        output.focus(); output.select();
      }), button('New attempt', restart, 'primary')), output);
    }
    if (active && s.phase !== 'completed') add(panel, add(el('div', undefined, 'actions'),
      button('End attempt / restart', restart)));
    if (focusAction === 'start' && guidedStep('scene')) {
      const h = panel.querySelector('h2'); h.focus(); h.scrollIntoView({ block: 'start' });
    } else if (focusAction && guidedStep(active?.guide?.step)) {
      const target = panel.querySelector('[data-guide-step]:not(:disabled)');
      if (target) { target.focus({ preventScroll: true }); target.scrollIntoView({ block: 'nearest' }); }
    } else if (focusAction) {
      const target = [...panel.querySelectorAll('[data-action]')].find(b => b.dataset.action === focusAction && !b.disabled);
      (target || panel.querySelector('h2'))?.focus({ preventScroll: Boolean(target) });
      announce(s.phase === 'feedback' ? (s.feedback.correct ? 'Finding supported' : 'Revision needed') : s.phase);
    }
    renderHistory();
    const target = guidedStep(active?.guide?.step)
      ? panel.querySelector(training.steps[active.guide.step].target + ':not(:disabled)') : null;
    coach.update(target ? active.guide.step : null, target);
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
          else canResume = !active && meta.mode !== 'classroom';
        } catch { status = 'Unavailable'; }
      } else if (!abandoned) status = 'Different revision or confirmation required';
      const row = el('div', undefined, 'result-row');
      const modeLabel = meta.mode === 'classroom' ? (locale.language === 'vi' ? 'Lượt cũ · chỉ đọc' : 'Legacy · read-only') : t('Home learning');
      add(row, el('span', meta.startedAt + ' · ' + modeLabel + ' · ' + t(status)));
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
    $('review-status').textContent = approved ? t('Local confirmation recorded for this content revision.') :
      t('Pending local teacher confirmation.') + (fingerprint ? '' : ' Use a secure local origin to enable confirmation.');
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
        el('b', c.id), raw('p', c.text), el('p', locationText(c), 'meta')));
      for (const v of content.vocabulary) add($('vocabulary-list'), add(el('div', undefined, 'source-item'),
        raw('b', v.id + ' · ' + v.term), raw('p', v.meaning),
        el('p', (locale.language === 'vi' ? 'Trang in ' : 'Print ') + v.printedPage +
          (locale.language === 'vi' ? ' / PDF ' : ' / PDF ') + v.pdfPage, 'meta')));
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
