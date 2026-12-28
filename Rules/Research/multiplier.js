"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.discovered = void 0;
const ClientRegistry_1 = require("@civ-clone/core-client/ClientRegistry");
const GameDifficultyRegistry_1 = require("@civ-clone/core-difficulty/GameDifficultyRegistry");
const PlayerResearchRegistry_1 = require("@civ-clone/core-science/PlayerResearchRegistry");
const hiddenChoice_1 = require("../../lib/hiddenChoice");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const FutureTechnology_1 = require("@civ-clone/base-science-advance-future-technology/FutureTechnology");
const ResearchMultiplier_1 = require("./ResearchMultiplier");
const isHuman_1 = require("@civ-clone/civ2-difficulty/isHuman");
const level_1 = require("@civ-clone/civ2-difficulty/level");
const startedWith = (playerResearch, AdvanceType) => playerResearch
    .startingAdvances()
    .some((advance) => advance instanceof AdvanceType);
/**
 * Whether `AdvanceType` has a discoverer (`game.first_discoverer`), even a civilization since destroyed: someone has
 *  gained it in play, and nobody started with it. The original records one only for an advance given after the first
 *  turn that nobody knows yet (`civ_give_advance`, `civ.cpp:5454`), so one anybody started with never has one.
 */
const discovered = (AdvanceType, playerResearchRegistry) => {
    const knowing = playerResearchRegistry
        .entries()
        .filter((playerResearch) => playerResearch.completed(AdvanceType));
    return (knowing.length > 0 &&
        !knowing.some((playerResearch) => startedWith(playerResearch, AdvanceType)));
};
exports.discovered = discovered;
// On Chieftain, a person's research counts twice towards an advance someone has already discovered, Future Technology
//  aside (OpenCiv2 `src/auto/city.cpp:4297` `city_add_science`, richardpenman/civ2@49f26ec).
const getRules = (gameDifficultyRegistry = GameDifficultyRegistry_1.instance, clientRegistry = ClientRegistry_1.instance, playerResearchRegistry = PlayerResearchRegistry_1.instance) => [
    new ResearchMultiplier_1.default('civ2-science:research/multiplier/chieftain', new Criterion_1.default(() => (0, level_1.levelOf)(gameDifficultyRegistry) === hiddenChoice_1.CHIEFTAIN), new Criterion_1.default((playerResearch) => (0, isHuman_1.default)(playerResearch.player(), clientRegistry)), new Criterion_1.default((playerResearch, AdvanceType) => AdvanceType !== null &&
        AdvanceType !== FutureTechnology_1.default &&
        (0, exports.discovered)(AdvanceType, playerResearchRegistry)), new Effect_1.default(() => 2)),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=multiplier.js.map