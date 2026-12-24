# Roadmap

This roadmap is a staged planning baseline, not authorization to implement every item. Each phase must be refined into tasks with acceptance criteria before coding begins.

## Phase 0 — Verify the current foundation and finalize the MVP

**Status:** In progress

- [x] Establish product direction and project-control documents.
- [x] Complete a first-pass educational source pilot: Grade 11 Global Success Unit 6 knowledge map with printed-page and PDF-page provenance.
- [ ] Confirm the Codex current-HEAD repository survey report is committed and pushed.
- [ ] Run the Unit 6 knowledge-to-schema technical spike defined in docs/tasks/SPIKE_U6_KNOWLEDGE_SCHEMA.md.
- [ ] Inspect the current repository HEAD and working tree.
- [ ] Revalidate the earlier survey's findings against current code.
- [ ] Map existing harness, game schemas, knowledge/source validation, templates, GameHub, and extension points.
- [ ] Identify the smallest safe integration boundary for educational modules.
- [ ] Decide initial document formats and local/cloud processing boundaries.
- [ ] Decide AI provider configuration, credential handling, privacy, and cost controls.
- [ ] Select two or three suitable existing game templates based on actual code and educational fit.
- [ ] Define MVP acceptance criteria and a demonstrable end-to-end lesson.

**Exit criteria:** A technically grounded MVP specification with verified integration points, architecture, data model, risks, and testable acceptance criteria is approved by the project owner.

## Phase 1 — Minimal material-to-game workflow

**Status:** Planned; scope not yet frozen

Candidate capabilities, subject to Phase 0 decisions:

- Import a small set of supported educational document formats.
- Preserve the original file and normalize extracted text with source locations.
- Extract structured knowledge with evidence references and uncertainty markers.
- Let a teacher inspect and correct extracted knowledge.
- Recommend a game format using explicit lesson/game suitability criteria.
- Generate a playable game using existing Game-Anything capabilities through a controlled adapter.
- Validate source references and game behavior.
- Provide teacher playtesting, approval, and a basic publication path.

**Exit criteria:** A teacher can take one supported learning document through extraction, review, game generation, playtesting, approval, and browser play without manually editing generated source code.

## Phase 2 — Improve document understanding and educational quality

**Status:** Planned

Potential additions:

- Scanned PDF and OCR support.
- Better extraction of tables, equations, diagrams, and image-based content.
- More game genres and richer lesson structures.
- Stronger checks for conditions, exceptions, units, misconceptions, and multi-step reasoning.
- Version history for source materials, extracted knowledge, and review decisions.

**Exit criteria:** Expanded document types and game mechanics meet explicit quality and traceability tests.

## Phase 3 — Classroom workflow

**Status:** Deferred

Potential additions:

- Teacher and student roles.
- Classes, assignments, and access controls.
- Student progress and learning-event records.
- Basic class-level reports.

**Exit criteria:** Classroom features are introduced only after the material-to-game workflow is stable and privacy requirements are defined.

## Delivery rules for every phase

- Break work into small, independently reviewable tasks.
- State the exact files/modules expected to change before implementation.
- Define acceptance criteria and tests before coding.
- Preserve existing Game-Anything behavior unless a change is explicitly justified.
- Record architectural decisions in DECISIONS.md.
- Update PROJECT_STATUS.md after each completed task.
- Do not mark a task complete without reporting checks actually run.
