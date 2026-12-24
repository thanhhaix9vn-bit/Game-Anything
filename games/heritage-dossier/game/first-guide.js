(function (root) {
  const steps = {
    scene: { target: '[data-guide-step="scene"]', vi: { title: 'Khám phá hiện trường', text: 'Mở một địa điểm để xem manh mối được đặt ở đâu.', hints: ['Các địa điểm trong cảnh là hư cấu.', 'Bạn có thể khám phá theo bất kỳ thứ tự nào.'] }, en: { title: 'Explore the field site', text: 'Open a location to see which clue is available there.', hints: ['The places in this scene are fictional.', 'Explore in any order.'] } },
    collect: { target: '[data-guide-step="collect"]', vi: { title: 'Thu thập manh mối', text: 'Đọc thẻ nguồn rồi thêm nó vào hồ sơ điều tra.', hints: ['Thẻ có vị trí nguồn để bạn đối chiếu.', 'Chỉ nội dung thẻ là evidence; cảnh là thiết kế giả định.'] }, en: { title: 'Collect a clue', text: 'Read the source card, then add it to your investigation file.', hints: ['Each card shows where its source can be checked.', 'The card is evidence; the scene is fictional design.'] } },
    finding: { target: '[data-guide-step="finding"]', vi: { title: 'Đưa ra nhận định', text: 'Dùng những gì đã khám phá để chọn cách phân loại phù hợp.', hints: ['So sánh cả cảnh và thẻ đã thu thập.', 'Bạn có thể sửa sau khi xem phản hồi.'] }, en: { title: 'Make a finding', text: 'Use what you discovered to choose a supported classification.', hints: ['Compare the scene with the clues you collected.', 'You can revise after feedback.'] } },
    link: { target: '[data-guide-step="link"]', vi: { title: 'Nối bằng chứng', text: 'Đặt một thẻ đã thu thập vào vị trí yêu cầu.', hints: ['Một ví dụ và một quy tắc chung không thay thế cho nhau.', 'Bạn có thể đổi liên kết trước khi thử nhận định.'] }, en: { title: 'Connect evidence', text: 'Place a collected card in the requested evidence slot.', hints: ['An example and a general rule do different jobs.', 'You can change the link before testing the finding.'] } },
    test: { target: '[data-guide-step="test"]', vi: { title: 'Kiểm tra suy luận', text: 'Thử nhận định để xem phần nào được nguồn hỗ trợ.', hints: ['Điểm không xác nhận mức thành thạo.', 'Đọc từng phần phản hồi trước khi sửa.'] }, en: { title: 'Test your reasoning', text: 'Test the finding to see which parts the evidence supports.', hints: ['A score does not establish mastery.', 'Read each part of the feedback before revising.'] } },
    feedback: { target: '[data-guide-step="feedback"]', vi: { title: 'Dùng phản hồi', text: 'Đối chiếu giải thích và nguồn, rồi tiếp tục khi đã sẵn sàng.', hints: ['Hướng dẫn chỉ hoàn tất sau finding có căn cứ.', 'Bạn luôn có thể mở Guidance để xem lại.'] }, en: { title: 'Use the feedback', text: 'Compare the explanation with its source, then continue when ready.', hints: ['The guide completes only after a supported finding.', 'Use Guidance to reopen help.'] } },
  };
  const order = Object.keys(steps);
  const fresh = () => ({ status: 'active', step: 'scene' });
  function valid(g) { return g && ['active', 'paused', 'skipped', 'completed'].includes(g.status) && Object.hasOwn(steps, g.step); }
  function after(g, action, origin, state) {
    if (!valid(g) || g.status !== 'active' || state.index !== 0) return g;
    let step = g.step;
    if (step === 'scene' && action.startsWith('discover-')) step = 'collect';
    else if (step === 'collect' && action.startsWith('collect-')) step = 'finding';
    else if (step === 'finding' && action.startsWith('finding-')) step = 'link';
    else if (step === 'link' && action.startsWith('connect-') && state.links?.every(Boolean)) step = 'test';
    else if (step === 'test' && action === 'test-finding') step = 'feedback';
    else if (step === 'feedback' && action === 'revise') step = 'finding';
    return { ...g, step };
  }
  function reconcile(g, state) {
    if (!valid(g)) return { status: 'paused', step: 'scene' };
    if (g.status !== 'active' || state.index !== 0) return g;
    if (state.phase === 'feedback') return { ...g, step: 'feedback' };
    if (g.step === 'feedback') return { ...g, step: 'test' };
    if (g.step === 'collect' && state.discovered.length === 0) return { ...g, step: 'scene' };
    if (g.step === 'finding' && state.collected.length === 0) return { ...g, step: 'collect' };
    return g;
  }
  function resume(g, state) {
    if (!valid(g) || state.index !== 0 || state.phase === 'feedback' && g.step !== 'feedback') return g;
    return reconcile({ ...g, status: 'active' }, state);
  }
  function finish(g, state) {
    if (valid(g) && g.status === 'active' && g.step === 'feedback' && state.index === 0 && state.phase === 'feedback' && state.feedback?.correct)
      return { ...g, status: 'completed' };
    return g;
  }
  root.HeritageGuide = { steps, order, fresh, valid, after, reconcile, resume, finish };
})(globalThis);
