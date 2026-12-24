# Project Instructions for AI Coding Agents

This file defines project-specific instructions for Codex and other AI coding agents working in this repository.

## 1. Product direction

This fork is being developed toward **AI Learning Game Studio**: a home-learning product with teacher tools that turns educational source materials into traceable, reviewable, playable learning games.

The intended workflow is:

1. A teacher provides learning material.
2. The system extracts and analyzes the material.
3. AI proposes structured knowledge with traceable source references.
4. AI recommends a game genre and creates a playable game using existing Game-Anything capabilities where suitable.
5. The teacher reviews, edits, tests, approves or rejects the result.
6. Approved games can be published for students to play independently in a browser.

The educational product is an extension around Game-Anything, not a rewrite of the upstream project.

Home Learning is the sole product learning mode under D-012. Teacher review
governs content. Keep subjects independent of language and separate interface,
learning content and feedback languages. Preserve immutable history, explicit
trust levels and source traceability.

## 2. Non-negotiable principles

- Preserve the upstream Game-Anything core and existing behavior wherever possible.
- Prefer independent educational modules and explicit adapters over invasive changes to core runtime, harness, templates, or GameHub.
- Do not assume a capability, dependency, API, schema, or integration exists. Verify it in the current code before relying on it.
- Keep educational content traceable to the original source. Store source identity and location (page, section, slide, paragraph, or equivalent) wherever available.
- A citation match alone does not prove that an extracted interpretation is correct. Expose uncertainty, missing evidence, and semantic questions for teacher review.
- A game must use knowledge as part of its decisions, rules, strategy, or task. Do not reduce every lesson to a sequence of ordinary multiple-choice questions.
- The teacher must be able to inspect and revise generated knowledge and game content before publication.
- Keep the first release small. Do not build a full LMS, school administration system, or comprehensive class-management platform as part of the initial MVP.
- Treat uploaded learning materials and student information as potentially sensitive. Do not send them to an external service unless the configured workflow, user consent, and data handling are explicit.
- Do not hard-code API keys, credentials, private URLs, or personal data into source files or logs.

## 3. Working rules

Before making changes:

1. Read this file and the current PROJECT_STATUS.md, DECISIONS.md, and ROADMAP.md.
2. Inspect the current branch, working tree, relevant files, tests, and existing architecture.
3. Identify whether the task belongs to upstream core, an educational module, an adapter, or documentation.
4. Write a short implementation plan and list the files expected to change.
5. If the task is ambiguous or could alter upstream behavior, stop and ask for clarification rather than guessing.

While making changes:

- Keep changes scoped to the requested task.
- Do not perform unrelated refactors, dependency upgrades, formatting sweeps, or file renames.
- Do not overwrite user work. Inspect git status and diffs first.
- Prefer complete, maintainable implementations over temporary hacks.
- Add or update tests for behavior changes.
- Preserve existing conventions, package manager, and project structure unless a justified decision is recorded.
- Do not commit, push, merge, or open a pull request unless explicitly requested.

After making changes:

1. Run the most relevant tests and checks that are feasible.
2. Report the exact commands run and their outcomes. Never claim a test passed if it was not run.
3. Summarize changed files and behavior.
4. List known limitations, risks, and follow-up work.
5. Update PROJECT_STATUS.md and, when appropriate, DECISIONS.md or ROADMAP.md.

## 4. Source-of-truth hierarchy

When information conflicts, use this order:

1. Explicit decisions confirmed by the project owner and recorded in DECISIONS.md.
2. Current task instructions from the project owner.
3. Current implementation and tests in the checked-out repository.
4. PROJECT_STATUS.md and ROADMAP.md for project tracking.
5. Older reports, plans, comments, and assumptions.

Do not silently convert an assumption or proposal into an accepted decision. Mark it as proposed, unverified, or pending confirmation.

## 5. Scope boundary

The existing Game-Anything project remains the game-generation and game-runtime foundation. The educational product may add document ingestion, knowledge extraction, lesson planning, teacher review, and educational publishing workflows, but each integration must be justified against the current codebase before implementation.
