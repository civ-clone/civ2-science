"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResearchMultiplier = void 0;
const Rule_1 = require("@civ-clone/core-rule/Rule");
/**
 * What each city's research is multiplied by as it goes to its player's, given the player's research and the advance it
 *  goes towards (`null` while they research nothing). Every rule that applies counts: `lib/researchMultiplier` asks the
 *  game's rules for them all, 1 with none.
 */
class ResearchMultiplier extends Rule_1.default {
}
exports.ResearchMultiplier = ResearchMultiplier;
exports.default = ResearchMultiplier;
//# sourceMappingURL=ResearchMultiplier.js.map