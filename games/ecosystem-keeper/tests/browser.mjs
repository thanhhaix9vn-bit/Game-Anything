import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { serveHub } from '../../../gamehub/serve.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const evidence = path.join(root, 'evidence');
await mkdir(evidence, { recursive: true });
const types = { '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml' };
const server = createServer(async (req,res)=>{
  try {
    const pathname = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    if (pathname === '/favicon.ico') { res.writeHead(204); res.end(); return; }
    const file = path.resolve(root, `.${pathname}`);
    if (!file.startsWith(root)) throw new Error('path');
    const data = await readFile(file);
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }); res.end(data);
  } catch { res.writeHead(404); res.end('not found'); }
});
await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
const url = `http://127.0.0.1:${server.address().port}/game/index.html`;
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [];
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto(url); await page.evaluate(() => localStorage.clear()); await page.reload();
  await page.getByRole('heading',{name:'Người gìn giữ hệ sinh thái'}).waitFor();
  await page.getByRole('button',{name:'Bắt đầu chuyến khảo sát'}).click();
  await page.locator('#contentLang').selectOption('vi');
  await page.locator('#feedbackLang').selectOption('en');
  if (!(await page.locator('[data-action="restore"] small').textContent()).includes('Plants and habitat')) throw new Error('Feedback language did not switch independently');
  await page.locator('#uiLang').selectOption('en');
  if (await page.locator('html').getAttribute('lang') !== 'en') throw new Error('UI language did not switch independently');
  if (!(await page.locator('#contentTitle').textContent()).includes('Vì sao')) throw new Error('Content language did not switch independently');
  await page.locator('#uiLang').selectOption('vi');
  const before = await page.locator('#landscape').innerHTML();
  await page.locator('[data-action="restore"]').focus(); await page.keyboard.press('Enter');
  if (await page.locator('#landscape svg .tree').count() < 5 || await page.locator('#landscape svg .animal').count() < 2) throw new Error('Dynamic vegetation or animal marks are missing from the scene');
  const motion = await page.locator('.water-glint').evaluate(element => getComputedStyle(element).animationDuration);
  if (parseFloat(motion) > 0.001) throw new Error(`Reduced motion was not applied (${motion})`);
  await page.screenshot({ path: path.join(evidence,'desktop-before-season.png'), fullPage: true });
  await page.getByRole('button',{name:'Cho thời gian trôi'}).click();
  const after = await page.locator('#landscape').innerHTML();
  if (before === after) throw new Error('Landscape did not visibly react to simulation changes');
  await page.screenshot({ path: path.join(evidence,'desktop-season-change.png'), fullPage: true });
  await page.locator('#pause').click(); await page.reload();
  await page.getByRole('heading',{name:'Chuyến đi đang tạm dừng'}).waitFor();
  await page.locator('#resume').click();
  if ((await page.locator('#seasonCount').textContent()).trim() !== '1/8') throw new Error('Resume did not restore season history');
  for (let turn=1; turn<8; turn++) {
    const available = page.locator('.action-button:not(:disabled)').first();
    if (await available.count()) await available.click();
    await page.locator('#advance').click();
    if (turn < 7 && !(await page.locator('#endOverlay').isVisible())) await page.locator('#reportClose').click();
  }
  await page.getByRole('heading',{name:'Hành trình khép lại'}).waitFor();
  const archived = await page.evaluate(() => {
    const keys=Object.keys(localStorage), metaKey=keys.find(key=>key.endsWith(':meta'));
    const meta=JSON.parse(localStorage.getItem(metaKey)), base=metaKey.slice(0,-5);
    return {meta,final:JSON.parse(localStorage.getItem(`${base}:final`)),events:keys.filter(key=>key.startsWith(`${base}:event:`)).map(key=>JSON.parse(localStorage.getItem(key))).sort((a,b)=>a.sequence-b.sequence)};
  });
  if (!archived.final || archived.final.eventCount !== archived.events.length) throw new Error('Finished attempt was not archived exactly once');
  if (archived.final.result.mastery !== 'not-assessed') throw new Error('Claim was misrepresented as mastery');
  const seq = archived.events.map(e=>e.sequence);
  if (seq.some((value,index)=>value !== index+1)) throw new Error('Event sequence is not contiguous');
  await page.locator('#replay').click();
  const replayed = await page.evaluate(() => {
    const keys=Object.keys(localStorage), metas=keys.filter(key=>key.endsWith(':meta'));
    return {attemptCount:metas.length,active:JSON.parse(localStorage.getItem('ga.ecosystem-keeper.home.v1:active'))};
  });
  if (replayed.attemptCount !== 2 || replayed.active.state.turn !== 0) throw new Error('Replay did not create a fresh run while preserving history');
  const comparison=await page.locator('#attemptHistory').innerText();
  if (!comparison.includes('Chuyến 1') || !comparison.includes('Phục hồi cây bản địa')) throw new Error('Prior expedition choices and outcomes are not shown for comparison');

  const mobileContext = await browser.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:2, isMobile:true, hasTouch:true });
  const mobile = await mobileContext.newPage();
  mobile.on('pageerror',error=>errors.push(error.message));
  await mobile.goto(url); await mobile.evaluate(()=>localStorage.clear()); await mobile.reload();
  await mobile.getByRole('button',{name:'Bắt đầu chuyến khảo sát'}).click();
  await mobile.locator('[data-action="water"]').click(); await mobile.locator('#advance').click();
  await mobile.screenshot({path:path.join(evidence,'mobile-season-change.png'),fullPage:true});
  const width = await mobile.evaluate(()=>({inner:innerWidth,scroll:document.documentElement.scrollWidth}));
  if (width.scroll > width.inner + 1) throw new Error(`Mobile page overflows horizontally (${width.scroll} > ${width.inner})`);
  await mobileContext.close(); await context.close();
  const hub=await serveHub(0,{root:path.resolve(root,'../..'),persistOrigins:false});
  try {
    const hubPage=await browser.newPage();
    hubPage.on('pageerror',error=>errors.push(error.message));
    await hubPage.goto(`${hub.url}play/ecosystem-keeper/`);
    const hubGame=hubPage.frameLocator('iframe');
    await hubGame.getByRole('button',{name:'Bắt đầu chuyến khảo sát'}).waitFor();
    await hubGame.getByRole('button',{name:'Bắt đầu chuyến khảo sát'}).click();
    await hubGame.getByRole('heading',{name:'Hành động mùa này'}).waitFor();
    if (!(await hubPage.title()).includes('Người gìn giữ hệ sinh thái')) throw new Error('GameHub player did not load the localized G2 title');
    await hubPage.close();
  } finally { await hub.close(); }
  if (errors.length) throw new Error(`Browser console/page errors: ${errors.join(' | ')}`);
  console.log('PASS: first interaction, separate languages, visible season change, pause/resume, eight-season completion, immutable attempt history, replay comparison, mobile layout and launch through the existing GameHub; 0 console/page errors.');
} finally { await browser.close(); await new Promise(resolve=>server.close(resolve)); }
