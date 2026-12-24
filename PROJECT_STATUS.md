
# AI Learning Game Studio — Project Status

## Project goal

Evolve the existing Game-Anything repository into a teacher-facing system that transforms learning materials into interactive educational games.

The intended workflow is:

Teacher uploads material → AI analyzes it → structured knowledge with source references → game design proposal → playable game generation → teacher review and approval → publication → student gameplay.

The project will reuse Game-Anything as its game-generation and runtime foundation rather than rewriting the engine.

## Repository

- Personal fork: `thanhhaix9vn-bit/Game-Anything`
- Upstream repository: `HKUDS/Game-Anything`
- `origin` should point to the personal fork.
- `upstream` should point to the original repository.
- Current working documentation branch: `docs/ai-learning-game-studio-project-control`.
- Keep project-control work isolated from `main` until the owner approves it.

## Current phase

**Phase 0 — Technical survey and Unit 6 mapping spike complete; owner decisions and runtime follow-up pending.**

The focused survey of HEAD `70770a5ac92b8bbd2d06257eaac3eaf3d4954c3d` is recorded in [the Phase 0 report](docs/reports/PHASE_0_CURRENT_REPOSITORY_SURVEY.md). It traces the CLI, runtime, templates, source checks, editor and GameHub, and proposes an independent education adapter.

Selected Node tests returned 10 passed and 5 failed on the Windows environment. Missing `es-module-lexer`, symlink permissions and regular-file checks require follow-up. Browser and end-to-end verification remain unrun.

### Educational source pilot: Unit 6

- Source: Grade 11 Global Success textbook, Unit 6 — Preserving Our Heritage.
- The full textbook contains 134 PDF pages.
- Unit 6 covers printed pages 66–75.
- Knowledge map: `docs/learning-materials/grade-11/unit-06-preserving-our-heritage/knowledge-map.md`.
- Read-only Codex investigation task: `docs/tasks/SPIKE_U6_KNOWLEDGE_SCHEMA.md`.
- The source PDF and page images were deliberately not copied to GitHub.
- The knowledge map distinguishes textbook-derived information from game-design inferences.
- Listening content remains unresolved until official audio or transcript is available.
- This source-analysis work did not change application code, schemas, dependencies or tests.

## Current state

- The personal fork and upstream remotes were checked on the documentation branch.
- The Phase 0 technical survey and its test limitations are documented.
- The Unit 6 knowledge map and completed [schema spike](docs/reports/SPIKE_U6_KNOWLEDGE_SCHEMA.md) are documented. The spike proposes an independent mapping adapter and two template candidates without selecting one.
- The independent [mapping spike](docs/reports/UNIT_06_MAPPING_SPIKE_IMPLEMENTATION.md) now uses synthetic fixtures and Node tests. It does not generate games or verify textbook content.
- The [Windows investigation](docs/reports/WINDOWS_RULE_SOURCES_INVESTIGATION.md) identifies a path-casing mismatch in the tested sandbox and symlink permission failures.
- The [Unit 6 game package design](docs/reports/UNIT_06_GAME_PACKAGE_DESIGN.md) proposes three complementary games, a knowledge coverage matrix and an incremental integration plan. Owner review is pending.
- The design review and [G1 implementation specification](docs/reports/UNIT_06_G1_IMPLEMENTATION_SPEC.md) define four proposed cases, accepted evidence, scoring and test scenarios. Teacher and owner approval remain pending.
- The [Learning Campaign architecture review](docs/reports/LEARNING_CAMPAIGN_ARCHITECTURE_REVIEW.md) proposes shared knowledge and progress contracts for independent Classroom activities and an optional Adventure journey. The owner approved this direction in D-010.
- The [data contract](docs/architecture/LEARNING_CAMPAIGN_DATA_CONTRACT.md) and [Classroom boundary](docs/architecture/CLASSROOM_MODE_INTEGRATION.md) specify versioned entities, a synthetic schema fixture and Unit 6 compatibility. These are documentation contracts, not a runtime implementation.
- D-007 and D-008 remain open or proposed as recorded in `DECISIONS.md`.
- The G1 Classroom pilot is playable locally. The broader MVP workflow remains unimplemented.
- The local Codex worktree must be checked before further implementation work.

## Next required work

1. Review the Phase 0 report and its test limitations.
2. Review the Unit 6 schema spike and its proposed small adapter task.
3. Review the mapping results and resolve source access, teacher-review and provenance conventions before integrating the adapter.
4. Finalize MVP scope, document formats, AI provider strategy, privacy model and acceptance criteria.
5. Resolve the remaining campaign persistence, publication and integration decisions without making RPG work a prerequisite for G1–G3.
6. Begin implementation only after owner approval, in small and reviewable increments.

### Unit 6 schema spike results

- Compared knowledge, source registry, evidence checks, content binding and two templates against the Unit 6 map. See the spike report for field mappings and exact file scope of the proposed next task.
- Focused Node tests: 21 passed, 3 failed in source checks on Windows. Regular-file checks and symlink permissions need follow-up. No browser or end-to-end test was run.
- Changed documentation only. D-007 and D-008 remain unconfirmed; Phase 0 remains open.

### Unit 6 mapping spike results

- Added `education/spikes/unit-06/` with a synthetic fixture, mapping module, tests and README. Added implementation and Windows investigation reports.
- Mapping tests: 16 passed, 0 failed. Related tests: 21 passed, 3 failed with sandbox TEMP; moving TEMP to the workspace gave 2 passed, 2 failed in rule-sources due to symlink EPERM.
- No core, schema, runtime or template changes. Source verification and teacher authentication remain unimplemented. Linux/macOS and browser tests remain unrun.

### Unit 6 game package design

- Documented proposed evidence, planning, and navigation/writing games with scoring, review gates and reuse boundaries.
- Template logic checks returned 25 passed and 1 failed due to symlink EPERM in the Windows sandbox. No game was built or published.
- Next, review the design and source coverage with the owner and teacher before any implementation. D-007 and D-008 remain open or proposed, and Phase 0 remains open.

### Unit 6 design review and G1 specification

- Revised G1 evidence coverage, clarified alternative G2 plans and the G3 writing rubric, and mapped all ten learning outcomes.
- Documented G1 states, proposed content, scoring, storage, edge cases and acceptance tests. No game code or integration architecture was selected.
- Next, obtain owner and teacher review of the specification and resolve D-008 before implementation. D-007 remains open. Phase 0 remains open.

### Learning Campaign architecture review

- Added the architecture review and updated project tracking. No application code, schemas, templates or dependencies changed.
- The proposal preserves standalone G1–G3 and defers Adventure implementation. No campaign runtime or publication exists as a result of this review.
- The owner approved the architecture direction in D-010. D-007 remains Open, D-008 Proposed and D-009 Deferred. Phase 0 remains open.

### Learning Campaign contract and Classroom specification

- Added two architecture documents, a JSON Schema and synthetic fixture. Narrowed Git ignore exceptions to these files and the approved architecture report.
- PowerShell Test-Json passed for schema syntax and the fixture. The documented semantic check passed on the fixture and rejected nine negative mutations. Unit 6 mapping tests passed 16/16.
- No runtime, upstream schema or dependency changed. Browser integration, production storage, permissions and source verification remain untested. D-007/D-008/D-009 retain their statuses.
- Next, review the independent contract spike proposed in the Classroom specification before authorizing implementation.

### Learning Campaign contract spike

- Added the independent [contract spike](experiments/learning-campaign-contract-spike/README.md) and [results report](docs/architecture/LEARNING_CAMPAIGN_CONTRACT_SPIKE_REPORT.md). The prototype uses the upstream kernel with synthetic rules and in-memory campaign state.
- Node contract tests: 21 passed, 0 failed. PowerShell Test-Json independently accepted the base and three Unit 6 fixtures and rejected three malformed variants.
- Browser integration, durable storage, authentication and source verification remain unverified. The report proposes run/event and review refinements without changing the official schema.
- Next, review the proposed contract refinements before testing a specific game package. D-010 remains Confirmed, D-007 Open, D-008 Proposed and D-009 Deferred. Phase 0 remains open.

### Learning Campaign contract refinement review

- Added the [refinement review](docs/architecture/LEARNING_CAMPAIGN_CONTRACT_REFINEMENT_REVIEW.md) covering run events, review/publication lifecycle and runtime trust boundaries.
- The review reproduced gaps in imported completion, review freshness, transitive hashes, assessment roots and client receipt/snapshot trust. Existing spike tests still pass 21/21; these tests do not establish production trust or durable recovery.
- Next, review the proposed versioned contracts and policy choices before authorizing further experiments. No schema, runtime or decision status changed. Phase 0 remains open.

### Learning Campaign contract v2 experiment

- Recorded owner-confirmed P1–P3 in D-011. Added independent versioned schemas, synthetic fixtures, contract tests and migration assessment under `experiments/learning-campaign-contract-v2/`.
- The [proposal](docs/architecture/LEARNING_CAMPAIGN_CONTRACT_V2_PROPOSAL.md), [migration guide](docs/architecture/LEARNING_CAMPAIGN_V1_V2_MIGRATION.md) and [experiment report](docs/architecture/LEARNING_CAMPAIGN_CONTRACT_V2_EXPERIMENT_REPORT.md) describe replay, review heads, publication lifecycle and trust boundaries.
- Node v2 tests passed 32/32, v1 spike 21/21 and Unit 6 mapping 16/16. Independent PowerShell schema checks and limits are recorded in the report.
- No application integration or production storage, authorization or verifier was implemented. D-007 Open, D-008 Proposed, D-009 Deferred and D-010 Confirmed remain unchanged. Phase 0 remains open.
- Next, request owner review of the experiment and unresolved policies before any runtime integration.

### Unit 6 G1 — Heritage Dossier

- Added the standalone [G1 game](games/heritage-dossier/RUN.md) and local GameHub catalog entry. The game uses the upstream kernel and four source-linked dossiers.
- [Implementation report](docs/reports/UNIT_06_G1_IMPLEMENTATION_REPORT.md) records 13 passing rule tests, successful desktop/mobile Chrome playthroughs and the broader GameHub regression limitations.
- Local teacher confirmation is required for Classroom play. Direct source verification and authenticated publication remain pending. Results are client-reported.
- G2, G3, Adventure and the complete material-to-game workflow remain unimplemented. D-007 through D-011 retain their existing statuses. Phase 0 remains open.

### G1 immersive investigation upgrade

- Added illustrated dossier scenes, interactive practice, evidence drag-and-drop
  with button alternatives, contextual hints and teacher answer previews.
- The [upgrade report](docs/reports/UNIT_06_G1_IMMERSIVE_IMPLEMENTATION_REPORT.md)
  records 13/13 G1 tests, successful Chrome desktop/mobile playthroughs and
  4/4 focused GameHub tests. The wider GameHub suite returned 9/19 on Windows
  with missing zip, symlink permissions and managed Chromium among the failures.
- Content and first-pass scoring remain unchanged. Direct teacher validation is
  pending, results remain client-reported and local confirmation is unauthenticated.
- Next, obtain teacher source review and classroom usability feedback. No public
  deployment, G2, G3 or Adventure implementation has started.

### G1 first-time player experience

- Added guided H1 gameplay with highlighted controls, explicit pause/skip/complete
  states and a clearer start screen. [Report](docs/reports/UNIT_06_G1_FIRST_TIME_PLAYER_REPORT.md).
- G1 and guide unit tests and Chrome desktop/mobile playthroughs passed.
  A real first-time learner session has not been conducted. Direct textbook
  review remains pending. No change to scoring or upstream core.

## Reporting rule

Every implementation task must update this file with:
- Work completed.
- Files changed.
- Tests and validation performed.
- Known limitations and unresolved issues.
- Recommended next step.
