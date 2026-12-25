export const FOOD_WEB = {
  nodes: ['plants','deer','hares','wolf','detritus','fungi','soil'],
  edges: [
    { from:'plants', to:'deer', kind:'energy' },
    { from:'plants', to:'hares', kind:'energy' },
    { from:'deer', to:'wolf', kind:'energy' },
    { from:'hares', to:'wolf', kind:'energy' },
    { from:'detritus', to:'fungi', kind:'energy' },
    { from:'fungi', to:'soil', kind:'nutrient' },
    { from:'soil', to:'plants', kind:'nutrient' }
  ]
};

export const SCENARIOS = [
  {
    id:'fnd-dry-meadow', level:'foundation', sourceIds:['ECO-K01','ECO-K03','ECO-K04'],
    turns:2,budget:5,forecast:['dry','low'],
    start:{ vegetation:46,deer:34,hares:22,wolves:7,water:29,nutrients:38,detritus:30,decomposers:54,habitat:52,connectivity:72 },
    target:{ vegetation:35,water:15,deer:17,hares:10,wolves:2 },
    evidence:['rainfall','water','plant-growth'],
    chain:['rain-shortfall','water-limited','plant-growth-limited','grazers-compete'],
    causalNodes:['rain-shortfall','water-limited','plant-growth-limited','grazers-compete'],
    content:{
      en:{name:'The dry meadow',brief:'Two rain gauges are below their usual marks. The first wildlife count has arrived; identify the pressure before spending the reserve budget.',question:'Which evidence chain best explains the early decline?',misconception:'Blaming predators for a plant decline before checking water and plant growth.',goal:'Keep plant cover and both grazer populations viable through two dry seasons.'},
      vi:{name:'Đồng cỏ khô',brief:'Hai vạch đo mưa thấp hơn mốc thường thấy. Số liệu động vật đầu mùa đã về; hãy xác định áp lực trước khi dùng ngân sách khu bảo tồn.',question:'Chuỗi chứng cứ nào giải thích tốt nhất dấu hiệu suy giảm ban đầu?',misconception:'Đổ lỗi cho thú săn mồi khi chưa kiểm tra nước và tăng trưởng thực vật.',goal:'Giữ độ phủ thực vật và hai quần thể ăn cỏ còn khả năng duy trì qua hai mùa khô.'}
    },
    evidenceCards:{
      en:[['rainfall','Rain gauge: below the recent local baseline.'],['water','Surface-water reading fell before the plant survey.'],['plant-growth','New plant growth is low in both plots.'],['predator','Predator count is close to the previous survey.'],['soil','Soil nutrient reading has not changed much.']],
      vi:[['rainfall','Vạch đo mưa: thấp hơn mốc địa phương gần đây.'],['water','Mực nước mặt giảm trước lần khảo sát cây.'],['plant-growth','Chồi/cây non tăng ít ở cả hai ô khảo sát.'],['predator','Số thú săn mồi gần mức lần khảo sát trước.'],['soil','Chỉ số dinh dưỡng đất chưa thay đổi nhiều.']]
    },
    hints:{en:['Compare the order of the rain, water and plant observations.','A resource can affect plant growth before an animal count changes.','Start the chain at rainfall, then follow water to plants and shared food.'],vi:['So sánh thứ tự ghi nhận mưa, nước và thực vật.','Một nguồn lực có thể ảnh hưởng cây trước khi số lượng động vật đổi.','Bắt đầu từ lượng mưa, nối qua nước đến cây rồi nguồn thức ăn chung.']}
  },
  {
    id:'int-shared-pasture',level:'intermediate',sourceIds:['ECO-K01','ECO-K02','ECO-K05'],
    turns:2,budget:4,forecast:['steady','steady'],
    start:{ vegetation:35,deer:47,hares:36,wolves:8,water:67,nutrients:57,detritus:35,decomposers:59,habitat:48,connectivity:63 },
    target:{ vegetation:30,deer:18,hares:13,wolves:3,habitat:40 },
    evidence:['grazers','shared-food','stable-water'],
    chain:['two-grazer-groups','shared-plants','competition','growth-limited'],
    causalNodes:['two-grazer-groups','shared-plants','competition','growth-limited'],
    content:{
      en:{name:'The shared pasture',brief:'Rain and soil nutrient readings are steady, but plant cover keeps falling while two grazers use the meadow. Diagnose the interaction, then plan within four reserve credits.',question:'What best explains falling plant cover while water and nutrients remain steady?',misconception:'Treating two species that use the same food as if they cannot affect one another.',goal:'Ease shared grazing pressure without eliminating either grazer or the predator.'},
      vi:{name:'Bãi ăn chung',brief:'Mưa và chỉ số dinh dưỡng đất ổn định, nhưng độ phủ cây tiếp tục giảm khi hai nhóm ăn cỏ cùng sử dụng đồng cỏ. Hãy chẩn đoán quan hệ rồi lập kế hoạch trong bốn điểm nguồn lực.',question:'Điều gì giải thích tốt nhất việc cây giảm khi nước và dinh dưỡng vẫn ổn định?',misconception:'Cho rằng hai loài dùng chung thức ăn thì không thể ảnh hưởng lẫn nhau.',goal:'Giảm áp lực ăn chung mà vẫn duy trì cả hai nhóm ăn cỏ và thú săn mồi.'}
    },
    evidenceCards:{
      en:[['grazers','Deer and hare counts are both high for this meadow.'],['shared-food','Both graze the same plant layer in this model.'],['stable-water','Water readings are steady across the two plots.'],['stable-soil','Soil nutrient readings are steady.'],['wolf-track','Predator tracks are present in both surveys.']],
      vi:[['grazers','Số lượng hươu và thỏ đều cao so với đồng cỏ này.'],['shared-food','Trong mô hình, cả hai cùng ăn lớp thực vật thấp.'],['stable-water','Chỉ số nước ổn định ở hai ô khảo sát.'],['stable-soil','Chỉ số dinh dưỡng đất ổn định.'],['wolf-track','Dấu thú săn mồi xuất hiện trong cả hai lần khảo sát.']]
    },
    hints:{en:['Check whether the abiotic resource readings changed before blaming them.','Two grazer groups can draw on the same limited plant resource.','Order the chain from two groups, to shared plants, to competition, to limited growth.'],vi:['Kiểm tra nguồn lực vô sinh có đổi trước khi quy nguyên nhân cho chúng không.','Hai nhóm ăn cỏ có thể cùng sử dụng nguồn cây giới hạn.','Nối từ hai nhóm đến cây dùng chung, cạnh tranh, rồi tăng trưởng bị giới hạn.']}
  },
  {
    id:'adv-fragmented-recovery',level:'advanced',sourceIds:['ECO-K01','ECO-K04','ECO-K05','ECO-K06'],
    turns:2,budget:5,forecast:['low','steady'],
    start:{ vegetation:43,deer:30,hares:28,wolves:6,water:51,nutrients:28,detritus:10,decomposers:34,habitat:43,connectivity:27 },
    target:{ vegetation:34,deer:13,hares:11,wolves:3,nutrients:30,habitat:38,connectivity:43 },
    evidence:['corridor','predator-lag','litter','nutrients'],
    chains:[
      ['corridor-fragmented','movement-opportunities-lower','predator-response-delayed','prey-pressure-persists'],
      ['litter-removed','detritus-reduced','nutrient-recycling-limited','plant-recovery-slower']
    ],
    causalNodes:['corridor-fragmented','movement-opportunities-lower','predator-response-delayed','prey-pressure-persists','litter-removed','detritus-reduced','nutrient-recycling-limited','plant-recovery-slower'],
    content:{
      en:{name:'The split reserve',brief:'A new road divides the habitat and a cleanup removed much of the leaf litter. Evidence is incomplete. Protect recovery while keeping plant food and both grazer groups viable; five credits must cover the whole plan.',question:'Construct both causal paths. Explain why the movement and nutrient observations are linked to different processes.',misconception:'Assuming an immediate predator increase or treating nutrient cycling as energy cycling.',goal:'Plan for habitat connection and delayed nutrient recovery while monitoring prey and plant cover.'},
      vi:{name:'Khu bảo tồn bị chia cắt',brief:'Một con đường mới chia nhỏ sinh cảnh và đợt dọn dẹp đã lấy đi nhiều lớp lá mục. Chứng cứ chưa đầy đủ. Hãy bảo vệ khả năng hồi phục mà vẫn giữ thức ăn thực vật và hai nhóm ăn cỏ; năm điểm phải đủ cho cả kế hoạch.',question:'Hãy dựng cả hai nhánh nguyên nhân. Giải thích vì sao dấu hiệu di chuyển và dinh dưỡng liên quan đến hai quá trình khác nhau.',misconception:'Cho rằng thú săn mồi sẽ tăng ngay hoặc coi chu trình dinh dưỡng là dòng năng lượng.',goal:'Lập kế hoạch kết nối sinh cảnh và phục hồi dinh dưỡng có độ trễ, đồng thời theo dõi con mồi và độ phủ cây.'}
    },
    evidenceCards:{
      en:[['corridor','A mapped corridor is now split; the two habitat patches are farther apart.'],['predator-lag','Predator detections changed later than the first prey count.'],['litter','The cleanup log records less leaf litter left on the ground.'],['nutrients','Soil nutrient readings are low and have not rebounded yet.'],['rainfall','Rainfall is near the recent baseline.']],
      vi:[['corridor','Sơ đồ cho thấy hành lang bị chia; hai mảng sinh cảnh xa nhau hơn.'],['predator-lag','Lần ghi nhận thú săn mồi đổi sau số liệu con mồi ban đầu.'],['litter','Biên bản dọn dẹp ghi nhận ít lá mục được để lại trên nền đất.'],['nutrients','Chỉ số dinh dưỡng đất thấp và chưa phục hồi.'],['rainfall','Lượng mưa gần mốc địa phương gần đây.']]
    },
    hints:{en:['Separate the movement evidence from the soil evidence; the advanced case needs two paths.','One path concerns connectivity and delayed predator-prey response; the other concerns detritus and nutrient recycling.','Build the corridor path and the litter-to-nutrient path independently; do not claim energy cycles or an instant predator response.'],vi:['Tách chứng cứ di chuyển khỏi chứng cứ đất; thử thách nâng cao cần hai nhánh.','Một nhánh liên quan kết nối và phản hồi thú săn mồi-con mồi có độ trễ; nhánh kia liên quan lá mục và chu trình dinh dưỡng.','Dựng riêng nhánh hành lang và nhánh lá mục-dinh dưỡng; đừng nói năng lượng tuần hoàn hoặc thú săn mồi đổi ngay.']}
  }
];

export const CAUSE_LABELS = {
  en:{'rain-shortfall':'Rainfall shortfall','water-limited':'Less available water','plant-growth-limited':'Plant growth constrained','grazers-compete':'Grazers compete for food','two-grazer-groups':'Two grazer groups','shared-plants':'Shared plant resource','competition':'Competition','growth-limited':'Growth becomes limited','corridor-fragmented':'Corridor fragmented','movement-opportunities-lower':'Movement opportunities reduced','predator-response-delayed':'Predator response is delayed','prey-pressure-persists':'Prey pressure persists','litter-removed':'Leaf litter removed','detritus-reduced':'Detritus reduced','nutrient-recycling-limited':'Nutrient recycling constrained','plant-recovery-slower':'Plant recovery slows'},
  vi:{'rain-shortfall':'Lượng mưa thiếu hụt','water-limited':'Nước sẵn có giảm','plant-growth-limited':'Tăng trưởng cây bị hạn chế','grazers-compete':'Nhóm ăn cỏ cạnh tranh thức ăn','two-grazer-groups':'Hai nhóm ăn cỏ','shared-plants':'Nguồn cây dùng chung','competition':'Cạnh tranh','growth-limited':'Tăng trưởng bị giới hạn','corridor-fragmented':'Hành lang bị chia cắt','movement-opportunities-lower':'Cơ hội di chuyển giảm','predator-response-delayed':'Phản hồi thú săn mồi có độ trễ','prey-pressure-persists':'Áp lực lên con mồi còn tiếp diễn','litter-removed':'Lá mục bị dọn đi','detritus-reduced':'Mùn hữu cơ giảm','nutrient-recycling-limited':'Tái tuần hoàn dinh dưỡng bị hạn chế','plant-recovery-slower':'Cây hồi phục chậm hơn'}
};
