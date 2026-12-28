import Advance from '@civ-clone/core-science/Advance';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Rule from '@civ-clone/core-rule/Rule';
/**
 * What each city's research is multiplied by as it goes to its player's, given the player's research and the advance it
 *  goes towards (`null` while they research nothing). Every rule that applies counts: `lib/researchMultiplier` asks the
 *  game's rules for them all, 1 with none.
 */
export declare class ResearchMultiplier extends Rule<
  [PlayerResearch, typeof Advance | null],
  number
> {}
export default ResearchMultiplier;
