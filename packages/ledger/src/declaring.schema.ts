/**
 * What every builder over the delivery level holds to so an installation describes what it builds:
 * each builder runs once per level, and each result carries the declarations it built.
 *
 * - **Once per level** ({@link perLevel}, {@link perLevelNamed}). A query is a declaration, and an
 *   installation holds one declaration of a name (grizzle's descOf refuses a second, GZ0104). The
 *   graded writes compose the sitting programs, the close, the grades and what settles again for
 *   every write, so a builder that made its queries anew at each call would make a second
 *   `openVisit` for the second write. A builder of the level is a function of the level: the first
 *   call builds, and every later call over the same level answers that same result, its queries the
 *   same objects.
 * - **Its declarations** ({@link declaring}). descOf reaches a declaration only through a module's
 *   exports, and a query read by a transition or by another query that no module exports is refused
 *   (GZ0105). So each builder's result carries `declarations`: every query it built and every query
 *   of what it composes, each once, for the instantiating module to export (`export const
 *   sittingProgramDeclarations = sittingPrograms.declarations`).
 *
 * @module
 */
import type { Declaration } from "@qti-pie/qti/level.schema.ts";

/**
 * A builder's result as it carries its declarations: every query and layer it built and every one
 * of what it composes, each once.
 */
export interface Declared {
  readonly declarations: ReadonlyArray<Declaration>;
}

/**
 * Whether a value is a declaration: grizzle's every declaration carries its `decl` (schema's
 * `isDecl`).
 *
 * @param value - The value.
 * @returns Whether it is one.
 */
const isDeclaration = (value: Declaration | Declared): value is Declaration => "decl" in value;

/**
 * A builder's result with its declarations: each of `parts` that is a declaration, and the
 * declarations each part carries, in order, each once.
 *
 * @param result - The builder's result, a fresh object of the builder's own, which this extends.
 * @param parts - The declarations it built and the results of the builders it composes.
 * @returns The result, carrying `declarations`.
 */
export const declaring = <const R extends object>(
  result: R,
  parts: ReadonlyArray<Declaration | Declared>,
): R & Declared => {
  const declarations: Array<Declaration> = [];
  const seen = new Set<Declaration>();
  const add = (declaration: Declaration): void => {
    if (!seen.has(declaration)) {
      seen.add(declaration);
      declarations.push(declaration);
    }
  };
  for (const part of parts) {
    if (isDeclaration(part)) {
      add(part);
    }
    if ("declarations" in part) {
      part.declarations.forEach(add);
    }
  }

  return Object.assign(result, { declarations });
};

/**
 * A builder over a level, run once per level: the first call over a level builds, every later call
 * over it answers the same result.
 *
 * @param build - The builder.
 * @returns The builder, once per level.
 */
export const perLevel = <const L extends object, const R>(
  build: (level: L) => R,
): ((level: L) => R) => {
  const built = new WeakMap<L, R>();

  return (level) => {
    const held = built.get(level);
    if (held !== undefined) {
      return held;
    }
    const made = build(level);
    built.set(level, made);

    return made;
  };
};

/**
 * A builder of a named query over a level, run once per name and level: the first call of a name
 * over a level builds, every later call of that name over it answers the same query.
 *
 * @param build - The builder, by the query's name and the level.
 * @returns The builder, once per name and level.
 */
export const perLevelNamed = <const L extends object, const R>(
  build: (name: string, level: L) => R,
): ((name: string, level: L) => R) => {
  const built = new WeakMap<L, Map<string, R>>();

  return (name, level) => {
    const named = built.get(level) ?? new Map<string, R>();
    built.set(level, named);
    const held = named.get(name);
    if (held !== undefined) {
      return held;
    }
    const made = build(name, level);
    named.set(name, made);

    return made;
  };
};
