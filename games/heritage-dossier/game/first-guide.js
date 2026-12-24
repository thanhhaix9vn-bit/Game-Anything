(function (root) {
  const steps = {
    scene: {
      target: '[data-guide-step="scene"]',
      vi: { title: 'Mục tiêu nhiệm vụ', text: 'Quan sát bối cảnh H1 rồi chọn một điểm Inspect trên tranh để bắt đầu.', hints: ['Đọc mô tả nhiệm vụ trước khi chọn điểm.', 'Bạn có thể chọn bất kỳ điểm Inspect nào trong cảnh.'] },
      en: { title: 'Mission objective', text: 'Explore H1, then select an Inspect marker on the illustration to begin.', hints: ['Read the mission brief before choosing a marker.', 'Any Inspect marker in the scene can begin the investigation.'] },
    },
    card: {
      target: '[data-guide-step="card"]',
      vi: { title: 'Mở thẻ chứng cứ', text: 'Chọn một thẻ trong Evidence drawer để đọc manh mối và nguồn.', hints: ['Tìm thẻ có nội dung liên quan đến bối cảnh.', 'Các thẻ có thể mô tả ví dụ hoặc quy tắc chung.'] },
      en: { title: 'Open an evidence card', text: 'Choose a card in the Evidence drawer to inspect its clue and source.', hints: ['Look for a card relevant to the scene.', 'Cards may describe an example or a general rule.'] },
    },
    read: {
      target: '[data-guide-step="read"]',
      vi: { title: 'Đọc và đối chiếu nguồn', text: 'Đọc diễn giải và vị trí trang in/PDF, rồi xác nhận để tiếp tục.', hints: ['So sánh điều thẻ nói với bối cảnh H1.', 'Thẻ cung cấp chứng cứ; bạn vẫn tự chọn cách diễn giải.'] },
      en: { title: 'Read and check the source', text: 'Read the paraphrase and printed/PDF location, then confirm to continue.', hints: ['Compare the card with the H1 scene.', 'The card provides evidence; you still choose the interpretation.'] },
    },
    choose: {
      target: '[data-guide-step="choose"]',
      vi: { title: 'Chọn nhận định', text: 'Dựa vào cảnh và chứng cứ đã đọc để chọn nhận định bạn thấy được hỗ trợ.', hints: ['Xem xét mọi yếu tố được mô tả trong cảnh.', 'Nếu chưa chắc, có thể mở thêm thẻ chứng cứ.'] },
      en: { title: 'Choose a finding', text: 'Use the scene and evidence you read to choose the finding you think is supported.', hints: ['Consider all the features described in the scene.', 'If unsure, inspect another evidence card.'] },
    },
    link: {
      target: '[data-guide-step="link"]',
      vi: { title: 'Nối chứng cứ', text: 'Nối thẻ đã đọc vào ô phù hợp sau khi xem ô đó yêu cầu gì.', hints: ['Ô General rule cần chứng cứ nêu quy tắc, không chỉ một địa điểm.', 'Bạn có thể nối lại thẻ khác trước khi nộp.'] },
      en: { title: 'Link evidence', text: 'Link a card you read to a slot after checking what the slot asks for.', hints: ['General rule needs evidence stating a rule, not only a place.', 'You can replace a link before submitting.'] },
    },
    submit: {
      target: '[data-guide-step="submit"]',
      vi: { title: 'Nộp nhận định', text: 'Kiểm tra lựa chọn và liên kết rồi nộp để nhận phản hồi.', hints: ['Bạn có thể đổi lựa chọn và liên kết trước khi nộp.', 'Phản hồi sẽ chỉ rõ phần cần xem lại.'] },
      en: { title: 'Submit your finding', text: 'Check your choice and links, then submit to get feedback.', hints: ['You can change your choice and links before submitting.', 'Feedback will identify any part to review.'] },
    },
    feedback: {
      target: '[data-guide-step="feedback"]',
      vi: { title: 'Hiểu phản hồi', text: 'Đọc phản hồi; sửa phần cần thiết hoặc hoàn tất nếu game hỗ trợ nhận định.', hints: ['Dựa vào giải thích và nguồn hiển thị để điều chỉnh.', 'Lượt hướng dẫn chỉ hoàn tất sau khi game chấp nhận nhận định.'] },
      en: { title: 'Use the feedback', text: 'Read the feedback, revise if needed, or finish when the game supports your finding.', hints: ['Use the explanation and displayed sources to revise.', 'The guide completes only after the game accepts the finding.'] },
    },
  };
  const order = Object.keys(steps);
  const fresh = () => ({ status: 'active', step: 'scene' });
  function valid(g) {
    return g && ['active', 'paused', 'skipped', 'completed'].includes(g.status) && Object.hasOwn(steps, g.step);
  }
  function after(g, action, origin, state) {
    if (!valid(g) || g.status !== 'active' || state.index !== 0) return g;
    let step = g.step;
    if (step === 'scene' && origin === 'scene' && action.startsWith('inspect-')) step = 'card';
    else if (step === 'card' && origin === 'card' && action.startsWith('inspect-')) step = 'read';
    else if (step === 'choose' && action.startsWith('classify-')) step = 'link';
    else if (step === 'link' && action.startsWith('link-') && state.links?.every(Boolean)) step = 'submit';
    else if (step === 'submit' && action === 'submit') step = 'feedback';
    else if (step === 'feedback' && action === 'edit')
      step = state.feedback?.classification ? 'link' : 'choose';
    return { ...g, step };
  }
  function reconcile(g, state) {
    if (!valid(g)) return { status: 'paused', step: 'scene' };
    if (g.status !== 'active' || state.index !== 0) return g;
    if (state.phase === 'feedback') return { ...g, step: 'feedback' };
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
  root.HeritageGuide = { steps, order, fresh, valid, after, reconcile, resume, finish };
})(globalThis);
