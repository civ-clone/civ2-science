import City from '@civ-clone/core-city/City';
/**
 * The choice of an advance to take for capturing `city`, while its captor has yet to make it, or `null`. A capture's
 *  other rules don't wait for it, so one that depends on what the captor knows after it (the original's capture stops
 *  until it's made) waits for this. Settled once the advance is known; not saved.
 */
export declare const takingAdvance: (city: City) => Promise<unknown> | null;
/** Keeps `pending` as `city`'s, for `takingAdvance`, until it settles, and gives it back. */
export declare const whileTakingAdvance: (
  city: City,
  pending: Promise<void>
) => Promise<void>;
