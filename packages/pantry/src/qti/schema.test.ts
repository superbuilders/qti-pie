/**
 * The composition of `Qti`, its roles `Uploader` and `Author` and their logins against the W5
 * amendment's §C table, the specification of which module exports which law array and which
 * relations: each law array is in the schema once, nothing else is, no relation is `mutable`, both
 * roles hold every stored relation whole, the uploader role writes every one and the author role
 * none, and each login opens its one role.
 */
import { assert, describe, it } from "@effect/vitest";
import type * as g from "@bjornpagen/grizzle";
import { Predicate } from "effect";
import * as install from "#pantry/grammar/install.ts";
import * as attributes from "#pantry/qti/attributes.ts";
import { attributeLaws } from "#pantry/qti/attributes.ts";
import * as catalog from "#pantry/qti/catalog.ts";
import { catalogLaws } from "#pantry/qti/catalog.ts";
import * as chardata from "#pantry/qti/chardata.ts";
import { chardataLaws } from "#pantry/qti/chardata.ts";
import * as dataSsml from "#pantry/qti/data-ssml.ts";
import { dataSsmlLaws } from "#pantry/qti/data-ssml.ts";
import * as declarations from "#pantry/qti/declarations.ts";
import * as expressionTypes from "#pantry/qti/expression-types.ts";
import * as expressions from "#pantry/qti/expressions.ts";
import { expressionLaws } from "#pantry/qti/expressions.ts";
import * as html from "#pantry/qti/html.ts";
import { htmlLaws } from "#pantry/qti/html.ts";
import * as identity from "#pantry/qti/identity.ts";
import { identityLaws } from "#pantry/qti/identity.ts";
import * as interactions from "#pantry/qti/interactions.ts";
import { interactionLaws } from "#pantry/qti/interactions.ts";
import * as mapping from "#pantry/qti/mapping.ts";
import * as metadata from "#pantry/qti/metadata.ts";
import * as node from "#pantry/qti/node.ts";
import { nodeLaws } from "#pantry/qti/node.ts";
import * as mathml from "#pantry/qti/mathml.ts";
import { mathmlLaws } from "#pantry/qti/mathml.ts";
import * as operators from "#pantry/qti/operators.ts";
import { operatorLaws } from "#pantry/qti/operators.ts";
import * as pkg from "#pantry/qti/package.ts";
import { packageLaws } from "#pantry/qti/package.ts";
import { queryLawsByName } from "#pantry/qti/queries.ts";
import { Qti } from "#pantry/qti/schema.ts";
import { logins } from "#pantry/installations.ts";
import { Author, Uploader } from "#pantry/qti/roles.ts";
import * as tests from "#pantry/qti/tests.ts";
import { testLaws } from "#pantry/qti/tests.ts";

/**
 * Each §C module composed so far, with the law array it exports, by the name §C gives it.
 */
const composedLaws: readonly (readonly [string, readonly g.Statement[]])[] = [
  ["src/qti/node.ts nodeLaws", nodeLaws],
  ["src/qti/chardata.ts chardataLaws", chardataLaws],
  ["src/qti/attributes.ts attributeLaws", attributeLaws],
  ["src/qti/package.ts packageLaws", packageLaws],
  ["src/qti/identity.ts identityLaws", identityLaws],
  ["src/qti/tests.ts testLaws", testLaws],
  ["src/qti/interactions.ts interactionLaws", interactionLaws],
  ["src/qti/expressions.ts expressionLaws", expressionLaws],
  ["src/qti/html.ts htmlLaws", htmlLaws],
  ["src/qti/operators.ts operatorLaws", operatorLaws],
  ["src/qti/mathml.ts mathmlLaws", mathmlLaws],
  ["src/qti/catalog.ts catalogLaws", catalogLaws],
  ["src/qti/data-ssml.ts dataSsmlLaws", dataSsmlLaws],
  [
    "src/qti/queries.ts queryLawsByName, the rules over the queries",
    queryLawsByName.flatMap((byName: Readonly<Partial<Record<string, readonly g.Statement[]>>>) =>
      Object.values(byName).flatMap((statements) => statements ?? []),
    ),
  ],
];

/**
 * Each §C module composed so far, as its namespace: every roster, closed relation and relation it
 * exports is one of `Qti`'s members.
 */
const composedModules = [
  ["src/grammar/install.ts", install],
  ["src/qti/node.ts", node],
  ["src/qti/chardata.ts", chardata],
  ["src/qti/attributes.ts", attributes],
  ["src/qti/package.ts", pkg],
  ["src/qti/identity.ts", identity],
  ["src/qti/declarations.ts", declarations],
  ["src/qti/tests.ts", tests],
  ["src/qti/mapping.ts", mapping],
  ["src/qti/interactions.ts", interactions],
  ["src/qti/metadata.ts", metadata],
  ["src/qti/expressions.ts", expressions],
  ["src/qti/expression-types.ts", expressionTypes],
  ["src/qti/html.ts", html],
  ["src/qti/operators.ts", operators],
  ["src/qti/mathml.ts", mathml],
  ["src/qti/catalog.ts", catalog],
  ["src/qti/data-ssml.ts", dataSsml],
] as const;

/**
 * The kinds of a schema member's value: a stored relation, a roster, a closed relation, and a
 * derived one, a query of the level of queries (`#pantry/qti/queries.ts`).
 */
const memberKinds: ReadonlySet<unknown> = new Set([
  "closed",
  "closedRelation",
  "derived",
  "relation",
]);

/**
 * Whether the author role holds a member of `Qti` whole: a stored relation and a roster; never a
 * closed relation, whose rows the role reads inline, nor a derived one, stored or not, which no
 * role holds as an entry: a role reads a stored one's table through its whole view, since it holds
 * every relation the definition reads whole (grizzle's README, "Derived tables").
 *
 * @param member - A member of `Qti`.
 * @returns Whether the role holds it whole.
 */
const heldWhole = (member: (typeof Qti.relations)[keyof typeof Qti.relations]): boolean =>
  member.kind !== "derived" && member.kind !== "closedRelation";

describe("qti/schema.ts, composed", () => {
  it("holds every roster, closed relation and relation each composed module exports, under its own name", () => {
    assert.deepStrictEqual(
      composedModules.flatMap(([module, exports]) =>
        Object.entries(exports).flatMap(([name, value]) => {
          if (!Predicate.hasProperty(value, "kind") || !memberKinds.has(value.kind)) {
            return [];
          }

          const member: unknown = Object.getOwnPropertyDescriptor(Qti.relations, name)?.value;

          return [
            ...(Predicate.hasProperty(value, "name") && value.name === name
              ? []
              : [`${module} exports ${name} under another name`]),
            ...(member === value ? [] : [`${module} exports ${name}, which Qti does not hold`]),
          ];
        }),
      ),
      [],
      "every member a composed module exports is Qti's, under its own name",
    );
  });

  it("holds each module's law array once, each statement once, and no other statement", () => {
    const seen = new Map<g.Statement, string>();
    const repeats = composedLaws.flatMap(([module, laws]) =>
      laws.flatMap((law) => {
        const first = seen.get(law);
        if (first !== undefined) {
          return [`${module} repeats a statement of ${first}`];
        }

        seen.set(law, module);

        return [];
      }),
    );

    assert.deepStrictEqual(repeats, [], "each statement exported once");
    assert.deepStrictEqual(
      Qti.statements.flatMap((law) =>
        seen.has(law) ? [] : [`Qti holds a statement no composed module exports: ${law.kind}`],
      ),
      [],
      "every statement of Qti exported by a composed module",
    );
    assert.strictEqual(Qti.statements.length, seen.size);
  });

  it("declares no relation mutable", () => {
    const statements: readonly g.Statement[] = Qti.statements;

    assert.deepStrictEqual(
      statements.filter((statement) => statement.kind === "mutable"),
      [],
    );
  });
});

/**
 * The names of the relations of `Qti` a role holds whole: every one but the closed and the derived
 * relations.
 */
const wholeNames = Object.entries(Qti.relations).flatMap(([name, member]) =>
  heldWhole(member) ? [name] : [],
);

/**
 * The names of `Qti`'s stored relations, each closed, which a role that publishes inserts.
 */
const storedNames = Object.entries(Qti.relations).flatMap(([name, member]) =>
  member.kind === "relation" ? [name] : [],
);

/**
 * Assert that a role over `Qti` holds every stored relation and roster of `Qti` whole, each the
 * schema's own member under its own name, and no closed or derived relation.
 *
 * @param role - The role.
 * @param role.relations - Its entries, by name.
 */
const assertHoldsQtiWhole = (role: { readonly relations: object }): void => {
  for (const [name, member] of Object.entries(Qti.relations)) {
    const entry: unknown = Object.getOwnPropertyDescriptor(role.relations, name)?.value;

    assert.strictEqual(entry, heldWhole(member) ? member : undefined, name);
  }

  assert.sameMembers(Object.keys(role.relations), wholeNames);
};

describe("qti/roles.ts, the entries", () => {
  it("the uploader role holds every stored relation and roster of Qti whole, and no closed or derived relation, as grizzle requires of a role that runs a program over Qti", () => {
    assertHoldsQtiWhole(Uploader);
  });

  it("the author role holds every stored relation and roster of Qti whole, and no closed or derived relation", () => {
    assertHoldsQtiWhole(Author);
  });
});

describe("qti/roles.ts, the writes", () => {
  it("the uploader role inserts exactly Qti's stored relations and updates none", () => {
    assert.sameMembers([...Uploader.insert], storedNames);
    assert.deepStrictEqual([...Uploader.write], []);
  });

  it("the author role writes nothing", () => {
    assert.deepStrictEqual([...Author.insert, ...Author.write], []);
  });
});

/**
 * Pantry's own installation's two logins, as its configuration lists them.
 */
const [uploaderApp, authorApp] = logins;

describe("qti/logins.ts, the applications", () => {
  it("the uploader application opens the uploader role, and only it", () => {
    assert.sameMembers(Object.keys(uploaderApp.roles), ["uploader"]);
    assert.strictEqual(uploaderApp.roles.uploader.role, Uploader);
  });

  it("the author application opens the author role, and only it", () => {
    assert.sameMembers(Object.keys(authorApp.roles), ["author"]);
    assert.strictEqual(authorApp.roles.author.role, Author);
  });
});
