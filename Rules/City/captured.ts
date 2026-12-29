import {
  ClientRegistry,
  instance as clientRegistryInstance,
} from '@civ-clone/core-client/ClientRegistry';
import {
  PlayerResearchRegistry,
  instance as playerResearchRegistryInstance,
} from '@civ-clone/core-science/PlayerResearchRegistry';
import {
  hasAdvanceToTake,
  takeAdvance,
} from '@civ-clone/base-science-research/lib/captured';
import Advance from '@civ-clone/core-science/Advance';
import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Player from '@civ-clone/core-player/Player';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { instance as rngInstance } from '@civ-clone/core-random';
import { whileTakingAdvance } from '../../lib/takingAdvance';
import { whileTakingFrom } from '../../lib/philosophy';

declare global {
  interface ChoiceMetaDataMap {
    'capture-city.steal-advance': typeof Advance;
  }
}

export const getRules = (
  playerResearchRegistry: PlayerResearchRegistry = playerResearchRegistryInstance,
  randomNumberGenerator: () => number = rngInstance,
  clientRegistry: ClientRegistry = clientRegistryInstance
): Captured[] => [
  new Captured(
    'civ2-science:city/captured/steal-advance',
    // Taking a city takes one of its owner's advances (OpenCiv2 `src/auto/civ.cpp` `civ_steal_advance`, called from
    //  `city.cpp`'s capture, richardpenman/civ2@49f26ec). A person chooses which; a computer player's client chooses
    //  for it. Barbarians take none, and none is taken from them.
    new Criterion(
      (capturedCity: City, capturingPlayer: Player, player: Player): boolean =>
        !isBarbarian(capturingPlayer) && !isBarbarian(player)
    ),
    new Criterion(hasAdvanceToTake(playerResearchRegistry)),
    new Effect(
      (
        capturedCity: City,
        capturingPlayer: Player,
        player: Player
      ): Promise<void> =>
        whileTakingAdvance(
          capturedCity,
          whileTakingFrom(playerResearchRegistry.getByPlayer(player), () =>
            takeAdvance(playerResearchRegistry, clientRegistry)(
              capturedCity,
              capturingPlayer,
              player
            )
          )
        )
    )
  ),
];

export default getRules;
