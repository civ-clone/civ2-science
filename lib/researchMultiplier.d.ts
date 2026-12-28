import Advance from '@civ-clone/core-science/Advance';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
/**
 * What the research of `playerResearch`'s cities is multiplied by towards `AdvanceType` (the advance being researched, by
 *  default): the product of the game's `ResearchMultiplier` rules, 1 with none in force.
 */
export declare const researchMultiplier: (
  ruleRegistry: RuleRegistry,
  playerResearch: PlayerResearch,
  AdvanceType?: typeof Advance | null
) => number;
export default researchMultiplier;
