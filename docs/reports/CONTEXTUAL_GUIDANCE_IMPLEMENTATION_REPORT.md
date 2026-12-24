# Contextual in-game guidance — implementation report

## Result

G1 H1 no longer renders a separate guidance panel above the gameplay. It uses
a reusable coachmark that follows the current real control: scene marker,
evidence card, source acknowledgement, finding, evidence link, submit control
and feedback action. Game rules and answer evaluation remain in their existing
modules. The guide does not disable legal game actions.

## Design and state

- `games/heritage-dossier/game/contextual-guide.js` owns presentation: an
  accessible non-modal callout, viewport placement, focus, additional hints,
  idle hint prompt, Escape dismissal and skip/dismiss controls. A consumer can
  supply step configuration, locale, labels and a placement callback.
- `games/heritage-dossier/game/first-guide.js` owns G1-specific copy, target
  selectors, step order and transition conditions. Vietnamese and English
  guidance are separate from English learning content. The H1 state advances
  only after the corresponding game action or source-read acknowledgement.
  Every required slot must be linked before submission guidance appears.
- `games/heritage-dossier/game/main.js` highlights the configured target and
  attaches the presentation component. Wrong submissions use the game's own
  feedback and route guidance toward revision. A supported H1 finding is the
  only route that records guide completion.
- Pause, skip and completion are tutorial UI state in per-tab session storage,
  separate from append-only attempt events and scoring. An absent guide record
  means not started. Skipping does not complete the tutorial. The top Guidance
  control resumes an active, paused or skipped H1 guide.
- Desktop placement uses a safe top region and a side opposite the feedback
  action where useful. On narrow touch viewports the callout sits at the bottom
  while the target is centered. It is non-modal; its controls remain keyboard
  focusable. Reduced-motion preferences are respected.

The retained overview dialog is supplemental help for states outside an active
H1 guide. It is not the step-by-step tutorial.

## Validation

| Command | Result |
|---|---|
| `node --test games/heritage-dossier/tests/rules.test.mjs games/heritage-dossier/tests/first-guide.test.mjs games/heritage-dossier/tests/contextual-guide.test.mjs games/heritage-dossier/tests/ui-locale.test.mjs` | 22/22 PASS, 0 failed |
| `$env:G1_SCREENSHOTS='1'; node games/heritage-dossier/tests/browser.mjs` | PASS: GameHub H1 correct/wrong submission, source evidence, correction and first-pass score; pause/skip/reopen/reload/resume; idle hint; keyboard activation and Escape dismiss; immutable attempt log separation; legacy history; touch layout |
| `git diff --check` | PASS |

The browser test emitted two existing GameHub listing skips: `os-clinic` has no
`qa/verification.json`, and `ai-under-the-hood` has no staged standalone
checkout. Neither is part of G1. Browser automation used installed Chrome via
Playwright; no student testing was performed.

## Screenshots

- [Desktop H1 contextual guidance](../../games/heritage-dossier/evidence/guide-scene.png)
- [Source card and reading step](../../games/heritage-dossier/evidence/guide-source.png)
- [Feedback step](../../games/heritage-dossier/evidence/guide-feedback.png)
- [Mobile touch layout](../../games/heritage-dossier/evidence/guide-mobile.png)

## Limits

Tutorial state is session storage for the current tab. It can be cleared by the
browser and does not synchronize across tabs or devices. The guide demonstrates
a reusable presentation/configuration pattern, not a general Game-Anything
framework integration. Teacher-authenticated review, publication and learner
mastery verification remain outside this increment. Mobile and keyboard checks
are automated browser checks, not assistive-technology or human usability
studies.
