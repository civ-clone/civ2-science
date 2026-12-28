import { ClientRegistry } from '@civ-clone/core-client/ClientRegistry';
import { PendingEffectRegistry } from '@civ-clone/core-pending-effect';
import { PlayerRegistry } from '@civ-clone/core-player/PlayerRegistry';
import { PlayerResearchRegistry } from '@civ-clone/core-science/PlayerResearchRegistry';
import { Turn } from '@civ-clone/core-turn-based-game/Turn';
import Complete from '@civ-clone/core-science/Rules/Complete';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Started from '@civ-clone/core-science/Rules/Started';
/** How many advances the first to learn Philosophy is given. */
export declare const PHILOSOPHY_ADVANCES: number;
/**
 * Runs `take`, in which an advance is taken from `playerResearch`'s player, who still counts as knowing theirs until
 *  it's done: the original takes it (`civ_steal_advance`) before it sees whether the city was its owner's last
 *  (`civ_check_destroyed`, `city.cpp:5525`).
 */
export declare const whileTakingFrom: (
  playerResearch: PlayerResearch,
  take: () => Promise<void>
) => Promise<void>;
/**
 * Gives `playerResearch` the advance it's researching if it's still owed Philosophy's, and says whether it did. Nothing
 *  is spent while it researches nothing, nor when a `Withheld` rule keeps the advance from it: it's still owed then.
 */
export declare const spendFreeAdvance: (
  playerResearch: PlayerResearch,
  pendingEffects?: PendingEffectRegistry
) => boolean;
/** The first to learn Philosophy is owed an advance. */
export declare const philosophyCompleteRules: (
  playerResearchRegistry?: PlayerResearchRegistry,
  pendingEffects?: PendingEffectRegistry,
  turn?: Turn,
  playerRegistry?: PlayerRegistry,
  clientRegistry?: ClientRegistry
) => Complete[];
/**
 * The next research chosen is given at once. After the other `Started` rules (`Low`), one of which may give the advance
 *  itself (Darwin's Voyage's): this one is then kept for the choice after. Registers the handler too, so a game saved
 *  while one is owed can spend it after a load.
 */
export declare const philosophyStartedRules: (
  pendingEffects?: PendingEffectRegistry
) => Started[];
