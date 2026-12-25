# AI Learning Game Studio — Project Status

## Current direction

[Home Learning](docs/PRODUCT_VISION.md) is the sole product learning mode under
D-012. The web product targets multiple subjects and independent interface,
content and feedback languages. Teacher review remains content governance.
See the [current architecture](docs/architecture/HOME_LEARNING_ARCHITECTURE.md).

## Implemented pilot

- G1 Heritage Dossier revision 2 runs in GameHub with four distinct field
  missions: H1 site survey, H2 clue comparison, H3 two-lane participation plan,
  and H4 proposal workbench. It retains source index and optional local review.
- New r2 attempts use append-only local actions and replay only under their
  recorded revision. r1 history is preserved read-only; result trust is still
  claimed and mastery remains unassessed.
- Vietnamese interface and guidance coexist with English Unit 6 content.
  Interface and feedback languages can be chosen independently. Source cards,
  learning choices and answers are not translated when UI language changes.
- H1 guidance uses reusable anchored coachmarks on discovery, collection,
  finding, evidence connection, test and feedback controls. Pause, skip, reopen,
  resume and completion were exercised in browser automation.
- New attempts use the home mode. Historical Classroom records remain
  read-only. Client results remain claimed and do not establish mastery.
- Direct textbook validation and real learner usability testing remain pending.
  Local review is not authenticated publication.

See the [G1 complete gameplay redesign report](docs/reports/G1_COMPLETE_GAMEPLAY_REDESIGN_REPORT.md)
for before/after design, per-mission mechanics, screenshots, compatibility,
test results and remaining limitations.

## Second-subject technical pilot

- G2 Ecosystem Keeper revision 2 retains its existing package and GameHub
  integration and now requires food-web construction, evidence-backed causal
  diagnosis, budgeted intervention planning, locked predictions, deterministic
  season simulation and outcome comparison across three progressive fictional
  cases. Revision 1 local records remain untouched in their separate storage
  namespace. Client results are still unverified claims; mastery is not assessed.
- The knowledge map retains ECO-K01–K03 and adds ECO-K04–K06 for detrital/nutrient
  cycling, water/nutrient limits and habitat connectivity. OpenStax and National
  Geographic public sources support general concepts only. No Vietnamese
  textbook or local curriculum mapping is present; model equations, evidence,
  scenario answer keys and intervention values remain provisional and need
  Biology teacher/subject-expert review.
- Revision 2 rule tests pass (14/14). Browser automation passes the game flow,
  resume, independent locale controls, mobile layout and GameHub iframe with
  zero JavaScript errors. `packageSafety` passes. Harness portfolio and i18n
  verification are `NOT_RUN` because their configured Chromium headless shell is absent; the
  separate Playwright test uses installed Chrome. Screenshots and details are
  in the [deep redesign report](docs/reports/G2_ECOSYSTEM_KEEPER_DEEP_REDESIGN_REPORT.md).

See the [G2 teacher review guide](games/ecosystem-keeper/TEACHER_GUIDE.md),
[source and design provenance](games/ecosystem-keeper/design/PROVENANCE.md),
and [gameplay evidence](games/ecosystem-keeper/evidence/).

## Foundation and limits

The Phase 0 survey, Unit 6 mapping and contract spikes are recorded in
[historical reports](docs/architecture/HOME_LEARNING_ARCHITECTURE.md).
The v1/v2 contracts remain experimental. G3, Adventure, automated source
ingestion, AI generation, production publication and cross-device sync remain
unimplemented. Phase 0 remains open. D-007 is Open, D-008 Proposed and D-009 Deferred.

See the [direction refinement report](docs/reports/PRODUCT_DIRECTION_REFINEMENT_REPORT.md)
for audit, test results and limitations.
See the [contextual guidance implementation report](docs/reports/CONTEXTUAL_GUIDANCE_IMPLEMENTATION_REPORT.md)
for this increment and its screenshots.
See the [repository game research and G1 review](docs/reports/REPOSITORY_GAME_RESEARCH_AND_G1_REVIEW.md)
for the 25-game inventory, template audit, selected gameplay studies and G1
recommendations. This is a research report; it does not authorize gameplay or
architecture changes.
