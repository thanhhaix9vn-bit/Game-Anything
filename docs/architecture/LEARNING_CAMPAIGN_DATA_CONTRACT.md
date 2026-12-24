> **Tài liệu lịch sử trước D-012.** Các mô tả Classroom và hai chế độ dưới đây thuộc thiết kế hoặc thử nghiệm cũ. Định hướng hiện hành là [Home Learning](HOME_LEARNING_ARCHITECTURE.md). Giữ nội dung để truy vết.

# Hợp đồng dữ liệu Learning Campaign

## 1. Phạm vi

D-010 đã Confirmed theo [DECISIONS](../../DECISIONS.md). Tài liệu này đặc tả hợp đồng **đề xuất để triển khai**, không xác nhận lựa chọn backend, AI hay template. D-007 Open, D-008 Proposed, D-009 Deferred. Xem [ranh giới Classroom](CLASSROOM_MODE_INTEGRATION.md) và [kiến trúc đã duyệt](../reports/LEARNING_CAMPAIGN_ARCHITECTURE_REVIEW.md).

[Schema](learning-campaign.schema.json) dùng JSON Schema 2020-12 cho một gói trao đổi kiểm tra được. [Fixture](learning-campaign.fixture.json) hoàn toàn tổng hợp, không chứa SGK. Gói gom các bản ghi để kiểm thử và trao đổi, không quy định bảng cơ sở dữ liệu hay API sản xuất. Các kiểm tra liên bản ghi bên dưới bắt buộc chạy ngoài JSON Schema.

## 2. Định danh và phiên bản

- Mỗi thực thể nội dung có `id` ổn định và `revision` nguyên dương tăng khi sửa. Tham chiếu có dạng `id@rN`, phân giải theo loại thực thể và đúng revision. Không đánh lại ID khi chèn mục mới. Không tái sử dụng ID đã xóa cho nội dung khác.
- Bản nháp có thể được chỉnh qua tạo revision mới. Revision đã duyệt hoặc phát hành bất biến. Sửa nội dung, luật, rubric, liên kết hoặc digest tạo revision mới và làm hết hiệu lực phê duyệt phụ thuộc. Giữ revision cũ cho lịch sử.
- `schemaVersion` là phiên bản định dạng, độc lập revision nội dung. Bản đọc v1 từ chối phiên bản lớn chưa hỗ trợ và trường không nhận biết. Chuyển đổi phiên bản phải có công cụ riêng, bảo toàn bản gốc và kiểm tra lại. Không âm thầm diễn giải lại bản cũ.
- `publicationId`, attempt ID, review ID và progress ID là định danh bản ghi bất biến hoặc phiên. Progress có revision tăng khi cập nhật. ID được cấp trong phạm vi hệ thống và không chứa thông tin cá nhân.

## 3. Thực thể và trường

Trường trong schema đều bắt buộc, trừ các trường được ghi rõ tùy chọn. Các trường tham chiếu dưới đây ghim revision. Danh sách rỗng được phép ở nơi không có truyện hoặc không có điều kiện.

| Thực thể | Trường chính và quan hệ |
|---|---|
| LearningCampaign | `id, revision, unitId, title, knowledgeRefs, objectiveRefs, activityRefs, arcRefs`. Sở hữu phạm vi nội dung của Unit. `arcRefs` có thể rỗng cho Classroom. |
| StoryArc | `id, revision, chapterRefs, entryQuestRef, endingIds`. Thuộc campaign qua danh sách arc; chứa chapter theo thứ tự trình bày, không bắt buộc tuyến tính. |
| Chapter | `id, revision, arcRef, questRefs, prerequisites`. Thuộc đúng một arc trong bản campaign; nhóm quest. |
| Quest | `id, revision, chapterRef, activityRefs, prerequisites, choices`. Thuộc một chapter; tham chiếu một hoặc nhiều activity. Mỗi choice có `id, targetType, target, setFlags`. Đích là quest ref hoặc ending ID trong cùng arc. |
| GameActivity | `id, revision, title, packageId, packageDigest, adapterVersion, objectiveRefs, knowledgeRefs, bindings`. Có thể dùng ở nhiều quest và chơi độc lập. Binding gồm `mechanicId, actionTag, objectiveRef, knowledgeRefs, criterionId`. |
| KnowledgeReference | Bản ghi `knowledge` có `id, revision, statement, origin, evidenceRefs, reviewState`. `origin` là `textbook_evidence` hoặc `design_inference`. ID ổn định ánh xạ knowledge map; không biến suy luận thành dữ kiện. |
| LearningObjective | `id, revision, description, knowledgeRefs`. Mô tả hành vi quan sát được và các kiến thức liên quan. |
| EvidenceReference | Bản ghi `evidence` có `id, revision, sourceRef, locator, verification`. Locator phải có ít nhất một trong `printedPage, pdfPage, section, slide, paragraph`. `sources` có `id, revision, title, access, contentDigest`. Đường dẫn nguồn riêng nằm ngoài gói công khai. |
| CampaignProgress | Bản ghi `progress` gồm `id, publicationId, mode, revision, completedQuestRefs, flags, attemptIds`; tùy chọn `checkpoint`. Phiên Classroom có quest và flags rỗng. Mỗi phiên Adventure có trạng thái quest và lựa chọn riêng. |
| ActivityAttempt | `id, progressId, publicationId, activityRef, mode, status, evidence, recordedAt`; `score` tùy chọn. Adventure bắt buộc `runId, questRef`, Classroom không có hai trường này. Bản ghi kết thúc bất biến, kể cả lượt bỏ dở. |
| Assessment | `id, attemptId, objectiveRef, criterionId, status, reviewerId, recordedAt`; `supersedesId` tùy chọn. Giáo viên ghi kết quả chấm tay cho tiêu chí đã ghim, giữ nguyên attempt gốc. |
| TeacherReview | `id, targetType, targetRef, targetHash, decision, reviewerId, recordedAt`. Quyết định approved, rejected hoặc changes_requested. Chưa có quyết định nghĩa là chờ duyệt. Phạm vi gồm campaign, arc, chapter, quest, activity, knowledge, objective. |
| Publication | `id, campaignRef, reviewIds, manifestHash`. Bản phát hành bất biến ghim nội dung và package. Không cho học sinh đọc tài liệu nguồn riêng hay bản nháp. |

Quan hệ định hướng

```text
Campaign revision → Knowledge revision → Evidence revision → Source revision
                  → Objective revision → Knowledge revision
                  → Activity revision → bindings → Objective + Knowledge
                  → Arc → Chapter → Quest → Activity revision
Publication → Campaign revision + các review đúng hash
Progress → Publication + Attempt IDs → Activity revision + Objective evidence
```

Tham chiếu hai chiều arc/chapter và chapter/quest phải khớp. Mỗi revision nội dung chỉ xuất hiện một lần theo loại và ref trong gói. Campaign liệt kê tất cả activity, knowledge và objective được sử dụng bởi các arc thuộc nó.

## 4. Điều kiện và trạng thái

Danh sách `prerequisites` có nghĩa AND. Các điều kiện có kiểu `quest_completed` hoặc `activity_completed` với `ref`, hoặc `flag_equals` với `key, value`. Chỉ đọc trạng thái của cùng publication và phiên. Hoàn thành activity cần có attempt phù hợp trong phiên Adventure. Classroom luôn cho phép mở activity đã phát hành, không áp dụng khóa quest.

Quest chuyển từ khóa sang sẵn sàng khi đủ điều kiện, sang đang làm khi mở, rồi hoàn thành khi tất cả activity bắt buộc đạt điều kiện hoàn thành đã duyệt. Schema v1 coi mọi activity trong quest là bắt buộc. Khi cần chấm tay, giữ trạng thái chờ trong bộ điều phối cho đến khi có quyết định; cách biểu diễn trạng thái chấm và chính sách mở khóa phải chốt trước khi triển khai. `completedQuestRefs` chỉ ghi quest đã hoàn thành. Tính trạng thái còn lại từ luật và lịch sử.

Lựa chọn chỉ áp dụng khi quest hiện tại cho phép và đích có thể tới. Ghi cờ theo `setFlags` sau khi xác nhận; cờ truyện không sửa điểm hay kiến thức. Nhiều nhánh có thể hội tụ và có nhiều ending. Bản v1 không có biểu thức tùy ý, vòng lặp tự động hoặc biến nhân vật phức tạp. Ôn tập tạo lượt mới. Mở khóa ngoại lệ cần hồ sơ có người thực hiện và lý do, chưa nằm trong schema v1.

Checkpoint tùy chọn gồm `attemptId, activityRef, seed, snapshotVersion, snapshotDigest`. Snapshot thực lưu ở kho riêng theo quyền, không nhúng nguồn riêng vào manifest. Phục hồi chỉ khi build, snapshot version và digest tương thích. Nếu không tương thích giữ lịch sử, báo lỗi và cho bắt đầu lượt mới.

## 5. Kết quả và truy xuất

Attempt `status=completed` chỉ nói hoạt động kết thúc theo luật. `score` là điểm game tùy chọn trên thang 0–100. Mỗi mục `evidence` ghi `objectiveRef, knowledgeRefs, criterionId, status` với trạng thái demonstrated, not_demonstrated hoặc pending. Không tự chuyển điểm hoặc ending thành mức thành thạo. Quy tắc tổng hợp và chấm tự do cần giáo viên duyệt. Một lượt mới có ID mới và giữ điểm lần nộp đầu theo rubric activity.

Với tiêu chí chờ chấm, ghi Assessment bất biến tham chiếu attempt và criterion. Nếu sửa chấm, tạo bản mới với `supersedesId` trỏ đến bản trước của cùng tiêu chí và lượt. Từ chối chu trình hoặc hai bản kế tiếp đồng thời. Hiển thị kết quả mới nhất đã được người có quyền ghi, giữ toàn bộ lịch sử.

Liên kết knowledge chỉ hợp lệ khi nguồn và vị trí tồn tại. Nội dung textbook_evidence cần ít nhất một evidence; design_inference cần nêu căn cứ thiết kế và không được giả dạng trích dẫn. `map_reviewed` chỉ xác nhận mức rà soát bản đồ, chưa chứng minh đã đối chiếu tài liệu gốc. Chính sách phát hành phải xác định mức xác minh và yêu cầu giáo viên kiểm tra ý nghĩa, đáp án thay thế và quyền sử dụng. Không tự tạo quote hoặc đáp án Listening khi thiếu audio/transcript.

## 6. Duyệt và phát hành

Review trỏ tới đúng loại, ref và hash của đối tượng. Hash nội dung là SHA-256 trên JSON UTF-8 chuẩn hóa bằng cách sắp khóa object theo thứ tự từ điển UTF-16, giữ thứ tự mảng, và tuần tự hóa scalar như `JSON.stringify`. Không chấp nhận số ngoài JSON. Đây là quy ước đề xuất của hợp đồng, cần test vector đa nền tảng trước khi dùng production.

Manifest hash tính trên object `{campaignRef, activityPackages: [{activityRef, packageDigest}]}` theo cùng quy tắc, danh sách package sắp theo activityRef. Campaign ref ghim toàn bộ đồ thị nội dung. Package digest phải được tính từ artifact đã kiểm tra; quy tắc đóng gói byte cụ thể cần chốt ở bước adapter. Review cấp campaign và các đối tượng con đang sử dụng phải approved, khớp hash, cùng revision. Bản preview không cấp publication cho học sinh. Sửa nội dung tạo revision mới và yêu cầu duyệt lại. Thu hồi quyền truy cập bản đã phát hành cần chính sách bên ngoài manifest bất biến.

## 7. Kiểm tra và xử lý lỗi

1. Chạy schema để kiểm tra kiểu, trường bắt buộc, định dạng và các enum. Schema không chứng minh tham chiếu hay tính đúng kiến thức.
2. Lập chỉ mục theo loại và ref, từ chối trùng ID/revision, ref thiếu, revision không dương, quan hệ cha con sai hoặc activity ngoài campaign. Đối chiếu binding với objective và knowledge của activity, objective và campaign.
3. Kiểm tra prerequisite theo đúng loại, cùng campaign và arc; kiểm tra đồ thị khóa không có vòng không thể mở, entry và mọi ending/quest bắt buộc có đường tới. Kiểm tra đích choice, ID choice duy nhất trong quest và cờ được khai báo bởi một lựa chọn. Kiểm thử các tổ hợp nhánh, kể cả hội tụ.
4. Kiểm tra review hash và revision, quyền người duyệt, nguồn được phép, mức xác minh, manifest và package digest. Không phát hành nếu thiếu hoặc bị từ chối. Preview có thể hiện lỗi và dữ liệu pending trong vùng giáo viên.
5. Kiểm tra publication, progress, mode, quest, attempt và evidence cùng đồ thị đã ghim. Từ chối payload lạ, ID trùng có nội dung khác, kết quả ngoài rubric hoặc revision trạng thái cũ. Không ghi một phần khi kiểm tra thất bại.
6. Ghi attempt cùng cập nhật progress một cách nguyên tử hoặc có cơ chế tương đương. Gửi lại cùng ID và cùng nội dung trả kết quả cũ; cùng ID khác nội dung bị từ chối. Xung đột revision yêu cầu tải lại. Xem xét lưu trữ và đồng bộ theo chính sách riêng.

## 8. Ví dụ và tương thích

Fixture chứa một campaign tổng hợp, một activity, một arc và một lượt Adventure có evidence pending. Các hash package và source là dữ liệu thử, không chứng minh nguồn thật. Mẫu lượt kết quả riêng dưới đây cho thấy Classroom không cần quest.

```json
{
  "id": "demo-class-attempt",
  "progressId": "demo-class-progress",
  "publicationId": "demo-pub",
  "activityRef": "demo-a@r1",
  "mode": "classroom",
  "status": "completed",
  "score": 75,
  "evidence": [{"objectiveRef": "demo-o@r1", "knowledgeRefs": ["demo-k@r1"], "criterionId": "link-c", "status": "pending"}],
  "recordedAt": "2026-01-01T00:01:00Z"
}
```

Ví dụ trên là một bản ghi minh họa, cần progress tương ứng khi kiểm tra liên bản ghi. Không có game hoặc đáp án SGK mới trong fixture. Chi tiết đối chiếu G1–G3 nằm trong [đặc tả Classroom](CLASSROOM_MODE_INTEGRATION.md).

## 9. Kiểm tra fixture

Trong PowerShell tại root, kiểm tra schema bằng lệnh `Test-Json -Json (Get-Content docs/architecture/learning-campaign.fixture.json -Raw) -Schema (Get-Content docs/architecture/learning-campaign.schema.json -Raw)`. Đoạn Node dưới đây kiểm tra quan hệ và các đột biến âm của fixture. Đây là kiểm tra minh họa có giới hạn, chưa phải validator production hay bộ chứng minh mọi đồ thị. Chạy từ root bằng biểu thức `$doc = Get-Content docs/architecture/LEARNING_CAMPAIGN_DATA_CONTRACT.md -Raw; [regex]::Match($doc, '(?s)<!-- semantic-check -->\s*\x60\x60\x60js\s*(.*?)\s*\x60\x60\x60').Groups[1].Value | node`.


<!-- semantic-check -->
```js
const fs=require("fs"), crypto=require("crypto"), assert=require("assert/strict");
const f=JSON.parse(fs.readFileSync("docs/architecture/learning-campaign.fixture.json"));
const canon=x=>Array.isArray(x)?"["+x.map(canon).join(",")+"]":x&&typeof x==="object"?"{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canon(x[k])).join(",")+"}":JSON.stringify(x);
const sha=x=>crypto.createHash("sha256").update(canon(x)).digest("hex");
function validate(f){
 const groups={campaign:[f.campaign],source:f.sources,evidence:f.evidence,knowledge:f.knowledge,objective:f.objectives,activity:f.activities,arc:f.storyArcs,chapter:f.chapters,quest:f.quests};
 const maps={};
 for(const [type,rows] of Object.entries(groups)){
  maps[type]=new Map();
  for(const row of rows){assert(Number.isSafeInteger(row.revision)&&row.revision>0);const ref=row.id+"@r"+row.revision;assert(!maps[type].has(ref));maps[type].set(ref,row);}
 }
 const get=(t,r)=>{assert(maps[t]?.has(r),"missing "+t+" "+r);return maps[t].get(r);};
 const c=f.campaign, cr=c.id+"@r"+c.revision;
 for(const r of c.knowledgeRefs)get("knowledge",r);
 for(const r of c.objectiveRefs)get("objective",r);
 for(const r of c.activityRefs)get("activity",r);
 for(const r of c.arcRefs)get("arc",r);
 for(const e of f.evidence)get("source",e.sourceRef);
 for(const k of f.knowledge){if(k.origin==="textbook_evidence")assert(k.evidenceRefs.length);for(const r of k.evidenceRefs)get("evidence",r);}
 for(const o of f.objectives)for(const r of o.knowledgeRefs){get("knowledge",r);assert(c.knowledgeRefs.includes(r));}
 for(const a of f.activities){
  for(const r of a.objectiveRefs){get("objective",r);assert(c.objectiveRefs.includes(r));}
  for(const r of a.knowledgeRefs){get("knowledge",r);assert(c.knowledgeRefs.includes(r));}
  for(const b of a.bindings){assert(a.objectiveRefs.includes(b.objectiveRef));for(const r of b.knowledgeRefs)assert(a.knowledgeRefs.includes(r));}
 }
 function condition(p){if(p.kind==="quest_completed")get("quest",p.ref);if(p.kind==="activity_completed")get("activity",p.ref);}
 for(const arc of f.storyArcs){
  const qs=new Set();
  for(const chref of arc.chapterRefs){const ch=get("chapter",chref);assert.equal(ch.arcRef,arc.id+"@r"+arc.revision);
   for(const qr of ch.questRefs){const q=get("quest",qr);assert.equal(q.chapterRef,chref);qs.add(qr);}
  }
  assert(qs.has(arc.entryQuestRef));
  for(const qr of qs){
   const q=get("quest",qr);q.prerequisites.forEach(condition);
   for(const a of q.activityRefs)assert(c.activityRefs.includes(a));
   assert.equal(new Set(q.choices.map(x=>x.id)).size,q.choices.length);
   for(const ch of q.choices)assert(ch.targetType==="quest"?qs.has(ch.target):arc.endingIds.includes(ch.target));
  }
  const visiting=new Set(),done=new Set();
  function visit(r){if(done.has(r))return;assert(!visiting.has(r),"prerequisite cycle");visiting.add(r);for(const p of get("quest",r).prerequisites)if(p.kind==="quest_completed"){assert(qs.has(p.ref));visit(p.ref);}visiting.delete(r);done.add(r);}
  for(const q of qs)visit(q);
  const seen=new Set(),ends=new Set(),reachable=new Set(),queue=[{q:arc.entryQuestRef,done:[],flags:{},activities:[]}];
  while(queue.length){
   assert(seen.size<10000,"state space limit");const s=queue.shift(),key=canon(s);if(seen.has(key))continue;seen.add(key);
   const q=get("quest",s.q),ch=get("chapter",q.chapterRef);
   const ok=p=>p.kind==="quest_completed"?s.done.includes(p.ref):p.kind==="activity_completed"?s.activities.includes(p.ref):s.flags[p.key]===p.value;
   if(![...ch.prerequisites,...q.prerequisites].every(ok))continue;
   reachable.add(s.q);
   const nextDone=[...new Set([...s.done,s.q])].sort(),acts=[...new Set([...s.activities,...q.activityRefs])].sort();
   for(const choice of q.choices){if(choice.targetType==="ending")ends.add(choice.target);else queue.push({q:choice.target,done:nextDone,flags:{...s.flags,...choice.setFlags},activities:acts});}
  }
  assert.equal(reachable.size,qs.size);assert.equal(ends.size,arc.endingIds.length);
 }
 for(const ch of f.chapters){get("arc",ch.arcRef);ch.prerequisites.forEach(condition);}
 const reviews=new Map(f.reviews.map(r=>[r.id,r]));assert.equal(reviews.size,f.reviews.length);
 for(const r of f.reviews){assert.equal(r.targetHash,sha(get(r.targetType,r.targetRef)));assert(!Number.isNaN(Date.parse(r.recordedAt)));}
 const pubs=new Map(f.publications.map(p=>[p.id,p]));assert.equal(pubs.size,f.publications.length);
 for(const p of f.publications){
  assert.equal(p.campaignRef,cr);
  const rs=p.reviewIds.map(id=>{assert(reviews.has(id));return reviews.get(id);});
  for(const [type,rows] of Object.entries(groups))if(type!=="source"&&type!=="evidence")for(const row of rows)
   assert(rs.some(r=>r.targetType===type&&r.targetRef===row.id+"@r"+row.revision&&r.decision==="approved"));
  const packages=c.activityRefs.slice().sort().map(r=>({activityRef:r,packageDigest:get("activity",r).packageDigest}));
  assert.equal(p.manifestHash,sha({campaignRef:cr,activityPackages:packages}));
 }
 const attempts=new Map(f.attempts.map(a=>[a.id,a]));assert.equal(attempts.size,f.attempts.length);
 const progress=new Map(f.progress.map(p=>[p.id,p]));assert.equal(progress.size,f.progress.length);
 for(const a of f.attempts){
  assert(pubs.has(a.publicationId));const act=get("activity",a.activityRef);assert(c.activityRefs.includes(a.activityRef));
  const p=progress.get(a.progressId);assert(p&&p.publicationId===a.publicationId&&p.mode===a.mode&&p.attemptIds.includes(a.id));
  if(a.mode==="adventure"){assert.equal(a.runId,p.id);assert(get("quest",a.questRef).activityRefs.includes(a.activityRef));}
  else assert(!a.runId&&!a.questRef);
  for(const e of a.evidence){assert(act.objectiveRefs.includes(e.objectiveRef));for(const k of e.knowledgeRefs)assert(act.knowledgeRefs.includes(k));assert(act.bindings.some(b=>b.criterionId===e.criterionId&&b.objectiveRef===e.objectiveRef));}
 }
 for(const p of f.progress){assert(pubs.has(p.publicationId));for(const r of p.completedQuestRefs)get("quest",r);for(const a of p.attemptIds)assert.equal(attempts.get(a)?.progressId,p.id);if(p.mode==="classroom"){assert(!p.completedQuestRefs.length);assert(!Object.keys(p.flags).length);}}
 const assessments=new Map(f.assessments.map(a=>[a.id,a]));assert.equal(assessments.size,f.assessments.length);
 const superseded=new Set();
 for(const a of f.assessments){const attempt=attempts.get(a.attemptId);assert(attempt?.evidence.some(e=>e.objectiveRef===a.objectiveRef&&e.criterionId===a.criterionId));assert(!Number.isNaN(Date.parse(a.recordedAt)));
  const seen=new Set([a.id]);let current=a;
  while(current.supersedesId){const prev=assessments.get(current.supersedesId);assert(prev&&!seen.has(prev.id));assert.equal(prev.attemptId,a.attemptId);assert.equal(prev.objectiveRef,a.objectiveRef);assert.equal(prev.criterionId,a.criterionId);seen.add(prev.id);current=prev;}
  if(a.supersedesId){assert(!superseded.has(a.supersedesId));superseded.add(a.supersedesId);}
 }
}
validate(f);
const mutations=[
 x=>x.evidence[0].sourceRef="missing@r1",
 x=>x.knowledge[0].revision=0,
 x=>x.chapters[0].arcRef="missing@r1",
 x=>x.quests[0].prerequisites=[{kind:"quest_completed",ref:"demo-q@r1"}],
 x=>x.reviews[0].targetHash="0".repeat(64),
 x=>x.attempts[0].activityRef="demo-a@r2",
 x=>x.progress[0].attemptIds.push("missing"),
 x=>x.attempts.push({...x.attempts[0]}),
 x=>x.assessments[0].attemptId="missing"
];
for(const mutate of mutations){const x=structuredClone(f);mutate(x);assert.throws(()=>validate(x));}
console.log("Semantic fixture PASS; negative mutations rejected:",mutations.length);
```
