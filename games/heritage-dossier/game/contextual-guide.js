(function (root) {
  'use strict';

  function intersects(a, b) {
    return a.left < b.right && a.left + a.width > b.left && a.top < b.bottom && a.top + a.height > b.top;
  }
  function place(targetRect, bubbleSize, viewport, gap = 12, margin = 12, obstacles = []) {
    const width = Math.min(bubbleSize.width, Math.max(180, viewport.width - margin * 2));
    const height = bubbleSize.height;
    const candidates = [
      { name: 'bottom', space: viewport.height - targetRect.bottom - gap - margin,
        left: targetRect.left + targetRect.width / 2 - width / 2, top: targetRect.bottom + gap },
      { name: 'top', space: targetRect.top - gap - margin,
        left: targetRect.left + targetRect.width / 2 - width / 2, top: targetRect.top - height - gap },
      { name: 'right', space: viewport.width - targetRect.right - gap - margin,
        left: targetRect.right + gap, top: targetRect.top + targetRect.height / 2 - height / 2 },
      { name: 'left', space: targetRect.left - gap - margin,
        left: targetRect.left - width - gap, top: targetRect.top + targetRect.height / 2 - height / 2 },
    ];
    const placed = candidates.map(candidate => ({ ...candidate,
      left: Math.max(margin, Math.min(viewport.width - width - margin, candidate.left)),
      top: Math.max(margin, Math.min(viewport.height - height - margin, candidate.top)), width, height,
    }));
    const clear = placed.filter(candidate => !intersects(candidate, targetRect) &&
      obstacles.every(obstacle => !intersects(candidate, obstacle)));
    const fitting = clear.find(candidate => candidate.space >=
      (candidate.name === 'top' || candidate.name === 'bottom' ? height : width));
    const selected = fitting || clear.sort((a, b) => b.space - a.space)[0] || placed[0];
    return {
      placement: selected.name,
      left: selected.left,
      top: selected.top,
      width,
    };
  }

  function mount(element, options) {
    const doc = element.ownerDocument;
    const state = { step: null, target: null, hintLevel: 0, idleTimer: null };
    const heading = doc.createElement('strong');
    const text = doc.createElement('p');
    const hint = doc.createElement('p');
    const status = doc.createElement('span');
    const more = doc.createElement('button');
    const dismiss = doc.createElement('button');
    const skip = doc.createElement('button');
    for (const button of [more, dismiss, skip]) button.type = 'button';
    more.addEventListener('click', () => {
      state.hintLevel = Math.min(state.hintLevel + 1, 2);
      renderText();
    });
    dismiss.addEventListener('click', () => { hide(); options.onDismiss?.(); });
    skip.addEventListener('click', () => { hide(); options.onSkip?.(); });
    element.replaceChildren(status, heading, text, hint, more, dismiss, skip);
    element.hidden = true;

    function renderText() {
      const step = options.steps[state.step];
      if (!step) return;
      const copy = step[options.language()] || step.vi || step.en;
      heading.textContent = copy.title;
      text.textContent = copy.text;
      const extra = state.hintLevel > 0 ? copy.hints?.[state.hintLevel - 1] : '';
      hint.textContent = extra || '';
      hint.hidden = !extra;
      status.textContent = (options.labels().step || 'Step') + ' ' +
        (options.order.indexOf(state.step) + 1) + ' / ' + options.order.length;
      more.textContent = state.hintLevel === 0 ? options.labels().hint : options.labels().moreHint;
      more.hidden = state.hintLevel >= (copy.hints?.length || 0);
      more.classList.remove('guide-idle-hint');
      dismiss.textContent = options.labels().dismiss;
      skip.textContent = options.labels().skip;
      element.setAttribute('aria-label', options.labels().aria);
    }
    function position() {
      if (element.hidden || !state.target?.isConnected) return;
      const rect = state.target.getBoundingClientRect();
      if (typeof options.placement === 'function') {
        const result = options.placement(rect, { width: element.offsetWidth, height: element.offsetHeight },
          { width: innerWidth, height: innerHeight });
        element.style.width = result.width + 'px'; element.style.left = result.left + 'px';
        element.style.top = result.top + 'px'; element.dataset.placement = result.placement || 'custom';
        return;
      }
      if (innerWidth <= 480) {
        const width = Math.max(180, innerWidth - 24);
        element.style.width = width + 'px';
        element.style.left = '12px';
        element.style.top = Math.max(12, innerHeight - element.offsetHeight - 12) + 'px';
        element.dataset.placement = 'bottom';
        return;
      }
      const width = Math.min(330, innerWidth - 24);
      element.style.width = width + 'px';
      element.style.left = Math.max(12, Math.min(innerWidth - width - 12,
        rect.left + rect.width / 2 - width / 2)) + 'px';
      element.style.top = Math.max(12, Math.min(innerHeight * 0.08, innerHeight - element.offsetHeight - 12)) + 'px';
      element.dataset.placement = 'top';
    }
    function hide() {
      clearTimeout(state.idleTimer);
      element.hidden = true;
      state.target?.removeAttribute('aria-describedby');
    }
    function update(stepId, target) {
      if (!stepId || !target) { hide(); state.step = null; state.target = null; return; }
      const changed = state.step !== stepId || state.target !== target;
      state.step = stepId; state.target = target;
      if (changed) state.hintLevel = 0;
      renderText();
      element.hidden = false;
      state.target.setAttribute('aria-describedby', element.id);
      if (changed) {
        state.target.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'auto' });
        state.target.focus({ preventScroll: true });
        clearTimeout(state.idleTimer);
        state.idleTimer = setTimeout(() => {
          if (!element.hidden && state.hintLevel === 0) {
            more.textContent = options.labels().idleHint;
            more.classList.add('guide-idle-hint');
          }
        }, options.idleDelay || 18000);
      }
      requestAnimationFrame(position);
    }
    const onViewport = () => position();
    doc.defaultView.addEventListener('resize', onViewport);
    doc.defaultView.addEventListener('scroll', onViewport, true);
    element.addEventListener('keydown', event => {
      if (event.key === 'Escape') { event.preventDefault(); dismiss.click(); }
    });
    return { update, hide, position, destroy() {
      hide(); doc.defaultView.removeEventListener('resize', onViewport);
      doc.defaultView.removeEventListener('scroll', onViewport, true);
    } };
  }

  root.ContextualGuide = { mount, place };
})(globalThis);
