# G2 content and model provenance

This package is an original game. Its landscape and interactions are generated locally; it does not copy G1 or `games/ecology/` gameplay/art. The knowledge map uses general public references and keeps stable IDs ECO-K01–ECO-K06. There is no Vietnamese textbook or local curriculum evidence in this repository, so every mapping remains provisional.

## Public Biology references

- OpenStax Biology 2e (2018), [45.6 Community Ecology](https://openstax.org/books/biology-2e/pages/45-6-community-ecology), predator-prey interactions and population relationships (ECO-K01).
- OpenStax Biology 2e (2018), [45.3 Environmental Limits to Population Growth](https://openstax.org/books/biology-2e/pages/45-3-environmental-limits-to-population-growth), resource limitation and carrying capacity (ECO-K02).
- National Geographic Society, [Energy Flow and the 10% Rule](https://education.nationalgeographic.org/resource/energy-flow-and-10-percent-rule/), directional trophic energy transfer (ECO-K03). G2 does not represent the 10% rule as universal or calculate energy quantities.
- OpenStax Biology 2e (2018), [46.1 Ecology of Ecosystems](https://openstax.org/books/biology-2e/pages/46-1-ecology-of-ecosystems), food/detrital webs and decomposers (ECO-K04).
- OpenStax Biology 2e (2018), [46.3 Biogeochemical Cycles](https://openstax.org/books/biology-2e/pages/46-3-biogeochemical-cycles), water/nutrient cycles and impacts (ECO-K05).
- OpenStax Biology 2e (2018), [47.3 Threats to Biodiversity](https://openstax.org/books/biology-2e/pages/47-3-threats-to-biodiversity), habitat loss and biodiversity (ECO-K06). The road, corridor and movement causal chain is an explicitly provisional design inference; the source does not validate the model outcome.

## Fiction and simulation assumptions

Reserve 04, organisms, observations, weather records, evidence cards and scenario events are fictional. `game/rules.js` is authoritative for rules; its bounded 0–100 meters, seasonal forecasts, growth thresholds, predation, decomposition, action effects, budgets and goals are simplified gameplay parameters, not field measurements or scientific predictions. The scenarios restart from separate baselines. Succession and spatial movement are not simulated. Teacher review must confirm the challenge evidence and exact-chain grading before release.

## Assets and services

The game uses local HTML/CSS/JavaScript and text symbols. No external asset, API, paid service or new dependency is used. Playwright browser tests rely on the repository's existing dependency and installed Chrome.
