import {
  ClientRegistry,
  instance as clientRegistryInstance,
} from '@civ-clone/core-client/ClientRegistry';
import {
  GameDifficultyRegistry,
  instance as gameDifficultyRegistryInstance,
} from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import {
  PlayerResearchRegistry,
  instance as playerResearchRegistryInstance,
} from '@civ-clone/core-science/PlayerResearchRegistry';
import Advance from '@civ-clone/core-science/Advance';
import { CHIEFTAIN } from '../../lib/hiddenChoice';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import FutureTechnology from '@civ-clone/base-science-advance-future-technology/FutureTechnology';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import ResearchMultiplier from './ResearchMultiplier';
import isHuman from '@civ-clone/civ2-difficulty/isHuman';
import { levelOf } from '@civ-clone/civ2-difficulty/level';

/**
 * Whether anyone has gained `AdvanceType` in play (`game.first_discoverer`, set for an advance first given after the
 *  first turn), even a civilization since destroyed. One a civilization started with doesn't count.
 */
export const discovered = (
  AdvanceType: typeof Advance,
  playerResearchRegistry: PlayerResearchRegistry
): boolean =>
  playerResearchRegistry
    .entries()
    .some(
      (playerResearch: PlayerResearch): boolean =>
        playerResearch.completed(AdvanceType) &&
        !playerResearch
          .startingAdvances()
          .some((advance: Advance): boolean => advance instanceof AdvanceType)
    );

// On Chieftain, a person's research counts twice towards an advance someone has already discovered, Future Technology
//  aside (OpenCiv2 `src/auto/city.cpp:4297` `city_add_science`, richardpenman/civ2@49f26ec).
export const getRules = (
  gameDifficultyRegistry: GameDifficultyRegistry = gameDifficultyRegistryInstance,
  clientRegistry: ClientRegistry = clientRegistryInstance,
  playerResearchRegistry: PlayerResearchRegistry = playerResearchRegistryInstance
): ResearchMultiplier[] => [
  new ResearchMultiplier(
    'civ2-science:research/multiplier/chieftain',
    new Criterion((): boolean => levelOf(gameDifficultyRegistry) === CHIEFTAIN),
    new Criterion((playerResearch: PlayerResearch): boolean =>
      isHuman(playerResearch.player(), clientRegistry)
    ),
    new Criterion(
      (
        playerResearch: PlayerResearch,
        AdvanceType: typeof Advance | null
      ): boolean =>
        AdvanceType !== null &&
        AdvanceType !== FutureTechnology &&
        discovered(AdvanceType, playerResearchRegistry)
    ),
    new Effect((): number => 2)
  ),
];

export default getRules;
