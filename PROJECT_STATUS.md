# Project Status

Last updated: 2026-12-24

## Product

**Working name:** AI Learning Game Studio  
**Base repository:** Game-Anything  
**Personal fork:** thanhhaix9vn-bit/Game-Anything

The project aims to help teachers turn textbooks and other educational materials into interactive learning games while preserving source traceability and teacher control.

## Confirmed product workflow

Teacher uploads material → AI analyzes it → structured knowledge with source references is produced → a suitable game format is proposed and generated → teacher reviews and edits → teacher approves and publishes → students play in a browser.

## Confirmed principles

- Reuse Game-Anything as the game-generation and runtime foundation; do not rewrite it from scratch.
- Add educational capabilities as modular components connected through adapters where possible.
- Keep generated knowledge traceable to its source.
- Require teacher review before publication.
- Make games genuinely interactive; knowledge should influence player decisions and outcomes, not merely appear as a quiz.
- Start with a narrow MVP rather than a complete LMS or school-management platform.
- Do not assume the whole workflow must be offline. Any external AI/API use must be explicit, configurable, and designed with privacy and cost in mind.

## Repository and collaboration setup

- GitHub personal fork: thanhhaix9vn-bit/Game-Anything
- Upstream repository: HKUDS/Game-Anything
- The local Git remotes were previously configured as origin = personal fork and upstream = upstream repository. Verify with git remote -v if the local setup changes.
- ChatGPT's GitHub connection has been verified by successfully listing the personal fork and reading its README.md.
- Current working documentation branch: docs/ai-learning-game-studio-project-control.
- The branch has not been merged into main. Keep work isolated until the owner reviews and approves it.

## Current phase

**Phase 0 — Product and technical planning; still in progress.**

The current repository survey was completed by Codex against HEAD 70770a5. Its report was initially local; verify whether it has since been committed and pushed before relying on it. The earlier survey based on a48ec0a18708355e55f149dad14717ca5335ecf0 remains a historical lead only.

### Educational source pilot: Unit 6

- ChatGPT reviewed the user's 134-page Grade 11 Global Success PDF, Unit 6, printed pages 66–75.
- Added a structured, page-referenced knowledge map at docs/learning-materials/grade-11/unit-06-preserving-our-heritage/knowledge-map.md.
- Added a read-only Codex investigation task at docs/tasks/SPIKE_U6_KNOWLEDGE_SCHEMA.md.
- The source PDF and page images were deliberately not copied to GitHub.
- The knowledge map separates textbook-derived statements from game-design inferences.
- Listening prompts are indexed, but answer content remains unresolved until official audio or transcript is available.
- No application code, schema, dependency, or test files were changed by this source-analysis work.

## Current state

- GitHub connector access to the personal fork: verified.
- Project-control documents exist on the documentation branch.
- Unit 6 knowledge map and Codex technical-spike task are committed to the documentation branch.
- No MVP implementation has started under this project-control workflow.
- The exact local Codex worktree state is not visible to ChatGPT; Codex must verify it before pulling or acting.

## Next required work

1. Run the read-only technical investigation in docs/tasks/SPIKE_U6_KNOWLEDGE_SCHEMA.md from the current documentation branch.
2. Verify the current repository contracts for knowledge, source evidence, validation, content binding, and templates.
3. Compare the Unit 6 knowledge map against the actual existing schema and identify the smallest safe integration boundary.
4. Finalize MVP scope, document formats, AI provider strategy, privacy model, and acceptance criteria.
5. Only then begin implementation in small, reviewable increments.

## Reporting rule

Every implementation task must update this file with:
- current phase and task,
- completed work,
- changed files,
- tests/checks actually run,
- unresolved risks and next step.
