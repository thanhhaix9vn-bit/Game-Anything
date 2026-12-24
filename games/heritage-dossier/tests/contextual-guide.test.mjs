import test from 'node:test';
import assert from 'node:assert/strict';
import '../game/contextual-guide.js';

const place = globalThis.ContextualGuide.place;
test('coachmark placement stays within desktop viewport and avoids the target when a side fits', () => {
  const result = place({ left: 450, right: 550, top: 350, bottom: 400, width: 100, height: 50 },
    { width: 330, height: 150 }, { width: 1280, height: 800 });
  assert.equal(result.placement, 'bottom');
  assert.ok(result.left >= 12 && result.left + result.width <= 1268);
  assert.ok(result.top >= 12 && result.top + 150 <= 788);
  assert.ok(result.top >= 412);
});
test('coachmark clamps to narrow mobile viewport when no side fully fits', () => {
  const result = place({ left: 130, right: 260, top: 370, bottom: 430, width: 130, height: 60 },
    { width: 330, height: 200 }, { width: 390, height: 844 });
  assert.ok(result.left >= 12 && result.left + result.width <= 378);
  assert.ok(result.top >= 12 && result.top + 200 <= 832);
  assert.notEqual(result.placement, undefined);
});
