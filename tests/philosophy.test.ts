import * as Advances from '../Advances';
import { describe, it } from 'mocha';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import City from '@civ-clone/core-city/City';
import Client from '@civ-clone/core-client/Client';
import Complete from '@civ-clone/core-science/Rules/Complete';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { PendingEffect } from '@civ-clone/core-pending-effect';
import { PHILOSOPHY } from '../RuleIds';
import { PHILOSOPHY_ADVANCES } from '../lib/philosophy';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
import { Research } from '../Yields';
import Started from '@civ-clone/core-science/Rules/Started';
import { advances } from '../data/advances';
import { expect } from 'chai';
import register from '../registerRules';

const setUp = (turn: number = 1) => {
  const game = new Game();

  game.advances.register(...advances.map(([AdvanceType]) => AdvanceType));
  game.turn.set(turn);
  register(game);

  const join = (computer: boolean = false): PlayerResearch => {
      const player = new Player(game.rules);

      game.clients.register(
        computer ? new AIClient(player) : new Client(player)
      );

      return game.playerResearch.getByPlayer(player);
    },
    addsResearch = (playerResearch: PlayerResearch, points: number): void => {
      game.rules.process(
        ProcessYield,
        new Research(points),
        { player: () => playerResearch.player() } as unknown as City,
        []
      );
    };

  return { addsResearch, game, join };
};

describe('Philosophy', (): void => {
  [false, true].forEach((computer) =>
    it(`gives the first ${
      computer ? 'computer player' : 'person'
    } to research it the next advance they choose, once`, (): void => {
      const { game, join } = setUp(),
        first = join(computer);

      first.research(Advances.Philosophy);
      first.add(new Research(first.cost().value()));

      expect(first.completed(Advances.Philosophy)).true;
      expect(first.complete()).length(1);

      first.research(Advances.Alphabet);

      expect(first.completed(Advances.Alphabet)).true;
      expect(first.researching()).null;
      expect(first.progress().value()).equal(0);

      first.research(Advances.Masonry);

      expect(first.completed(Advances.Masonry)).false;
      expect(first.researching()).equal(Advances.Masonry);
      expect(game.pendingEffects.entries()).length(0);
    })
  );

  it('gives nobody after the first anything', (): void => {
    const { game, join } = setUp(),
      first = join(),
      second = join(true);

    first.addAdvance(Advances.Philosophy);
    first.research(Advances.Alphabet);
    second.addAdvance(Advances.Philosophy);
    second.research(Advances.Alphabet);

    expect(first.completed(Advances.Alphabet)).true;
    expect(second.completed(Advances.Alphabet)).false;
    expect(game.pendingEffects.entries()).length(0);
  });

  it('gives a player who learned it another way what they were researching, when their cities next add to it', (): void => {
    const { addsResearch, join } = setUp(),
      first = join();

    first.research(Advances.Alphabet);
    first.addAdvance(Advances.Philosophy);

    expect(first.completed(Advances.Alphabet)).false;

    addsResearch(first, 0);

    expect(first.completed(Advances.Alphabet)).false;

    addsResearch(first, 1);

    expect(first.completed(Advances.Alphabet)).true;
    expect(first.progress().value()).equal(0);

    first.research(Advances.Masonry);
    addsResearch(first, 1);

    expect(first.completed(Advances.Masonry)).false;
  });

  it('gives nothing for a start with it, nor to the next to learn it', (): void => {
    const { game, join } = setUp(0),
      started = join(),
      marked = setUp(1);

    started.addAdvance(Advances.Philosophy);
    game.turn.set(1);
    join().addAdvance(Advances.Philosophy);

    expect(game.pendingEffects.entries()).length(0);

    marked.join().addAdvance(Advances.Philosophy, { starting: true });

    expect(marked.game.pendingEffects.entries()).length(0);
  });

  it('is kept for the next choice when another rule gives the one just chosen', (): void => {
    const { game, join } = setUp(),
      first = join();
    let owed = 1;

    // As Darwin's Voyage does.
    game.rules.register(
      new Started(
        new Effect((playerResearch: PlayerResearch): void => {
          if (owed-- > 0) {
            playerResearch.progress().set(playerResearch.cost().value());
            playerResearch.check();
          }
        })
      )
    );

    first.addAdvance(Advances.Philosophy);
    first.research(Advances.Alphabet);

    expect(first.completed(Advances.Alphabet)).true;
    expect(first.progress().value()).equal(0);
    expect(game.pendingEffects.getByHandler(PHILOSOPHY)).length(1);

    first.research(Advances.Masonry);

    expect(first.completed(Advances.Masonry)).true;
    expect(game.pendingEffects.entries()).length(0);
  });

  it('spends what a loaded game says is owed', (): void => {
    const { game, join } = setUp(),
      first = join();

    game.pendingEffects.register(new PendingEffect(PHILOSOPHY, first));
    first.research(Advances.Alphabet);

    expect(first.completed(Advances.Alphabet)).true;
  });

  it('says so', (): void => {
    const [description] = setUp()
      .game.rules.get(Complete)
      .flatMap((rule) => rule.descriptions());

    expect(description).eql({
      type: 'first_discovery_advances',
      subject: Advances.Philosophy,
      value: PHILOSOPHY_ADVANCES,
    });
  });
});
