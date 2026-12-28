import * as Advances from '../Advances';
import { Chieftain, Warlord } from '@civ-clone/civ2-difficulty/Difficulties';
import { describe, it } from 'mocha';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import City from '@civ-clone/core-city/City';
import CivilDisorder from '@civ-clone/core-city-happiness/Rules/CivilDisorder';
import Client from '@civ-clone/core-client/Client';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
import { Research } from '../Yields';
import ResearchMultiplier from '../Rules/Research/ResearchMultiplier';
import { advances } from '../data/advances';
import { expect } from 'chai';
import register from '../registerRules';

const setUp = (Level: typeof Warlord = Chieftain) => {
  const game = new Game();

  game.advances.register(...advances.map(([AdvanceType]) => AdvanceType));
  game.difficulty.set(Level);
  game.turn.set(1);
  register(game);

  const join = (computer: boolean = false): PlayerResearch => {
      const player = new Player(game.rules);

      game.players.register(player);

      game.clients.register(
        computer ? new AIClient(player) : new Client(player)
      );

      return game.playerResearch.getByPlayer(player);
    },
    // What 3 research from a city adds.
    added = (playerResearch: PlayerResearch): number => {
      const before = playerResearch.progress().value();

      game.rules.process(
        ProcessYield,
        new Research(3),
        { player: () => playerResearch.player() } as unknown as City,
        []
      );

      return playerResearch.progress().value() - before;
    };

  return { added, game, join };
};

describe('research multiplier', (): void => {
  it('doubles a person’s research on Chieftain towards an advance someone has discovered', (): void => {
    const { added, join } = setUp(),
      person = join(),
      computer = join(true);

    person.research(Advances.Alphabet);

    expect(added(person)).equal(3);

    computer.addAdvance(Advances.Alphabet);

    expect(added(person)).equal(6);
  });

  it('doubles nothing for a computer player, nor above Chieftain', (): void => {
    const chieftain = setUp(),
      computer = chieftain.join(true),
      warlord = setUp(Warlord),
      person = warlord.join();

    chieftain.join().addAdvance(Advances.Alphabet);
    computer.research(Advances.Alphabet);
    warlord.join(true).addAdvance(Advances.Alphabet);
    person.research(Advances.Alphabet);

    expect(chieftain.added(computer)).equal(3);
    expect(warlord.added(person)).equal(3);
  });

  it('doubles nothing towards an advance only started with, Future Technology, or no advance', (): void => {
    const { added, join } = setUp(),
      person = join(),
      computer = join(true);

    expect(added(person)).equal(3);

    computer.addAdvance(Advances.Alphabet, { starting: true });
    computer.addAdvance(Advances.FutureTechnology);

    person.research(Advances.Alphabet);

    expect(added(person)).equal(3);

    person.research(Advances.FutureTechnology);

    expect(added(person)).equal(3);
  });

  it('doubles nothing towards an advance someone started with, whoever gains it since', (): void => {
    const { added, join } = setUp(),
      person = join();

    join(true).addAdvance(Advances.Alphabet, { starting: true });
    join(true).addAdvance(Advances.Alphabet);
    person.research(Advances.Alphabet);

    expect(added(person)).equal(3);
  });

  it('doubles towards an advance only a destroyed civilization discovered', (): void => {
    const { added, game, join } = setUp(),
      person = join(),
      destroyed = join(true);

    destroyed.addAdvance(Advances.Alphabet);
    game.players.unregister(destroyed.player());
    person.research(Advances.Alphabet);

    expect(added(person)).equal(6);
  });

  it('takes every rule that applies', (): void => {
    const { added, game, join } = setUp(Warlord),
      computer = join(true);

    computer.research(Advances.Alphabet);
    computer.cost().set(1000);
    game.rules.register(
      new ResearchMultiplier(new Effect(() => 2)),
      new ResearchMultiplier(new Effect(() => 1.5))
    );

    expect(added(computer)).equal(9);
  });

  it('adds the research of a city in disorder, as Civilization II does', (): void => {
    const { added, game, join } = setUp(Warlord),
      person = join();

    game.rules.register(new CivilDisorder(new Effect(() => true)));

    expect(added(person)).equal(3);
  });
});
