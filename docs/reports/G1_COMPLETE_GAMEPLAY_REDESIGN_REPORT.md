# G1 Complete Gameplay Redesign — Implementation Report

**Branch:** `docs/ai-learning-game-studio-project-control`
**Base:** `516e169f35b6bbd539794c42d2763bc964758bd7`
**Game revision:** `u6-g1-r2`
**Rules version:** `2`

## Result

G1 now presents four short home-learning field missions with different action
patterns. Learners explore illustrated fictional locations, collect source
clues, compare or arrange information, construct findings and receive targeted
feedback. Vietnamese is the default interface; English is available. Feedback
can follow the interface or be set independently to Vietnamese or English.
Source evidence, options and answer content remain in English when UI language
changes.

The work updates G1 only. It does not change Game-Anything core, add a library,
call an AI service, or add external media. Direct textbook review, student
usability testing and authenticated publication remain outstanding.

## Before and after

| Before (`u6-g1-r1`) | After (`u6-g1-r2`) |
|---|---|
| Repeated inspect card → classify → connect → submit cycle | Search locations and collect clues; each mission adds comparison, two-lane planning or proposal arrangement |
| Mostly card drawer and evidence form | Original illustrated scenes, visible locations, mission map, clue inventory, board/workbench and resolution states |
| H1-specific coachmarks target a scene/card/submit flow | H1 coachmarks target discovery, collection, finding, evidence connection, test and feedback |
| Old attempts resume only under their original fingerprint/revision | New r2 attempts replay their own append-only action log; r1 records remain untouched/read-only |
| UI language switch; feedback follows UI | Separate feedback-language selector, with UI/content/feedback roles kept distinct |

## Gameplay loop

`EXPLORE → DISCOVER → COLLECT → COMPARE / ARRANGE → CONNECT → REASON → TEST → FEEDBACK → CONTINUE`

The rules preflight enforces source card IDs, source identity and locations,
`textbook_evidence` origin, `map_reviewed` status and pending teacher review.
Design-inference scene and task data are kept separate from source cards. The
game does not make a score a mastery claim: final local results have
`trust: claimed` and `mastery: not_assessed`.

## Four mission designs

| Mission | What the learner does | Evidence and knowledge use | Completion check |
|---|---|---|---|
| **H1 · Two kinds of value** | Search a fictional landscape, built-heritage location and field archive; collect clues; classify the site; connect the general rule. | Existing `U6-K01`, `U6-K03`, `U6-K06`; only the mapped general rule is accepted in the supporting slot. | Mixed classification plus accepted general-rule evidence. |
| **H2 · A file on folk singing** | Search a performance space and community board; collect and compare both clues; classify the file; connect one supporting source card. | Adds a comparison interaction using `U6-K05` and `U6-K06`; the scored supporting-card alternatives remain either `U6-K05` or `U6-K06`. The new comparison is a design-inference task based on those existing mapped paraphrases and still needs teacher review. | Cultural finding, both comparison actions, and one previously accepted supporting card. |
| **H3 · Two ways to involve young people** | Collect clues from campaign and student-group areas; build two separate lanes and connect evidence to each lane. | `U6-R01`–`U6-R03` support online activity; `U6-R04`–`U6-R05` support student group; `U6-R06` remains context, not a group by itself. | Correct finding and supported, ordered lane links. |
| **H4 · The arts practice proposal** | Search a fictional folk-club room, arrange the event and learning-opportunity parts, choose the folk-club approach and connect a source card. | Existing `U6-R07` or `U6-R08` remains accepted support. The two-part workbench is explicitly design inference, not a sourced claim about a real club. | Both proposal parts, folk-club finding and accepted source support. |

The H2 addition changes the activity’s required process, not its existing
accepted answer relationship. The H4 arrangement is not scored independently;
it is a task prerequisite. All cases and source paraphrases still have pending
teacher review. No Listening answers, invented instrument/tradition details,
UNESCO claims, current legal claims or textbook quotations were added.

## Visual and interaction changes

- Reuses the project’s original SVG scene assets from `game/field-scenes.svg`
  and adds hotspot, location, clue, comparison, lane and proposal-workbench
  presentation in CSS/DOM. Each mission uses its matching illustrated scene.
- Discovered locations and collected clues change state and are visible in the
  mission. Findings and evidence slots remain editable until testing.
- Wrong findings preserve collected clues, identify classification or link
  problems and allow correction. Correct findings show a filed state and the
  linked source locations.
- H1’s contextual guide now follows real controls. Hide pauses, Skip is stored
  as skipped, Guidance reopens it, and only a supported H1 finding completes it.
- Touch and keyboard use native buttons for every action. No action depends on
  drag-and-drop. Reduced-motion CSS disables the hotspot entrance animation.

### Screenshots

- [Desktop home screen](assets/g1-redesign/redesign-desktop-home.png)
- [Desktop H1 mission and guidance](assets/g1-redesign/redesign-desktop-mission.png)
- [Desktop H1 finding feedback](assets/g1-redesign/redesign-desktop-feedback.png)
- [Desktop final report](assets/g1-redesign/redesign-desktop-report.png)
- [Mobile H1 touch flow](assets/g1-redesign/redesign-mobile-mission.png)

Screenshots are automated browser captures, not learner usability evidence.

## Attempt history and compatibility

- New attempt metadata records `revision: u6-g1-r2` and `rulesVersion: 2`.
- Each accepted game action is appended with attempt ID, sequence number,
  event ID and timestamp. Runtime state is rebuilt by replaying that attempt’s
  r2 actions; leaving the screen adds no false abandonment event.
- r1 metadata and event records are not rewritten, migrated or replayed by r2.
  They display as historical/read-only, with a raw preserved-history view.
- Local storage is user-editable and can be cleared. Client results remain
  claimed and are not verified achievements. No mastery assessment is added.

## Test results

| Command | Result |
|---|---|
| `node --test games/heritage-dossier/tests/rules.test.mjs games/heritage-dossier/tests/first-guide.test.mjs games/heritage-dossier/tests/contextual-guide.test.mjs games/heritage-dossier/tests/ui-locale.test.mjs` | **21/21 PASS**, 0 failures. Covers all mission completion, wrong/revised finding, accepted evidence, source preflight, compare/plan prerequisites, invalid actions, replay reconstruction, r1/r2 distinction and guide/locale behavior. |
| `$env:G1_SCREENSHOTS='1'; node games/heritage-dossier/tests/browser.mjs` | **PASS**. GameHub launch; all four missions; H1 guide pause/skip/reopen/step completion; separate feedback language; r2 leave/reload/resume; r1 history unchanged/read-only; keyboard-only start/explore; mobile touch flow; no horizontal overflow; reduced-motion setting; no browser page/console errors. Desktop and mobile screenshots captured. |
| `node harness/cli/ga.mjs verify games/heritage-dossier --only launch,input,onboarding,env,i18n,assets` | **Not passed.** `launch`, `input`, `onboarding` and `i18n` could not start because this verifier’s Playwright Chromium headless binary is absent. It also reported `env` rules incomplete and package-layout warnings for existing docs/evidence/tests under the game directory. No dependency/browser was installed. |
| `node harness/cli/ga.mjs env games/heritage-dossier` | **Not passed.** The current headless loader only loads `ga-kernel.js` and `rules.js`; G1 rules are a content-dependent factory and are not exported as the standalone top-level rules object expected by this command. Core was not changed to accommodate this. |
| `node harness/cli/ga.mjs verify games/heritage-dossier --only assets` | **PASS with a scope limitation.** The verifier reports “no asset files: all art is drawn by code” and checks zero pixel files; G1 references original SVG artwork, so this result does not validate those SVG references. |
| `git diff --check` | **PASS** after final source/document changes. |

The repository’s browser test uses installed Chrome via Playwright and does
successfully run through GameHub. GameHub printed its existing skips for
`os-clinic` (no `qa/verification.json`) and `ai-under-the-hood` (standalone
checkout missing); neither is G1.

## Remaining limitations

- Scene narrative, all new interaction design, H2 comparison requirement, H4
  proposal steps, hints and scoring are design inferences; teacher review is
  pending. The local Teacher desk is not authenticated approval/publication.
- The report does not claim direct comparison with a licensed textbook or
  official teacher answer key.
- No real student usability observation, accessibility audit or device-lab
  testing was run. Automated mobile viewport/touch and keyboard checks are not
  substitutes for that research.
- Result history is browser-local and can be edited or cleared; no account,
  cross-device sync, server verification or mastery assessment exists.
- The standard `ga verify` browser suites remain blocked by the missing
  Playwright Chromium binary, and the standard headless env command does not
  load this game’s content-dependent rules factory.
- G1 remains Unit 6-specific; this increment does not implement the future
  multi-subject generation pipeline.

## Files changed

- G1 rules/content/UI/guide/locale/styles and manifest revision metadata.
- G1 unit and browser tests.
- [Run guide](../../games/heritage-dossier/RUN.md), [teacher guide](../../games/heritage-dossier/TEACHER_GUIDE.md) and [source notes](../../games/heritage-dossier/design/source-notes.md).
- [Project status](../../PROJECT_STATUS.md) and [roadmap](../../ROADMAP.md).
