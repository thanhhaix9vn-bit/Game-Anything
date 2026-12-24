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
- This project-control document set is being introduced on branch docs/ai-learning-game-studio-project-control; it has not yet been merged into main.

## Current phase

**Phase 0 — Product and technical planning.**

A repository survey and a proposed MVP planning brief have been prepared in earlier work. The earlier survey identified useful existing areas including the harness, templates, knowledge/source-evidence validation, game examples, and GameHub. It also identified gaps around teacher-facing document ingestion and review workflows.

Important: the earlier survey was based on an older local snapshot (reported commit a48ec0a18708355e55f149dad14717ca5335ecf0). The repository has continued to change since then. Treat detailed file-level findings from that report as historical leads, not as verified facts about the current HEAD. Re-inspect current code before implementation.

## Current state

- GitHub connector access to the personal fork: verified.
- README retrieval from the personal fork: verified.
- Existing root directory inspected; AGENTS.md, PROJECT_STATUS.md, DECISIONS.md, and ROADMAP.md were not present at repository root at the time of inspection.
- No application code has been changed as part of establishing this document set.
- No MVP implementation has started under this project-control workflow.

## Next required work

1. Review and accept or revise this project-control document set.
2. Re-run a focused technical survey against the current repository HEAD.
3. Compare the current code with the earlier survey and update the integration map.
4. Finalize MVP scope, document formats, AI provider strategy, privacy model, and acceptance criteria.
5. Only then begin implementation in small, reviewable increments.

## Reporting rule

Every implementation task must update this file with:
- current phase and task,
- completed work,
- changed files,
- tests/checks actually run,
- unresolved risks and next step.
