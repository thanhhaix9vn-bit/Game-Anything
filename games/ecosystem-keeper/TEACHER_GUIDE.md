# Ecosystem Keeper — teacher and subject review guide

## Learning experience

G2 revision 2 is a self-guided Home Learning investigation, not a quiz or field-planning tool. Learners build a directed food web, select evidence and arrange causal chains, plan up to two interventions within a credit budget, predict five trends and lock that prediction before a deterministic season simulation. A later case adds two independent causal paths. Failed diagnosis and missed goals remain in the run; hints reveal progressively more information.

The three fictional reserve cases progress from drought and resource limitation, to competition for shared plants, to habitat fragmentation plus detritus and nutrient cycling. The model resets to each case's starting conditions. It is a set of connected case studies, not one continuous real ecosystem.

## Provisional knowledge map

| ID | General concept | Evidence/decision in G2 | Source and location | Status |
| --- | --- | --- | --- | --- |
| ECO-K01 | Feeding relationships connect populations; population changes can affect interacting populations. | Construct feeding links; interpret a delayed predator response in the model. | OpenStax Biology 2e, [45.6 Community Ecology](https://openstax.org/books/biology-2e/pages/45-6-community-ecology), predator-prey interactions. | Provisional; model is not species-specific. |
| ECO-K02 | Resources limit population growth; carrying capacity depends on conditions. | Diagnose shared plant limitation and compare grazer pressure. | OpenStax Biology 2e, [45.3 Environmental Limits to Population Growth](https://openstax.org/books/biology-2e/pages/45-3-environmental-limits-to-population-growth), carrying capacity/logistic growth. | Provisional. |
| ECO-K03 | Energy transfer between trophic levels is inefficient and energy flow is directional. | Build directional feeding links; qualitative only, no energy budget or universal 10% rule. | National Geographic Society, [Energy Flow and the 10% Rule](https://education.nationalgeographic.org/resource/energy-flow-and-10-percent-rule/), trophic transfer. | Provisional; game does not calculate trophic efficiency. |
| ECO-K04 | Decomposers process organic matter and participate in nutrient cycling; energy and matter behave differently. | Trace leaf litter → fungi → soil → plants; reason about delayed nutrient effects. | OpenStax Biology 2e, [46.1 Ecology of Ecosystems](https://openstax.org/books/biology-2e/pages/46-1-ecology-of-ecosystems), detrital webs/decomposers. | Provisional; rates are fictional. |
| ECO-K05 | Water and nutrients can limit production and population growth. | Diagnose drought/resource limitation and compare interventions. | OpenStax Biology 2e, [46.3 Biogeochemical Cycles](https://openstax.org/books/biology-2e/pages/46-3-biogeochemical-cycles), water/nutrient cycles and impacts. | Provisional; thresholds are fictional. |
| ECO-K06 | Habitat loss can affect biodiversity. The road-fragmentation and movement chain is explicitly a design inference. | Compare a corridor path with the independent nutrient path. | OpenStax Biology 2e, [47.3 Threats to Biodiversity](https://openstax.org/books/biology-2e/pages/47-3-threats-to-biodiversity), habitat loss; game-specific corridor outcomes are not established by this citation. | Provisional; connectivity is an abstract meter. |

No Vietnamese Biology textbook, supplied lesson, page citation or verified local curriculum map is present. Public-source citations do not establish Vietnamese curriculum alignment. Teacher/subject-expert review is required before educational publication.

## Model assumptions and boundaries

`game/rules.js` is authoritative for the playable model. Water falls by 12/6/2 for dry/low/steady forecasts. Plant regrowth uses water and nutrient factors, then grazing pressure. Grazer births use a resource ratio; competition loss is a simplified pressure threshold; predation depends on a simplified connectivity factor. Predator births/losses respond with a one-turn lag. Decomposition consumes detritus and contributes a fraction to nutrients; decomposer abundance changes using litter and water conditions. Habitat/connectivity and intervention effects are bounded 0–100 fictional values. These equations and scenario values are reproducible but are not empirical estimates, forecasts or conservation prescriptions.

The model omits species differences, age structure, migration, disease, climate data, spatial movement, uncertainty, food-web energy quantities and measured nutrient pools. Succession is intentionally not modeled. G2 uses three case studies with resets, not a validated ecosystem simulator. Interventions have game costs and trade-offs chosen for play balance; they must not be taught as universal conservation advice.

## Review before publication

1. Compare all six claims, vocabulary and challenge evidence with the actual assigned Biology source and learner level.
2. Review the distinction among source-supported concept, fictional observation and model assumption.
3. Review all expected food-web links and causal-chain grading; exact chains are game answer keys and may simplify real ecological relationships.
4. Review intervention trade-offs, equations, targets and feedback for misleading cause/effect claims.
5. Check Vietnamese and English learning content independently. UI, learning content and feedback language are separately selectable.
6. Do not treat a score, prediction match or completed goal as mastery.

## Data and trust

New revision 2 attempts use the `ga.ecosystem-keeper.home.v2:` local storage namespace. Revision 1 records remain under their original v1 namespace and are not migrated or rewritten. Events are appended with sequential local IDs, and finished results state `unverified-local-claim` / `mastery: not-assessed`. A learner or browser extension can alter browser storage; there is no server verification, account, authenticated review/publication, package digest check or cross-device sync. No learning state is sent to an external service.
