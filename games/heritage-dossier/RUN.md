# Heritage Dossier

From the repository root run `node gamehub/serve.mjs`, open the printed localhost URL,
and select **Heritage Dossier** in GameHub. No account or external service is required.
For direct play, serve `games/heritage-dossier` with a local static server and open
`game/index.html`. Use localhost for browser cryptography and local confirmation.

Choose **Teacher preview · Xem thử** to play immediately. First-time players see a
short interactive practice. **How to play** reopens it at any time. Select a scene
marker or evidence card, read its source location, choose a finding and link inspected
cards to the board. Drag cards on desktop or use the link buttons on any device.
Hints are available in each dossier. Revise after feedback until the file is supported.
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
node --test games/heritage-dossier/tests/rules.test.mjs
node games/heritage-dossier/tests/browser.mjs
```

The browser test uses the existing Playwright dependency and installed Chrome.
Set `G1_SCREENSHOTS=1` to refresh screenshots in `evidence/`. On PowerShell use
`$env:G1_SCREENSHOTS='1'; node games/heritage-dossier/tests/browser.mjs`.
