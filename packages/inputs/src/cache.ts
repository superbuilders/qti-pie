/**
 * The cache every public input of qti-pie's suites is fetched into, `.cache/qti-pie` under `HOME`,
 * and the path of one input inside it.
 *
 * @module
 */
import { Config } from "effect";

/**
 * The cache, `${HOME}/.cache/qti-pie`, which every input's path is relative to.
 */
export const cacheDirectory: Config.Config<string> = Config.NonEmptyString("HOME").pipe(
  Config.map((home) => `${home}/.cache/qti-pie`),
);

/**
 * The absolute path of an input in the cache.
 *
 * @param path - The input's path relative to {@link cacheDirectory}, such as `qti3/xsd`.
 * @returns The setting that gives it; reading it fails with a `ConfigError` when `HOME` is unset or
 *   empty.
 */
export const inCache = (path: string): Config.Config<string> =>
  cacheDirectory.pipe(Config.map((root) => `${root}/${path}`));
