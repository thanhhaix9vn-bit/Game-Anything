# Ecosystem Keeper — teacher and subject review guide

## What learners do

Learners observe five visible reserve variables, choose up to two interventions in each season, advance time and inspect the before/after explanation. They can replay with a new seed. This is a strategic ecosystem simulation, not a quiz and not a real conservation-planning tool.

## Provisional learning map

| ID | General concept represented | Game use | Source and location | Status |
| --- | --- | --- | --- | --- |
| ECO-K01 | Interacting populations can affect one another through feeding relationships. | Herbivore food, predation and delayed predator response change populations across seasons. | OpenStax Biology 2e (2018), [45.6 Community Ecology](https://openstax.org/books/biology-2e/pages/45-6-community-ecology), predator–prey interactions; repository antecedent `games/ecology/design/knowledge.json#K1`. | Provisional; teacher/subject-expert review pending. |
| ECO-K02 | Environmental resources limit population growth; carrying capacity depends on conditions. | Vegetation and water constrain regrowth and herbivore population change; grazing pressure affects habitat. | OpenStax Biology 2e (2018), [45.3 Environmental Limits to Population Growth](https://openstax.org/books/biology-2e/pages/45-3-environmental-limits-to-population-growth), carrying capacity and logistic growth; repository antecedent `games/ecology/design/knowledge.json#K3`. | Provisional; teacher/subject-expert review pending. |
| ECO-K03 | Energy transfer between trophic levels is inefficient, leaving less available at higher levels. | Predator change is smaller and delayed in the simplified model. The game does not teach a fixed percentage as universal. | National Geographic Society, [Energy Flow and the 10% Rule](https://education.nationalgeographic.org/resource/energy-flow-and-10-percent-rule/), trophic energy transfer; repository antecedent `games/ecology/design/knowledge.json#K2`. | Provisional; teacher/subject-expert review pending. |

These are general concepts from public references already recorded in the repository. There is no Vietnamese Biology textbook, teacher-provided lesson, verified local curriculum mapping or page reference in this package. Do not label the game as aligned to a particular grade, textbook or official standard until a subject expert maps and approves it.

## Model boundaries

The reserve is fictional. It compresses vegetation, water and habitat into 0–100 meters and uses abstract herbivore/predator counts. One season is a game turn. The visible forecast is deterministic from the run seed. Simplified rules currently use:

- Water loss of 12 / 6 / 2 for dry / low / steady forecast.
- Plant regrowth of 3 / 7 / 12 based on current water, less `ceil(herbivores / 8)` grazing pressure.
- Herbivore births based on resource ratio, predation at `floor(predators × 0.42)`, and starvation loss below vegetation thresholds.
- Predator response based on the previous season's herbivore/vegetation state, changing by one at most on alternating turns.
- Habitat loss under a high herbivore-to-vegetation pressure ratio and very low water; habitat can recover under low pressure.
- Actions modify one or more meters immediately and spend one of two seasonal action points. Their magnitude and mission thresholds are game balance choices.

These equations are simulation assumptions, not population ecology forecasts, field measurements or prescriptions. They omit species differences, age structure, seasonal reproduction, disease, migration, multiple food-web links, spatial distribution, measurement uncertainty and real climate data. The 0–100 meters are not physical units. The “connect habitats” action is abstractly represented as a habitat-condition change; it does not model actual corridors or movement.

## Review checklist before educational publication

1. Confirm the concepts, terminology, source locations and intended learner level against the actual assigned Biology material.
2. Review each rule and action for ecological misconceptions, especially the delayed predator response, water/vegetation changes and population thresholds.
3. Decide whether the chosen abstract organism groups and intervention framing are appropriate; revise source mapping and feedback where needed.
4. Check each learning objective against observable learner decisions, not just the final score.
5. Review Vietnamese and English content separately. Interface and feedback language are independent from the learning-content language.
6. Do not interpret local score or completed goals as mastery. This local build has no authenticated teacher assessment or server verification.

## Data and trust

Finished attempts keep a local action/event sequence, snapshots, game/content revisions and a claimed result in browser storage. A learner or browser extension can edit that storage. The game does not implement identity, publication, package-digest verification, authenticated review, cross-device history or mastery assessment. No student account is requested, and the package sends no learning state to an external service.
