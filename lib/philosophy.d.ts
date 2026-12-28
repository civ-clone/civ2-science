import { PendingEffectRegistry } from '@civ-clone/core-pending-effect';
import { PlayerResearchRegistry } from '@civ-clone/core-science/PlayerResearchRegistry';
import { Turn } from '@civ-clone/core-turn-based-game/Turn';
import Complete from '@civ-clone/core-science/Rules/Complete';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Started from '@civ-clone/core-science/Rules/Started';
/** How many advances the first to learn Philosophy is given. */
export declare const PHILOSOPHY_ADVANCES: number;
/**
 * Gives `playerResearch` the advance it's researching if it's still owed Philosophy's, and says whether it did. Nothing
 *  is spent while it researches nothing.
 */
export declare const spendFreeAdvance: (
  playerResearch: PlayerResearch,
  pendingEffects?: PendingEffectRegistry
) => boolean;
/** The first to learn Philosophy is owed an advance. */
export declare const philosophyCompleteRules: (
  playerResearchRegistry?: PlayerResearchRegistry,
  pendingEffects?: PendingEffectRegistry,
  turn?: Turn
) => Complete[];
/**
 * The next research chosen is given at once. After the other `Started` rules (`Low`), one of which may give the advance
 *  itself (Darwin's Voyage's): this one is then kept for the choice after. Registers the handler too, so a game saved
 *  while one is owed can spend it after a load.
 */
export declare const philosophyStartedRules: (
  pendingEffects?: PendingEffectRegistry
) => Started[];
