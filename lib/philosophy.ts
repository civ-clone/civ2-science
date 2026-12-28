import {
  PendingEffect,
  PendingEffectRegistry,
  instance as pendingEffectRegistryInstance,
} from '@civ-clone/core-pending-effect';
import {
  PlayerResearchRegistry,
  instance as playerResearchRegistryInstance,
} from '@civ-clone/core-science/PlayerResearchRegistry';
import {
  Turn,
  instance as turnInstance,
} from '@civ-clone/core-turn-based-game/Turn';
import Advance from '@civ-clone/core-science/Advance';
import Complete from '@civ-clone/core-science/Rules/Complete';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import Low from '@civ-clone/core-rule/Priorities/Low';
import { PHILOSOPHY } from '../RuleIds';
import Philosophy from '@civ-clone/base-science-advance-philosophy/Philosophy';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Started from '@civ-clone/core-science/Rules/Started';

// Philosophy: the first civilization to learn it gets an advance free (OpenCiv2 `src/auto/civ.cpp:5383`
//  `civ_advance_first_discovery`, richardpenman/civ2@49f26ec). However it's learned counts, as everything that gives an
//  advance goes through `civ_give_advance`: researched, traded, stolen, taken with a city, found in a hut or read in the
//  Great Library. An advance given before the first turn doesn't.
//
// The original marks the civilization (`CIVF_FREE_ADVANCE`) and spends the mark the next time its cities add research
//  while it is researching something (`civ_add_research_points`, `civ.cpp:6349`): the advance being researched is given,
//  and the progress is 0 after. One that researched Philosophy itself chooses what's next there and then, and is given
//  that. Here that choice is the player's next one, so what's owed waits as a saved `PendingEffect` under `PHILOSOPHY`:
//  until they next choose what to research, or, if they were researching something else when they learned it, until
//  their cities next add to that.

/** How many advances the first to learn Philosophy is given. */
export const PHILOSOPHY_ADVANCES: number = 1;

/** Whether anyone but `playerResearch`'s player knows Philosophy, or ever has: a destroyed civilization's stays known. */
const knownElsewhere = (
  playerResearch: PlayerResearch,
  playerResearchRegistry: PlayerResearchRegistry
): boolean =>
  playerResearchRegistry
    .entries()
    .some(
      (other: PlayerResearch): boolean =>
        other !== playerResearch && other.completed(Philosophy)
    );

const owed = (
  playerResearch: PlayerResearch,
  pendingEffects: PendingEffectRegistry
): PendingEffect | undefined =>
  pendingEffects
    .getByTarget(playerResearch)
    .find(
      (pendingEffect: PendingEffect): boolean =>
        pendingEffect.handler() === PHILOSOPHY
    );

/**
 * Gives `playerResearch` the advance it's researching if it's still owed Philosophy's, and says whether it did. Nothing
 *  is spent while it researches nothing.
 */
export const spendFreeAdvance = (
  playerResearch: PlayerResearch,
  pendingEffects: PendingEffectRegistry = pendingEffectRegistryInstance
): boolean => {
  const pendingEffect = owed(playerResearch, pendingEffects);

  if (pendingEffect === undefined || playerResearch.researching() === null) {
    return false;
  }

  pendingEffects.discharge(pendingEffect);

  return true;
};

/** The first to learn Philosophy is owed an advance. */
export const philosophyCompleteRules = (
  playerResearchRegistry: PlayerResearchRegistry = playerResearchRegistryInstance,
  pendingEffects: PendingEffectRegistry = pendingEffectRegistryInstance,
  turn: Turn = turnInstance
): Complete[] => [
  new Complete(
    'civ2-science:research/complete/philosophy',
    new Criterion(
      (playerResearch: PlayerResearch, advance: Advance): boolean =>
        advance instanceof Philosophy
    ),
    new Criterion(
      (playerResearch: PlayerResearch, advance: Advance): boolean =>
        turn.value() !== 0 &&
        !playerResearch.startingAdvances().includes(advance)
    ),
    new Criterion(
      (playerResearch: PlayerResearch): boolean =>
        !knownElsewhere(playerResearch, playerResearchRegistry)
    ),
    new Effect((playerResearch: PlayerResearch): void => {
      pendingEffects.register(new PendingEffect(PHILOSOPHY, playerResearch));
    }),
    new Description({
      type: 'first_discovery_advances',
      subject: Philosophy,
      value: PHILOSOPHY_ADVANCES,
    })
  ),
];

/**
 * The next research chosen is given at once. After the other `Started` rules (`Low`), one of which may give the advance
 *  itself (Darwin's Voyage's): this one is then kept for the choice after. Registers the handler too, so a game saved
 *  while one is owed can spend it after a load.
 */
export const philosophyStartedRules = (
  pendingEffects: PendingEffectRegistry = pendingEffectRegistryInstance
): Started[] => {
  // `civ_research_complete`: the advance being researched is given, and the progress is 0 after (`no-carry-over`).
  pendingEffects.handler(PHILOSOPHY, (pendingEffect: PendingEffect): void => {
    const playerResearch = pendingEffect.target() as PlayerResearch;

    playerResearch.progress().set(playerResearch.cost().value());
    playerResearch.check();
  });

  return [
    new Started(
      'civ2-science:research/started/philosophy',
      new Low(),
      new Effect((playerResearch: PlayerResearch): void => {
        spendFreeAdvance(playerResearch, pendingEffects);
      })
    ),
  ];
};
