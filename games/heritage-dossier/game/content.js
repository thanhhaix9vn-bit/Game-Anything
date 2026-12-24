// Paraphrases of the Unit 6 knowledge map. These are not textbook quotations.
(function (root) {
  const source = {
    id: 'grade11-global-success-u6', title: "Tiếng Anh 11 Global Success — Student's Book, Unit 6",
    map: 'docs/learning-materials/grade-11/unit-06-preserving-our-heritage/knowledge-map.md',
    status: 'map_reviewed', teacherReview: 'pending',
  };
  const rows = [
    ['K01', 'Getting Started', 66, 67, null, 'A place has mixed heritage value when both its natural features and its culture matter.'],
    ['K02', 'Getting Started', 66, 67, null, 'The unit presents Trang An as an example of mixed World Heritage.'],
    ['K03', 'Getting Started', 66, 67, null, 'The unit connects a boat trip in Trang An with scenery, and visits to old buildings with history.'],
    ['K04', 'Getting Started', 66, 67, null, 'The unit describes Hoi An as a place to explore earlier urban life and traditions.'],
    ['K05', 'Getting Started', [66, 67], [67, 68], null, 'The unit introduces đờn ca tài tử as southern Vietnamese folk singing in community settings.'],
    ['K06', 'Getting Started / Reading', [66, 70], [67, 71], null, 'Examples in the unit include temples and monuments as well as folk singing and festivals.'],
    ['R01', 'Reading', 69, 70, 'A', 'A social-media photo competition can draw attention to a heritage site.'],
    ['R02', 'Reading', 69, 70, 'A', 'Online posts can help people learn about heritage places and local traditions.'],
    ['R03', 'Reading', 69, 70, 'A', 'A postcard challenge is one example of a popular online activity.'],
    ['R04', 'Reading', 69, 70, 'B', 'Students could start local groups to explore history and heritage.'],
    ['R05', 'Reading', 69, 70, 'B', 'A local group could share heritage information and invite young people to discuss preservation.'],
    ['R06', 'Reading', 69, 70, 'B', 'Listening to young people can encourage them to take part.'],
    ['R07', 'Reading', 69, 70, 'C', 'A folk club could organise events where people experience traditional music and stories.'],
    ['R08', 'Reading', 69, 70, 'C', 'Artists in a folk club could help students learn traditional songs, instruments or dances.'],
  ];
  const cards = Object.fromEntries(rows.map(([short, section, printedPage, pdfPage, paragraph, text]) => {
    const id = 'U6-' + short;
    return [id, { id, sourceId: source.id, section, printedPage, pdfPage, paragraph, text,
      origin: 'textbook_evidence', evidenceStatus: source.status, teacherReview: source.teacherReview }];
  }));
  const k = s => 'U6-' + s;
  const cases = [
    { id: 'H1', title: 'Two kinds of value', titleVi: 'Hai giá trị trong một cảnh',
      scenario: 'A fictional site has a natural landscape and an old temple. Classify the values described, then link the general rule.',
      mechanic: 'field-survey', fictional: true,
      mission: 'Survey two locations, collect their clues, then use the general rule to classify the fictional site.',
      locations: [
        { id: 'valley', label: 'Landscape overlook', labelVi: 'Điểm quan sát cảnh quan', cards: ['U6-K03'] },
        { id: 'courtyard', label: 'Built heritage', labelVi: 'Di sản kiến trúc', cards: ['U6-K06'] },
        { id: 'archive', label: 'Field archive', labelVi: 'Kho tư liệu', cards: ['U6-K01'] },
      ],
      options: [['natural', 'Natural'], ['cultural', 'Cultural'], ['mixed', 'Both natural and cultural'], ['insufficient', 'Not enough evidence']],
      cards: ['K01', 'K03', 'K05', 'K06'].map(k), slots: ['General rule'],
      answer: 'mixed', accepted: [['K01'].map(k)],
      hints: ['Check both the landscape and the temple.', 'Look for the general rule, not just a place example.'],
      rationale: 'Both kinds of value are described. K01 gives the general criterion.',
      objectives: ['Classify mixed heritage values'] },
    { id: 'H2', title: 'A file on folk singing', titleVi: 'Bằng chứng về nghệ thuật dân gian',
      scenario: 'This fictional file describes a folk-singing activity only. Which value does this file support? Link an example.',
      mechanic: 'evidence-weave', fictional: true,
      mission: 'Visit the performance space and community board. Compare a specific community singing clue with the broader Unit 6 examples, then support the finding.',
      locations: [
        { id: 'stage', label: 'Performance space', labelVi: 'Không gian biểu diễn', cards: ['U6-K05'] },
        { id: 'noticeboard', label: 'Community board', labelVi: 'Bảng tin cộng đồng', cards: ['U6-K06'] },
      ],
      options: [['natural', 'Natural'], ['cultural', 'Cultural'], ['mixed', 'Both natural and cultural'], ['insufficient', 'Not enough evidence']],
      cards: ['K01', 'K03', 'K05', 'K06'].map(k), compareCards: ['U6-K05', 'U6-K06'], slots: ['Example of cultural value'],
      answer: 'cultural', accepted: [['K05', 'K06'].map(k)],
      hints: ['Classify only the value shown in this file.', 'Find a card that gives an example of folk singing.'],
      rationale: 'The file gives a cultural example. K05 and K06 both mention folk singing; the file does not establish natural value.',
      objectives: ['Classify evidence without adding assumptions'] },
    { id: 'H3', title: 'Two ways to involve young people', titleVi: 'Truyền thông và nhóm học sinh',
      scenario: 'Compare the reading ideas. Identify the pair with an online activity and a student group, then link one card to each.',
      mechanic: 'campaign-board', fictional: true,
      mission: 'Build a two-lane participation plan: one online promotion action and one student-group action. Use a source clue for each lane.',
      locations: [
        { id: 'media-desk', label: 'Campaign desk', labelVi: 'Bàn truyền thông', cards: ['U6-R01', 'U6-R02', 'U6-R03'] },
        { id: 'student-table', label: 'Student group table', labelVi: 'Bàn nhóm học sinh', cards: ['U6-R04', 'U6-R05', 'U6-R06'] },
        { id: 'arts-room', label: 'Folk club room', labelVi: 'Phòng câu lạc bộ dân gian', cards: ['U6-R07'] },
      ],
      options: [['social_group', 'Online activity and student group'], ['social_club', 'Online activity and folk club'],
        ['group_club', 'Student group and folk club'], ['insufficient', 'Not enough evidence']],
      cards: ['R01', 'R02', 'R03', 'R04', 'R05', 'R06', 'R07'].map(k), slots: ['Online activity', 'Student group'],
      answer: 'social_group', accepted: [['R01', 'R02', 'R03'].map(k), ['R04', 'R05'].map(k)],
      hints: ['Separate online promotion from a group of students.', 'Check the purpose and paragraph of each card.'],
      rationale: 'Paragraph A describes online promotion. Paragraph B describes local student groups. R06 explains participation but does not establish a group by itself.',
      objectives: ['Read for main ideas and specific information'] },
    { id: 'H4', title: 'The arts practice proposal', titleVi: 'Câu lạc bộ nghệ thuật',
      scenario: 'A proposal should give students a chance to experience or learn traditional arts. Choose the approach and link a supporting card.',
      mechanic: 'proposal-workbench', fictional: true,
      mission: 'Arrange a simple folk-club proposal, choose the approach, and attach one source card that supports it.',
      planSteps: [
        { id: 'shared-event', label: 'Plan a shared arts event' },
        { id: 'learning-opportunity', label: 'Add a way for students to learn' },
      ],
      locations: [
        { id: 'club-room', label: 'Folk club room', labelVi: 'Phòng câu lạc bộ dân gian', cards: ['U6-R07', 'U6-R08'] },
        { id: 'planning-wall', label: 'Proposal wall', labelVi: 'Bảng lập đề xuất', cards: ['U6-R07', 'U6-R08'] },
      ],
      options: [['social', 'Online activity'], ['group', 'Student group'], ['folk_club', 'Folk club'], ['insufficient', 'Not enough evidence']],
      cards: ['R01', 'R04', 'R07', 'R08'].map(k), slots: ['Supporting card'],
      answer: 'folk_club', accepted: [['R07', 'R08'].map(k)],
      hints: ['Look for an opportunity to practise or experience the arts.', 'Look for the paragraph about folk clubs.'],
      rationale: 'Paragraph C connects folk clubs with arts experiences and learning from artists. R07 and R08 both support the proposal.',
      objectives: ['Read for main ideas and specific information'] },
  ];
  for (const dossier of cases) dossier.origin = 'design_inference';
  const vocabulary = [
    ['V01', 'restore', 'Bring something back to an earlier good condition.', 68, 69],
    ['V02', 'historical', 'Connected with the past.', 68, 69],
    ['V03', 'preserve', 'Keep something safe or in good condition.', 68, 69],
    ['V04', 'folk', 'Traditional within a community or country.', 68, 69],
    ['V05', 'historic', 'Important in history.', 68, 69],
    ['V06', 'appreciate', 'Recognise the value or good qualities of something.', 69, 70],
    ['V07', 'trending', 'Becoming popular or widely discussed.', 69, 70],
    ['V08', 'give voice to', 'Help people express their views.', 69, 70],
    ['V09', 'proposed', 'Suggested as a plan.', 69, 70],
    ['V10', 'folk music', 'Music from a traditional community culture.', 67, 68],
    ['V11', 'cultural landscape', 'A landscape shaped by nature and human culture.', 67, 68],
    ['V12', 'beautiful architecture', 'Attractive design of buildings.', 67, 68],
    ['V13', 'ancient heritage', 'Heritage from a distant period in the past.', 67, 68],
  ].map(([id, term, meaning, printedPage, pdfPage]) => ({ id: 'U6-' + id, term, meaning, printedPage, pdfPage }));
  root.HeritageContent = { revision: 'u6-g1-r2', source, cards, cases, vocabulary,
    objective: 'Classify heritage evidence and connect reading ideas to supporting details.',
    outcomes: ['Unit 6 outcome 4 — reading for main ideas and specific information',
      'Unit 6 heritage concepts — classify values using evidence'],
    vocabularyRefs: ['U6-V01', 'U6-V02', 'U6-V03', 'U6-V04', 'U6-V05', 'U6-V06', 'U6-V07', 'U6-V08', 'U6-V09', 'U6-V10', 'U6-V11', 'U6-V12', 'U6-V13'],
  };
})(globalThis);
