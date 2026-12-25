# Ecosystem Keeper — run locally

## Play from the repository

From the repository root, launch the local GameHub:

```powershell
node harness/cli/ga.mjs hub --root .
```

Open the local address printed by the server and choose **Người gìn giữ hệ sinh thái**. If the local GameHub server command differs in your checkout, the game is also a static browser package: serve the repository root with any local HTTP server and open `games/ecosystem-keeper/game/index.html`.

For a direct package preview using the included CLI:

```powershell
node harness/cli/ga.mjs serve games/ecosystem-keeper
```

## Tests

```powershell
node --test games/ecosystem-keeper/tests/rules.test.mjs
node games/ecosystem-keeper/tests/browser.mjs
node harness/cli/ga.mjs verify games/ecosystem-keeper --profile portfolio --level basic
```

The browser test uses the repository's Playwright package and launches installed Chrome. It writes real desktop and mobile captures to `evidence/`.

## Local progress

Active progress, language preferences and finished attempt records are stored in this browser's `localStorage`. They do not sync between devices. Browser storage can be edited or cleared by the device owner; records and scores are unverified client claims, not trusted achievements.
