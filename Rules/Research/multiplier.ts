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

const startedWith = (
  playerResearch: PlayerResearch,
  AdvanceType: typeof Advance
): boolean =>
  playerResearch
    .startingAdvances()
    .some((advance: Advance): boolean => advance instanceof AdvanceType);

/**
 * Whether `AdvanceType` has a discoverer (`game.first_discoverer`), even a civilization since destroyed: someone has
 *  gained it in play, and nobody started with it. The original records one only for an advance given after the first
 *  turn that nobody knows yet (`civ_give_advance`, `civ.cpp:5454`), so one anybody started with never has one.
 */
export const discovered = (
  AdvanceType: typeof Advance,
  playerResearchRegistry: PlayerResearchRegistry
): boolean => {
  const knowing = playerResearchRegistry
    .entries()
    .filter((playerResearch: PlayerResearch): boolean =>
      playerResearch.completed(AdvanceType)
    );

  return (
    knowing.length > 0 &&
    !knowing.some((playerResearch: PlayerResearch): boolean =>
      startedWith(playerResearch, AdvanceType)
    )
  );
};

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
