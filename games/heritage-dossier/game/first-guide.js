(function (root) {
  // UI guidance only. Attempt actions and scores remain in the existing kernel log.
  const steps = {
    scene: ['Explore the scene', 'Select an Inspect marker on the scene.', 'Chọn một điểm Inspect trong cảnh.'],
    card: ['Open a source card', 'In the Evidence drawer, open any card to read its meaning.', 'Mở một thẻ trong Evidence drawer.'],
    read: ['Read the source', 'Read the paraphrase and its print/PDF location, then continue.', 'Đọc diễn giải và vị trí trang, rồi tiếp tục.'],
    choose: ['Choose a finding', 'Which value or values does the fictional scene show? Choose a finding on the board.', 'Chọn nhận định phù hợp với cảnh.'],
    link: ['Connect evidence', 'Open a card that gives the general rule, then link it to General rule.', 'Mở thẻ nêu quy tắc chung và nối vào General rule.'],
    submit: ['Submit your finding', 'Check your choice and link, then submit. Your first submission sets the score.', 'Kiểm tra rồi nộp. Điểm tính theo lần nộp đầu.'],
    feedback: ['Read the feedback', 'Check which part needs work. Revise if needed, or finish the guide when the finding is supported.', 'Đọc phản hồi, sửa nếu cần hoặc hoàn tất hướng dẫn.'],
  };
  const fresh = () => ({ status: 'active', step: 'scene' });
  function valid(g) {
    return g && ['active', 'paused', 'skipped', 'completed'].includes(g.status) && Object.hasOwn(steps, g.step);
  }
  function allows(g, action, origin, state) {
    if (!valid(g) || g.status !== 'active' || state.index !== 0 || state.phase === 'briefing') return true;
    const inspect = action.startsWith('inspect-');
    switch (g.step) {
      case 'scene': return inspect && origin === 'scene';
      case 'card': return inspect && origin === 'card';
      case 'read': return false;
      case 'choose': return inspect || action.startsWith('classify-');
      case 'link': return inspect || action.startsWith('link-');
      case 'submit': return action === 'submit';
      case 'feedback': return action === 'edit' || action === 'next';
      default: return false;
    }
  }
  function after(g, action, origin, state) {
    if (!valid(g) || g.status !== 'active' || state.index !== 0) return g;
    let step = g.step;
    if (step === 'scene' && origin === 'scene' && action.startsWith('inspect-')) step = 'card';
    else if (step === 'card' && origin === 'card' && action.startsWith('inspect-')) step = 'read';
    else if (step === 'choose' && action.startsWith('classify-')) step = 'link';
    else if (step === 'link' && action.startsWith('link-')) step = 'submit';
    else if (step === 'submit' && action === 'submit') step = 'feedback';
    else if (step === 'feedback' && action === 'edit')
      step = state.feedback?.classification ? 'link' : 'choose';
    return { ...g, step };
  }
  function reconcile(g, state) {
    if (!valid(g)) return { status: 'paused', step: 'scene' };
    if (g.status !== 'active' || state.index !== 0) return g;
    if (state.phase === 'feedback') {
      if (!['submit', 'feedback'].includes(g.step)) return { ...g, status: 'paused' };
      return { ...g, step: 'feedback' };
    }
    if (g.step === 'feedback' || (g.step === 'submit' && !state.choice))
      return { ...g, step: state.choice ? 'link' : 'choose' };
    if (g.step === 'read' && !state.openCard) return { ...g, step: 'card' };
    return g;
  }
  function resume(g, state) {
    if (!valid(g) || state.index !== 0 || state.phase === 'feedback' && g.step !== 'feedback') return g;
    return reconcile({ ...g, status: 'active' }, state);
  }
  function finish(g, state) {
    if (valid(g) && g.status === 'active' && g.step === 'feedback' &&
        state.index === 0 && state.phase === 'feedback' && state.feedback?.correct)
      return { ...g, status: 'completed' };
    return g;
  }
  root.HeritageGuide = { steps, fresh, valid, allows, after, reconcile, resume, finish };
})(globalThis);
