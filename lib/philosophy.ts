import {
  ClientRegistry,
  instance as clientRegistryInstance,
} from '@civ-clone/core-client/ClientRegistry';
import {
  PendingEffect,
  PendingEffectRegistry,
  instance as pendingEffectRegistryInstance,
} from '@civ-clone/core-pending-effect';
import {
  PlayerRegistry,
  instance as playerRegistryInstance,
} from '@civ-clone/core-player/PlayerRegistry';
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
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Started from '@civ-clone/core-science/Rules/Started';
import isHuman from '@civ-clone/civ2-difficulty/isHuman';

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

// Those an advance is being taken from: a person's choice of it comes once the city is lost, and its owner perhaps
//  destroyed with it. Never saved, as the choice isn't.
const takenFrom: WeakSet<PlayerResearch> = new WeakSet();

/**
 * Runs `take`, in which an advance is taken from `playerResearch`'s player, who still counts as knowing theirs until
 *  it's done: the original takes it (`civ_steal_advance`) before it sees whether the city was its owner's last
 *  (`civ_check_destroyed`, `city.cpp:5525`).
 */
export const whileTakingFrom = async (
  playerResearch: PlayerResearch,
  take: () => Promise<void>
): Promise<void> => {
  takenFrom.add(playerResearch);

  try {
    await take();
  } finally {
    takenFrom.delete(playerResearch);
  }
};

/**
 * Whether what `player` knows is still known. What a destroyed civilization knew is forgotten, as its place is made
 *  ready for another whether or not one comes (`civ_create_reset_civ`, `civ.cpp:4687`), so the next to learn it is the
 *  first again. Except a person's when no other person is playing: the game is over, and nothing is forgotten
 *  (`civ_check_destroyed`, `civ.cpp:4883`).
 */
const remembered = (
  player: Player,
  playerRegistry: PlayerRegistry,
  clientRegistry: ClientRegistry
): boolean =>
  playerRegistry.includes(player) ||
  (isHuman(player, clientRegistry) &&
    !playerRegistry
      .entries()
      .some((other: Player): boolean => isHuman(other, clientRegistry)));

/** Whether anyone but `playerResearch`'s player knows Philosophy. */
const knownElsewhere = (
  playerResearch: PlayerResearch,
  playerResearchRegistry: PlayerResearchRegistry,
  playerRegistry: PlayerRegistry,
  clientRegistry: ClientRegistry
): boolean =>
  playerResearchRegistry
    .entries()
    .some(
      (other: PlayerResearch): boolean =>
        other !== playerResearch &&
        other.completed(Philosophy) &&
        (takenFrom.has(other) ||
          remembered(other.player(), playerRegistry, clientRegistry))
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
 *  is spent while it researches nothing, nor when a `Withheld` rule keeps the advance from it: it's still owed then.
 */
export const spendFreeAdvance = (
  playerResearch: PlayerResearch,
  pendingEffects: PendingEffectRegistry = pendingEffectRegistryInstance
): boolean => {
  const pendingEffect = owed(playerResearch, pendingEffects);

  if (pendingEffect === undefined || playerResearch.researching() === null) {
    return false;
  }

  const known = playerResearch.complete().length,
    progress = playerResearch.progress().value();

  pendingEffects.discharge(pendingEffect);

  if (playerResearch.complete().length === known) {
    playerResearch.progress().set(progress);
    pendingEffects.register(pendingEffect);

    return false;
  }

  return true;
};

/** The first to learn Philosophy is owed an advance. */
export const philosophyCompleteRules = (
  playerResearchRegistry: PlayerResearchRegistry = playerResearchRegistryInstance,
  pendingEffects: PendingEffectRegistry = pendingEffectRegistryInstance,
  turn: Turn = turnInstance,
  playerRegistry: PlayerRegistry = playerRegistryInstance,
  clientRegistry: ClientRegistry = clientRegistryInstance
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
        !knownElsewhere(
          playerResearch,
          playerResearchRegistry,
          playerRegistry,
          clientRegistry
        )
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
        const banked = playerResearch.progress().value();

        // The original has made this choice, and given the advance, by the time the player's other cities add their
        //  research: that goes to whatever is next.
        if (spendFreeAdvance(playerResearch, pendingEffects)) {
          playerResearch.progress().set(banked);
        }
      })
    ),
  ];
};
