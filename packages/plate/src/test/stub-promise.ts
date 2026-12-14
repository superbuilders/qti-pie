/**
 * The promise a test's stub of a browser object holds, settled when the test says: an animation's
 * `finished` at its end, a late font face's `loaded` at its load. A suite awaits a frame's message
 * through its own bounded wait, never through a promise of this kind (the lint holds the boot's vm
 * suite to it, `no-restricted-properties` on `Promise.withResolvers`).
 *
 * @module
 */

/**
 * A promise a stub holds, and the call that settles it.
 */
export interface StubPromise {
  readonly settle: () => void;
  readonly settled: Promise<null>;
}

/**
 * Make a promise a stub holds, unsettled until its `settle` is called.
 *
 * @returns The promise and its settle.
 */
export const stubPromise = (): StubPromise => {
  const { promise, resolve } = Promise.withResolvers<null>();

  return {
    settle: () => {
      resolve(null);
    },
    settled: promise,
  };
};
