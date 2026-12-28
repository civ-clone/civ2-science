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
/**
 * Whether anyone has gained `AdvanceType` in play (`game.first_discoverer`, set for an advance first given after the
 *  first turn), even a civilization since destroyed. One a civilization started with doesn't count.
 */
const discovered = (AdvanceType, playerResearchRegistry) => playerResearchRegistry
    .entries()
    .some((playerResearch) => playerResearch.completed(AdvanceType) &&
    !playerResearch
        .startingAdvances()
        .some((advance) => advance instanceof AdvanceType));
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