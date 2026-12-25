# G2 — Ecosystem Keeper implementation report

## Delivery and status

G2 is a separate browser game package at `games/ecosystem-keeper/`, with an original 2D reserve scene, a deterministic eight-season ecosystem model, four interventions, three ordered goals, local pause/resume and replay, independent interface/content/feedback language controls, source mapping, tests and teacher review notes. `gamehub/catalog.config.json` now selects `ecosystem-keeper` as a local first-party launch package.

The package is technically playable and its browser test passes in installed Chrome. The browser test launches the actual G2 package inside the existing GameHub player using the Hub service's ephemeral-origin mode. The default `ga hub --root .` persistent-preview command remains blocked in this Windows execution context: the existing Game-Anything preview-origin code hit `EPERM` while trying to create a temporary hard link. The harness's own portfolio/basic player gate reported `NOT_RUN` because its configured Playwright Chromium headless-shell binary is not installed. Thus package-to-GameHub runtime launch is verified through the service, while the persistent local CLI route and harness browser gate remain environment limitations.

Educational content is **provisional**. The repository contains no assigned Vietnamese Biology textbook or teacher-provided Biology lesson for G2. Three general concepts are linked to public sources previously recorded in the original Ecology game. A Biology teacher/subject expert must validate concept wording, level, mapping and the simulation before this can be presented as textbook-aligned content.

## What the learner does

1. Starts in a short field-journal introduction and enters the active reserve immediately.
2. Observes vegetation, herbivore and predator counts, water, habitat, the visible next-season water outlook and the current mission goals.
3. Uses at most two different interventions during a season: restore plants, protect water, connect habitat, or reduce grazing pressure. Each has a visible effect and at least one trade-off or opportunity cost.
4. Advances time to apply the disclosed model. The landscape, meters and season log update; a cause-and-effect note reports forecast, regrowth, grazing, births, predation, starvation and state changes.
5. Adapts a strategy over eight seasons. Goals unlock in order and evaluate reserve conditions rather than correct quiz answers.
6. Pauses and resumes locally, finishes with a claimed three-goal result, sees a compact summary of earlier completed expeditions and can start a fresh replay with a different recorded seed.

The model does not choose one universally correct conservation plan. For example, water/restoration strategies can protect food resources, while reducing herbivores trades population size for lower grazing pressure. Outcomes follow visible deterministic rules and per-attempt seed forecasts, not hidden random events.

## Simulation and content architecture

| Concern | Implementation |
| --- | --- |
| State transition | `games/ecosystem-keeper/game/rules.js` exports pure `createState`, `applyAction`, `advanceSeason`, `canAct`, `forecastFor` and `claimedResult`; it has no DOM dependency. Inputs are cloned so a transition does not mutate the prior state. |
| Content | `games/ecosystem-keeper/design/knowledge.json` declares objectives, stable `ECO-K01`–`ECO-K03` IDs, source identities/locations, provisional mapping status and separately named `SIM-01`–`SIM-04` model assumptions. |
| UI/presentation | `games/ecosystem-keeper/game/index.html`, `main.js`, `style.css` and `i18n.js` provide the journal, generated SVG scene, meter and goal displays, local controls, action feedback and separate language settings. Original SVG GameHub key art has authored SVG sources and rendered PNG variants in `store/`. |
| Versioning | `ga.json` version `0.1.0`; rules version `0.1.0`; content revision `g2-r1-provisional`. A new version is required for changed rules/content; there is no service that migrates old claims. |
| Attempt records | `main.js` stores immutable metadata, one-time numbered event keys and a final result key separately. An active state snapshot and language preferences may be updated to resume play. Events carry an event ID and sequence. Action events include their knowledge IDs and state; season events include the three IDs, report and resulting state. |
| Trust boundary | The final result is `claimed-client-result`, `verification` is `unverified-local-claim`, and `mastery` is `not-assessed`. Any learner can inspect or edit browser storage. These records are not authenticated, signed, server verified or tamper resistant. |

## Learning objectives and evidence links

| ID | Objective | Used in play | Knowledge mapping |
| --- | --- | --- | --- |
| ECO-01 | Explain how a change in one population can affect another population in a food web. | Observe predator/herbivore changes following food and predation shifts; decide whether to protect habitat or lower grazing pressure. | ECO-K01 and ECO-K03; OpenStax 45.6 and National Geographic energy-flow reference; provisional. |
| ECO-02 | Use resource availability and habitat condition to predict population pressure over time. | Compare vegetation/water to population and habitat meters; spend limited seasonal actions before advancing. | ECO-K02; OpenStax 45.3; provisional. |
| ECO-03 | Compare ecosystem state across seasons and revise an intervention using observed evidence. | Inspect turn-by-turn before/after field notes and adjust a later season's plan. | Design objective; no direct textbook learning-outcome citation is available in this repository. |

Sources and detailed scope are in `games/ecosystem-keeper/TEACHER_GUIDE.md`, `design/knowledge.json` and `design/PROVENANCE.md`. The game does not make claims about a specific curriculum code, grade, Vietnamese textbook page or official conservation policy.

## Simulation rules and limits

The model uses 0–100 vegetation, water and habitat meters and abstract animal counts. A forecast is derived deterministically from the run ID and is shown before the turn. Water falls by 12/6/2 on dry/low/steady turns. Regrowth is based on water and is offset by `ceil(herbivores/8)` grazing. Herbivore births respond to a combined resource ratio; losses use simplified predation and vegetation-threshold starvation. Predator count changes by at most one on alternating turns based on the previous turn's herbivore/vegetation state. Habitat is reduced by high grazing-pressure ratio or very low water and can recover under lower pressure.

These are fictional balance parameters. The model is not a quantitative ecological forecast. It omits species-specific biology, age structure, migration, disease, multiple feeding links, space, real weather and uncertainty. Action magnitudes, thresholds and the abstract habitat corridor do not prescribe real-world management. The teacher guide lists the equations and review checklist.

## Repository research and reuse

- `games/ecology/design/knowledge.json` records public references for predator–prey dynamics, trophic energy transfer and carrying capacity. `games/ecology/game/rules.js` has a pure seasonal transition, explicit actions, a visible deterministic weather sequence and event/history records. G2 follows the separation and observable-state principles but has its own smaller rules, values, visuals and feedback; no Ecology game files or artwork were changed or copied.
- `games/weather/game/rules.js` and `main.js` connect staged decisions to visible explanations after outcomes. G2 uses a shorter season advance and consequence report instead of reusing Weather's timeline/forecast gameplay.
- `games/circuits/game/rules.js` and `main.js` map direct player actions to state changes and rule events. G2 keeps its actions in a management desk rather than using the Circuits spatial wiring puzzle.
- `games/garden/game/garden.js` supports experimentation and restartable puzzle states; `garden/game/core.js` shows how a scene and rule loop can stay separate. G2 implements a 2D inline SVG ecology scene without importing Garden/Three.js or assets.
- `games/brushwalk/game/` uses a world split across environment, navigation and presentation modules. G2 uses a distinct generated reserve landscape and does not copy Brushwalk art.
- `games/heritage-dossier/game/rules.js`, `main.js` and `ga-kernel.js` distinguish claimed results from mastery and preserve event history under recorded revisions. G2 adopts that trust language and revision specificity but remains a self-contained local implementation. Its storage is append-only at metadata/event/final key level through its UI; an owner of browser storage can still rewrite it.
- GameHub package discovery reads `games/<id>/ga.json` and `gamehub/catalog.config.json`; this task only adds the id to the existing `firstParty` selection. No Game-Anything core, runtime, template or original game was changed.

G2 is meaningfully different from G1: G1 is a source-clue investigation with submitted evidence; G2 is an open-ended state management simulation with delayed system effects and replay. Both preserve source/revision context and say that local client results are claims. The reserve scene and catalogue covers are original SVG art; no external image/font service or new dependency is used.

## Test results

| Exact command | Result |
| --- | --- |
| `node --test games/ecosystem-keeper/tests/rules.test.mjs` | PASS, 10 tests. Covers state immutability, valid/invalid and repeated actions, resource changes, deterministic forecast/replay, cause report data, recovery from low resources, ordered goals/completion, distinct strategy outcomes, source IDs/provenance, no mastery conversion and package/GameHub catalog entry. |
| `node games/ecosystem-keeper/tests/browser.mjs` | PASS. Desktop and mobile Playwright with installed Chrome; first interaction, keyboard activation, independent language changes, reduced-motion preference, dynamic scene, season advance and feedback, pause/reload/resume, eight-season finish, event sequence, separate historical keys, replay comparison and mobile overflow. It starts the existing GameHub through `serveHub(..., { persistOrigins: false })`, opens the localized G2 player and starts a game inside its iframe. There are 0 console/page errors. Writes the three screenshots in `games/ecosystem-keeper/evidence/`. |
| `node harness/cli/ga.mjs verify games/ecosystem-keeper --only packageSafety` | PASS; package inventory and entry checked. |
| `node harness/cli/ga.mjs verify games/ecosystem-keeper --profile portfolio --level basic --quick` | `NOT_RUN`, not a product failure: Playwright could not start its configured `chromium_headless_shell-1255` binary; message recommends installing Chromium. Installing dependencies/browsers was outside this task. |
| `node harness/cli/ga.mjs verify games/ecosystem-keeper --only i18n` | `NOT_RUN` for the same missing configured Chromium headless-shell binary. The separate Chrome-based browser test did exercise independent UI/content/feedback language changes. |
| `node harness/cli/ga.mjs verify games/ecosystem-keeper --only basic,i18n,ux,pack` | CLI rejected unsupported suite names `basic` and `pack`; the corrected portfolio/basic command above was then attempted and reported `NOT_RUN`. |
| `node harness/cli/ga.mjs hub --root .` | The default persistent local GameHub command is blocked by `EPERM` creating a preview-origin hard link in `harness/cli/lib/preview-origin.mjs`. A retry encountered a saved preview port; a workspace-local `XDG_STATE_HOME` retry again returned Windows `EPERM`. The browser test instead used the same GameHub service with ephemeral origins and verified that the G2 card is playable and the game starts in its iframe. |

## Screenshots

![Desktop gameplay after a season advances](../../games/ecosystem-keeper/evidence/desktop-season-change.png)

![Mobile gameplay after a season advances](../../games/ecosystem-keeper/evidence/mobile-season-change.png)

The captures show an actual simulated turn with updated meters, mission progress and cause feedback. `desktop-before-season.png` also records the action state before time advances.

## Remaining work and approval boundary

1. Run the GameHub local smoke test in a Windows environment that permits the preview-origin hard-link operation, and verify the new catalog card launches the game.
2. Run the harness `player` gate after its expected Playwright Chromium browser is available.
3. Obtain an actual Biology source and teacher/subject-expert review before changing provisional mappings to validated content.
4. Observe unassisted learners and adjust thresholds/feedback after review. No result from this package proves mastery.
5. Authentication, trusted server verification, publication/revocation, cross-device sync, privacy account flows and campaign integration are intentionally absent; D-007/D-008 are unchanged.
