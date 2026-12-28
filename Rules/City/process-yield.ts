import {
  PendingEffectRegistry,
  instance as pendingEffectRegistryInstance,
} from '@civ-clone/core-pending-effect';
import {
  PlayerGovernmentRegistry,
  instance as playerGovernmentRegistryInstance,
} from '@civ-clone/core-government/PlayerGovernmentRegistry';
import {
  PlayerResearchRegistry,
  instance as playerResearchRegistryInstance,
} from '@civ-clone/core-science/PlayerResearchRegistry';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import Anarchy from '@civ-clone/base-government-anarchy/Anarchy';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
import { Research } from '../../Yields';
import Yield from '@civ-clone/core-yield/Yield';
import governedBy from '@civ-clone/base-government-change/lib/governedBy';
import researchMultiplier from '../../lib/researchMultiplier';
import { spendFreeAdvance } from '../../lib/philosophy';

export const getRules: (
  playerResearchRegistry?: PlayerResearchRegistry,
  ruleRegistry?: RuleRegistry,
  playerGovernmentRegistry?: PlayerGovernmentRegistry,
  pendingEffectRegistry?: PendingEffectRegistry
) => ProcessYield[] = (
  playerResearchRegistry: PlayerResearchRegistry = playerResearchRegistryInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance,
  playerGovernmentRegistry: PlayerGovernmentRegistry = playerGovernmentRegistryInstance,
  pendingEffectRegistry: PendingEffectRegistry = pendingEffectRegistryInstance
): ProcessYield[] => [
  new ProcessYield(
    'civ2-science:city/process-yield/add-research',
    new Criterion((cityYield: Yield): boolean => cityYield instanceof Research),
    // A city in disorder still does its research: `city_add_science` asks only about Anarchy.
    // Under Anarchy no research is added (OpenCiv2 `src/auto/city.cpp` `city_add_science`, richardpenman/civ2@49f26ec).
    new Criterion(
      (cityYield: Yield, city: City): boolean =>
        !governedBy(city.player(), [Anarchy], playerGovernmentRegistry)
    ),
    // Multiplied as the `ResearchMultiplier` rules say (`city_add_science`, `city.cpp:4297`), then given to the player,
    //  who may be owed Philosophy's advance (`civ_add_research_points`, `civ.cpp:6349`).
    new Effect((cityYield: Yield, city: City): void => {
      const playerResearch = playerResearchRegistry.getByPlayer(city.player()),
        research = cityYield.clone() as Research,
        points = cityYield.value();

      research.add(
        points * (researchMultiplier(ruleRegistry, playerResearch) - 1),
        'ResearchMultiplier'
      );
      playerResearch.add(research);

      if (points > 0) {
        spendFreeAdvance(playerResearch, pendingEffectRegistry);
      }
    })
  ),
];

export default getRules;
