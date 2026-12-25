import { ACTIONS, applyAction, advanceSeason, claimedResult, createState, forecastFor, RULES_VERSION, CONTENT_REVISION } from './rules.js';
import { UI, FEEDBACK, CONTENT } from './i18n.js';

const $ = (id) => document.getElementById(id);
const storePrefix = 'ga.ecosystem-keeper.home.v1:';
const volatile = new Map();
let uiLanguage = 'vi', contentLanguage = 'en', feedbackLanguage = 'vi';
let state = null, attempt = null, paused = false;
const buttons = [
  ['restore','restore','🌱'],['water','waterAction','◉'],['protect','protect','⌁'],['reduce','reduce','↘']
];
const t = (key) => UI[uiLanguage][key] ?? key;
const feedback = (key) => FEEDBACK[feedbackLanguage][key] ?? key;
function getStored(key) {
  if (volatile.has(key)) return volatile.get(key);
  try { return localStorage.getItem(key); } catch { return null; }
}
function writeOnce(key, value) {
  if (getStored(key) !== null) throw new Error('Attempt history records cannot be overwritten.');
  const encoded = JSON.stringify(value);
  volatile.set(key, encoded);
  try { localStorage.setItem(key, encoded); } catch { $('actionHint').textContent = uiLanguage === 'vi' ? 'Không thể lưu bền vững trên thiết bị này. Giữ trang đang mở để tiếp tục.' : 'Persistent local storage is unavailable. Keep this page open to continue.'; }
}
function listKeys(prefix) {
  const found = new Set([...volatile.keys()].filter(k=>k.startsWith(prefix)));
  try { for (let i=0;i<localStorage.length;i++) { const key=localStorage.key(i); if(key?.startsWith(prefix))found.add(key); } } catch {}
  return [...found];
}
function eventPrefix(id) { return `${storePrefix}attempt:${id}:event:`; }
function readEventLog(id) {
  return listKeys(eventPrefix(id)).map(key=>{try{return JSON.parse(getStored(key));}catch{return null;}}).filter(Boolean).sort((a,b)=>a.sequence-b.sequence);
}
function readAttempts() {
  return listKeys(`${storePrefix}attempt:`).filter(key=>key.endsWith(':meta')).map(key=>{
    try {
      const meta=JSON.parse(getStored(key)), finalRaw=getStored(`${storePrefix}attempt:${meta.attemptId}:final`);
      if(!finalRaw)return null;
      const final=JSON.parse(finalRaw);
      return {...meta,events:readEventLog(meta.attemptId),runtimeStatus:final.runtimeStatus,result:final.result,verification:final.verification};
    } catch { return null; }
  }).filter(Boolean).sort((a,b)=>a.createdAt.localeCompare(b.createdAt));
}
function persist() {
  try { const encoded=JSON.stringify({ state, attemptId:attempt?.attemptId, paused, uiLanguage, contentLanguage, feedbackLanguage }); volatile.set(`${storePrefix}active`,encoded); localStorage.setItem(`${storePrefix}active`,encoded); }
  catch { $('actionHint').textContent = uiLanguage === 'vi' ? 'Không thể lưu bền vững trên thiết bị này. Giữ trang đang mở để tiếp tục.' : 'Persistent local storage is unavailable. Keep this page open to continue.'; }
}
function nextAttemptId() { return `ek-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,7)}`; }
function startRun() {
  state = createState(nextAttemptId());
  attempt = { attemptId: state.seed, rulesVersion: RULES_VERSION, contentRevision: CONTENT_REVISION, createdAt: new Date().toISOString(), events: [], verification: 'unverified-local-claim' };
  writeOnce(`${storePrefix}attempt:${attempt.attemptId}:meta`, { attemptId:attempt.attemptId, rulesVersion:RULES_VERSION, contentRevision:CONTENT_REVISION, createdAt:attempt.createdAt });
  paused = false;
  $('welcome').hidden = true; $('game').hidden = false;
  persist(); render();
}
function appendEvent(kind, detail) {
  if (!attempt) return;
  const sequence=attempt.events.length+1, event={ eventId:`${attempt.attemptId}:event:${sequence}`, sequence, kind, detail:structuredClone(detail), at:new Date().toISOString() };
  writeOnce(`${eventPrefix(attempt.attemptId)}${String(sequence).padStart(8,'0')}:${event.eventId}`,event);
  attempt.events.push(event);
}
function finalizeAttempt() {
  const result = claimedResult(state);
  attempt.runtimeStatus=state.status; attempt.result=result;
  writeOnce(`${storePrefix}attempt:${attempt.attemptId}:final`,{attemptId:attempt.attemptId,runtimeStatus:state.status,result,verification:'unverified-local-claim',eventCount:attempt.events.length,finishedAt:new Date().toISOString()});
  $('score').textContent = String(attempt.result.score);
  $('endMessage').textContent = state.status === 'completed' ? t('complete') : t('ended');
  $('endOverlay').hidden = false;
}
function action(name) {
  try {
    state = applyAction(state, name);
    appendEvent('action', { action: name, knowledgeIds: ACTIONS[name].knowledge, state: structuredClone(state) });
    $('actionHint').textContent = feedback(name);
    persist(); render();
  } catch { $('actionHint').textContent = uiLanguage === 'vi' ? 'Hành động này hiện chưa khả dụng.' : 'This action is unavailable right now.'; }
}
function advance() {
  try {
    state = advanceSeason(state);
    appendEvent('season-advanced', { turn: state.turn, knowledgeIds:['ECO-K01','ECO-K02','ECO-K03'], result: state.lastReport, state: structuredClone(state) });
    const r = state.lastReport;
    $('reportText').textContent = feedback('season').replace('{v}', `${r.after.vegetation} (${r.after.vegetation-r.before.vegetation >= 0 ? '+' : ''}${r.after.vegetation-r.before.vegetation})`).replace('{h}', `${r.after.herbivores} (${r.after.herbivores-r.before.herbivores >= 0 ? '+' : ''}${r.after.herbivores-r.before.herbivores})`).replace('{p}', `${r.after.predators} (${r.after.predators-r.before.predators >= 0 ? '+' : ''}${r.after.predators-r.before.predators})`);
    $('report').hidden = false;
    persist(); render();
    if (state.status !== 'playing') finalizeAttempt();
  } catch { $('actionHint').textContent = uiLanguage === 'vi' ? 'Không thể chuyển mùa khi lượt đã kết thúc.' : 'This run has ended.'; }
}
function statCard(label, value, percent, icon, cls) {
  return `<article class="meter-card ${cls}"><div class="meter-top"><span class="meter-icon">${icon}</span><span>${label}</span><b>${value}</b></div><div class="meter-track"><i style="--fill:${Math.max(2,Math.min(100,percent))}%"></i></div></article>`;
}
function sceneMarkup(s) {
  const veg = s.vegetation, water = s.water, habitat = s.habitat;
  const plantCount = Math.max(5, Math.round(veg / 5));
  const trees = Array.from({ length: plantCount }, (_, i) => {
    const x = 40 + (i * 61) % 610, y = 236 + (i * 27) % 65, h = 24 + ((i * 19) % 24) * veg / 100;
    return `<g class="tree" style="--delay:${i*0.03}s"><path d="M${x} ${y}v${h*.42}" stroke="#503e2a" stroke-width="5"/><path d="M${x-14} ${y+5}q-4-17 14-25 19 8 13 25z" fill="${habitat<35?'#a57958':i%3===0?'#a9c77d':'#5c9a78'}" opacity="${.48+veg/190}"/></g>`;
  }).join('');
  const animalDots = (count, x0, y0, color, max, symbol) => Array.from({length:Math.min(max, Math.max(2,Math.ceil(count/4)))},(_,i)=>`<g class="animal" style="--delay:${i*.06}s" transform="translate(${x0+(i%5)*25} ${y0+Math.floor(i/5)*15})"><ellipse rx="8" ry="5" fill="${color}"/><circle cx="6" cy="-3" r="4" fill="${color}"/><path d="M-5 3v5m8-5v5" stroke="${color}" stroke-width="2"/><title>${symbol}</title></g>`).join('');
  return `<svg viewBox="0 0 720 360" role="img" aria-label="Reserve ecology: ${veg} vegetation, ${s.herbivores} herbivores, ${s.predators} predators, water ${water}, habitat ${habitat}"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#bde2d5"/><stop offset="1" stop-color="#edf0d2"/></linearGradient><linearGradient id="lake" x2="0" y2="1"><stop stop-color="#68b3b1"/><stop offset="1" stop-color="#2f747b"/></linearGradient></defs><rect width="720" height="360" fill="url(#sky)"/><circle cx="586" cy="72" r="34" fill="#f3d67f" opacity=".86"/><path d="M0 198 144 76l142 132 130-146 168 148 136-102v130H0z" fill="#87a9a0" opacity=".75"/><path d="m0 224 155-105 152 125 134-115 151 119 128-100v212H0z" fill="#6e927a"/><path d="M0 245q142-34 270 4t238-4q112-42 212-2v117H0z" fill="${habitat<35?'#89734f':'#7ba866'}"/><path d="M${Math.max(140,600-water*3.1)} 360q50-58 78-112 35-38 76-8 43 27 102 18 62-6 99 20v82z" fill="url(#lake)" opacity="${.38+water/170}"/><path d="M0 292q90-27 178 3t173-6q100-26 180 8t189-2v65H0z" fill="${veg<25?'#ae9162':'#5e8c53'}"/>${trees}${animalDots(s.herbivores,370,252,'#f0ead7',15,'Herbivores')}${animalDots(s.predators,485,215,'#e29a67',8,'Predators')}<g class="water-glint" opacity="${water/130}"><path d="M443 279q36-9 72 0m-43 19q28-8 56 0" fill="none" stroke="#c7f4e1" stroke-width="3" stroke-linecap="round"/></g><rect x="0" y="0" width="720" height="360" fill="none" stroke="#fff" stroke-opacity=".23"/></svg>`;
}
function render() {
  if (!state) return;
  document.documentElement.lang = uiLanguage;
  document.querySelectorAll('[data-ui]').forEach((el) => el.textContent = t(el.dataset.ui));
  $('turn').textContent = String(Math.min(8, state.turn + 1));
  $('forecast').textContent = t(forecastFor(state));
  $('actionsLeft').textContent = String(state.actionsLeft);
  $('statusText').textContent = state.status === 'playing' ? `${t('current')} · ${t('season')} ${state.turn + 1}` : t('endTitle');
  $('meters').innerHTML = [statCard(t('vegetation'),state.vegetation,state.vegetation,'✿','plants'),statCard(t('herbivores'),state.herbivores,Math.min(100,state.herbivores*2),'⌁','herbivores'),statCard(t('predators'),state.predators,Math.min(100,state.predators*7),'◈','predators'),statCard(t('water'),state.water,state.water,'◉','water'),statCard(t('habitat'),state.habitat,state.habitat,'✳','habitat')].join('');
  $('landscape').innerHTML = sceneMarkup(state);
  $('actionGrid').innerHTML = buttons.map(([id,label,icon]) => `<button class="action-button" data-action="${id}" ${state.actionsLeft<1||state.usedActions.includes(id)?'disabled':''}><span class="action-icon">${icon}</span><span class="action-copy"><b>${t(label)}</b><small>${feedback(id)}</small></span><span class="action-cost">−1</span></button>`).join('');
  document.querySelectorAll('[data-action]').forEach((b) => b.addEventListener('click', () => action(b.dataset.action)));
  const lastAction=[...state.events].reverse().find(event=>event.kind==='action')?.action;
  $('actionHint').textContent = lastAction ? feedback(lastAction) : state.actionsLeft ? t('firstHint') : t('noActions');
  $('advance').disabled = state.status !== 'playing';
  $('missions').innerHTML = ['m1','m2','m3'].map((key,i)=>`<li class="${state.objectives[i]?'done':''} ${i===0||state.objectives[i-1]?'':'locked'}"><span class="mission-check">${state.objectives[i]?'✓':i+1}</span><div><b>${t(key)}</b><p>${t(`${key}d`)}</p></div></li>`).join('');
  const c = CONTENT[contentLanguage]; $('contentLabel').textContent = c.label; $('contentTitle').textContent = c.title; $('contentBody').textContent = c.body;
  $('timeline').innerHTML = state.history.length ? state.history.slice(-5).map((h)=>`<div class="timeline-row"><span class="timeline-dot"></span><b>S${h.turn}</b><span>${t('vegetation')} ${h.after.vegetation} · ${t('herbivores')} ${h.after.herbivores}</span><small>${t(h.forecast)}</small></div>`).join('') : `<p class="empty-timeline">${t('firstHint')}</p>`;
  $('seasonCount').textContent = `${state.history.length}/8`;
  const runs=readAttempts().slice(-4).reverse();
  $('attemptHistory').innerHTML=runs.length?runs.map((run,index)=>{const labels={restore:'restore',water:'waterAction',protect:'protect',reduce:'reduce'};const choices=run.events.filter(event=>event.kind==='action').map(event=>t(labels[event.detail.action]||event.detail.action));const shown=choices.slice(0,4).join(' → ')+(choices.length>4?` +${choices.length-4}`:'');return `<div class="attempt-row"><span>${t('run')} ${runs.length-index}</span><b>${run.result.score}/3</b><small>${t('vegetation')} ${run.result.finalState.vegetation} · ${t('herbivores')} ${run.result.finalState.herbivores} · ${t('predators')} ${run.result.finalState.predators}</small><small>${shown||t('noActions')}</small><small>${run.runtimeStatus==='completed'?t('complete'):t('ended')}</small></div>`}).join(''):`<p class="empty-timeline">${t('noRuns')}</p>`;
  $('uiLang').value=uiLanguage; $('contentLang').value=contentLanguage; $('feedbackLang').value=feedbackLanguage;
}
function hydrate() {
  try {
    const data = JSON.parse(getStored(`${storePrefix}active`) || 'null');
    if (data?.state && data.state.status === 'playing' && data.attemptId) {
      state=data.state;
      const meta=JSON.parse(getStored(`${storePrefix}attempt:${data.attemptId}:meta`)||'null');
      if(!meta)throw new Error('Active run metadata is missing.');
      attempt={...meta,events:readEventLog(data.attemptId),verification:'unverified-local-claim'};
      paused=Boolean(data.paused);uiLanguage=data.uiLanguage||'vi';contentLanguage=data.contentLanguage||'en';feedbackLanguage=data.feedbackLanguage||'vi';$('welcome').hidden=true;$('game').hidden=false;
    } else { uiLanguage=data?.uiLanguage||'vi';contentLanguage=data?.contentLanguage||'en';feedbackLanguage=data?.feedbackLanguage||'vi'; }
  } catch { /* Corrupt local save starts a new expedition without changing older records. */ }
}
$('start').addEventListener('click', startRun);
$('advance').addEventListener('click', advance);
$('pause').addEventListener('click',()=>{paused=true;$('pauseOverlay').hidden=false;persist();});
$('resume').addEventListener('click',()=>{paused=false;$('pauseOverlay').hidden=true;persist();});
$('reportClose').addEventListener('click',()=>$('report').hidden=true);
$('replay').addEventListener('click',()=>{ $('endOverlay').hidden=true; startRun(); });
$('uiLang').addEventListener('change',(e)=>{uiLanguage=e.target.value;persist();if(state)render();else document.querySelectorAll('[data-ui]').forEach(el=>el.textContent=t(el.dataset.ui));});
$('contentLang').addEventListener('change',(e)=>{contentLanguage=e.target.value;persist();if(state)render();});
$('feedbackLang').addEventListener('change',(e)=>{feedbackLanguage=e.target.value;persist();if(state)render();});
hydrate();
if (state) { $('welcome').hidden=true;$('game').hidden=false;render();if(paused)$('pauseOverlay').hidden=false;if(state.status!=='playing')$('endOverlay').hidden=false; }
else { $('welcome').hidden=false; document.querySelectorAll('[data-ui]').forEach(el=>el.textContent=t(el.dataset.ui)); }
