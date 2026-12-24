# Codex Task — Technical Spike: Map Unit 6 Knowledge to Game-Anything

**Task ID:** SPIKE-U6-KNOWLEDGE-SCHEMA  
**Type:** Read-only technical investigation; no application implementation  
**Repository:** thanhhaix9vn-bit/Game-Anything  
**Branch:** docs/ai-learning-game-studio-project-control

## Context

ChatGPT has completed a first-pass, page-reviewed knowledge map from the user's 134-page Grade 11 Global Success textbook PDF:

- docs/learning-materials/grade-11/unit-06-preserving-our-heritage/knowledge-map.md

The PDF itself is intentionally not stored in GitHub. The map contains stable knowledge IDs, concise statements, printed and PDF page locations, evidence status, learning outcomes, and a candidate game-design brief. It explicitly marks the listening transcript as unavailable and distinguishes textbook-derived facts from design inferences.

Read AGENTS.md, PROJECT_STATUS.md, DECISIONS.md, ROADMAP.md, and the Unit 6 knowledge map before starting.

## Objective

Determine how the Unit 6 records can be represented using the repository's actual current knowledge, source, evidence, game-content, and validation contracts. Prefer reuse of existing schemas and validators. Do not create a parallel education schema unless the existing model demonstrably cannot represent the required data.

## Required procedure

1. Verify current branch, HEAD, remotes, and working-tree status. Do not overwrite or discard local changes.
2. Fetch/pull the latest branch from origin only if this can be done safely without disturbing local work. If the working tree is dirty or branch state is ambiguous, stop and report.
3. Read the project-control documents and the Unit 6 map.
4. Inspect current code and tests, not only historical survey notes. Trace:
   - knowledge item schema and source identity/location fields;
   - source/evidence registry and citation validation;
   - uncertainty, review, and provenance metadata support;
   - game content-binding / template input contracts;
   - validation and pre-publication checks;
   - the most suitable existing templates for the Unit 6 candidate mechanics.
5. Build a field-by-field mapping table from Unit 6 map records to existing repository fields. Mark each field as:
   - directly supported;
   - supported with a documented adapter / convention;
   - unsupported / gap;
   - not appropriate for MVP.
6. Identify the smallest integration boundary. State whether the existing contracts can represent:
   - stable knowledge IDs;
   - statement and knowledge kind;
   - source document identity;
   - printed page and PDF page (both may be needed);
   - section / paragraph / task location;
   - evidence status and uncertainty;
   - teacher-review state;
   - a distinction between textbook evidence and design inference;
   - links from a game mechanic to the knowledge records it uses.
7. Evaluate the candidate Unit 6 mechanics against actual templates. Recommend at most two templates for a first prototype, with code-backed reasons. Do not select a template based on its name alone.
8. Identify the smallest technical spike needed next, its exact files, acceptance criteria, and tests. Do not implement it in this task.

## Deliverables

Create:

docs/reports/SPIKE_U6_KNOWLEDGE_SCHEMA.md

The report must include:
- inspected HEAD and branch;
- exact files / symbols / schemas inspected;
- field-mapping table;
- reuse-versus-gap analysis;
- candidate template comparison;
- recommended integration boundary;
- risks and unresolved questions;
- proposed next implementation task with exact file scope and acceptance tests;
- commands/checks actually run and their results.

Update PROJECT_STATUS.md and ROADMAP.md only to record the completed investigation and next step. Do not mark Phase 0 complete unless every Phase 0 exit criterion is genuinely satisfied.

## Strict boundaries

- Do not modify application code, schemas, templates, dependencies, or tests.
- Do not upload, copy, or commit the textbook PDF or any textbook page images.
- Do not invent listening answers or external heritage facts.
- Do not commit, push, merge, open a PR, or change branches.
- Do not make architectural decisions on behalf of the project owner. Present recommendations and trade-offs.
- Do not report a test as passed unless it was actually run.

At the end, report the exact changed documentation files and the full path to the report. Stop after the read-only investigation.
