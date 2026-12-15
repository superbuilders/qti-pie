/**
 * The sinks of a browser's reading, read off grizzle's description of the programs, relations and
 * laws that hold it: the structural half of the H13 clock rule (`#ledger/grader-programs.test.ts`
 * check (b)).
 *
 * `BrowserReading` (`#ledger/sittings.schema.ts`) is the browser's reading of the clock when a
 * candidate gave a response: evidence, stored beside the database's own stamp, never a clock the
 * ledger keeps. A deadline held to it would let a caller forge one, so the rule is structural,
 * whatever a term is called:
 *
 * - (1) every term of type `BrowserReading` (a parameter, a variable bound to a column of that type,
 *   a cast to it, a literal of it) is projected only as a `BrowserReading` column of a row an
 *   insert or a put writes into `SnapshotGiven` (`#ledger/ledger.schema.ts`);
 * - (2) nothing else meets one: no comparison, ordering, aggregate, bound, cast, arithmetic,
 *   selection, join, key or law, in any program, derived relation or constraint. An atom over
 *   `SnapshotGiven` that leaves its `given` unbound reads none and is fine.
 *
 * The walk reads each declaration's own lowering (its `decl.lowering`, which grizzle's `descOf`
 * calls for each declaration it describes, `@bjornpagen/grizzle-schema/desc-of`) and each
 * transition's, so a description `descOf` refuses whole for a refusal elsewhere is still read
 * declaration by declaration; a declaration or transition grizzle cannot lower is
 * {@link Undescribed}, with its refusals as the reason. Every expression of a node is typed by its
 * context (a parameter's spec, an atom's source heading, a let's or a recursion's projection, a
 * change's relation, a checked relation's fields), and each one of type `BrowserReading` is judged
 * by its parent node: a projected term of an insert or put into `SnapshotGiven`, of a
 * `BrowserReading` attribute, is its one admitted parent; every other parent is an offence,
 * named by its unit, its path in the description and the nearest source line grizzle spanned.
 *
 * @module
 */
import type * as D from "@bjornpagen/grizzle-schema/desc";

/**
 * Where grizzle notes a node was built (`@bjornpagen/grizzle-schema` span.ts SourceSpan).
 */
interface Span {
  readonly file: string;
  readonly line: number;
  readonly column: number;
}

/**
 * What a lowering is handed (`@bjornpagen/grizzle-schema` value.ts Lower): names for what a node
 * refers to, the span of each node, the rows a relation parameter reads and fresh let names.
 */
interface Lowerer {
  readonly ref: (decl: { readonly decl: { readonly name: string } }) => string;
  readonly foreign: (root: { readonly name: string }) => {
    readonly root: string;
    readonly layer: string;
  };
  readonly spanned: <N extends object>(node: N, span: Span) => N;
  readonly rows: (name: string) => { readonly kind: "param" | "let"; readonly name: string };
  readonly fresh: (base: string) => string;
}

/**
 * A declaration's lowered node, by its kind (`@bjornpagen/grizzle-schema` value.ts Lowered).
 */
type Lowered =
  | { readonly kind: "refinement"; readonly node: D.Refinement }
  | { readonly kind: "sum"; readonly node: D.SumType }
  | { readonly kind: "relation"; readonly node: D.Relation }
  | { readonly kind: "constraint"; readonly node: D.Constraint }
  | { readonly kind: "function"; readonly node: D.Fn }
  | { readonly kind: "policy"; readonly node: D.Policy }
  | { readonly kind: "query"; readonly node: D.Query }
  | { readonly kind: "snapshot"; readonly node: D.Snapshot }
  | { readonly kind: "updateProgram"; readonly node: D.UpdateProgram }
  | { readonly kind: "publication"; readonly node: D.Publication }
  | {
      readonly kind:
        | "enumeration"
        | "lockGroup"
        | "claims"
        | "principal"
        | "loginRole"
        | "endpoint"
        | "flow"
        | "watch"
        | "psqlLogin";
      readonly node: unknown;
    };

/**
 * A transition's lowered strata and read-backs (`@bjornpagen/grizzle-schema` program.ts
 * LoweredTransition).
 */
interface LoweredTransition {
  readonly strata: ReadonlyArray<{
    readonly lets: ReadonlyArray<D.Let>;
    readonly changes: ReadonlyArray<D.Change>;
  }>;
  readonly reads: ReadonlyArray<D.ReadBack>;
}

/**
 * A refusal grizzle holds of a declaration or a transition: its code and message.
 */
interface Refusal {
  readonly code: string;
  readonly message: string;
}

/**
 * How a declaration or a transition lowers: a function of a {@link Lowerer}, or refused.
 */
type Lowering<N> =
  | { readonly kind: "lowers"; readonly lower: (l: Lowerer) => N }
  | { readonly kind: "refused" };

/**
 * A declaration value as grizzle builds every one: its `decl`.
 */
interface DeclValue {
  readonly decl: {
    readonly kind: string;
    readonly name: string;
    readonly refusals: ReadonlyArray<Refusal>;
    readonly lowering: Lowering<Lowered>;
  };
}

/**
 * A transition value as grizzle builds it: its parameter specs, refusals and lowering.
 */
interface TransitionValue {
  readonly layers: ReadonlyArray<unknown>;
  readonly params: Readonly<Record<string, unknown>>;
  readonly refusals: ReadonlyArray<Refusal>;
  readonly lowering: Lowering<LoweredTransition>;
}

/**
 * Whether a value is a plain record.
 */
const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null;

/**
 * Whether a value is a grizzle declaration (`@bjornpagen/grizzle-schema` value.ts isDecl, with its
 * lowering).
 */
export const isDeclValue = (value: unknown): value is DeclValue =>
  isRecord(value) &&
  isRecord(value["decl"]) &&
  typeof value["decl"]["name"] === "string" &&
  isRecord(value["decl"]["lowering"]);

/**
 * Whether a value is a transition: its layers, parameters and lowering, and no declaration of its
 * own.
 */
export const isTransitionValue = (value: unknown): value is TransitionValue =>
  isRecord(value) &&
  !("decl" in value) &&
  Array.isArray(value["layers"]) &&
  isRecord(value["params"]) &&
  isRecord(value["lowering"]) &&
  Array.isArray(value["refusals"]);

/**
 * A field type's type tag, as grizzle keeps it (`ty`): its kind first, a refinement's name second.
 */
const tagOf = (field: unknown): unknown => (isRecord(field) ? field["ty"] : undefined);

/**
 * What the walk types terms by: the refinement's name, the sink relation, and each declaration a
 * lowering refers to, learnt as it does ({@link Universe.learn}).
 */
export interface Universe {
  /**
   * `BrowserReading`'s name, as a description's types name it.
   */
  readonly browser: string;
  /**
   * `SnapshotGiven`'s name: the one relation a `BrowserReading` may be written into.
   */
  readonly sink: string;
  /**
   * Each relation's and query's attributes of type `BrowserReading`, by its name.
   */
  readonly sources: ReadonlyMap<string, ReadonlySet<string>>;
  /**
   * Each function's result attributes of type `BrowserReading`, by its name.
   */
  readonly functions: ReadonlyMap<string, ReadonlySet<string>>;
  /**
   * Each sum's arm attributes of type `BrowserReading`, as `tag.attribute`.
   */
  readonly sumAttributes: ReadonlySet<string>;
  /**
   * Every declaration value learnt, in the order learnt.
   */
  readonly learnt: ReadonlyArray<DeclValue>;
  /**
   * Learns a declaration a node refers to: its `BrowserReading` columns, once.
   */
  readonly learn: (value: DeclValue) => void;
}

/**
 * Whether a field type's tag is the `BrowserReading` refinement, by its name, which a description
 * holds unique.
 */
const isBrowserField = (browser: string, field: unknown): boolean => {
  const ty = tagOf(field);

  return Array.isArray(ty) && ty[0] === "refinement" && ty[1] === browser;
};

/**
 * Whether a description's type is the `BrowserReading` refinement.
 */
const isBrowserType = (browser: string, type: D.Type): boolean =>
  type.kind === "refinement" && type.name === browser;

/**
 * A heading's attributes of type `BrowserReading`, of a heading as grizzle's values hold one (field
 * types by name).
 */
const browserColumns = (browser: string, heading: unknown): ReadonlySet<string> =>
  new Set(
    isRecord(heading)
      ? Object.entries(heading).flatMap(([name, field]) =>
          isBrowserField(browser, field) ? [name] : [],
        )
      : [],
  );

/**
 * A description heading's attributes of type `BrowserReading`.
 */
const browserAttributes = (
  browser: string,
  attributes: ReadonlyArray<D.Attribute>,
): ReadonlySet<string> =>
  new Set(attributes.flatMap((a) => (isBrowserType(browser, a.type) ? [a.name] : [])));

/**
 * A lowering's handle: names by declaration, each declaration referred to learnt by the universe,
 * nodes kept as built with their spans, relation parameters read as such.
 */
const lowererOf = (universe: Universe, spans: WeakMap<object, Span>): Lowerer => {
  let lets = 0;

  return {
    foreign: (root) => ({ layer: "", root: root.name }),
    fresh: (base) => {
      lets += 1;

      return `${base}__${lets}`;
    },
    ref: (decl) => {
      if (isDeclValue(decl)) {
        universe.learn(decl);
      }

      return decl.decl.name;
    },
    rows: (name) => ({ kind: "param", name }),
    spanned: (node, span) => {
      const own = { ...node };
      spans.set(own, span);

      return own;
    },
  };
};

/**
 * The universe the walk types by, learning each declaration a lowering refers to (grizzle hands
 * every one to the lowering's `ref`): each relation's heading (a derived one's too, which grizzle
 * holds even where it cannot describe it), each query's projection heading (the one its `bind`
 * hands a reader's atom), each function's and sum's lowered heading.
 *
 * @param browser - The `BrowserReading` field type.
 * @param sink - The `SnapshotGiven` relation.
 * @returns The universe, empty.
 */
export const universeOf = (
  browser: { readonly decl: { readonly name: string } },
  sink: { readonly decl: { readonly name: string } },
): Universe => {
  const name = browser.decl.name;
  const sources = new Map<string, Set<string>>();
  const functions = new Map<string, ReadonlySet<string>>();
  const sumAttributes = new Set<string>();
  const learnt: Array<DeclValue> = [];
  const known = new Set<DeclValue>();
  const add = (source: string, columns: ReadonlySet<string>): void => {
    const columnsOf = sources.get(source) ?? new Set<string>();
    columns.forEach((c) => columnsOf.add(c));
    sources.set(source, columnsOf);
  };
  const universe: Universe = {
    browser: name,
    functions,
    learn: (value) => {
      if (known.has(value)) {
        return;
      }
      known.add(value);
      learnt.push(value);
      const { decl } = value;
      const fields: Readonly<Record<string, unknown>> = Object.fromEntries(Object.entries(value));
      if (decl.kind === "relation") {
        add(decl.name, browserColumns(name, fields["heading"]));
      } else if (decl.kind === "query" && typeof fields["bind"] === "function") {
        /**
         * A query's heading is the one its `bind` hands a reader's atom; bound with no argument, it
         * is built all the same.
         */
        const bound: unknown = Reflect.apply(fields["bind"], value, [{}]);
        add(decl.name, browserColumns(name, isRecord(bound) ? bound["heading"] : undefined));
      } else if (
        decl.lowering.kind === "lowers" &&
        (decl.kind === "function" || decl.kind === "sum")
      ) {
        const lowered = decl.lowering.lower(lowererOf(universe, new WeakMap()));
        if (lowered.kind === "function" && lowered.node.returns.kind === "relation") {
          functions.set(decl.name, browserAttributes(name, lowered.node.returns.heading));
        } else if (lowered.kind === "sum") {
          lowered.node.arms.forEach((arm) =>
            browserAttributes(name, arm.attributes).forEach((a) =>
              sumAttributes.add(`${arm.tag}.${a}`),
            ),
          );
        }
      }
    },
    learnt,
    sink: sink.decl.name,
    sources,
    sumAttributes,
  };
  if (isDeclValue(sink)) {
    universe.learn(sink);
  }

  return universe;
};

/**
 * A unit the walk reads: a declaration or a transition, by its label.
 */
export interface Unit {
  readonly label: string;
  readonly value: DeclValue | TransitionValue;
}

/**
 * A unit grizzle cannot lower, and why: its refusals' codes and the first one's message.
 */
export interface Undescribed {
  readonly kind: "undescribed";
  readonly reason: string;
}

/**
 * A unit's verdict: undescribed, or described with the offences its walk found (none where it is
 * proven).
 */
export type Verdict =
  | Undescribed
  | {
      readonly kind: "described";
      readonly offences: ReadonlyArray<string>;
      /**
       * The admitted sinks it met, each a `BrowserReading` written as `SnapshotGiven`'s by an
       * insert or a put.
       */
      readonly sinks: ReadonlyArray<string>;
    };

/**
 * A refusal list as a reason: `undescribed (<codes>: <first message>)`.
 */
const undescribed = (refusals: ReadonlyArray<Refusal>): Undescribed => {
  const codes = [...new Set(refusals.map((r) => r.code))].join(", ");

  return {
    kind: "undescribed",
    reason: `undescribed (${codes}: ${refusals[0]?.message ?? "no refusal named"})`,
  };
};

/**
 * A parameter's `BrowserReading` reach: a scalar of the type, or a relation parameter's attributes
 * of it.
 */
interface ParamReach {
  readonly scalar: boolean;
  readonly rows: ReadonlySet<string>;
}

/**
 * A program's parameters' reach, by name, from a transition's specs (a field type, or
 * `relationParam`'s heading).
 */
const specReach = (
  browser: string,
  specs: Readonly<Record<string, unknown>>,
): ReadonlyMap<string, ParamReach> =>
  new Map(
    Object.entries(specs).map(([name, spec]) => [
      name,
      isRecord(spec) && "relationParam" in spec
        ? { rows: browserColumns(browser, spec["relationParam"]), scalar: false }
        : { rows: new Set<string>(), scalar: isBrowserField(browser, spec) },
    ]),
  );

/**
 * A described program's parameters' reach, by name.
 */
const paramReach = (
  browser: string,
  params: ReadonlyArray<D.Param>,
): ReadonlyMap<string, ParamReach> =>
  new Map(
    params.map((p) => [
      p.name,
      p.type.kind === "scalar"
        ? { rows: new Set<string>(), scalar: isBrowserType(browser, p.type.type) }
        : { rows: browserAttributes(browser, p.type.heading), scalar: false },
    ]),
  );

/**
 * What an expression's leaves are typed by where it stands.
 */
interface Scope {
  /**
   * Each atom of the rule: its source's label and its `BrowserReading` attributes.
   */
  readonly atoms: ReadonlyArray<{ readonly source: string; readonly columns: ReadonlySet<string> }>;
  /**
   * The enclosing projection's `BrowserReading` attributes (`outer` leaves, inside a nested
   * relation).
   */
  readonly outer: ReadonlySet<string>;
  /**
   * The written tuple's `BrowserReading` attributes (`row` leaves, a change's guards).
   */
  readonly row: ReadonlySet<string>;
  /**
   * The checked relation's `BrowserReading` attributes (`field` leaves, a law's or a computed
   * attribute's).
   */
  readonly fields: ReadonlySet<string>;
  /**
   * Whether the checked value (`value` leaf, a refinement's check) is a `BrowserReading`.
   */
  readonly value: boolean;
}

/**
 * The empty scope.
 */
const noScope: Scope = {
  atoms: [],
  fields: new Set(),
  outer: new Set(),
  row: new Set(),
  value: false,
};

/**
 * A walk of one unit: its label, the universe, its parameters and lets, a recursion's heading, and
 * what it found.
 */
interface Walk {
  readonly label: string;
  readonly universe: Universe;
  readonly params: ReadonlyMap<string, ParamReach>;
  readonly lets: Map<string, ReadonlySet<string>>;
  readonly spans: WeakMap<object, Span>;
  readonly offences: Array<string>;
  /**
   * The admitted sinks met: each `BrowserReading` projected into `SnapshotGiven` by an insert or a
   * put.
   */
  readonly sinks: Array<string>;
}

/**
 * A position in the description: its path and the nearest source line grizzle spanned.
 */
interface At {
  readonly path: string;
  readonly line: string;
}

/**
 * A step down from `at` into `node`, under `segment`: the node's own span where grizzle noted one.
 */
const into = (w: Walk, at: At, node: object, segment: string): At => {
  const span = w.spans.get(node);
  const file =
    span === undefined
      ? ""
      : span.file.slice(span.file.lastIndexOf("/packages/") + "/packages/".length);

  return {
    line: span === undefined ? at.line : `${file}:${span.line}`,
    path: at.path === "" ? segment : `${at.path}/${segment}`,
  };
};

/**
 * Records an offence of the walk's unit at `at`.
 */
const offend = (w: Walk, at: At, what: string): void => {
  w.offences.push(`${w.label} ${at.path}: ${what}${at.line === "" ? "" : ` (${at.line})`}`);
};

/**
 * The `BrowserReading` an expression is, named, or none: a parameter of the type; a variable
 * bound to a column of it (an atom's, the enclosing projection's, the written row's, the checked
 * relation's); the checked value of the type; a literal or a cast of the type; a branch of a
 * conditional or a case that is one; a constant relation's or a sum's attribute of it.
 *
 * @param w - The walk.
 * @param e - The expression.
 * @param scope - Its scope.
 * @returns What it is, or none.
 */
const browserTerm = (w: Walk, e: D.Expr, scope: Scope): string | undefined => {
  const { browser, sources, sumAttributes } = w.universe;
  switch (e.kind) {
    case "param":
      return w.params.get(e.name)?.scalar === true ? `parameter ${e.name}` : undefined;
    case "attribute": {
      const atom = scope.atoms[e.atom];

      return atom?.columns.has(e.attribute) === true ? `${atom.source}.${e.attribute}` : undefined;
    }
    case "outer":
      return scope.outer.has(e.attribute) ? `outer ${e.attribute}` : undefined;
    case "row":
      return scope.row.has(e.attribute) ? `row ${e.attribute}` : undefined;
    case "field":
      return scope.fields.has(e.attribute) ? `field ${e.attribute}` : undefined;
    case "value":
      return scope.value ? "the checked BrowserReading" : undefined;
    case "literal":
      return e.value.kind === "typed" && isBrowserType(browser, e.value.type)
        ? "a BrowserReading literal"
        : undefined;
    case "cast":
      return isBrowserType(browser, e.to) ? "a cast to BrowserReading" : undefined;
    case "cond":
      return browserTerm(w, e.whenTrue, scope) ?? browserTerm(w, e.whenFalse, scope);
    case "cases":
      return e.arms.map((arm) => browserTerm(w, arm.value, scope)).find((t) => t !== undefined);
    case "constantAt":
      return sources.get(e.relation)?.has(e.attribute) === true
        ? `${e.relation}.${e.attribute}`
        : undefined;
    case "sumAttribute":
      return sumAttributes.has(`${e.tag}.${e.attribute}`)
        ? `sum attribute ${e.tag}.${e.attribute}`
        : undefined;
    case "and":
    case "antijoin":
    case "between":
    case "call":
    case "claim":
    case "compare":
    case "compute":
    case "constantHas":
    case "element":
    case "elementAttribute":
    case "in":
    case "input":
    case "not":
    case "or":
    case "output":
    case "semijoin":
    case "sumMake":
    case "sumTag":
    case "transactionTime":
      return undefined;
  }
};

/**
 * Walks an expression whose parent is `parent`: a `BrowserReading` it is offends unless `admitted`;
 * its operands are walked under it, never admitted.
 *
 * @param w - The walk.
 * @param e - The expression.
 * @param scope - Its scope.
 * @param at - Where it stands.
 * @param parent - Its parent node, named.
 * @param admitted - Whether its parent is the one admitted sink.
 */
const walkExpr = (
  w: Walk,
  e: D.Expr,
  scope: Scope,
  at: At,
  parent: string,
  admitted: boolean,
): void => {
  const here = into(w, at, e, e.kind);
  const term = browserTerm(w, e, scope);
  if (term !== undefined && (!admitted || e.kind === "cast")) {
    offend(w, here, `${term} under ${parent}`);
  } else if (term !== undefined) {
    w.sinks.push(`${w.label} ${here.path}: ${term}`);
  }
  const sub = (inner: D.Expr, segment: string, under: string): void =>
    walkExpr(w, inner, scope, { ...here, path: `${here.path}/${segment}` }, under, false);
  switch (e.kind) {
    case "compute":
      e.args.forEach((a, i) => sub(a, `${i}`, `compute ${e.fn}`));
      break;
    case "compare":
      sub(e.left, "left", `compare ${e.op}`);
      sub(e.right, "right", `compare ${e.op}`);
      break;
    case "and":
    case "or":
      e.args.forEach((a, i) => sub(a, `${i}`, e.kind));
      break;
    case "not":
      sub(e.arg, "arg", "not");
      break;
    case "cond":
      sub(e.pred, "pred", "cond");
      sub(e.whenTrue, "whenTrue", "cond");
      sub(e.whenFalse, "whenFalse", "cond");
      break;
    case "between":
      sub(e.arg, "arg", "between");
      sub(e.low, "low", "between");
      sub(e.high, "high", "between");
      break;
    case "in":
      sub(e.arg, "arg", "in");
      break;
    case "cast":
      sub(e.arg, "arg", "cast");
      break;
    case "semijoin":
    case "antijoin": {
      const source = walkSource(w, e.source, scope, here);
      walkBindings(w, e.bindings, source, scope, here, e.kind);
      break;
    }
    case "call":
      e.args.forEach((a) => sub(a.value, a.name, `call ${e.function}`));
      break;
    case "constantAt":
    case "constantHas":
      e.key.forEach((k, i) => sub(k, `key/${i}`, `constant lookup ${e.relation}`));
      break;
    case "sumTag":
    case "sumAttribute":
      sub(e.arg, "arg", e.kind);
      break;
    case "sumMake":
      e.attributes.forEach((a) => sub(a.value, a.name, `sum make ${e.sum}.${e.tag}`));
      break;
    case "cases":
      sub(e.subject, "subject", "cases");
      e.arms.forEach((arm) => sub(arm.value, arm.tag, "cases"));
      break;
    case "attribute":
    case "claim":
    case "element":
    case "elementAttribute":
    case "field":
    case "input":
    case "literal":
    case "outer":
    case "output":
    case "param":
    case "row":
    case "transactionTime":
    case "value":
      break;
  }
};

/**
 * A source read by an atom or a semijoin: its label and its `BrowserReading` attributes.
 */
interface Read {
  readonly source: string;
  readonly columns: ReadonlySet<string>;
}

/**
 * Walks a source's own expressions (a query's arguments and rows, a call's and a builtin's
 * arguments), each under the source, and answers what it reads; a source the universe cannot type
 * offends, so nothing is read untyped.
 *
 * @param w - The walk.
 * @param source - The source.
 * @param scope - The reading rule's scope (its arguments' terms read it).
 * @param at - Where it stands.
 * @returns What it reads.
 */
const walkSource = (w: Walk, source: D.Source, scope: Scope, at: At): Read => {
  const here = into(w, at, source, `source(${source.kind})`);
  const named = (name: string): Read => {
    const columns = w.universe.sources.get(name);
    if (columns === undefined) {
      offend(w, here, `reads ${name}, which the universe cannot type`);
    }

    return { columns: columns ?? new Set(), source: name };
  };
  switch (source.kind) {
    case "relation":
      return named(source.name);
    case "added":
      return named(source.relation);
    case "query":
      source.bind.forEach((a) =>
        walkExpr(
          w,
          a.value,
          scope,
          { ...here, path: `${here.path}/bind/${a.name}` },
          `argument ${a.name} of query ${source.name}`,
          false,
        ),
      );
      source.rows.forEach((r) =>
        walkRelation(
          w,
          r.value,
          scope,
          { ...here, path: `${here.path}/rows/${r.name}` },
          new Set(),
        ),
      );

      return named(source.name);
    case "relationParam":
      return {
        columns: w.params.get(source.name)?.rows ?? new Set(),
        source: `parameter ${source.name}`,
      };
    case "let":
      return { columns: w.lets.get(source.name) ?? new Set(), source: `let ${source.name}` };
    case "self":
      return { columns: w.lets.get("") ?? new Set(), source: "the recursion" };
    case "call":
      source.args.forEach((a) =>
        walkExpr(
          w,
          a.value,
          scope,
          { ...here, path: `${here.path}/${a.name}` },
          `argument ${a.name} of ${source.function}`,
          false,
        ),
      );

      return {
        columns: w.universe.functions.get(source.function) ?? new Set(),
        source: source.function,
      };
    case "rest":
      walkExpr(w, source.prefix, scope, here, "rest", false);
      walkExpr(w, source.text, scope, here, "rest", false);

      return { columns: new Set(), source: "rest" };
    case "series":
      walkExpr(w, source.low, scope, here, "series", false);
      walkExpr(w, source.high, scope, here, "series", false);

      return { columns: new Set(), source: "series" };
    case "split":
    case "splitLast":
    case "tokens":
      walkExpr(w, source.text, scope, here, source.kind, false);

      return { columns: new Set(), source: source.kind };
    case "sumArm": {
      walkExpr(w, source.cell, scope, here, `sum arm ${source.tag}`, false);
      const prefix = `${source.tag}.`;

      return {
        columns: new Set(
          [...w.universe.sumAttributes]
            .filter((a) => a.startsWith(prefix))
            .map((a) => a.slice(prefix.length)),
        ),
        source: `sum arm ${source.tag}`,
      };
    }
    case "request":
      return named(`request ${source.root}`);
    case "requestSequence":
      return named(`request sequence ${source.root}.${source.field}`);
  }
};

/**
 * What a change writes, by name: a relation's own name, or a den root's request relation or request
 * sequence by its root, which no universe of the ledger types.
 *
 * @param target - The change's target.
 * @returns Its name.
 */
const targetName = (target: D.ChangeTarget): string => {
  switch (target.kind) {
    case "relation":
      return target.name;
    case "request":
      return `request ${target.root}`;
    case "requestSequence":
      return `request sequence ${target.root}.${target.field}`;
  }
};

/**
 * Walks an atom's or a semijoin's bindings: binding a `BrowserReading` attribute selects or joins
 * by it.
 */
const walkBindings = (
  w: Walk,
  bindings: ReadonlyArray<D.Binding>,
  read: Read,
  scope: Scope,
  at: At,
  what: string,
): void => {
  for (const b of bindings) {
    const here = { ...at, path: `${at.path}/${b.attribute}` };
    if (read.columns.has(b.attribute)) {
      offend(
        w,
        here,
        `${what} binds ${read.source}.${b.attribute}, selecting or joining by a BrowserReading`,
      );
    }
    walkExpr(w, b.value, scope, here, `${what} binding ${read.source}.${b.attribute}`, false);
  }
};

/**
 * Walks a rule: its atoms' sources and bindings, its selection, its projection, each projected
 * `BrowserReading` admitted only as an attribute `sink` names; answers its projection's
 * `BrowserReading` attributes.
 *
 * @param w - The walk.
 * @param rule - The rule.
 * @param outer - The enclosing projection's `BrowserReading` attributes.
 * @param at - Where it stands.
 * @param sink - The attributes of an insert or put into `SnapshotGiven` it writes, else none.
 * @returns Its projection's `BrowserReading` attributes.
 */
const walkRule = (
  w: Walk,
  rule: D.Rule,
  outer: Scope,
  at: At,
  sink: ReadonlySet<string>,
): ReadonlySet<string> => {
  const reads = rule.atoms.map((atom, i) =>
    walkSource(w, atom.source, outer, { ...at, path: `${at.path}/atoms/${i}` }),
  );
  const scope: Scope = { ...outer, atoms: reads };
  rule.atoms.forEach((atom, i) => {
    const read = reads[i];
    if (read !== undefined) {
      walkBindings(w, atom.bindings, read, scope, into(w, at, atom, `atoms/${i}`), "atom");
    }
  });
  rule.selection.forEach((e, i) =>
    walkExpr(w, e, scope, { ...at, path: `${at.path}/selection/${i}` }, "selection", false),
  );
  const projected = new Set<string>();
  for (const p of rule.projection) {
    const here = { ...at, path: `${at.path}/projection/${p.name}` };
    if (p.head.kind === "term") {
      walkExpr(w, p.head.value, scope, here, `projection of ${p.name}`, sink.has(p.name));
      if (browserTerm(w, p.head.value, scope) !== undefined) {
        projected.add(p.name);
      }
    } else if (p.head.kind === "aggregate") {
      walkExpr(w, p.head.arg, scope, here, `aggregate ${p.head.fn}`, false);
    }
  }

  return projected;
};

/**
 * Walks a relational expression under a rule's scope (its `outer` leaves read it), each rule
 * admitting a projected `BrowserReading` only as an attribute `sink` names; an order, page or
 * nearest by a `BrowserReading` offends. Answers its heading's `BrowserReading` attributes.
 *
 * @param w - The walk.
 * @param e - The expression.
 * @param scope - The enclosing scope.
 * @param at - Where it stands.
 * @param sink - The admitted attributes, none outside an insert or put into `SnapshotGiven`.
 * @returns Its heading's `BrowserReading` attributes.
 */
const walkRelation = (
  w: Walk,
  e: D.RelationExpr,
  scope: Scope,
  at: At,
  sink: ReadonlySet<string>,
): ReadonlySet<string> => {
  const here = into(w, at, e, e.kind);
  const ordered = (
    input: ReadonlySet<string>,
    by: ReadonlyArray<string>,
    what: string,
  ): ReadonlySet<string> => {
    by.filter((a) => input.has(a)).forEach((a) =>
      offend(w, here, `${what} by the BrowserReading ${a}`),
    );

    return input;
  };
  switch (e.kind) {
    case "rules":
      return new Set(
        e.arms.flatMap((arm, i) => [...walkRule(w, arm, scope, into(w, here, arm, `${i}`), sink)]),
      );
    case "values": {
      const columns = browserAttributes(w.universe.browser, e.heading);
      [...columns]
        .filter((c) => !sink.has(c))
        .forEach((c) => offend(w, here, `fixed tuples of the BrowserReading ${c}`));

      return columns;
    }
    case "recursive": {
      const heading = browserAttributes(w.universe.browser, e.heading);
      const outerSelf = w.lets.get("");
      w.lets.set("", heading);
      [...e.base, ...e.inductive].forEach((arm, i) =>
        walkRule(w, arm, scope, into(w, here, arm, `${i}`), sink),
      );
      if (outerSelf === undefined) {
        w.lets.delete("");
      } else {
        w.lets.set("", outerSelf);
      }

      return heading;
    }
    case "nest": {
      const input = walkRelation(
        w,
        e.input,
        scope,
        { ...here, path: `${here.path}/input` },
        new Set(),
      );
      walkRelation(
        w,
        e.child,
        { ...noScope, outer: input },
        { ...here, path: `${here.path}/${e.name}` },
        new Set(),
      );

      return input;
    }
    case "order":
      return ordered(
        walkRelation(w, e.input, scope, here, sink),
        e.by.map((o) => o.attribute),
        "order",
      );
    case "page":
      return ordered(
        walkRelation(w, e.input, scope, here, new Set()),
        e.by.map((o) => o.attribute),
        "page",
      );
    case "nearest":
      return ordered(walkRelation(w, e.input, scope, here, new Set()), [e.by], "nearest");
    case "take":
      return walkRelation(w, e.input, scope, here, sink);
  }
};

/**
 * Walks a side of a key or an inclusion dependency: a term of a `BrowserReading` attribute is a law
 * over it.
 */
const walkSide = (w: Walk, side: D.Side, at: At, what: string): void => {
  const columns = w.universe.sources.get(side.relation) ?? new Set();
  const here = into(w, at, side, side.relation);
  side.terms
    .filter((t) => columns.has(t.attribute))
    .forEach((t) =>
      offend(w, here, `${what} over the BrowserReading ${side.relation}.${t.attribute}`),
    );
  side.where.forEach((e, i) =>
    walkExpr(
      w,
      e,
      { ...noScope, fields: columns },
      { ...here, path: `${here.path}/where/${i}` },
      `${what} condition`,
      false,
    ),
  );
};

/**
 * Walks a constraint's rule.
 */
const walkConstraint = (w: Walk, rule: D.ConstraintRule, at: At): void => {
  const columns = (relation: string): ReadonlySet<string> =>
    w.universe.sources.get(relation) ?? new Set();
  switch (rule.kind) {
    case "key":
      walkSide(w, rule.side, at, "key");
      break;
    case "inclusion":
      walkSide(w, rule.from, at, "inclusion");
      walkSide(w, rule.to, at, "inclusion");
      break;
    case "tuple":
      walkExpr(
        w,
        rule.predicate,
        { ...noScope, fields: columns(rule.relation) },
        at,
        "tuple constraint",
        false,
      );
      break;
    case "denial":
      walkRelation(w, rule.violations, noScope, at, new Set());
      break;
    case "denseSequence":
      if (columns(rule.relation).has(rule.attribute)) {
        offend(w, at, `dense sequence over the BrowserReading ${rule.relation}.${rule.attribute}`);
      }
      break;
    case "sequence":
    case "hierarchy":
    case "counted":
      walkSide(w, rule.member, at, rule.kind);
      break;
    case "fold":
      walkSide(w, rule.step, at, "fold");
      walkSide(w, rule.end, at, "fold");
      break;
    case "firstWriterWinsKey":
      break;
  }
};

/**
 * Walks a transition's or an update program's strata and read-backs: each change of `SnapshotGiven`
 * by insert or put its sink.
 */
const walkStrata = (
  w: Walk,
  strata: LoweredTransition["strata"],
  reads: ReadonlyArray<D.ReadBack>,
  at: At,
): void => {
  strata.forEach((stratum, s) => {
    const here = { ...at, path: `${at.path === "" ? "" : `${at.path}/`}strata/${s}` };
    stratum.lets.forEach((l) => {
      w.lets.set(
        l.name,
        walkRelation(w, l.body, noScope, into(w, here, l, `let ${l.name}`), new Set()),
      );
    });
    stratum.changes.forEach((change) => {
      const relation = targetName(change.target);
      const columns = w.universe.sources.get(relation) ?? new Set();
      const sink =
        (change.op === "insert" || change.op === "put") && relation === w.universe.sink
          ? columns
          : new Set<string>();
      const changeAt = into(w, here, change, `${relation}.${change.op}`);
      change.branches.forEach((branch, b) => {
        const branchAt = into(w, changeAt, branch, `${b}`);
        const written = (from: ReadonlySet<string>, what: string): void =>
          [...from]
            .filter((c) => !sink.has(c))
            .forEach((c) =>
              offend(
                w,
                branchAt,
                `${what}'s BrowserReading ${c} written to ${relation} by ${change.op}`,
              ),
            );
        switch (branch.tuples.kind) {
          case "expr":
            walkRelation(w, branch.tuples.body, noScope, branchAt, sink);
            break;
          case "param":
            written(
              w.params.get(branch.tuples.name)?.rows ?? new Set(),
              `parameter ${branch.tuples.name}`,
            );
            break;
          case "let":
            written(w.lets.get(branch.tuples.name) ?? new Set(), `let ${branch.tuples.name}`);
            break;
        }
        branch.guards.forEach((g, i) =>
          walkExpr(
            w,
            g,
            { ...noScope, row: columns },
            { ...branchAt, path: `${branchAt.path}/guard/${i}` },
            "guard",
            false,
          ),
        );
      });
    });
  });
  reads.forEach((r) =>
    walkRelation(w, r.body, noScope, into(w, at, r, `read ${r.name}`), new Set()),
  );
};

/**
 * Walks a declaration's lowered node. A function's body is the author's trusted SQL: a call passing
 * it a BrowserReading offends at the call, so its declaration is not walked; nor is a declaration
 * that holds no expression over rows (an enumeration, a lock group, claims, a principal, a login,
 * an endpoint, a flow, a watch).
 */
const walkLowered = (w: Walk, lowered: Lowered, at: At): void => {
  const { browser, sink, sources } = w.universe;
  const gates = (es: ReadonlyArray<D.Expr>, here: At): void =>
    es.forEach((e, i) =>
      walkExpr(w, e, noScope, { ...here, path: `${here.path}/gate/${i}` }, "gate", false),
    );
  switch (lowered.kind) {
    case "relation": {
      const { definition, name } = lowered.node;
      const here = into(w, at, lowered.node, name);
      if (definition.kind === "base") {
        const columns = browserAttributes(browser, definition.attributes);
        [...columns]
          .filter(() => name !== sink)
          .forEach((c) =>
            offend(w, here, `holds the BrowserReading column ${c}: only ${sink} may`),
          );
        definition.attributes.forEach((a) => {
          if (a.writing.kind === "computed") {
            walkExpr(
              w,
              a.writing.expr,
              { ...noScope, fields: columns },
              { ...here, path: `${here.path}/${a.name}` },
              "computed attribute",
              false,
            );
          }
        });
      } else if (definition.kind === "derived") {
        walkRelation(w, definition.body, noScope, here, new Set());
        gates(definition.gates, here);
      } else {
        browserAttributes(browser, definition.heading).forEach((c) =>
          offend(w, here, `imports the BrowserReading column ${c}: only ${sink} may hold one`),
        );
      }
      break;
    }
    case "constraint":
      walkConstraint(w, lowered.node.rule, into(w, at, lowered.node, lowered.node.name));
      break;
    case "query": {
      const here = into(w, at, lowered.node, lowered.node.name);
      walkRelation(w, lowered.node.body, noScope, here, new Set());
      gates(lowered.node.gates, here);
      break;
    }
    case "snapshot":
      lowered.node.bodies.forEach((b) =>
        walkRelation(
          w,
          b.body,
          noScope,
          into(w, at, b, `${lowered.node.name}/${b.name}`),
          new Set(),
        ),
      );
      break;
    case "updateProgram": {
      const here = into(w, at, lowered.node, lowered.node.name);
      walkStrata(w, lowered.node.strata, lowered.node.reads, here);
      lowered.node.outcome.forEach((o) =>
        walkRelation(w, o.body, noScope, into(w, here, o, `outcome ${o.arm}`), new Set()),
      );
      gates(lowered.node.gates, here);
      break;
    }
    case "policy": {
      const { relation, rows } = lowered.node;
      if (rows.kind === "where") {
        walkExpr(
          w,
          rows.predicate,
          { ...noScope, fields: sources.get(relation) ?? new Set<string>() },
          into(w, at, lowered.node, `policy ${relation}`),
          "policy",
          false,
        );
      }
      break;
    }
    case "refinement":
      if (lowered.node.check.kind === "check") {
        walkExpr(
          w,
          lowered.node.check.predicate,
          { ...noScope, value: lowered.node.name === browser },
          into(w, at, lowered.node, lowered.node.name),
          "refinement check",
          false,
        );
      }
      break;
    case "sum":
      lowered.node.arms.forEach((arm) => {
        if (arm.check.kind === "check") {
          walkExpr(
            w,
            arm.check.predicate,
            { ...noScope, fields: browserAttributes(browser, arm.attributes) },
            into(w, at, arm, arm.tag),
            "sum arm check",
            false,
          );
        }
      });
      break;
    case "publication": {
      const columns = sources.get(lowered.node.relation) ?? new Set<string>();
      lowered.node.attributes
        .filter((a) => columns.has(a))
        .forEach((a) =>
          offend(
            w,
            into(w, at, lowered.node, lowered.node.name),
            `publishes the BrowserReading ${lowered.node.relation}.${a}`,
          ),
        );
      break;
    }
    case "function":
    case "claims":
    case "endpoint":
    case "enumeration":
    case "flow":
    case "lockGroup":
    case "loginRole":
    case "principal":
    case "psqlLogin":
    case "watch":
      break;
  }
};

/**
 * A unit's verdict: undescribed where grizzle cannot lower it (its refusals the reason), else the
 * offences of the walk of its lowered node against rules (1) and (2).
 *
 * @param universe - The universe.
 * @param unit - The unit.
 * @returns Its verdict.
 */
export const verdictOf = (universe: Universe, unit: Unit): Verdict => {
  const { value } = unit;
  const spans = new WeakMap<object, Span>();
  const lowerer = lowererOf(universe, spans);
  const walk = (params: ReadonlyMap<string, ParamReach>): Walk => ({
    label: unit.label,
    lets: new Map(),
    offences: [],
    params,
    sinks: [],
    spans,
    universe,
  });
  if (isDeclValue(value)) {
    universe.learn(value);
    const { lowering, refusals } = value.decl;
    if (lowering.kind === "refused") {
      return undescribed(refusals);
    }
    const lowered = lowering.lower(lowerer);
    const params =
      lowered.kind === "query" || lowered.kind === "snapshot" || lowered.kind === "updateProgram"
        ? paramReach(universe.browser, lowered.node.params)
        : new Map<string, ParamReach>();
    const w = walk(params);
    walkLowered(w, lowered, { line: "", path: "" });

    return { kind: "described", offences: w.offences, sinks: w.sinks };
  }
  if (value.lowering.kind === "refused") {
    return undescribed(value.refusals);
  }
  const lowered = value.lowering.lower(lowerer);
  const w = walk(specReach(universe.browser, value.params));
  walkStrata(w, lowered.strata, lowered.reads, { line: "", path: "" });

  return { kind: "described", offences: w.offences, sinks: w.sinks };
};

/**
 * Every declaration and transition reachable from `roots`: each layer's members (through its
 * bases), each declaration and transition held in a record, a list or a builder's own properties
 * (a read factory's builder carries its `declarations`), each once, by identity; a transition is
 * labelled as `#ledger/grader-programs.test.ts` labels an unnamed program, `root: path`, a
 * declaration by its kind and name.
 *
 * @param roots - The values, by label.
 * @returns The units.
 */
export const unitsOf = (roots: ReadonlyArray<readonly [string, unknown]>): ReadonlyArray<Unit> => {
  const found = new Map<object, Unit>();
  const seen = new Set<unknown>();
  const walk = (value: unknown, root: string, path: string, depth: number): void => {
    if (seen.has(value) || depth > 8) {
      return;
    }
    if (typeof value === "function") {
      seen.add(value);
      walk(Object.fromEntries(Object.entries(value)), root, path, depth);

      return;
    }
    if (!isRecord(value)) {
      return;
    }
    seen.add(value);
    if (isTransitionValue(value)) {
      found.set(value, { label: path === "" ? root : `${root}: ${path}`, value });

      return;
    }
    if (isDeclValue(value) && value.decl.kind !== "schema") {
      found.set(value, { label: `${value.decl.kind} ${value.decl.name}`, value });
    }
    /**
     * A layer's schema record (its members and its bases) is walked afresh: every level below is
     * reached through it.
     */
    const below = Array.isArray(value["members"]) && Array.isArray(value["bases"]) ? 0 : depth + 1;
    for (const [key, inner] of Object.entries(value)) {
      walk(inner, root, path === "" ? key : `${path}.${key}`, below);
    }
  };
  roots.forEach(([root, value]) => walk(value, root, "", 0));

  return [...found.values()];
};

/**
 * A unit with its verdict.
 */
export interface Judged {
  readonly unit: Unit;
  readonly verdict: Verdict;
}

/**
 * Every unit's verdict, and every declaration's a lowering refers to that no unit is (a query a
 * factory builds inside a program and binds there, never exporting it): each judged once, by
 * identity, so nothing a described program reads goes unwalked. The universe's learnt declarations
 * grow as each verdict lowers what its unit refers to: walked by index until no new one is learnt.
 *
 * @param universe - The universe.
 * @param units - The units.
 * @returns Each unit's verdict, by its value.
 */
export const judgedOf = (
  universe: Universe,
  units: ReadonlyArray<Unit>,
): ReadonlyMap<object, Judged> => {
  const judged = new Map<object, Judged>();
  const judge = (unit: Unit): void => {
    if (!judged.has(unit.value)) {
      judged.set(unit.value, { unit, verdict: verdictOf(universe, unit) });
    }
  };
  units.forEach(judge);
  for (let i = 0; i < universe.learnt.length; i += 1) {
    const value = universe.learnt[i];
    if (value !== undefined && value.decl.kind !== "schema") {
      judge({ label: `${value.decl.kind} ${value.decl.name}`, value });
    }
  }

  return judged;
};
