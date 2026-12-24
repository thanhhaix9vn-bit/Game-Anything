import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { serveHub } from '../../../gamehub/serve.mjs';

// Uses the repository's existing Playwright dependency and installed Chrome.
const hub = await serveHub();
let browser;
try {
  const catalog = await (await fetch(hub.url + 'catalog.json')).json();
  assert.ok(catalog.games.some(g => g.id === 'heritage-dossier' && g.playable));
  const launch = await (await fetch(hub.url + 'play/heritage-dossier/launch.json')).json();
  assert.ok(launch.entry.startsWith('http://127.0.0.1:'));
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await desktop.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(hub.url + 'play/heritage-dossier/');
  await page.waitForLoadState('networkidle');
  const frame = page.frameLocator('iframe');
  await frame.locator('html[data-heritage-ready="true"]').waitFor();
  await frame.getByRole('button', { name: 'Teacher preview · Xem thử' }).click();
  await frame.getByRole('heading', { name: 'How to play' }).waitFor();
  await frame.getByRole('button', { name: 'Travel ticket' }).click();
  await frame.getByRole('button', { name: 'Link selected evidence' }).click();
  await frame.getByText('The ticket does not show the archive. Try the drawing.').waitFor();
  await frame.getByRole('button', { name: 'Drawing of the archive' }).click();
  await frame.getByRole('button', { name: 'Link selected evidence' }).click();
  await frame.getByRole('button', { name: 'Submit practice and finish' }).click();
  await frame.getByRole('button', { name: 'Begin investigation' }).click();
  await frame.getByRole('button', { name: 'Need a hint?' }).click();
  await frame.getByText('Check both the landscape and the temple.').waitFor();
  await frame.getByRole('button', { name: 'Hide hint' }).click();
  await frame.getByRole('button', { name: 'Inspect Landscape' }).click();
  await frame.getByRole('button', { name: 'U6-K01', exact: true }).click();
  await frame.locator('[data-action="inspect-U6-K01"]').dragTo(frame.locator('.drop-slot').first());
  await frame.locator('.drop-slot').getByText('U6-K01').waitFor();
  await frame.getByRole('button', { name: 'Natural', exact: true }).click();
  await frame.getByRole('button', { name: 'Submit finding' }).click();
  await frame.getByRole('heading', { name: 'Review your finding' }).waitFor();
  await frame.getByRole('button', { name: 'Revise finding' }).click();
  await frame.getByRole('button', { name: 'Both natural and cultural' }).click();
  await frame.getByRole('button', { name: 'Submit finding' }).click();
  await frame.getByRole('button', { name: 'Continue' }).click();
  async function solve(f, cards, choice, slots, markers) {
    for (const marker of markers) await f.getByRole('button', { name: 'Inspect ' + marker }).click();
    for (const [id, slot] of cards.map((id, i) => [id, slots[i]])) {
      await f.getByRole('button', { name: new RegExp('^(✓ )?' + id + '$') }).click();
      await f.getByRole('button', { name: 'Link to ' + slot }).click();
    }
    await f.getByRole('button', { name: choice, exact: true }).click();
    await f.getByRole('button', { name: 'Submit finding' }).click();
    await f.getByRole('button', { name: 'Continue' }).click();
  }
  await solve(frame, ['U6-K06'], 'Cultural', ['Example of cultural value'], ['Performance', 'Community']);
  await solve(frame, ['U6-R03', 'U6-R05'], 'Online activity and student group', ['Online activity', 'Student group'], ['Online activity', 'Student group']);
  await solve(frame, ['U6-R08'], 'Folk club', ['Supporting card'], ['Arts experience', 'Learning together']);
  await frame.getByRole('heading', { name: 'Investigation report' }).waitFor();
  await frame.getByText('First-pass score 75 / 100.', { exact: false }).waitFor();
  await frame.getByRole('button', { name: 'Show copyable report' }).click();
  assert.match(await frame.getByLabel('Copyable result').inputValue(), /not_assessed/);
  await frame.getByRole('button', { name: 'New attempt' }).click();
  await frame.getByRole('button', { name: 'Classroom play' }).isDisabled().then(assert.ok);
  assert.deepEqual(errors, []);
  console.log('PASS GameHub isolated launch, four dossiers, correction, report and restart');

  // Direct entry exercises the same game origin and allows full-page visual evidence.
  const visual = await desktop.newPage();
  await visual.goto(launch.entry);
  if (process.env.G1_SCREENSHOTS === '1') {
    const dir = fileURLToPath(new URL('../evidence/', import.meta.url));
    await mkdir(dir, { recursive: true });
    await visual.screenshot({ path: dir + '/briefing.png', fullPage: true });
  }
  await visual.getByRole('button', { name: 'Teacher preview · Xem thử' }).click();
  await visual.getByRole('button', { name: 'Close', exact: true }).click();
  await visual.getByRole('button', { name: 'Begin investigation' }).click();
  await visual.getByRole('button', { name: 'U6-K01', exact: true }).click();
  await visual.getByRole('button', { name: 'Link to General rule' }).click();
  if (process.env.G1_SCREENSHOTS === '1') {
    const dir = fileURLToPath(new URL('../evidence/', import.meta.url));
    await mkdir(dir, { recursive: true });
    await visual.screenshot({ path: dir + '/desktop.png', fullPage: true });
  }
  await visual.getByText('Teacher desk · Kiểm duyệt nội dung').click();
  for (const checkbox of await visual.locator('#checks input').all()) await checkbox.check();
  await visual.getByRole('button', { name: 'Confirm this content locally' }).click();
  await visual.getByText('Local confirmation recorded for this content revision.').waitFor();
  await visual.getByRole('button', { name: 'End attempt / restart' }).click();
  await visual.getByRole('button', { name: 'Classroom play' }).click();
  await visual.getByRole('button', { name: 'Begin investigation' }).click();
  await visual.reload();
  await visual.getByText('Local attempt history · Lịch sử tại máy').click();
  await visual.getByRole('button', { name: 'Resume' }).first().click();
  await visual.getByRole('heading', { name: 'H1 · Two kinds of value' }).waitFor();
  const other = await desktop.newPage();
  await other.goto(launch.entry);
  await other.getByText('Local attempt history · Lịch sử tại máy').click();
  await other.getByRole('button', { name: 'Resume' }).first().click();
  await visual.getByRole('button', { name: 'U6-K01', exact: true }).click();
  await other.getByRole('button', { name: 'Natural', exact: true }).click();
  await other.getByRole('alert').getByText('History changed in another tab.', { exact: false }).waitFor();
  await other.close();
  await visual.getByText('Teacher desk · Kiểm duyệt nội dung').click();
  await visual.getByRole('button', { name: 'Remove local confirmation' }).click();
  await visual.getByRole('button', { name: 'Natural', exact: true }).click();
  await visual.getByText('Local confirmation removed. Start a teacher preview.').waitFor();
  await visual.getByRole('button', { name: 'How to play' }).click();
  await visual.getByRole('button', { name: 'Close', exact: true }).press('Enter');
  await visual.getByRole('heading', { name: 'How to play' }).waitFor({ state: 'hidden' });
  await visual.getByText('Preview all dossiers and answer logic').click();
  assert.equal(await visual.locator('.teacher-file').count(), 4);
  console.log('PASS local review gate, resume and removal');

  const noStore = await desktop.newPage();
  await noStore.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException('Blocked', 'SecurityError'); };
  });
  await noStore.goto(launch.entry);
  await noStore.getByRole('button', { name: 'Teacher preview · Xem thử' }).click();
  await noStore.getByRole('button', { name: 'Close', exact: true }).click();
  await noStore.getByText('Storage unavailable.', { exact: false }).waitFor();
  await noStore.getByRole('button', { name: 'Begin investigation' }).click();
  await noStore.getByRole('heading', { name: 'H1 · Two kinds of value' }).waitFor();
  await noStore.close();
  console.log('PASS keyboard help, teacher answer preview and memory-only fallback');

  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const phone = await mobile.newPage();
  await phone.goto(launch.entry);
  await phone.getByRole('button', { name: 'Teacher preview · Xem thử' }).click();
  await phone.getByRole('button', { name: 'Close', exact: true }).click();
  await phone.getByRole('button', { name: 'Begin investigation' }).click();
  await phone.getByRole('button', { name: 'U6-K01', exact: true }).click();
  await phone.getByRole('button', { name: 'Link to General rule' }).click();
  assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  if (process.env.G1_SCREENSHOTS === '1') {
    const dir = fileURLToPath(new URL('../evidence/', import.meta.url));
    await phone.screenshot({ path: dir + '/mobile.png', fullPage: true });
  }
  console.log('PASS mobile layout and touch interaction');
  await mobile.close(); await desktop.close();
} finally {
  await browser?.close();
  await hub.close();
}
