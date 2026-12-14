/**
 * The server's module in place of MathLive's as Alpha loads it
 * (`#plate/alpha/math-entry/mathlive.ts`): it loads nothing of MathLive's and makes no field.
 * Plate's imports map gives a page, under `browser`, the module that loads MathLive; and every
 * server build, under `react-server`, `edge-light`, `workerd` or `worker` ahead of `browser`, or
 * under `node` without `browser`, this one. Under
 * `node` MathLive's own entry is its server build, `mathlive-ssr.min.mjs`, which has no field
 * element, so a server build that compiled the island's `import()` of the page's module would
 * refuse its named import; and no server needs MathLive's browser build. Plate's module graph is
 * held to it from the repository's root (`#tools/module-graph.test.ts`).
 *
 * The island makes its field once it mounts (`#plate/alpha/math-entry/math-entry.tsx`), which a
 * server never does: its markup holds the field's place, an empty span. So {@link madeField} runs
 * only where a page's build resolved a server runtime's condition, or `node` without `browser`, and
 * it says so.
 *
 * @module
 * @see {@link https://github.com/arnog/mathlive/blob/v0.105.3/package.json | MathLive 0.105.3's package.json, its exports map}
 */
import type { FieldMaker } from "#plate/alpha/math-entry/field.ts";
import { Data } from "effect";

/**
 * A page asked for a math field from the server's module: the host's page build resolved plate's
 * `#plate/alpha/math-entry/mathlive.ts` under a server runtime's condition (`react-server`,
 * `edge-light`, `workerd` or `worker`), or under `node` without `browser`, so it loaded no MathLive
 * and the child gets no field.
 */
export class MathFieldOffPage extends Data.TaggedError("MathFieldOffPage")<{
  /**
   * The specifier the page's build resolved to the server's module.
   */
  readonly specifier: string;
}> {
  /**
   * What was resolved under which conditions, and how the host's page build must resolve it.
   */
  override get message(): string {
    return `Alpha's math entry asked for a math field from no-mathlive.ts, the module a server build takes for ${this.specifier}: the host's page build resolved it under react-server, edge-light, workerd or worker, or under node without browser. Build the page with the browser condition and none of react-server, edge-light, workerd or worker, as every browser bundler's client build does, and webpack's electron-renderer and nwjs targets with node beside it.`;
  }
}

/**
 * Refuse to make a math field: a server makes none, and a page that reaches this module was built
 * under a server's conditions ({@link MathFieldOffPage}).
 *
 * @returns Never: it throws.
 */
export const madeField: FieldMaker = () => {
  throw new MathFieldOffPage({ specifier: "#plate/alpha/math-entry/mathlive.ts" });
};
