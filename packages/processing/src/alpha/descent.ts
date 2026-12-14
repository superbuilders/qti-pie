/**
 * Recursion on an explicit stack: a recursive reader or evaluator written as generators, each
 * recursive call a {@link descend}, run by {@link settled}, whose loop holds every pending call on
 * a heap-allocated stack. So a text or tree of any depth costs memory linear in its depth and never
 * exhausts the call stack, and the code keeps the shape of the recursion it replaces.
 *
 * A call is a {@link Descent}: a generator that yields only the requests {@link descend} makes and
 * returns its result. `yield* descend(step)` hands `step` to the driver and resumes with its
 * result; delegation stays one level deep whatever the depth, since the driver, not `yield*`, runs
 * `step`.
 *
 * @module
 */
import { invariant } from "#processing/invariant.ts";

/**
 * A request a descent makes of the driver: run a call to its end.
 */
export interface Request {
  readonly call: Generator<Request, void, undefined>;
}

/**
 * A computation that may descend: it yields requests and returns its result.
 */
export type Descent<T> = Generator<Request, T, undefined>;

/**
 * A call whose result is kept where its caller reads it.
 *
 * @param step - The call.
 * @param keep - Where its result goes.
 * @yields {Request} The call's own requests.
 */
const kept = function* kept<T>(
  step: Descent<T>,
  keep: (result: T) => void,
): Generator<Request, void, undefined> {
  keep(yield* step);
};

/**
 * Descend into a call: the driver runs it on its own stack, and this resumes with its result.
 *
 * @param step - The call.
 * @yields {Request} The one request that runs the call.
 * @returns Its result.
 */
export const descend = function* descend<T>(step: Descent<T>): Descent<T> {
  let result: { readonly value: T } | undefined;
  yield {
    call: kept(step, (value) => {
      result = { value };
    }),
  };
  invariant(result !== undefined, "a descended call returns before its caller resumes");

  return result.value;
};

/**
 * Run a descent to its end, every call it makes on the driver's stack.
 *
 * @param step - The descent.
 * @returns Its result.
 */
export const settled = <T>(step: Descent<T>): T => {
  let result: { readonly value: T } | undefined;
  const stack: Generator<Request, void, undefined>[] = [
    kept(step, (value) => {
      result = { value };
    }),
  ];
  for (let top = stack.at(-1); top !== undefined; top = stack.at(-1)) {
    const next = top.next();
    if (next.done === true) {
      stack.pop();
    } else {
      stack.push(next.value.call);
    }
  }

  invariant(result !== undefined, "a settled descent returns");

  return result.value;
};
