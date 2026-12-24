
# Roadmap

This roadmap is a staged planning baseline, not authorization to implement every item. Each phase must be refined into tasks with acceptance criteria before coding begins.

## Phase 0 — Verify the current foundation and finalize the MVP

**Status:** Technical survey and Unit 6 mapping spike complete; owner decisions and runtime follow-up pending.

- [x] Establish product direction and project-control documents.
- [x] Complete a first-pass educational source pilot: Grade 11 Global Success Unit 6 knowledge map with printed-page and PDF-page provenance.
- [x] Inspect the current repository HEAD and working tree.
- [x] Revalidate the earlier survey's findings against current code.
- [x] Map existing harness, game schemas, knowledge/source validation, templates, GameHub and extension points.
- [x] Identify the smallest safe integration boundary for educational modules.
- [x] Evaluate and recommend candidate templates based on actual code and educational fit. Final selection remains open.
- [x] Document the Phase 0 technical survey and its test limitations.
- [x] Run the Unit 6 knowledge-to-schema technical spike defined in `docs/tasks/SPIKE_U6_KNOWLEDGE_SCHEMA.md`.
- [x] Implement and test the independent Unit 6 mapping spike with synthetic data.
- [x] Investigate Windows rule-source failures and document safe remediation options.
- [x] Draft the [Unit 6 Game Package design](docs/reports/UNIT_06_GAME_PACKAGE_DESIGN.md) for owner review.
- [x] Document the Unit 6 design review and [G1 specification](docs/reports/UNIT_06_G1_IMPLEMENTATION_SPEC.md).
- [x] Document the proposed [Learning Campaign architecture](docs/reports/LEARNING_CAMPAIGN_ARCHITECTURE_REVIEW.md).
- [x] Obtain owner approval of the Learning Campaign architecture direction (D-010).
- [x] Specify the [campaign data contract](docs/architecture/LEARNING_CAMPAIGN_DATA_CONTRACT.md) and [Classroom integration boundary](docs/architecture/CLASSROOM_MODE_INTEGRATION.md), with synthetic schema validation.
- [x] Run the independent [Learning Campaign contract spike](docs/architecture/LEARNING_CAMPAIGN_CONTRACT_SPIKE_REPORT.md) with synthetic rules and the upstream kernel.
- [x] Document the [contract refinement review](docs/architecture/LEARNING_CAMPAIGN_CONTRACT_REFINEMENT_REVIEW.md) and its proposed run, publication and trust boundaries.
- [x] Record D-011 and run the independent [versioned contract v2 experiment](docs/architecture/LEARNING_CAMPAIGN_CONTRACT_V2_EXPERIMENT_REPORT.md).
- [ ] Obtain owner review of the v2 experiment and unresolved trust, revocation, storage and access policies before integration.
- [ ] Review spike findings and remaining run-state, runtime, privacy and storage choices before implementation.
- [ ] Resolve detailed campaign persistence, publication and integration choices before implementation.
- [ ] Obtain owner and teacher review of G1 scope, scoring, source coverage and integration options before implementation.
- [ ] Follow up on Windows test environment issues.
- [ ] Decide initial document formats and local/cloud processing boundaries.
- [ ] Decide AI provider configuration, credential handling, privacy and cost controls.
- [ ] Define MVP acceptance criteria and a demonstrable end-to-end lesson.

**Exit criteria:** A technically grounded MVP specification with verified integration points, architecture, data model, risks and testable acceptance criteria is approved by the project owner.

See the [Phase 0 survey](docs/reports/PHASE_0_CURRENT_REPOSITORY_SURVEY.md), [Unit 6 schema spike](docs/reports/SPIKE_U6_KNOWLEDGE_SCHEMA.md), [mapping implementation](docs/reports/UNIT_06_MAPPING_SPIKE_IMPLEMENTATION.md), [Windows investigation](docs/reports/WINDOWS_RULE_SOURCES_INVESTIGATION.md), [game package design](docs/reports/UNIT_06_GAME_PACKAGE_DESIGN.md) and [G1 specification](docs/reports/UNIT_06_G1_IMPLEMENTATION_SPEC.md). Next proposed work is owner and teacher review of G1, plus a separate safe core fix for path handling. D-007 and D-008 remain unconfirmed. Phase 1 has not started.

## Phase 1 — Minimal material-to-game workflow

**Status:** G1 Classroom pilot implemented locally. The complete material-to-game scope remains open.

The [G1 immersive upgrade](docs/reports/UNIT_06_G1_IMMERSIVE_IMPLEMENTATION_REPORT.md)
adds guided practice, illustrated investigations and evidence linking. Desktop
and mobile Chrome playthroughs passed. Direct textbook validation and
classroom usability review remain pending.

The [first-time player update](docs/reports/UNIT_06_G1_FIRST_TIME_PLAYER_REPORT.md)
adds guided H1 play and automated checks. Run an unassisted learner session
before treating first-time usability as validated.

- [ ] Define the minimum supported material input.
- [ ] Build a traceable educational knowledge representation.
- [ ] Connect the education adapter to the existing game-generation foundation.
- [ ] Generate one playable educational game using a selected template.
- [x] Build and test the standalone [Unit 6 G1 Classroom pilot](docs/reports/UNIT_06_G1_IMPLEMENTATION_REPORT.md) in GameHub.
- [ ] Provide a teacher review and approval step.
- [ ] Demonstrate the complete workflow with the Unit 6 pilot.

**Exit criteria:** A teacher can provide a supported learning material, inspect traceable extracted knowledge, generate and play a game, review it and approve it for publication.

The campaign review proposes standalone activities first, followed by a Classroom shell and an optional Adventure pilot after separate approval. Unit 6 G1–G3 can remain independent. See the review for proposed acceptance gates.

## Phase 2 — Document quality and authoring improvements

**Status:** Deferred until Phase 1 is validated.

- [ ] Improve support for additional document formats.
- [ ] Improve extraction quality and source-location accuracy.
- [ ] Improve teacher editing and correction workflows.
- [ ] Expand game-template coverage based on classroom testing.

## Phase 3 — Classroom workflow

**Status:** Deferred.

- [ ] Explore class and student access workflows.
- [ ] Explore learning progress and activity records.
- [ ] Define privacy and data-retention requirements before implementation.

## Scope boundaries

- Do not rewrite the existing game engine.
- Do not upload textbook PDFs or page images to GitHub.
- Do not start implementation before the project owner approves Phase 0 decisions.
- Do not treat planned phases as authorization to implement them.
