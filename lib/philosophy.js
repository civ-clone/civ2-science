"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.philosophyStartedRules = exports.philosophyCompleteRules = exports.spendFreeAdvance = exports.PHILOSOPHY_ADVANCES = void 0;
const core_pending_effect_1 = require("@civ-clone/core-pending-effect");
const PlayerResearchRegistry_1 = require("@civ-clone/core-science/PlayerResearchRegistry");
const Turn_1 = require("@civ-clone/core-turn-based-game/Turn");
const Complete_1 = require("@civ-clone/core-science/Rules/Complete");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Description_1 = require("@civ-clone/core-rule/Description");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Low_1 = require("@civ-clone/core-rule/Priorities/Low");
const RuleIds_1 = require("../RuleIds");
const Philosophy_1 = require("@civ-clone/base-science-advance-philosophy/Philosophy");
const Started_1 = require("@civ-clone/core-science/Rules/Started");
// Philosophy: the first civilization to learn it gets an advance free (OpenCiv2 `src/auto/civ.cpp:5383`
//  `civ_advance_first_discovery`, richardpenman/civ2@49f26ec). However it's learned counts, as everything that gives an
//  advance goes through `civ_give_advance`: researched, traded, stolen, taken with a city, found in a hut or read in the
//  Great Library. An advance given before the first turn doesn't.
//
// The original marks the civilization (`CIVF_FREE_ADVANCE`) and spends the mark the next time its cities add research
//  while it is researching something (`civ_add_research_points`, `civ.cpp:6349`): the advance being researched is given,
//  and the progress is 0 after. One that researched Philosophy itself chooses what's next there and then, and is given
//  that. Here that choice is the player's next one, so what's owed waits as a saved `PendingEffect` under `PHILOSOPHY`:
//  until they next choose what to research, or, if they were researching something else when they learned it, until
//  their cities next add to that.
/** How many advances the first to learn Philosophy is given. */
exports.PHILOSOPHY_ADVANCES = 1;
/** Whether anyone but `playerResearch`'s player knows Philosophy, or ever has: a destroyed civilization's stays known. */
const knownElsewhere = (playerResearch, playerResearchRegistry) => playerResearchRegistry
    .entries()
    .some((other) => other !== playerResearch && other.completed(Philosophy_1.default));
const owed = (playerResearch, pendingEffects) => pendingEffects
    .getByTarget(playerResearch)
    .find((pendingEffect) => pendingEffect.handler() === RuleIds_1.PHILOSOPHY);
/**
 * Gives `playerResearch` the advance it's researching if it's still owed Philosophy's, and says whether it did. Nothing
 *  is spent while it researches nothing.
 */
const spendFreeAdvance = (playerResearch, pendingEffects = core_pending_effect_1.instance) => {
    const pendingEffect = owed(playerResearch, pendingEffects);
    if (pendingEffect === undefined || playerResearch.researching() === null) {
        return false;
    }
    pendingEffects.discharge(pendingEffect);
    return true;
};
exports.spendFreeAdvance = spendFreeAdvance;
/** The first to learn Philosophy is owed an advance. */
const philosophyCompleteRules = (playerResearchRegistry = PlayerResearchRegistry_1.instance, pendingEffects = core_pending_effect_1.instance, turn = Turn_1.instance) => [
    new Complete_1.default('civ2-science:research/complete/philosophy', new Criterion_1.default((playerResearch, advance) => advance instanceof Philosophy_1.default), new Criterion_1.default((playerResearch, advance) => turn.value() !== 0 &&
        !playerResearch.startingAdvances().includes(advance)), new Criterion_1.default((playerResearch) => !knownElsewhere(playerResearch, playerResearchRegistry)), new Effect_1.default((playerResearch) => {
        pendingEffects.register(new core_pending_effect_1.PendingEffect(RuleIds_1.PHILOSOPHY, playerResearch));
    }), new Description_1.default({
        type: 'first_discovery_advances',
        subject: Philosophy_1.default,
        value: exports.PHILOSOPHY_ADVANCES,
    })),
];
exports.philosophyCompleteRules = philosophyCompleteRules;
/**
 * The next research chosen is given at once. After the other `Started` rules (`Low`), one of which may give the advance
 *  itself (Darwin's Voyage's): this one is then kept for the choice after. Registers the handler too, so a game saved
 *  while one is owed can spend it after a load.
 */
const philosophyStartedRules = (pendingEffects = core_pending_effect_1.instance) => {
    // `civ_research_complete`: the advance being researched is given, and the progress is 0 after (`no-carry-over`).
    pendingEffects.handler(RuleIds_1.PHILOSOPHY, (pendingEffect) => {
        const playerResearch = pendingEffect.target();
        playerResearch.progress().set(playerResearch.cost().value());
        playerResearch.check();
    });
    return [
        new Started_1.default('civ2-science:research/started/philosophy', new Low_1.default(), new Effect_1.default((playerResearch) => {
            (0, exports.spendFreeAdvance)(playerResearch, pendingEffects);
        })),
    ];
};
exports.philosophyStartedRules = philosophyStartedRules;
//# sourceMappingURL=philosophy.js.map