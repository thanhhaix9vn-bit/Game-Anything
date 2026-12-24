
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

**Phase 0 — Technical survey complete; owner decisions and runtime follow-up pending.**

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
- The Unit 6 knowledge map and technical-spike task are part of the documentation workflow.
- D-007 and D-008 remain open or proposed as recorded in `DECISIONS.md`.
- No MVP implementation has started.
- The local Codex worktree must be checked before further implementation work.

## Next required work

1. Review the Phase 0 report and its test limitations.
2. Run the read-only technical investigation in `docs/tasks/SPIKE_U6_KNOWLEDGE_SCHEMA.md`.
3. Verify repository contracts for knowledge, source evidence, validation, content binding and templates.
4. Finalize MVP scope, document formats, AI provider strategy, privacy model and acceptance criteria.
5. Begin implementation only after owner approval, in small and reviewable increments.

## Reporting rule

Every implementation task must update this file with:
- Work completed.
- Files changed.
- Tests and validation performed.
- Known limitations and unresolved issues.
- Recommended next step.
