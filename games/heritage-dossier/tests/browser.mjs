import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { serveHub } from '../../../gamehub/serve.mjs';

const hub = await serveHub();
const dir = fileURLToPath(new URL('../evidence/', import.meta.url));
async function shot(page, name) {
  if (process.env.G1_SCREENSHOTS !== '1') return;
  await mkdir(dir, { recursive: true });
  await page.screenshot({ path: dir + '/' + name + '.png', fullPage: name === 'guide-feedback' });
}
const click = (p, name) => p.getByRole('button', { name, exact: true }).click();
const heading = (p, name) => p.getByRole('heading', { name, exact: true }).waitFor();
const guideTitle = (p, name) => p.locator('#contextual-guide strong').getByText(name, { exact: true }).waitFor();
async function start(p) {
  await click(p, 'Start guided play');
  await click(p, 'Begin investigation');
}
let browser;
try {
  const catalog = await (await fetch(hub.url + 'catalog.json')).json();
  assert.ok(catalog.games.some(g => g.id === 'heritage-dossier' && g.playable));
  const launch = await (await fetch(hub.url + 'play/heritage-dossier/launch.json')).json();
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const hubPage = await desktop.newPage(), errors = [];
  hubPage.on('pageerror', e => errors.push(e.message));
  await hubPage.goto(hub.url + 'play/heritage-dossier/');
  await hubPage.waitForLoadState('networkidle');
  const frame = hubPage.frameLocator('iframe');
  await frame.locator('html[data-heritage-ready="true"]').waitFor();
  await heading(frame, 'Bắt đầu tự học');
  await frame.getByText('Bạn là điều tra viên.', { exact: false }).waitFor();
  assert.equal(await frame.getByRole('button', { name: /Classroom play|Chơi trên lớp/ }).count(), 0);
  await frame.locator('#language').click();
  await start(frame);
  await guideTitle(frame, 'Mission objective');
  assert.equal(await frame.locator('#contextual-guide').isVisible(), true);
  assert.equal(await frame.locator('#contextual-guide').evaluate(node => {
    const target = document.querySelector('[data-guide-step="scene"]');
    const a = node.getBoundingClientRect(), b = target.getBoundingClientRect();
    return a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top;
  }), true);
  assert.ok(await frame.getByRole('button', { name: 'Submit finding' }).isDisabled());
  await click(frame, 'Inspect Landscape');
  await guideTitle(frame, 'Open an evidence card');
  await frame.locator('.evidence-card[data-action="inspect-U6-K03"]').click();
  await guideTitle(frame, 'Read and check the source');
  await click(frame, 'I read the source · Continue');
  await click(frame, 'Natural');
  await click(frame, 'Link to General rule');
  await click(frame, 'Submit finding');
  await heading(frame, 'Review your finding');
  await frame.getByText('Natural alone leaves out the old temple.', { exact: false }).waitFor();
  await frame.getByText('This slot asks for the general rule', { exact: false }).waitFor();
  if (process.env.G1_SCREENSHOTS === '1') {
    await frame.locator('#app').screenshot({ path: dir + '/error-feedback.png' });
  }
  await click(frame, 'Revise finding');
  await click(frame, 'Both natural and cultural');
  await click(frame, 'U6-K01');
  await click(frame, 'Link to General rule');
  await click(frame, 'Submit finding');
  await click(frame, 'Finish H1 guide and continue');
  await frame.getByText('H1 guide completed.', { exact: false }).waitFor();
  await click(frame, 'Need a hint?');
  await click(frame, 'Next hint');
  await frame.getByText('Hint 2 / 3', { exact: false }).waitFor();
  await click(frame, 'Hide hint');
  async function solve(p, cards, choice, slots) {
    for (let i = 0; i < cards.length; i++) {
      await p.getByRole('button', { name: new RegExp('^(✓ )?' + cards[i] + '$') }).click();
      if (cards[i] === 'U6-K06') {
        await p.locator('.evidence-card[data-action="inspect-' + cards[i] + '"]').dragTo(p.locator('.drop-slot').first());
      } else await click(p, 'Link to ' + slots[i]);
    }
    await click(p, choice);
    await click(p, 'Submit finding');
    await click(p, 'Continue');
  }
  await solve(frame, ['U6-K06'], 'Cultural', ['Example of cultural value']);
  await solve(frame, ['U6-R03', 'U6-R05'], 'Online activity and student group', ['Online activity', 'Student group']);
  await solve(frame, ['U6-R08'], 'Folk club', ['Supporting card']);
  await heading(frame, 'Investigation report');
  await frame.getByText('First-pass score 75 / 100.', { exact: false }).waitFor();
  await click(frame, 'Show copyable report');
  assert.match(await frame.getByLabel('Copyable result').inputValue(), /not_assessed/);
  assert.deepEqual(await frame.locator('body').evaluate(() => ({
    hasEvents: Object.keys(localStorage).some(key => key.includes(':event:')),
    guideInAttemptLog: Object.keys(localStorage).some(key => key.includes(':guide:')),
    completedGuide: Object.keys(sessionStorage).some(key => key.includes(':guide:') &&
      JSON.parse(sessionStorage.getItem(key)).status === 'completed'),
  })), { hasEvents: true, guideInAttemptLog: false, completedGuide: true });
  await click(frame, 'New attempt');
  assert.deepEqual(errors, []);
  console.log('PASS GameHub guided H1, wrong choice/link, correction, four dossiers and first-pass score');

  const page = await desktop.newPage();
  await page.goto(launch.entry);
  await shot(page, 'first-start');
  await page.locator('#language').click();
  await start(page);
  await shot(page, 'guide-scene');
  await page.locator('#language').click();
  await shot(page, 'home-guide-vi');
  await page.locator('#language').click();
  await page.waitForFunction(() => document.querySelector('.guide-idle-hint'));
  const extraHint = page.locator('#contextual-guide').getByRole('button', { name: 'Need a hint?' });
  await extraHint.focus(); await extraHint.press('Enter');
  await page.getByText('Read the mission brief before choosing a marker.', { exact: true }).waitFor();
  const dismiss = page.getByRole('button', { name: 'Hide guidance' });
  await dismiss.focus(); await dismiss.press('Escape');
  assert.equal(await page.locator('#contextual-guide').isVisible(), false);
  assert.equal(await page.evaluate(() => {
    const key = Object.keys(sessionStorage).find(k => k.includes(':guide:'));
    return JSON.parse(sessionStorage.getItem(key)).status;
  }), 'paused');
  await click(page, 'Guidance');
  await guideTitle(page, 'Mission objective');
  await click(page, 'Skip guidance');
  assert.equal(await page.locator('#contextual-guide').isVisible(), false);
  assert.equal(await page.evaluate(() => {
    const key = Object.keys(sessionStorage).find(k => k.includes(':guide:'));
    return JSON.parse(sessionStorage.getItem(key)).status;
  }), 'skipped');
  await page.reload();
  await page.getByText('Local attempt history · Lịch sử tại máy').click();
  await click(page, 'Resume');
  assert.equal(await page.locator('#contextual-guide').isVisible(), false);
  await click(page, 'Guidance');
  await guideTitle(page, 'Mission objective');
  const marker = page.getByRole('button', { name: 'Inspect Landscape', exact: true });
  await marker.focus(); await marker.press('Enter');
  await guideTitle(page, 'Open an evidence card');
  await click(page, 'U6-K01');
  await shot(page, 'guide-source');
  await page.reload();
  await page.getByText('Local attempt history · Lịch sử tại máy').click();
  await click(page, 'Resume');
  await guideTitle(page, 'Read and check the source');
  await click(page, 'I read the source · Continue');
  await click(page, 'Both natural and cultural');
  await click(page, 'Link to General rule');
  await click(page, 'Submit finding');
  await shot(page, 'guide-feedback');
  await click(page, 'Finish H1 guide and continue');
  await click(page, 'End attempt / restart');
  await click(page, 'Teacher desk');
  await page.getByText('Preview all dossiers and answer logic').click();
  assert.equal(await page.locator('.teacher-file').count(), 4);
  for (const checkbox of await page.locator('#checks input').all()) await checkbox.check();
  await click(page, 'Confirm this content locally');
  await click(page, 'Start guided play');
  await click(page, 'Begin investigation');
  await click(page, 'Inspect Landscape');
  await click(page, 'U6-K01');
  const other = await desktop.newPage();
  await other.goto(launch.entry);
  await other.locator('#language').click();
  await other.getByText('Local attempt history · Lịch sử tại máy').click();
  await other.getByRole('button', { name: 'Resume' }).first().click();
  assert.equal(await other.locator('#contextual-guide').isVisible(), false);
  await click(other, 'Guidance');
  await guideTitle(other, 'Mission objective');
  await click(page, 'I read the source · Continue');
  await click(page, 'Both natural and cultural');
  await click(other, 'Inspect Landscape');
  await other.getByRole('alert').getByText('History changed in another tab.', { exact: false }).waitFor();
  await other.close();
  await click(page, 'Remove local confirmation');
  await click(page, 'Link to General rule');
  await guideTitle(page, 'Submit your finding');
  await page.reload();
  await click(page, 'Continue learning');
  await guideTitle(page, 'Submit your finding');
  console.log('PASS pause, skip, help, resume, reload, optional review, conflict and home continuation');

  const legacy = await desktop.newPage();
  await legacy.goto(launch.entry);
  await legacy.evaluate(async () => {
    const bytes = new TextEncoder().encode(JSON.stringify({
      content: window.HeritageContent, rulesVersion: window.HeritageRules.version,
    }));
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    const fingerprint = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
    const prefix = 'heritage-dossier:v1:attempt:legacy-classroom';
    localStorage.setItem(prefix + ':meta', JSON.stringify({
      id: 'legacy-classroom', mode: 'classroom', revision: window.HeritageContent.revision,
      fingerprint, startedAt: new Date(0).toISOString(),
    }));
    localStorage.setItem(prefix + ':event:00000001:legacy-event', JSON.stringify({
      eventId: 'legacy-event', attemptId: 'legacy-classroom', seq: 1,
      at: new Date(0).toISOString(), type: 'action', action: 'start',
    }));
  });
  await legacy.reload();
  await legacy.getByText('Lịch sử lượt chơi tại máy').click();
  const legacyRow = legacy.getByText('Lượt cũ · chỉ đọc · Đang chơi', { exact: false });
  await legacyRow.waitFor();
  assert.equal(await legacyRow.locator('xpath=..').getByRole('button').count(), 0);
  const legacyRows = await legacy.evaluate(() => ({
    meta: localStorage.getItem('heritage-dossier:v1:attempt:legacy-classroom:meta'),
    event: localStorage.getItem('heritage-dossier:v1:attempt:legacy-classroom:event:00000001:legacy-event'),
  }));
  assert.ok(legacyRows.meta); assert.ok(legacyRows.event);
  await click(legacy, 'Bắt đầu có hướng dẫn');
  assert.ok(await legacy.getByRole('button', { name: 'Mở cuộc điều tra' }).isVisible());
  console.log('PASS synthetic legacy Classroom attempt remains intact and read-only');
  await legacy.close();

  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const phone = await mobile.newPage();
  await phone.goto(launch.entry);
  await phone.getByRole('button', { name: 'Bắt đầu có hướng dẫn' }).tap();
  await phone.getByRole('button', { name: 'Mở cuộc điều tra' }).tap();
  await shot(phone, 'guide-mobile');
  await phone.getByRole('button', { name: 'Khám phá cảnh quan', exact: true }).tap();
  await phone.getByRole('button', { name: 'U6-K01', exact: true }).tap();
  await click(phone, 'Đã đọc nguồn · Tiếp tục');
  await click(phone, 'Both natural and cultural');
  await click(phone, 'Nối vào Quy tắc chung');
  await click(phone, 'Nộp nhận định');
  await click(phone, 'Hoàn tất hướng dẫn H1 và tiếp tục');
  await phone.locator('#language').click();
  await heading(phone, 'H2 · A file on folk singing');
  assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  console.log('PASS mobile touch H1 and horizontal layout');
  await mobile.close(); await desktop.close();
} finally {
  await browser?.close();
  await hub.close();
}
