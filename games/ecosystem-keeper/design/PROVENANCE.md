# Ecosystem Keeper — source and design provenance

This package was authored as a new game. It does not copy the original Ecology game's artwork or its interaction/gameplay implementation. The original `games/ecology/design/knowledge.json` is used only as a repository pointer to general public references and to document prior K1/K2/K3 concepts. The G2 vector landscape is generated from original inline SVG and CSS using state values.

## Educational sources

- OpenStax Biology 2e (2018), [45.6 Community Ecology](https://openstax.org/books/biology-2e/pages/45-6-community-ecology), predator–prey interaction and cycles. Repository antecedent: `games/ecology/design/knowledge.json#K1`.
- OpenStax Biology 2e (2018), [45.3 Environmental Limits to Population Growth](https://openstax.org/books/biology-2e/pages/45-3-environmental-limits-to-population-growth), carrying capacity and logistic growth. Repository antecedent: `games/ecology/design/knowledge.json#K3`.
- National Geographic Society, [Energy Flow and the 10% Rule](https://education.nationalgeographic.org/resource/energy-flow-and-10-percent-rule/), trophic energy transfer. Repository antecedent: `games/ecology/design/knowledge.json#K2`.

These public references are not Vietnamese textbook evidence. No source passage or claim from the G1 Unit 6 materials is used. All three knowledge mappings are marked provisional pending Biology teacher/subject-expert review.

## Simulation and narrative

`games/ecosystem-keeper/game/rules.js` is the source of truth for simplified simulation behavior. `design/knowledge.json` separates source-linked general concepts from simulation assumptions. Reserve 04, season forecasts, action costs, mission labels and thresholds are fictional design elements. None should be presented as field data or an official recommendation.

## Art and dependencies

The landscape and dynamic plants/animals/water are inline SVG generated in `game/main.js`; UI icon marks are CSS/text symbols. No external asset service, image, font fetch, paid service or new dependency is used by the game. Browser automation uses the Playwright dependency already declared by the repository.
