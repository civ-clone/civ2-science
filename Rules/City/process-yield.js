"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const core_pending_effect_1 = require("@civ-clone/core-pending-effect");
const PlayerGovernmentRegistry_1 = require("@civ-clone/core-government/PlayerGovernmentRegistry");
const PlayerResearchRegistry_1 = require("@civ-clone/core-science/PlayerResearchRegistry");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const Anarchy_1 = require("@civ-clone/base-government-anarchy/Anarchy");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const ProcessYield_1 = require("@civ-clone/core-city/Rules/ProcessYield");
const Yields_1 = require("../../Yields");
const governedBy_1 = require("@civ-clone/base-government-change/lib/governedBy");
const researchMultiplier_1 = require("../../lib/researchMultiplier");
const philosophy_1 = require("../../lib/philosophy");
const getRules = (playerResearchRegistry = PlayerResearchRegistry_1.instance, ruleRegistry = RuleRegistry_1.instance, playerGovernmentRegistry = PlayerGovernmentRegistry_1.instance, pendingEffectRegistry = core_pending_effect_1.instance) => [
    new ProcessYield_1.default('civ2-science:city/process-yield/add-research', new Criterion_1.default((cityYield) => cityYield instanceof Yields_1.Research), 
    // A city in disorder still does its research: `city_add_science` asks only about Anarchy.
    // Under Anarchy no research is added (OpenCiv2 `src/auto/city.cpp` `city_add_science`, richardpenman/civ2@49f26ec).
    new Criterion_1.default((cityYield, city) => !(0, governedBy_1.default)(city.player(), [Anarchy_1.default], playerGovernmentRegistry)), 
    // Multiplied as the `ResearchMultiplier` rules say (`city_add_science`, `city.cpp:4297`), then given to the player,
    //  who may be owed Philosophy's advance (`civ_add_research_points`, `civ.cpp:6349`).
    new Effect_1.default((cityYield, city) => {
        const playerResearch = playerResearchRegistry.getByPlayer(city.player()), research = cityYield.clone(), points = cityYield.value();
        research.add(points * ((0, researchMultiplier_1.default)(ruleRegistry, playerResearch) - 1), 'ResearchMultiplier');
        playerResearch.add(research);
        if (points > 0) {
            (0, philosophy_1.spendFreeAdvance)(playerResearch, pendingEffectRegistry);
        }
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=process-yield.js.map