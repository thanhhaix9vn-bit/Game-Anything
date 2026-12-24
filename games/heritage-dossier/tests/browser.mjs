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
async function start(p) {
  await click(p, 'Start guided play · Chơi có hướng dẫn');
  await click(p, 'Begin investigation');
}
async function solveH1(p) {
  await click(p, 'Inspect Landscape');
  await click(p, 'U6-K01');
  await click(p, 'I read the source · Continue');
  await click(p, 'Both natural and cultural');
  await click(p, 'Link to General rule');
  await click(p, 'Submit finding');
  await click(p, 'Finish H1 guide and continue');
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
  assert.ok(await frame.getByRole('button', { name: 'Classroom play' }).isDisabled());
  await start(frame);
  await heading(frame, 'Explore the scene');
  assert.ok(await frame.getByRole('button', { name: 'Submit finding' }).isDisabled());
  await click(frame, 'Inspect Landscape');
  await heading(frame, 'Open a source card');
  await frame.locator('.evidence-card[data-action="inspect-U6-K03"]').click();
  await heading(frame, 'Read the source');
  await click(frame, 'I read the source · Continue');
  await click(frame, 'Natural');
  await click(frame, 'Link to General rule');
  await click(frame, 'Submit finding');
  await heading(frame, 'Review your finding');
  await frame.getByText('Natural alone leaves out the old temple.', { exact: false }).waitFor();
  await frame.getByText('This slot asks for the general rule', { exact: false }).waitFor();
  await click(frame, 'Revise finding');
  await click(frame, 'Both natural and cultural');
  await click(frame, 'U6-K01');
  await click(frame, 'Link to General rule');
  await click(frame, 'Submit finding');
  await click(frame, 'Finish H1 guide and continue');
  await frame.getByText('H1 guide completed.', { exact: false }).waitFor();
  await click(frame, 'Need a hint?');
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
  await click(frame, 'New attempt');
  assert.deepEqual(errors, []);
  console.log('PASS GameHub guided H1, wrong choice/link, correction, four dossiers and first-pass score');

  const page = await desktop.newPage();
  await page.goto(launch.entry);
  await shot(page, 'first-start');
  await start(page);
  await shot(page, 'guide-scene');
  await click(page, 'Pause guide');
  await page.getByText('Guide paused', { exact: true }).waitFor();
  await click(page, 'Resume H1 guide');
  await click(page, 'Skip guide');
  await page.getByText('Guide skipped', { exact: true }).waitFor();
  await page.reload();
  await page.getByText('Local attempt history · Lịch sử tại máy').click();
  await click(page, 'Resume');
  await page.getByText('Guide skipped', { exact: true }).waitFor();
  await click(page, 'How to play');
  await click(page, 'Close');
  await page.getByText('Guide skipped', { exact: true }).waitFor();
  await click(page, 'How to play');
  await page.getByRole('dialog').getByRole('button', { name: 'Resume H1 guide' }).click();
  const marker = page.getByRole('button', { name: 'Inspect Landscape', exact: true });
  await marker.focus(); await marker.press('Enter');
  await click(page, 'How to play');
  await click(page, 'Close');
  await heading(page, 'Open a source card');
  await click(page, 'U6-K01');
  await shot(page, 'guide-source');
  await page.reload();
  await page.getByText('Local attempt history · Lịch sử tại máy').click();
  await click(page, 'Resume');
  await heading(page, 'Read the source');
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
  await click(page, 'Classroom play');
  await click(page, 'Begin investigation');
  await click(page, 'Inspect Landscape');
  await click(page, 'U6-K01');
  const other = await desktop.newPage();
  await other.goto(launch.entry);
  await other.getByText('Local attempt history · Lịch sử tại máy').click();
  await other.getByRole('button', { name: 'Resume' }).first().click();
  await other.getByText('Guide paused', { exact: true }).waitFor();
  await click(other, 'Resume H1 guide');
  await heading(other, 'Explore the scene');
  await click(page, 'I read the source · Continue');
  await click(page, 'Both natural and cultural');
  await click(other, 'Inspect Landscape');
  await other.getByRole('alert').getByText('History changed in another tab.', { exact: false }).waitFor();
  await other.close();
  await click(page, 'Remove local confirmation');
  await click(page, 'Link to General rule');
  await page.getByRole('alert').getByText('Local confirmation removed.', { exact: false }).waitFor();
  console.log('PASS pause, skip, close help, resume, reload, teacher confirmation, conflict and revocation');

  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const phone = await mobile.newPage();
  await phone.goto(launch.entry);
  await start(phone);
  await shot(phone, 'guide-mobile');
  await phone.getByRole('button', { name: 'Inspect Landscape', exact: true }).tap();
  await phone.getByRole('button', { name: 'U6-K01', exact: true }).tap();
  await click(phone, 'I read the source · Continue');
  await click(phone, 'Both natural and cultural');
  await click(phone, 'Link to General rule');
  await click(phone, 'Submit finding');
  await click(phone, 'Finish H1 guide and continue');
  assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  console.log('PASS mobile touch H1 and horizontal layout');
  await mobile.close(); await desktop.close();
} finally {
  await browser?.close();
  await hub.close();
}
