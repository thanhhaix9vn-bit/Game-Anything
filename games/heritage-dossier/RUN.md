# Heritage Dossier — home investigation

From the repository root, run `node gamehub/serve.mjs`, open the localhost URL
and choose **Heritage Dossier**. No account or teacher confirmation is required
to play.

The four field missions use different actions:

1. **H1 · Two kinds of value:** search illustrated locations, collect clues,
   classify a fictional mixed site and connect the general rule.
2. **H2 · A file on folk singing:** collect and compare the specific singing
   clue with a broader Unit 6 example, then support the cultural finding.
3. **H3 · Two ways to involve young people:** build separate online-promotion
   and student-group lanes with source cards.
4. **H4 · The arts practice proposal:** arrange two proposal parts, choose a
   folk-club approach and connect supporting evidence.

The settings, mission structure and proposal steps are design inferences. Source
cards are paraphrases from the project knowledge map and show their source ID,
section and printed/PDF page. Teacher verification remains pending; no claim is
made that this build has been directly validated against the textbook.

**Guidance** is contextual in H1. It follows discovery, collection, finding,
connection, testing and feedback actions. Hide pauses it, Skip records a skipped
state, and the header control reopens it. The guide state is separate from the
attempt event log. Interface locale defaults to Vietnamese and can switch to
English. The feedback selector can follow the interface or choose Vietnamese or
English separately. Source content stays in English.

Attempts use content revision `u6-g1-r2` and rules version `2`. Actions append
to a local event log and reconstruct runtime state on resume. Leaving a mission
does not abandon it. Attempts from `u6-g1-r1` remain untouched and are shown as
read-only history; they are not replayed under the new rules. Browser storage
can be edited or cleared. Results remain client-reported (`claimed`) and do not
establish mastery. There is no authenticated publication or cross-device sync.

Run checks from the repository root:

```text
node --test games/heritage-dossier/tests/rules.test.mjs games/heritage-dossier/tests/first-guide.test.mjs games/heritage-dossier/tests/contextual-guide.test.mjs games/heritage-dossier/tests/ui-locale.test.mjs
node games/heritage-dossier/tests/browser.mjs
$env:G1_SCREENSHOTS='1'; node games/heritage-dossier/tests/browser.mjs
```

The browser test uses installed Chrome through Playwright and GameHub. Screenshot
outputs are written to `docs/reports/assets/g1-redesign/` only for the command
with `G1_SCREENSHOTS=1`.
