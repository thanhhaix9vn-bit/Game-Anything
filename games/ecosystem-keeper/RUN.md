# Ecosystem Keeper — run locally

From the repository root, run `node harness/cli/ga.mjs hub --root .` and open the local address. Choose **Người gìn giữ hệ sinh thái**. A direct local static-server preview can open `games/ecosystem-keeper/game/index.html`.

## Checks

```powershell
node --test games/ecosystem-keeper/tests/rules.test.mjs
node games/ecosystem-keeper/tests/browser.mjs
node harness/cli/ga.mjs verify games/ecosystem-keeper --only packageSafety
```

The browser automation uses installed Chrome via the repository Playwright package. It exercises the food-web builder, causal diagnosis, intervention planning, locked prediction, deterministic season advance, resume, independent language selection, mobile layout and GameHub launch. It writes screenshots under `evidence/`.

Progress and attempt history are local to a browser/device. Revision 2 uses its own v2 namespace; revision 1 records remain untouched under v1. Local results are editable client claims, not verified achievements or mastery.
