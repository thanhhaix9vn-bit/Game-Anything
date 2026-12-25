# G2 Ecosystem Keeper — deep Biology and gameplay redesign

## Delivered

G2 is now revision 2 (`ga.json` 0.2.0, `rules.js` 0.2.0, content `g2-r2-provisional`). Home Learning remains the only play mode. The existing package and GameHub catalog identity are retained. New runs write to `ga.ecosystem-keeper.home.v2:`; revision 1 records remain in their old namespace and are not migrated or overwritten. The browser stores only unverified local claims; the result explicitly says mastery is not assessed.

## Gameplay and difficulty

The flow requires four different kinds of reasoning:

1. **Build a food web:** add directed, typed feeding-energy and nutrient-cycle edges. The model checks seven specified relationships and reports missing/extra connections.
2. **Diagnose:** choose evidence and construct a causal chain. The first case examines rainfall → water → plant growth → shared grazer food. The intermediate case examines two grazer groups → shared plants → competition → limited growth. The advanced case requires two separate chains: fragmentation/connectivity/delayed predator-prey response, and removed litter/detritus/nutrient recycling/plant recovery.
3. **Plan:** choose at most two unique interventions within a case budget. Costs and benefits are trade-offs selected for play balance, not conservation recommendations.
4. **Predict, lock, simulate, compare:** submit directions for five indicators plus a causal reason. Locked predictions remain in history; a deterministic season step produces before/after evidence and indicator-by-indicator matches. The next turn can use the new state and history.

The three difficulty levels use different evidence, constraints and causal work. A failed diagnosis consumes an attempt, raises available progressive hints and remains in the event history. A missed case goal is recorded; learners can start a separate run. The three cases reset to different fictional baselines, so this is a linked sequence of case studies rather than one continuous reserve.

## Biology scope and provenance

The knowledge map retains existing IDs ECO-K01–K03 and adds ECO-K04–K06 for decomposition/nutrient cycling, water/nutrient limitation, and habitat/biodiversity. Every source-supported claim has a public citation; the road-fragmentation/movement scenario is explicitly marked as a design inference because the cited OpenStax habitat-loss section does not validate this game's corridor outcome. Mappings remain provisional because no Vietnamese textbook or teacher-provided source exists in the repo. The exact food-web/causal-chain answer keys and scenario evidence require subject-expert review.

OpenStax Biology 2e 45.3/45.6, 46.1/46.3 and 47.3, plus the previously recorded National Geographic trophic-transfer reference inform general concepts. The game does not calculate trophic energy efficiency or teach a universal 10% rule. Succession is deferred because it is not meaningfully simulated. Fictional case evidence, all thresholds, populations, action effects, costs and target goals are explicitly separated from source-backed concepts. Water, nutrient, decomposition, competition, predation and habitat rules are simplified, deterministic game parameters; they are not empirical forecasts.

## Architecture and compatibility

The original package identity, plain browser runtime, GameHub first-party listing, local-only storage and separate language controls remain. New pure rules and challenge data live in `game/rules.js` and `game/challenges.js`; `main.js` is a thin browser renderer/interaction layer. No core, original Ecology game, G1, paid service or dependency was changed/added. UI, learning content and feedback language remain independent; Vietnamese is the interface default.

Revision 2 intentionally uses a separate storage namespace. It does not interpret or edit v1 attempt data. Its local event IDs/sequences and final claim support local replay review but are not tamper-proof receipts. No authentication, trusted score, cross-device progress, teacher publication or mastery decision is implemented.

## Verification

| Check | Result |
| --- | --- |
| `node --test games/ecosystem-keeper/tests/rules.test.mjs` | PASS, 14/14 |
| `node games/ecosystem-keeper/tests/browser.mjs` | PASS: web construction, diagnosis, plan, prediction lock, season advance, resume, locale separation, 390px layout and GameHub iframe; zero JavaScript errors |
| `node harness/cli/ga.mjs verify games/ecosystem-keeper --only packageSafety` | PASS |
| `node harness/cli/ga.mjs verify games/ecosystem-keeper --profile portfolio --level basic --quick` | NOT_RUN: harness Chromium headless-shell executable absent in this Windows environment. The package browser test separately launches installed Chrome and passes. |
| `node harness/cli/ga.mjs verify games/ecosystem-keeper --only i18n` | NOT_RUN for the same missing Chromium headless-shell executable. Independent browser automation exercised UI/content/feedback locale controls in installed Chrome. |

The browser test created `evidence/desktop-food-web.png`, `evidence/desktop-prediction-locked.png`, and `evidence/mobile-food-web.png`. There were no test failures. During browser test development, an initial stale test target and an HTTP 404 handler issue were corrected; the final browser command passed.

## Remaining review and limits

- A Biology teacher/subject expert must review the knowledge map, causal keys, feedback, model equations and Vietnamese terminology against an actual assigned source.
- The tests establish deterministic code behavior, not biological validity or learning efficacy.
- No unassisted learner study, accessibility audit by assistive-technology users, trusted attempt verification or authenticated publication was performed.
- GameHub ephemeral iframe launch passed. The persistent hub command and other environment-specific CLI checks were not re-run as part of this change.
- Phase 0 remains open; D-007 remains Open, D-008 Proposed and D-009 Deferred. This implementation does not resolve those decisions.
