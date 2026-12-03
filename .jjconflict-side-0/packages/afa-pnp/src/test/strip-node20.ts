/**
 * Test support, loaded with `--import` before anything else: delete every JavaScript built-in that
 * Node 22 or a later Node added and Node 20 lacks, so a process that runs the package after it
 * fails where the package needs one, as it would on Node 20 (AlphaTest's Lambdas run
 * `nodejs20.x`).
 *
 * @module
 */

/**
 * The built-ins Node 20 lacks, each as its holder and its name: the set methods (Node 22), the
 * iterator helpers (`Iterator`, Node 22), `Error.isError` (Node 24), `Object.groupBy` and
 * `Map.groupBy` (Node 21), `Promise.withResolvers` (Node 22), `Promise.try` (Node 24),
 * `Array.fromAsync` (Node 22), `RegExp.escape` (Node 24), `URL.parse` (Node 22), `Float16Array`
 * and `Math.f16round` (Node 24), `Math.sumPrecise`, `Uint8Array`'s base64 and hex methods and
 * `Atomics.pause` (Node 25).
 */
const absent: readonly (readonly [object, string])[] = [
  ...[
    "union",
    "intersection",
    "difference",
    "symmetricDifference",
    "isSubsetOf",
    "isSupersetOf",
    "isDisjointFrom",
  ].map((name) => [Set.prototype, name] as const),
  [globalThis, "Iterator"],
  [Error, "isError"],
  [Object, "groupBy"],
  [Map, "groupBy"],
  [Promise, "withResolvers"],
  [Promise, "try"],
  [Array, "fromAsync"],
  [RegExp, "escape"],
  [URL, "parse"],
  [globalThis, "Float16Array"],
  [Math, "f16round"],
  [Math, "sumPrecise"],
  [Uint8Array, "fromBase64"],
  [Uint8Array, "fromHex"],
  [Uint8Array.prototype, "toBase64"],
  [Uint8Array.prototype, "toHex"],
  [Atomics, "pause"],
];

for (const [holder, name] of absent) {
  Reflect.deleteProperty(holder, name);
}
