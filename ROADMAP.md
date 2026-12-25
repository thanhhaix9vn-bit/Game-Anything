# Roadmap

## Phase 0 — Foundation and decisions

Keep the repository survey and contract experiments as historical evidence.
Confirm remaining provider, document and privacy decisions D-007/D-008.
Define versioned Home Learning contracts and migration acceptance tests before
integrating a production backend. Phase 0 remains open.

## Phase 1 — Home Learning pilot

- [x] Implement G1 standalone with guided play, local resume and replay.
- [x] Separate Vietnamese interface guidance from English learning content.
- [x] Replace the separate H1 instruction block with reusable contextual
      coachmarks; support adaptive hints, skip/reopen, reload and mobile layout.
- [x] Remove teacher-gated play from G1 and retain optional content review.
- [ ] Obtain direct textbook review and unassisted learner usability observations.
- [ ] Validate a second subject using the same logical contract and a suitable mechanic.
- [x] Build G2 Ecosystem Keeper as a separate Biology simulation pilot, with
      source-linked provisional knowledge, deterministic rules, local replay,
      tests and desktop/mobile evidence. Subject validation and the default
      persistent `ga hub` CLI smoke-test remain pending; the ephemeral GameHub
      service launch passes. See the [G2 implementation report](docs/reports/G2_ECOSYSTEM_KEEPER_IMPLEMENTATION_REPORT.md).
- [x] Redesign G2 gameplay around food-web construction, causal diagnosis,
      budgeted plans, locked predictions and deterministic consequence review;
      preserve v1 records under their existing namespace. The 14 rule tests,
      Chrome browser/GameHub flow and packageSafety pass. Harness portfolio and
      i18n gates remain NOT_RUN because their Chromium headless shell is absent. See
      the [G2 deep redesign report](docs/reports/G2_ECOSYSTEM_KEEPER_DEEP_REDESIGN_REPORT.md).
- [ ] Obtain a Biology teacher/subject-expert review and the actual assigned
      Vietnamese learning source before treating G2's content mapping as validated.
- [ ] Design and verify authenticated review and publication before public release.
- [ ] Demonstrate source ingestion through a reviewed playable activity.
- [x] Survey repository games/templates and review G1 gameplay, visual design,
      reusable mechanics and research limitations. See
      [repository game research](docs/reports/REPOSITORY_GAME_RESEARCH_AND_G1_REVIEW.md).
- [x] Implement G1 revision 2 with four distinct source-grounded missions,
      contextual H1 guidance, local append-only action history, r1 read-only
      compatibility, unit/browser checks and screenshots. See the
      [implementation report](docs/reports/G1_COMPLETE_GAMEPLAY_REDESIGN_REPORT.md).
- [ ] Obtain teacher review of r2 answer logic, especially the added H2 clue
      comparison task, and run unassisted learner usability observations.

## Later increments

Add subject-specific adapters, more locales and accessible feedback as evidence
requires. Explore optional narrative journeys after the standalone home flow is
validated. Defer accounts, cross-device sync and comprehensive school management.
No public deployment is authorized by this roadmap.
