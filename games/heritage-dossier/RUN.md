# Heritage Dossier

From the repository root run `node gamehub/serve.mjs`, open the printed localhost URL,
and select **Heritage Dossier** in GameHub. No account or external service is required.
For direct play, serve `games/heritage-dossier` with a local static server and open
`game/index.html`. Use localhost for browser cryptography and local confirmation.

Choose **Start guided play · Chơi có hướng dẫn** for a preview with guidance
inside the real H1 task. Select **Begin investigation**, inspect a scene marker,
open a source card, read its location, choose a finding and link evidence.
The guide highlights the next controls. Use **Pause guide** or **Skip guide**
to play freely. **How to play** opens help at any time. Closing help does not
complete the guide. Resume it from H1 while it is still applicable.

**Classroom play** becomes available after local teacher confirmation in
**Teacher desk**. It also starts with the H1 guide. Use the link buttons on any
device or drag inspected cards on desktop. Hints are available in each dossier.
Revise after feedback until the file is supported.
The first submission sets the score; later corrections do not change it.

**Classroom play** requires local teacher self-confirmation for the current content
fingerprint. See the [teacher guide](TEACHER_GUIDE.md). This is a browser-local
convenience, not authenticated approval. Direct textbook verification remains pending.

The final report is copyable. Anonymous local action history supports resume on the
same browser and origin. If storage is blocked, new actions remain in memory only.
Restart ends the unfinished attempt; a new attempt has a new record. Browser storage
can be altered or cleared. Results are client-reported and do not establish mastery.

## Tests

```text
node --test games/heritage-dossier/tests/rules.test.mjs games/heritage-dossier/tests/first-guide.test.mjs
node games/heritage-dossier/tests/browser.mjs
```

The browser test uses the existing Playwright dependency and installed Chrome.
Set `G1_SCREENSHOTS=1` to refresh first-player screenshots in `evidence/`. On PowerShell use
`$env:G1_SCREENSHOTS='1'; node games/heritage-dossier/tests/browser.mjs`.

Guide status is a session preference stored separately from attempt history.
Reload and resume on the same tab to retain it. If the preference is unavailable
in another tab, the guide is paused until resumed. Completion requires finishing
the guided H1 feedback step. Skipping or closing help never awards completion.
