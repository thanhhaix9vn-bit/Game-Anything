# Project Decisions

This file records decisions confirmed by the project owner. Proposals and unresolved questions must remain clearly marked as such.

## D-001 — Product direction

**Status:** Confirmed  
**Decision:** Develop this fork toward **AI Learning Game Studio**, a teacher-oriented system for creating learning games from educational source materials.

**Intended workflow:** teacher provides materials → AI analyzes → traceable knowledge is produced → game format is proposed and generated → teacher reviews/edits/tests → teacher approves and publishes → students play.

## D-002 — Reuse Game-Anything

**Status:** Confirmed  
**Decision:** Use Game-Anything as the underlying game-generation and runtime foundation. Do not rewrite it from scratch.

**Implication:** Prefer new educational modules and adapters. Modify upstream core only when necessary, with a clear technical justification and regression tests.

## D-003 — Source traceability

**Status:** Confirmed  
**Decision:** Knowledge used in generated games must be traceable to the source learning material.

**Implication:** Preserve source identity and location such as page, section, slide, paragraph, table, or figure. Distinguish exact textual evidence from AI interpretation. Flag unsupported or uncertain claims for review.

## D-004 — Teacher approval before publication

**Status:** Confirmed  
**Decision:** Teachers must be able to inspect and edit generated knowledge and games before publication.

**Implication:** The workflow needs explicit review states and an auditable approval decision. AI output must not be treated as automatically approved.

## D-005 — Games must be genuinely interactive

**Status:** Confirmed  
**Decision:** Learning content should be embedded in gameplay decisions, mechanics, rules, strategy, or consequences. Do not default to converting every lesson into a quiz.

## D-006 — Incremental MVP

**Status:** Confirmed  
**Decision:** Build a narrow MVP in stages. Do not begin by building a full LMS, comprehensive student-information system, or broad school administration platform.

## D-007 — Online/offline and AI-provider strategy

**Status:** Open — requires confirmation  
**Current constraint:** The project is not automatically required to be fully offline. Do not inherit offline-only requirements from unrelated projects.

**To decide:** Which document processing must happen locally, which AI services may be used, whether teachers can choose a provider, how API keys are stored, and what data may leave the device.

## D-008 — Initial document formats and game templates

**Status:** Proposed — requires technical validation  
**Earlier MVP proposal:** Begin with text-based PDF, DOCX, and PPTX; defer scanned-document OCR and complex image/diagram understanding. Select two or three existing game templates only after checking their current compatibility and suitability.

**Do not implement this proposal as final scope until the current repository survey and owner review are complete.**

## D-009 — Student accounts, classes, and analytics

**Status:** Deferred  
**Decision:** Do not make full class management, assignment tracking, or learning analytics a prerequisite for the first MVP. Revisit after the core material-to-game workflow is proven.

## D-010 — Learning Campaign architecture

**Status:** Confirmed

**Decision:** Approve the [Learning Campaign architecture](docs/reports/LEARNING_CAMPAIGN_ARCHITECTURE_REVIEW.md) as the design direction. A Unit can support independent Classroom activities and an optional Adventure journey using shared knowledge, objectives, evidence references and progress contracts.

**Scope:** Keep Unit 6 G1–G3 independently developable. Add campaign orchestration incrementally outside the upstream core. Approval does not select a concrete runtime integration, storage backend, AI provider or publication policy, and does not authorize implementation or release. D-007 and D-008 remain unconfirmed and D-009 remains deferred.

**History:** Its optional Classroom direction is superseded by D-012. Learning Campaign remains the content and activity organization concept.

## D-011 — Learning Campaign contract principles

**Status:** Confirmed

**P1 — Immutable History.** Recorded attempts, choices, assessments and review decisions must remain immutable. Changes create new records while preserving history and traceability.

**P2 — Explicit Trust and Verification.** Distinguish claimed, verified and teacher-assessed results. Client data cannot promote itself to verified. A game score alone does not establish mastery.

**P3 — Independent Learning Modes (historical).** Classroom works without StoryArc, Adventure or Quest. Adventure may reuse Classroom activity revisions while keeping progress and results separate. D-012 retires Classroom as a product learning mode. P1 and P2 remain in force.

**Scope:** These principles do not select a database, authentication, student accounts, AI provider, online/offline policy or revocation policy. D-012 supersedes P3 and the Classroom direction recorded in D-010. P1 and P2 remain active.

## D-012 — Home Learning, subject independence and language separation

**Status:** Confirmed by the project owner.

**Decision:** Home Learning is the sole product learning mode. Retire Classroom
Mode and teacher-gated play. Teachers retain content review, editing and
publication responsibilities. Learners start, pause, resume and replay in a browser.

**Scope:** Supersedes the Classroom direction in D-010 and D-011 P3. Both
decisions remain above as history. D-011 P1 and P2 remain in force, as do
source traceability and teacher review in D-003 and D-004. D-007 remains Open,
D-008 Proposed and D-009 Deferred.

**Reason:** Independent home learning across subjects requires interface,
content and feedback languages to vary independently. English 11 remains the
G1 pilot. No backend, identity provider or public deployment is selected.
