# Independent check using PowerShell 7's JSON Schema validator.
$ErrorActionPreference = 'Stop'
$script = @'
import {loadFixture} from './experiments/learning-campaign-contract-v2/fixtures.mjs';
import {ContentGraph,PublicationLedger,VERSION,hash} from './experiments/learning-campaign-contract-v2/contract.mjs';
import {RunExperiment} from './experiments/learning-campaign-contract-v2/run.mjs';
const f=loadFixture(), l=new PublicationLedger(new ContentGraph(f.nodes));
for(const r of f.reviews) l.review(r); l.publish(f.publication);
const s=new RunExperiment(l,{clock:()=> '2026-01-01T00:00:00Z',verifier:a=>({method:'trusted_evaluator',receiptHash:hash(a.receipt),verifierVersion:'test/1',evidenceRef:'evidence-server'})});
s.execute('run-one','start',0,{type:'start',run:f.run});
s.execute('run-one','open',1,{type:'openAttempt',reservation:f.reservation});
s.execute('run-one','checkpoint',2,{type:'checkpoint',checkpoint:f.checkpoint});
s.execute('run-one','record',3,{type:'recordAttempt',receipt:f.receipt});
const attempt=s.attempt('attempt-one'), verifiedResult=s.verify('attempt-one');
l.revoke({contractVersion:VERSION,id:'revoke',publicationId:'pub-one',type:'Revoked',reason:'test',recordedAt:'2026-01-01T00:00:00Z'});
console.log(JSON.stringify({contentNode:f.nodes[0],learningRun:f.run,reservation:f.reservation,claimedReceipt:f.receipt,runtimeSnapshot:f.snapshot,checkpoint:f.checkpoint,review:f.reviews[0],publication:f.publication,event:s.events('run-one')[0],projection:s.projection('run-one'),attempt,verifiedResult,assessment:f.assessment,lifecycle:l.lifecycle()[0]}));
'@
$json = $script | node --input-type=module
if ($LASTEXITCODE -ne 0) { throw 'Node sample generation failed' }
$samples = $json | ConvertFrom-Json -AsHashtable
foreach ($name in $samples.Keys) {
  $schema = Get-Content ("experiments/learning-campaign-contract-v2/schemas/" + $name + ".schema.json") -Raw
  $sample = ConvertTo-Json -InputObject $samples[$name] -Depth 100 -Compress
  if (-not (Test-Json -Json $sample -Schema $schema -ErrorAction Stop)) { throw ("Invalid " + $name) }
  Write-Output ("PASS " + $name)
}
