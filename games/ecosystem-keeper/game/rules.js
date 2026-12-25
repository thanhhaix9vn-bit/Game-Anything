import { FOOD_WEB, SCENARIOS } from './challenges.js';

export const RULES_VERSION = '0.2.0';
export const CONTENT_REVISION = 'g2-r2-provisional';
export const STORAGE_REVISION = 'v2';
export const ACTIONS_PER_TURN = 2;
export const CAMPAIGN_TURNS = SCENARIOS.reduce((sum, scenario) => sum + scenario.turns, 0);
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const copy = (value) => structuredClone(value);

export const ACTIONS = Object.freeze({
  replant: { cost:2, knowledge:['ECO-K02','ECO-K05'], deltas:{ vegetation:9, nutrients:-4 }, label:'replant' },
  water: { cost:2, knowledge:['ECO-K05'], deltas:{ water:16, habitat:-2 }, label:'water' },
  corridor: { cost:2, knowledge:['ECO-K01','ECO-K06'], deltas:{ connectivity:17, habitat:4 }, label:'corridor' },
  litter: { cost:1, knowledge:['ECO-K04','ECO-K05'], deltas:{ detritus:14 }, label:'litter' },
  grazingRest: { cost:1, knowledge:['ECO-K02','ECO-K03'], deltas:{ grazingRest:1 }, label:'grazingRest' }
});

const initialFor = (scenario) => ({ ...scenario.start, grazingRest:0, lastPredation:0 });
export function createState(seed='reserve-r2') {
  return {
    seed:String(seed), phase:'food-web', chapter:0, chapterTurn:0, turn:0,
    actionsLeft:ACTIONS_PER_TURN, budget:SCENARIOS[0].budget, state:initialFor(SCENARIOS[0]),
    edges:[], webHint:0, evidence:[], diagnosisPaths:SCENARIOS.map(s=>s.chains ? s.chains.map(()=>[]) : [ [] ]),
    activePath:0, diagnosisAttempts:0, diagnosisHints:0, plan:[], prediction:null,
    predictions:[], history:[], chapterResults:[], events:[], status:'playing', lastReport:null
  };
}
export function scenarioFor(state) { return SCENARIOS[state.chapter]; }
export function observable(state) { return copy(state.state); }
export function canPlan(state, action) {
  if(state.phase!=='plan'||state.status!=='playing'||!ACTIONS[action]||state.plan.includes(action)||state.plan.length>=ACTIONS_PER_TURN)return false;
  const committed=state.plan.reduce((sum,id)=>sum+ACTIONS[id].cost,0);
  return committed+ACTIONS[action].cost<=state.budget;
}
export function addFoodWebEdge(state, edge) {
  if(state.phase!=='food-web'||!FOOD_WEB.nodes.includes(edge.from)||!FOOD_WEB.nodes.includes(edge.to)||edge.from===edge.to||!['energy','nutrient'].includes(edge.kind))return state;
  const next=copy(state);
  if(!next.edges.some(item=>item.from===edge.from&&item.to===edge.to&&item.kind===edge.kind))next.edges.push({...edge});
  next.events.push({kind:'food-web-edge',edge:{...edge}});return next;
}
export function removeFoodWebEdge(state, index) {
  if(state.phase!=='food-web'||!Number.isInteger(index)||index<0||index>=state.edges.length)return state;
  const next=copy(state),[removed]=next.edges.splice(index,1);next.events.push({kind:'food-web-edge-removed',edge:removed});return next;
}
export function validateFoodWeb(edges) {
  const expected=FOOD_WEB.edges;
  const has=(wanted)=>edges.some(edge=>edge.from===wanted.from&&edge.to===wanted.to&&edge.kind===wanted.kind);
  const missing=expected.filter(edge=>!has(edge));
  const extra=edges.filter(edge=>!expected.some(wanted=>wanted.from===edge.from&&wanted.to===edge.to&&wanted.kind===edge.kind));
  return {valid:missing.length===0&&extra.length===0,missing,extra};
}
export function submitFoodWeb(state) {
  if(state.phase!=='food-web')throw new Error('Food web challenge is not active.');
  const next=copy(state),check=validateFoodWeb(next.edges);
  next.events.push({kind:'food-web-check',valid:check.valid,missing:check.missing,extra:check.extra});
  if(check.valid)next.phase='diagnose';else next.webHint=Math.min(3,next.webHint+1);
  return {state:next,check};
}
export function toggleEvidence(state,id) {
  if(state.phase!=='diagnose')return state;
  const next=copy(state);next.evidence=next.evidence.includes(id)?next.evidence.filter(item=>item!==id):[...next.evidence,id];
  next.events.push({kind:'evidence-selected',id,selected:next.evidence.includes(id)});return next;
}
export function addCauseNode(state,node) {
  if(state.phase!=='diagnose')return state;
  const next=copy(state),path=next.diagnosisPaths[next.chapter][next.activePath];
  const scenario=scenarioFor(state), expected=(scenario.chains||[scenario.chain])[state.activePath];
  if(!expected||path.length>=expected.length||!scenario.causalNodes.includes(node)||path.includes(node))return state;
  path.push(node);next.events.push({kind:'cause-node-added',pathIndex:next.activePath,node});return next;
}
export function removeCauseNode(state,pathIndex,nodeIndex) {
  if(state.phase!=='diagnose')return state;
  const next=copy(state),path=next.diagnosisPaths[next.chapter][pathIndex];
  if(!path||nodeIndex<0||nodeIndex>=path.length)return state;
  const [node]=path.splice(nodeIndex,1);next.events.push({kind:'cause-node-removed',pathIndex,node});return next;
}
export function selectCausePath(state,index) {
  if(state.phase!=='diagnose'||!Number.isInteger(index)||index<0||index>=state.diagnosisPaths[state.chapter].length)return state;
  const next=copy(state);next.activePath=index;return next;
}
export function submitDiagnosis(state) {
  if(state.phase!=='diagnose')throw new Error('Diagnosis challenge is not active.');
  const next=copy(state),scenario=scenarioFor(state),requiredEvidence=[...scenario.evidence].sort();
  const selected=[...next.evidence].sort();
  const chains=scenario.chains||[scenario.chain];
  const paths=next.diagnosisPaths[next.chapter];
  const pathsCorrect=chains.every((chain,index)=>JSON.stringify(paths[index])===JSON.stringify(chain));
  const evidenceCorrect=JSON.stringify(selected)===JSON.stringify(requiredEvidence);
  next.diagnosisAttempts++;
  next.events.push({kind:'diagnosis-submitted',chapter:scenario.id,evidence:selected,paths:copy(paths),correct:evidenceCorrect&&pathsCorrect,knowledgeIds:scenario.sourceIds});
  if(evidenceCorrect&&pathsCorrect){next.phase='plan';next.events.push({kind:'diagnosis-confirmed',chapter:scenario.id,knowledgeIds:scenario.sourceIds});}
  else next.diagnosisHints=Math.min(3,next.diagnosisHints+1);
  return {state:next,correct:evidenceCorrect&&pathsCorrect,evidenceCorrect,pathsCorrect};
}
export function planAction(state,action) {
  if(!ACTIONS[action])throw new Error('Unknown intervention.');
  if(!canPlan(state,action))throw new Error('Intervention is unavailable or exceeds the plan budget.');
  const next=copy(state);next.plan.push(action);next.events.push({kind:'intervention-planned',action,cost:ACTIONS[action].cost,knowledgeIds:ACTIONS[action].knowledge});return next;
}
export function unplanAction(state,action) {
  if(state.phase!=='plan'||!state.plan.includes(action))return state;
  const next=copy(state);next.plan=next.plan.filter(id=>id!==action);next.events.push({kind:'intervention-unplanned',action});return next;
}
export const TREND_FIELDS=['vegetation','grazers','wolves','water','nutrients'];
const trendValue=(before,after)=>after-before>2?'up':after-before< -2?'down':'steady';
export function lockPrediction(state,prediction) {
  if(state.phase!=='plan')throw new Error('Prediction is not available now.');
  if(TREND_FIELDS.some(field=>!['up','steady','down'].includes(prediction?.[field]))||typeof prediction?.reasonId!=='string'||!prediction.reasonId)throw new Error('Complete each trend and choose a causal reason before locking.');
  const next=copy(state);next.prediction={...prediction,chapter:state.chapter,chapterTurn:state.chapterTurn,locked:true,plan:[...state.plan]};
  next.predictions.push(copy(next.prediction));next.phase='prediction-locked';
  next.events.push({kind:'prediction-locked',prediction:copy(next.prediction),knowledgeIds:scenarioFor(state).sourceIds});return next;
}
function applyPlannedActions(state) {
  const next=copy(state.state);
  for(const id of state.plan)for(const [field,amount] of Object.entries(ACTIONS[id].deltas)){
    if(field==='grazingRest')next.grazingRest=1;else next[field]=clamp((next[field]||0)+amount,0,100);
  }
  return next;
}
function seasonStep(input,forecast) {
  const s=copy(input),before=copy(input);
  const waterLoss=forecast==='dry'?12:forecast==='low'?6:2;
  s.water=clamp(s.water-waterLoss,0,100);
  const waterFactor=s.water<25?0.35:s.water<45?0.65:1;
  const nutrientFactor=s.nutrients<20?0.3:s.nutrients<40?0.65:1;
  const decomposition=Math.min(s.detritus,Math.max(1,Math.floor(s.decomposers/18*(s.water<20?0.5:1))));
  const regrowth=Math.floor(2+7*waterFactor+4*nutrientFactor);
  const totalPressure=s.deer*0.23+s.hares*0.17;
  const grazing=Math.ceil(totalPressure*(s.grazingRest?0.58:1));
  s.vegetation=clamp(s.vegetation+regrowth-grazing,0,100);
  const resourceRatio=clamp((s.vegetation*0.72+s.water*0.18+s.nutrients*0.10)/60,0.2,1.15);
  const deerBirths=Math.floor(s.deer*0.075*resourceRatio);
  const hareBirths=Math.floor(s.hares*0.11*resourceRatio);
  const pressure=totalPressure/Math.max(10,s.vegetation*0.72);
  const competitionLoss=pressure>0.75?Math.ceil((pressure-0.75)*5):0;
  const connectivityFactor=0.45+s.connectivity/180;
  const kills=Math.min(s.deer+s.hares,Math.floor(s.wolves*0.42*connectivityFactor));
  const deerKilled=Math.min(s.deer,Math.ceil(kills*0.6));
  const hareKilled=Math.min(s.hares,kills-deerKilled);
  const foodShortage=s.vegetation<24?0.14:s.vegetation<36?0.07:0;
  const deerStarved=Math.ceil(s.deer*foodShortage)+competitionLoss;
  const hareStarved=Math.ceil(s.hares*foodShortage)+competitionLoss;
  s.deer=Math.max(0,s.deer+deerBirths-deerKilled-deerStarved);
  s.hares=Math.max(0,s.hares+hareBirths-hareKilled-hareStarved);
  const predatorFood=kills;
  const wolfBirths=before.lastPredation>=3&&s.wolves<16?1:0;
  const wolfLoss=predatorFood===0&&s.wolves>1?1:0;
  s.wolves=clamp(s.wolves+wolfBirths-wolfLoss,0,20);s.lastPredation=predatorFood;
  const detritusFromDeaths=Math.floor((deerStarved+hareStarved+deerKilled+hareKilled)/5);
  s.detritus=clamp(s.detritus-decomposition+detritusFromDeaths,0,100);
  s.nutrients=clamp(s.nutrients+Math.floor(decomposition*0.7)-Math.floor(regrowth*0.18),0,100);
  s.decomposers=clamp(s.decomposers+(s.detritus>20&&s.water>18?3:-2),0,100);
  const overpressure=(s.deer+s.hares*0.7)/Math.max(12,s.vegetation);
  if(overpressure>1.7)s.habitat=clamp(s.habitat-5,0,100);
  else if(s.vegetation>40&&s.connectivity>35)s.habitat=clamp(s.habitat+2,0,100);
  s.grazingRest=0;
  const after=copy(s);
  return {state:s,report:{before,after,forecast,waterLoss,regrowth,grazing,decomposition,deerBirths,hareBirths,deerKilled,hareKilled,deerStarved,hareStarved,competitionLoss,wolfBirths,wolfLoss,pressure:Math.round(pressure*100)/100,nutrientsAdded:Math.floor(decomposition*0.7)}};
}
export function advanceSeason(state) {
  if(state.phase!=='prediction-locked')throw new Error('Lock a prediction before advancing time.');
  const next=copy(state),scenario=scenarioFor(state),forecast=scenario.forecast[state.chapterTurn];
  const before=copy(state.state),planned=applyPlannedActions(state),stepped=seasonStep(planned,forecast);
  next.state=stepped.state;next.budget-=state.plan.reduce((sum,id)=>sum+ACTIONS[id].cost,0);
  const actual={
    vegetation:trendValue(before.vegetation,next.state.vegetation),
    grazers:trendValue(before.deer+before.hares,next.state.deer+next.state.hares),
    wolves:trendValue(before.wolves,next.state.wolves),
    water:trendValue(before.water,next.state.water),
    nutrients:trendValue(before.nutrients,next.state.nutrients)
  };
  const matches=TREND_FIELDS.filter(field=>state.prediction[field]===actual[field]);
  const comparison={prediction:copy(state.prediction),actual,matches:matches.length,total:TREND_FIELDS.length};
  next.turn++;next.chapterTurn++;next.actionsLeft=ACTIONS_PER_TURN;next.plan=[];next.prediction=null;
  next.history.push({turn:next.turn,chapter:scenario.id,chapterTurn:next.chapterTurn,before,after:copy(next.state),report:stepped.report,comparison});
  next.lastReport={...stepped.report,comparison,knowledgeIds:scenario.sourceIds};
  next.events.push({kind:'season-advanced',turn:next.turn,chapter:scenario.id,report:copy(next.lastReport),knowledgeIds:scenario.sourceIds});
  if(next.chapterTurn>=scenario.turns){
    const success=Object.entries(scenario.target).every(([key,value])=>next.state[key]>=value);
    next.chapterResults.push({scenarioId:scenario.id,success,target:copy(scenario.target),finalState:copy(next.state),knowledgeIds:scenario.sourceIds});
    if(next.chapter+1<SCENARIOS.length){
      next.chapter++;next.chapterTurn=0;next.budget=SCENARIOS[next.chapter].budget;next.state=initialFor(SCENARIOS[next.chapter]);
      next.phase='diagnose';next.evidence=[];next.diagnosisAttempts=0;next.diagnosisHints=0;next.activePath=0;
      next.events.push({kind:'scenario-opened',chapter:SCENARIOS[next.chapter].id,previousSuccess:success});
    } else {next.phase='finished';next.status='finished';}
  }else next.phase='plan';
  return next;
}
export function currentGoalComplete(state){
  const scenario=SCENARIOS[state.chapter];return Object.entries(scenario.target).every(([key,value])=>state.state[key]>=value);
}
export function claimedResult(state) {
  return {status:state.status,score:state.chapterResults.filter(result=>result.success).length,scoreTrust:'claimed-client-result',mastery:'not-assessed',chapterResults:copy(state.chapterResults),finalState:copy(state.state),rulesVersion:RULES_VERSION,contentRevision:CONTENT_REVISION};
}
