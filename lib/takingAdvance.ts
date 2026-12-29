import City from '@civ-clone/core-city/City';

const taking: WeakMap<City, Promise<unknown>> = new WeakMap();

/**
 * The choice of an advance to take for capturing `city`, while its captor has yet to make it, or `null`. A capture's
 *  other rules don't wait for it, so one that depends on what the captor knows after it (the original's capture stops
 *  until it's made) waits for this. Settled once the advance is known; not saved.
 */
export const takingAdvance = (city: City): Promise<unknown> | null =>
  taking.get(city) ?? null;

/** Keeps `pending` as `city`'s, for `takingAdvance`, until it settles, and gives it back. */
export const whileTakingAdvance = async (
  city: City,
  pending: Promise<void>
): Promise<void> => {
  taking.set(city, pending);

  try {
    await pending;
  } finally {
    if (taking.get(city) === pending) {
      taking.delete(city);
    }
  }
};
