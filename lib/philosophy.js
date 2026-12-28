"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.philosophyStartedRules = exports.philosophyCompleteRules = exports.spendFreeAdvance = exports.whileTakingFrom = exports.PHILOSOPHY_ADVANCES = void 0;
const ClientRegistry_1 = require("@civ-clone/core-client/ClientRegistry");
const core_pending_effect_1 = require("@civ-clone/core-pending-effect");
const PlayerRegistry_1 = require("@civ-clone/core-player/PlayerRegistry");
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
const isHuman_1 = require("@civ-clone/civ2-difficulty/isHuman");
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
// Those an advance is being taken from: a person's choice of it comes once the city is lost, and its owner perhaps
//  destroyed with it. Never saved, as the choice isn't.
const takenFrom = new WeakSet();
/**
 * Runs `take`, in which an advance is taken from `playerResearch`'s player, who still counts as knowing theirs until
 *  it's done: the original takes it (`civ_steal_advance`) before it sees whether the city was its owner's last
 *  (`civ_check_destroyed`, `city.cpp:5525`).
 */
const whileTakingFrom = async (playerResearch, take) => {
    takenFrom.add(playerResearch);
    try {
        await take();
    }
    finally {
        takenFrom.delete(playerResearch);
    }
};
exports.whileTakingFrom = whileTakingFrom;
/**
 * Whether what `player` knows is still known. What a destroyed civilization knew is forgotten, as its place is made
 *  ready for another whether or not one comes (`civ_create_reset_civ`, `civ.cpp:4687`), so the next to learn it is the
 *  first again. Except a person's when no other person is playing: the game is over, and nothing is forgotten
 *  (`civ_check_destroyed`, `civ.cpp:4883`).
 */
const remembered = (player, playerRegistry, clientRegistry) => playerRegistry.includes(player) ||
    ((0, isHuman_1.default)(player, clientRegistry) &&
        !playerRegistry
            .entries()
            .some((other) => (0, isHuman_1.default)(other, clientRegistry)));
/** Whether anyone but `playerResearch`'s player knows Philosophy. */
const knownElsewhere = (playerResearch, playerResearchRegistry, playerRegistry, clientRegistry) => playerResearchRegistry
    .entries()
    .some((other) => other !== playerResearch &&
    other.completed(Philosophy_1.default) &&
    (takenFrom.has(other) ||
        remembered(other.player(), playerRegistry, clientRegistry)));
const owed = (playerResearch, pendingEffects) => pendingEffects
    .getByTarget(playerResearch)
    .find((pendingEffect) => pendingEffect.handler() === RuleIds_1.PHILOSOPHY);
/**
 * Gives `playerResearch` the advance it's researching if it's still owed Philosophy's, and says whether it did. Nothing
 *  is spent while it researches nothing, nor when a `Withheld` rule keeps the advance from it: it's still owed then.
 */
const spendFreeAdvance = (playerResearch, pendingEffects = core_pending_effect_1.instance) => {
    const pendingEffect = owed(playerResearch, pendingEffects);
    if (pendingEffect === undefined || playerResearch.researching() === null) {
        return false;
    }
    const known = playerResearch.complete().length, progress = playerResearch.progress().value();
    pendingEffects.discharge(pendingEffect);
    if (playerResearch.complete().length === known) {
        playerResearch.progress().set(progress);
        pendingEffects.register(pendingEffect);
        return false;
    }
    return true;
};
exports.spendFreeAdvance = spendFreeAdvance;
/** The first to learn Philosophy is owed an advance. */
const philosophyCompleteRules = (playerResearchRegistry = PlayerResearchRegistry_1.instance, pendingEffects = core_pending_effect_1.instance, turn = Turn_1.instance, playerRegistry = PlayerRegistry_1.instance, clientRegistry = ClientRegistry_1.instance) => [
    new Complete_1.default('civ2-science:research/complete/philosophy', new Criterion_1.default((playerResearch, advance) => advance instanceof Philosophy_1.default), new Criterion_1.default((playerResearch, advance) => turn.value() !== 0 &&
        !playerResearch.startingAdvances().includes(advance)), new Criterion_1.default((playerResearch) => !knownElsewhere(playerResearch, playerResearchRegistry, playerRegistry, clientRegistry)), new Effect_1.default((playerResearch) => {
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
            const banked = playerResearch.progress().value();
            // The original has made this choice, and given the advance, by the time the player's other cities add their
            //  research: that goes to whatever is next.
            if ((0, exports.spendFreeAdvance)(playerResearch, pendingEffects)) {
                playerResearch.progress().set(banked);
            }
        })),
    ];
};
exports.philosophyStartedRules = philosophyStartedRules;
//# sourceMappingURL=philosophy.js.map