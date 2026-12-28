"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.researchMultiplier = void 0;
const ResearchMultiplier_1 = require("../Rules/Research/ResearchMultiplier");
/**
 * What the research of `playerResearch`'s cities is multiplied by towards `AdvanceType` (the advance being researched, by
 *  default): the product of the game's `ResearchMultiplier` rules, 1 with none in force.
 */
const researchMultiplier = (ruleRegistry, playerResearch, AdvanceType = playerResearch.researching()) => ruleRegistry
    .process(ResearchMultiplier_1.default, playerResearch, AdvanceType)
    .reduce((total, multiplier) => total * multiplier, 1);
exports.researchMultiplier = researchMultiplier;
exports.default = exports.researchMultiplier;
//# sourceMappingURL=researchMultiplier.js.map