import { ClientRegistry } from '@civ-clone/core-client/ClientRegistry';
import { GameDifficultyRegistry } from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import { PlayerResearchRegistry } from '@civ-clone/core-science/PlayerResearchRegistry';
import Advance from '@civ-clone/core-science/Advance';
import ResearchMultiplier from './ResearchMultiplier';
/**
 * Whether anyone has gained `AdvanceType` in play (`game.first_discoverer`, set for an advance first given after the
 *  first turn), even a civilization since destroyed. One a civilization started with doesn't count.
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
