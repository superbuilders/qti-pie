/**
 * The grader's isolation (`#ledger/grader-access.schema.ts`), now grizzle's (lane N-GRANTS, derived
 * least privilege). Over the real level chain an application composes (qtiStoredOf → qtiOf →
 * rubricsOf → registryOf → ledgerOf → deliveryOf, under a probe root and learner type, with a
 * stand-in Session and ClerkAccount as a root access level below the ledger), the grader's
 * principal states exactly one scope, through the learner binding's mapping, the content layer it
 * opens, and no policy; the guarantee that keeps a scope whole, as a pure walk of the composed
 * chain: every column the ledger names `child`, `person` or `learner` is of the root's learner
 * type; and a column so named of another type is refused here, at the call's types and at the
 * build. Over a small chain grizzle's compiler builds (an access root, a content root, an
 * application level with one learner's relation, pinned and keyed programs), the grader compiles,
 * and grizzle refuses every way out of its scope (GZ0718): a policy beside the scope, an opened
 * layer holding a learner's column, a mapping whose source is not its key, a claim of another type,
 * a policy no program touches (GZ0718), and a program taking the learner as a parameter, at that
 * parameter (GZ0719).
 *
 * The oracle is grizzle itself: the principal's lowered description, and the refusals of the
 * compiler built at the harness's grizzle (`#ledger/test/compile.ts`). No database.
 *
 * @module
 */
import { relative, resolve } from "node:path";
import { isDeepStrictEqual } from "node:util";
import * as g from "@bjornpagen/grizzle/schema";
import { assert, describe, it } from "@effect/vitest";
import { regex } from "arkregex";
import { levelOver, rootLevel } from "@qti-pie/qti/level.schema.ts";
import { qtiOf } from "@qti-pie/qti/qti/schema.schema.ts";
import { qtiStoredOf } from "@qti-pie/qti/qti/stored.schema.ts";
import { deliveryOf } from "#ledger/delivery.schema.ts";
import { graderAccessOf, type LearnerColumnsTyped } from "#ledger/grader-access.schema.ts";
import { learnerPinOf, ledgerOf } from "#ledger/ledger.schema.ts";
import { registryOf } from "#ledger/registry/levels.schema.ts";
import { customOperators } from "#ledger/registry/operators.schema.ts";
import { rubricsOf } from "#ledger/rubrics.schema.ts";
import { compile, type Compiled } from "#ledger/test/compile.ts";

/**
 * How a declaration lowers, where it does.
 */
type Lowers = Extract<g.Principal["decl"]["lowering"], { readonly kind: "lowers" }>["lower"];
/**
 * What a lowering resolves names through.
 */
type Lower = Parameters<Lowers>[0];

/**
 * One rubric grader of the roster, as an application's would name one.
 */
const grader = {
  class: "rubric-score",
  criteria: "{{rubric}}",
  effort: "high",
  endpoint: "https://gateway.invalid/v1",
  instructions: "Score from 0 to {{maximum}}.",
  maxOutputTokens: 128_000,
  vendor: "vercel-ai-gateway",
  version: "rubric-score-1",
} as const;

/**
 * The probe application's learner type, declared as an application's is, metis's TimebackUser
 * exactly: printable ASCII of 1 to 255 characters (a OneRoster sourcedId), within the ledger's key
 * bound.
 */
const ProbeLearner = g.refinement(
  "ProbeLearner",
  g.str.matchingWithin(g.regex("^[\\x20-\\x7E]{1,255}$"), 255),
);

const documents = qtiStoredOf("probe");
const traits = qtiOf("probe", documents);
const rubrics = rubricsOf("probe", traits);
const registry = registryOf("probe", rubrics, {
  catEngines: [{ engine: "probe-engine", hrefs: ["https://engine.invalid/cat"] }],
  graders: [grader],
  operators: customOperators,
});
/**
 * A Clerk user's id, the stand-in's.
 */
const ClerkUser = g.str.matchingWithin(g.regexDotAll("^.+$"), 255);
/**
 * The stand-in session: the verified Clerk user, no learner claim of its own.
 */
const Session = g.claims("Session", { sub: ClerkUser }, g.fromToken);
/**
 * The stand-in account: a Clerk user beside the learner they sign in as.
 */
const ClerkAccount = g.relation("ClerkAccount", { clerk: ClerkUser, person: ProbeLearner }, (r) => [
  r.clerk,
]);
/**
 * The stand-in's access level, a root below the ledger as metis's Access and Auth layers are: the
 * session and the account.
 */
const access = rootLevel("probe_access", [ClerkAccount], [Session]);
/**
 * The stand-in's learner: its type, and the session's `sub` through the account to its `person`.
 */
const learner = {
  claimKey: "sub",
  claims: Session,
  columns: (a: typeof ClerkAccount.row) => [a.clerk, a.person] as const,
  layer: access.layer,
  mapping: ClerkAccount,
  type: ProbeLearner,
} as const;
const ledger = ledgerOf("probe", registry, learner);
const delivery = deliveryOf("probe", ledger);

/**
 * A learner's relation of the application's own whose learner column is named neither `child` nor
 * `person`.
 */
const PupilNote = g.relation("PupilNote", { note: g.str.bytes(64), pupil: ProbeLearner }, (r) => [
  r.pupil,
  r.note,
]);
/**
 * The stand-in application's top level, over delivery, carrying its learner up as deliveryOf does.
 */
const app = Object.freeze({
  ...levelOver("probe_app", [delivery], [PupilNote], []),
  learner: delivery.learner,
});
/**
 * One tiny program: the learner a Clerk user signs in as.
 */
const personOf = g
  .query("personOf", access.layer)
  .params({ clerk: ClerkUser })
  .rule((r, p) => {
    const { a } = r.vars({ a: ClerkAccount });

    return r.atom(ClerkAccount, { clerk: p.clerk, person: a.person }).project({ person: a.person });
  });

const graderAccess = graderAccessOf({
  connections: 1,
  level: app,
  opens: [registry.layer],
  reads: [personOf],
  slaMillis: 1_000,
  updates: [],
});

/**
 * A relation whose `person` is a plain text, not the learner type.
 */
const PlainPerson = g.relation(
  "PlainPerson",
  { note: g.str.bytes(64), person: g.str.bytes(64) },
  (r) => [r.person],
);

/**
 * The probe application's level with {@link PlainPerson} beside its own relations.
 */
const mistyped = Object.freeze({
  ...levelOver("probe_mistyped", [delivery], [PlainPerson], []),
  learner: delivery.learner,
});

/**
 * The names a column of a learner goes by.
 */
const learnerNames: ReadonlySet<string> = new Set(["child", "person", "learner"]);

/**
 * The composed chain's relations held to the learner type by tsc: a `child`, `person` or `learner`
 * column of another type in any of them is a type error here.
 */
const chainTyped: LearnerColumnsTyped<typeof delivery.relations, typeof ProbeLearner> =
  delivery.relations;

describe("the ledger's learner columns", () => {
  it("are every one of the root's learner type, in every relation of the composed chain", () => {
    const columns = Object.values(chainTyped).flatMap((value: unknown) =>
      typeof value === "object" &&
      value !== null &&
      "row" in value &&
      "name" in value &&
      typeof value.row === "object"
        ? Object.entries(value.row ?? {}).map(([attribute, field]: [string, unknown]) => ({
            column: `${String(value.name)}.${attribute}`,
            learnerTyped:
              typeof field === "object" &&
              field !== null &&
              "ty" in field &&
              isDeepStrictEqual(field.ty, ProbeLearner.ty),
            named: learnerNames.has(attribute),
          }))
        : [],
    );
    assert.isAbove(columns.filter((c) => c.named).length, 0);
    assert.deepStrictEqual(
      columns.filter((c) => c.named && !c.learnerTyped).map((c) => c.column),
      [],
    );
  });
});

/**
 * The grader's principal, lowered: the description grizzle's engine derives its privileges, RLS and
 * grants from, and every name the lowering reached that a policy must not (another installation's
 * declaration, a program parameter), through a lowering that names each declaration by its own
 * name: enough to read a policy's relation and rule.
 */
const principalLowered = (() => {
  const strays: Array<string> = [];
  const lower: Lower = {
    foreign: (decl) => {
      strays.push(`foreign ${decl.decl.name}`);

      return { layer: "", root: "" };
    },
    fresh: (base) => base,
    recipients: (publication) => {
      strays.push(`recipients ${publication.decl.name}`);

      return [{ installation: "", principal: "" }];
    },
    ref: (decl) => decl.decl.name,
    rows: (name) => {
      strays.push(`rows ${name}`);

      return { kind: "param", name };
    },
    spanned: (node) => node,
  };
  const lowering = graderAccess.principal.decl.lowering;
  if (lowering.kind !== "lowers") {
    throw new Error("the grader's principal does not lower");
  }
  const lowered = lowering.lower(lower);
  if (lowered.kind !== "principal") {
    throw new Error(`the grader's principal lowered as ${lowered.kind}`);
  }

  return { node: lowered.node, strays: Object.freeze([...strays]) };
})();

describe("the grader's principal", () => {
  it("scopes every learner's row through the binding's mapping, opens the content layer, and states no policy", () => {
    const { node: principalDesc, strays } = principalLowered;
    assert.deepStrictEqual(strays, []);
    assert.deepStrictEqual(principalDesc.scopes, [
      {
        attribute: "sub",
        claims: "Session",
        refinement: "ProbeLearner",
        through: { kind: "mapping", relation: "ClerkAccount", source: "clerk", target: "person" },
      },
    ]);
    assert.deepStrictEqual(principalDesc.opens, [registry.layer.info.name]);
    assert.deepStrictEqual(principalDesc.claims, ["Session"]);
  });

  it("refuse a column named as a learner's of another type, at the call's types and at the build", () => {
    /**
     * The refusal tsc gives: a precisely typed level holding a plain-text `person`. Typed only,
     * never run.
     */
    const typed = () =>
      graderAccessOf({
        connections: 1,
        // @ts-expect-error PlainPerson.person is a text, not the level's learner type.
        level: mistyped,
        opens: [],
        reads: [],
        slaMillis: 1_000,
        updates: [],
      });
    assert.isFunction(typed);
    /**
     * The refusal tsc gives a mapping whose learner column is not of the learner type. Typed only,
     * never run.
     */
    const unmapped = () =>
      graderAccessOf({
        connections: 1,
        level: {
          ...app,
          learner: {
            ...learner,
            // @ts-expect-error The account's clerk is a text, not the level's learner type.
            columns: (a: typeof ClerkAccount.row) => [a.clerk, a.clerk] as const,
          },
        },
        opens: [],
        reads: [],
        slaMillis: 1_000,
        updates: [],
      });
    assert.isFunction(unmapped);
    /**
     * The same level with its record widened past its headings, which tsc cannot see into: the
     * build throws.
     */
    const widened: {
      readonly layer: g.Layer<string>;
      readonly relations: object;
      readonly learner: typeof learner;
    } = mistyped;
    assert.throws(
      () =>
        graderAccessOf({
          connections: 1,
          level: widened,
          opens: [],
          reads: [],
          slaMillis: 1_000,
          updates: [],
        }),
      Error,
    );
  });
});

/**
 * The small chain grizzle's compiler builds: a learner type, a session, the account mapping a Clerk
 * user to a learner.
 */
const MiniLearner = g.refinement(
  "MiniLearner",
  g.str.matchingWithin(g.regex("^[\\x20-\\x7E]{1,255}$"), 255),
);
const MiniSession = g.claims("MiniSession", { sub: ClerkUser }, g.fromToken);
const MiniAccount = g.relation("MiniAccount", { clerk: ClerkUser, person: MiniLearner }, (r) => [
  r.clerk,
]);
/**
 * The access root: the session and the account.
 */
const miniAccess = rootLevel("mini_access", [MiniAccount], [MiniSession]);
/**
 * Content, a root of its own: an item by its id.
 */
const Item = g.relation("Item", { id: g.int8, text: g.str.bytes(64) }, (r) => [r.id]);
/**
 * Content no program of the chain reads.
 */
const Tag = g.relation("Tag", { tag: g.str.bytes(64) }, (r) => [r.tag]);
const miniContent = rootLevel("mini_content", [Item, Tag], []);
/**
 * A learner's relation, keyed leading with its learner.
 */
const Note = g.relation("Note", { note: g.str.bytes(64), pupil: MiniLearner }, (r) => [
  r.pupil,
  r.note,
]);
/**
 * The learner: the session's `sub` through the account to its `person`.
 */
const miniLearner = {
  claimKey: "sub",
  claims: MiniSession,
  columns: (a: typeof MiniAccount.row) => [a.clerk, a.person] as const,
  layer: miniAccess.layer,
  mapping: MiniAccount,
  type: MiniLearner,
} as const;
/**
 * The application's level over both roots, carrying its learner.
 */
const miniApp = Object.freeze({
  ...levelOver("mini_app", [miniAccess, miniContent], [Note], []),
  learner: miniLearner,
});
const miniPin = learnerPinOf(miniLearner);
/**
 * The session's own notes, its learner pinned through the mapping.
 */
const ownNotes = g.query("ownNotes", miniApp.layer).rule((r) => {
  const { bindings, child } = miniPin.of(
    r.vars({ sessionLearner: miniPin.mapping }).sessionLearner,
  );
  const { note } = r.vars({ own: Note }).own;

  return r.atom(miniPin.mapping, bindings).atom(Note, { note, pupil: child }).project({ note });
});
/**
 * An item's text, by its key.
 */
const itemText = g
  .query("itemText", miniApp.layer)
  .params({ id: g.int8 })
  .rule((r, p) => {
    const { text } = r.vars({ item: Item }).item;

    return r.atom(Item, { id: p.id, text }).project({ text });
  });
/**
 * The chain's declarations: what an application's schema module exports beside its login.
 */
const miniLayers = Object.freeze([miniAccess.layer, miniContent.layer, miniApp.layer]);
/**
 * The grader over the small chain, the content root opened.
 */
const miniGrader = graderAccessOf({
  connections: 1,
  level: miniApp,
  opens: [miniContent.layer],
  reads: [ownNotes, itemText],
  slaMillis: 1_000,
  updates: [],
});
/**
 * The scope a principal of the small chain states, the grader's.
 */
const miniScope = g.scopeThrough(MiniLearner, MiniSession, "sub", MiniAccount, (a) => [
  a.clerk,
  a.person,
]);

/**
 * `Item` as a whole word of a refusal's message, never a part of another name (`ItemText`).
 */
const itemWord = regex("\\bItem\\b");

/**
 * A planted read of a learner's notes that takes the learner from its caller: under the grader's
 * scope no program may take a parameter reaching the learner type, so no caller can name another
 * learner (GZ0719, ParameterOfScope).
 */
const notesOf = g
  .query("notesOf", miniApp.layer)
  .params({ pupil: MiniLearner })
  .rule((r, p) => {
    const { note } = r.vars({ named: Note }).named;

    return r.atom(Note, { note, pupil: p.pupil }).project({ note });
  });

/**
 * This file, as a path from the repository's root, the form a span names its file by.
 */
const here = relative(resolve(import.meta.dirname, "../../.."), import.meta.filename);

/**
 * The GZ0718 refusals a compile answered.
 *
 * @param compiled - The compile's answer.
 * @returns Each GZ0718 refusal's message.
 */
const policyRefusals = (compiled: Compiled): ReadonlyArray<string> =>
  compiled.kind === "refused" ? compiled.refusals.map((r) => `${r.code} ${r.message}`) : [];

describe("grizzle's compiled isolation", () => {
  it("compiles the grader: its scope through the mapping, its opened content and a read of it", async () => {
    const contentGrader = graderAccessOf({
      connections: 1,
      level: miniApp,
      opens: [miniContent.layer],
      reads: [itemText],
      slaMillis: 1_000,
      updates: [],
    });
    const compiled = await compile({
      itemText,
      layers: miniLayers,
      login: contentGrader.login,
      principal: contentGrader.principal,
    });
    assert.deepStrictEqual(
      compiled,
      { kind: "generated" },
      JSON.stringify(compiled).slice(0, 4000),
    );
  });

  /**
   * Compiles the grader's read of the session's own notes, its learner pinned through the mapping
   * (`learnerPinOf`).
   */
  const compilesPinnedRead = async () => {
    const compiled = await compile({
      itemText,
      layers: miniLayers,
      login: miniGrader.login,
      ownNotes,
      principal: miniGrader.principal,
    });
    assert.deepStrictEqual(
      compiled,
      { kind: "generated" },
      JSON.stringify(compiled).slice(0, 4000),
    );
  };
  it(
    "compiles a read of the session's own learner's rows, pinned through the mapping",
    compilesPinnedRead,
  );

  it("refuses a policy beside the scope covering its relation (BesideScope)", async () => {
    const principal = g.principal(
      "beside",
      miniApp.layer,
      [MiniSession],
      [ownNotes],
      [],
      [],
      [],
      [g.policy(Note, g.allTuples)],
      [miniScope],
      [],
    );
    const login = g.loginRole("beside", miniApp.layer, [principal], 1, 1_000);
    const refused = policyRefusals(
      await compile({ layers: miniLayers, login, ownNotes, principal }),
    );
    assert.isAbove(
      refused.filter(
        (m) => m.startsWith("GZ0718 ") && m.includes("Note") && m.toLowerCase().includes("scope"),
      ).length,
      0,
      refused.join("\n"),
    );
  });

  it("refuses an opened layer holding a learner's column (OpenBesideScope)", async () => {
    const opened = graderAccessOf({
      connections: 1,
      level: miniApp,
      opens: [miniApp.layer],
      reads: [ownNotes, itemText],
      slaMillis: 1_000,
      updates: [],
    });
    const refused = policyRefusals(
      await compile({
        itemText,
        layers: miniLayers,
        login: opened.login,
        ownNotes,
        principal: opened.principal,
      }),
    );
    assert.isAbove(
      refused.filter((m) => m.startsWith("GZ0718 ") && m.toLowerCase().includes("open")).length,
      0,
      refused.join("\n"),
    );
  });

  it("refuses a mapping whose source is not its whole key (ScopeSourceNotKey)", async () => {
    const WideAccount = g.relation(
      "WideAccount",
      { clerk: ClerkUser, person: MiniLearner },
      (r) => [r.clerk, r.person],
    );
    const wideAccess = rootLevel("wide_access", [WideAccount], [MiniSession]);
    const wideApp = levelOver("wide_app", [wideAccess, miniContent], [Note], []);
    const scope = g.scopeThrough(MiniLearner, MiniSession, "sub", WideAccount, (a) => [
      a.clerk,
      a.person,
    ]);
    const principal = g.principal(
      "wide",
      wideApp.layer,
      [MiniSession],
      [],
      [],
      [],
      [],
      [],
      [scope],
      [],
    );
    const login = g.loginRole("wide", wideApp.layer, [principal], 1, 1_000);
    const refused = policyRefusals(
      await compile({
        layers: [wideAccess.layer, miniContent.layer, wideApp.layer],
        login,
        principal,
      }),
    );
    assert.isAbove(
      refused.filter((m) => m.startsWith("GZ0718 ") && m.toLowerCase().includes("whole key"))
        .length,
      0,
      refused.join("\n"),
    );
  });

  it("refuses a claim, source or target of another type (ScopeTypeMismatch)", async () => {
    const NumberedSession = g.claims("NumberedSession", { sub: g.int8 }, g.fromToken);
    const numbered = rootLevel("numbered_access", [], [NumberedSession]);
    const numberedApp = levelOver("numbered_app", [miniAccess, numbered, miniContent], [Note], []);
    const numberedText = g
      .query("numberedText", numberedApp.layer)
      .params({ id: g.int8 })
      .rule((r, p) => {
        const { text } = r.vars({ item: Item }).item;

        return r.atom(Item, { id: p.id, text }).project({ text });
      });
    const scope = g.scopeThrough(MiniLearner, NumberedSession, "sub", MiniAccount, (a) => [
      a.clerk,
      a.person,
    ]);
    const principal = g.principal(
      "numbered",
      numberedApp.layer,
      [NumberedSession],
      [numberedText],
      [],
      [],
      [],
      [],
      [scope],
      [miniContent.layer],
    );
    const login = g.loginRole("numbered", numberedApp.layer, [principal], 1, 1_000);
    const layers = [miniAccess.layer, numbered.layer, miniContent.layer, numberedApp.layer];
    const refused = policyRefusals(await compile({ layers, login, numberedText, principal }));
    assert.isAbove(
      refused.filter((m) => m.startsWith("GZ0718 ") && m.toLowerCase().includes("type")).length,
      0,
      refused.join("\n"),
    );
  });

  /**
   * Compiles the planted read under its own grader and answers its GZ0719 refusals, each at the
   * parameter's own node. The span is the nearest spanned node's, the query's (descOf spans no
   * parameter), in this file; its line is not held here, since descOf reads it from the stack of
   * the code Vitest runs, which Vitest's transform renumbers.
   */
  const refusesLearnerParameter = async () => {
    const planted = graderAccessOf({
      connections: 1,
      level: miniApp,
      opens: [miniContent.layer],
      reads: [notesOf],
      slaMillis: 1_000,
      updates: [],
    });
    const compiled = await compile({
      layers: miniLayers,
      login: planted.login,
      notesOf,
      principal: planted.principal,
    });
    const refused =
      compiled.kind === "refused" ? compiled.refusals.filter((r) => r.code === "GZ0719") : [];
    assert.deepStrictEqual(
      refused.map((r) =>
        r.at.kind === "node"
          ? { file: r.at.span?.file, names: r.at.names.slice(-2), node: r.at.node }
          : r.at,
      ),
      [
        {
          file: here,
          names: ["notesOf", "pupil"],
          node: {
            name: "pupil",
            type: { kind: "scalar", type: { kind: "refinement", name: "MiniLearner" } },
          },
        },
      ],
      JSON.stringify(compiled).slice(0, 4000),
    );
  };
  it(
    "refuses a program taking the learner as a parameter, at that parameter (ParameterOfScope)",
    refusesLearnerParameter,
  );

  it("refuses a policy no served program touches (DeadPolicy)", async () => {
    const principal = g.principal(
      "dead",
      miniApp.layer,
      [MiniSession],
      [itemText],
      [],
      [],
      [],
      [g.policy(Item, g.allTuples), g.policy(Tag, g.allTuples)],
      [miniScope],
      [],
    );
    const login = g.loginRole("dead", miniApp.layer, [principal], 1, 1_000);
    const refused = policyRefusals(
      await compile({ itemText, layers: miniLayers, login, principal }),
    );
    assert.isAbove(
      refused.filter((m) => m.startsWith("GZ0718 ") && m.includes("Tag")).length,
      0,
      refused.join("\n"),
    );
    assert.deepStrictEqual(
      refused.filter((m) => m.startsWith("GZ0718 ") && itemWord.test(m)),
      [],
      refused.join("\n"),
    );
  });
});
