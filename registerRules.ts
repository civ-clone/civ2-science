import {
  deriveRequirementsRules,
  hiddenChoice,
  plumbing,
} from './Rules/Research/requirements';
import action from './Rules/Player/action';
import added from './Rules/Player/added';
import captured from './Rules/City/captured';
import cityYield from './Rules/City/yield';
import complete from './Rules/Research/complete';
import cost from './Rules/Research/cost';
import multiplier from './Rules/Research/multiplier';
import processYield from './Rules/City/process-yield';
import requiresAdvances from './Requirements';
import started from './Rules/Research/started';
import turnStart from './Rules/Player/turn-start';
import {
  philosophyCompleteRules,
  philosophyStartedRules,
} from './lib/philosophy';
import { Game, defaultGame } from '@civ-clone/core-game';

export const register = (game: Game): void => {
  game.rules.register(
    ...action(game.playerResearch),
    ...added(game.advances, game.playerResearch, game.rules),
    ...captured(game.playerResearch, game.rng, game.clients),
    ...complete(game.engine),
    ...cost(
      game.difficulty,
      game.clients,
      game.playerResearch,
      game.turn,
      game.playerWorlds,
      game.rules
    ),
    ...multiplier(game.difficulty, game.clients, game.playerResearch),
    ...philosophyCompleteRules(
      game.playerResearch,
      game.pendingEffects,
      game.turn,
      game.players,
      game.clients
    ),
    ...philosophyStartedRules(game.pendingEffects),
    ...processYield(
      game.playerResearch,
      game.rules,
      game.playerGovernments,
      game.pendingEffects
    )
  );

  // Which advances a player can research, from the entries in `Requirements`, so a plugin can change an entry and its
  //  rule together.
  game.requirements.add(deriveRequirementsRules, ...requiresAdvances);

  game.rules.register(
    plumbing(),
    hiddenChoice(game.playerResearch, game.clients, game.difficulty),
    ...started(game.engine),
    ...turnStart(game.playerResearch, game.rules),
    ...cityYield(game.playerGovernments, game.clients)
  );
};

// The plugin loader imports each package for this side effect. Until it passes
// a `Game` of its own, dropping it would produce a game with silently absent
// rules — no error, just wrong behaviour.
register(defaultGame);

export default register;
