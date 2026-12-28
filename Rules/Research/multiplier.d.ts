import { ClientRegistry } from '@civ-clone/core-client/ClientRegistry';
import { GameDifficultyRegistry } from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import { PlayerResearchRegistry } from '@civ-clone/core-science/PlayerResearchRegistry';
import Advance from '@civ-clone/core-science/Advance';
import ResearchMultiplier from './ResearchMultiplier';
/**
 * Whether `AdvanceType` has a discoverer (`game.first_discoverer`), even a civilization since destroyed: someone has
 *  gained it in play, and nobody started with it. The original records one only for an advance given after the first
 *  turn that nobody knows yet (`civ_give_advance`, `civ.cpp:5454`), so one anybody started with never has one.
 */
export declare const discovered: (
  AdvanceType: typeof Advance,
  playerResearchRegistry: PlayerResearchRegistry
) => boolean;
export declare const getRules: (
  gameDifficultyRegistry?: GameDifficultyRegistry,
  clientRegistry?: ClientRegistry,
  playerResearchRegistry?: PlayerResearchRegistry
) => ResearchMultiplier[];
export default getRules;
