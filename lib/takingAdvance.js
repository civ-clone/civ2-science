"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.whileTakingAdvance = exports.takingAdvance = void 0;
const taking = new WeakMap();
/**
 * The choice of an advance to take for capturing `city`, while its captor has yet to make it, or `null`. A capture's
 *  other rules don't wait for it, so one that depends on what the captor knows after it (the original's capture stops
 *  until it's made) waits for this. Settled once the advance is known; not saved.
 */
const takingAdvance = (city) => { var _a; return (_a = taking.get(city)) !== null && _a !== void 0 ? _a : null; };
exports.takingAdvance = takingAdvance;
/** Keeps `pending` as `city`'s, for `takingAdvance`, until it settles, and gives it back. */
const whileTakingAdvance = async (city, pending) => {
    taking.set(city, pending);
    try {
        await pending;
    }
    finally {
        if (taking.get(city) === pending) {
            taking.delete(city);
        }
    }
};
exports.whileTakingAdvance = whileTakingAdvance;
//# sourceMappingURL=takingAdvance.js.map