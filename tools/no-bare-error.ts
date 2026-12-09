import { Option } from "effect";
import type { Context, Expression, NodeOf, Visitor } from "@bjornpagen/devtools/oxlint/rule";

/**
 * The rule summary exposed by Oxlint configuration and editor tooling.
 */
const description =
  "Fail with a tagged error class, never a bare `Error`, `RangeError` or `TypeError` or a class extending one.";

/**
 * The diagnostic.
 */
const message =
  "`{{name}}` has no tag a caller can match. Declare the failure with `Schema.TaggedError` (or `Data.TaggedError` where no Schema is loaded) and fail with that.";

/**
 * The built-in error constructors, by global name.
 */
const bareErrors: ReadonlySet<string> = new Set([
  "AggregateError",
  "Error",
  "EvalError",
  "RangeError",
  "ReferenceError",
  "SyntaxError",
  "TypeError",
  "URIError",
]);

/**
 * The global objects a built-in error constructor is also read from, as a member.
 */
const globalObjects: ReadonlySet<string> = new Set(["global", "globalThis", "self", "window"]);

/**
 * Name the member a member expression reads where it is written: its name, or a written string.
 *
 * @param node The member expression.
 * @returns The member's name, or none where the code computes it.
 */
const memberNameOf = (node: NodeOf<"MemberExpression">): Option.Option<string> => {
  if (!node.computed) {
    return node.property.type === "Identifier" ? Option.some(node.property.name) : Option.none();
  }

  return node.property.type === "Literal" && typeof node.property.value === "string"
    ? Option.some(node.property.value)
    : Option.none();
};

/**
 * Name the built-in error constructor an expression reads: an identifier naming one, or a global
 * object's member naming one, by its name or a written string (`globalThis.Error`,
 * `window["TypeError"]`).
 *
 * @param node The expression.
 * @returns The constructor as the expression writes it, or none where it reads no built-in error.
 */
const bareErrorOf = (node: Expression): Option.Option<string> => {
  if (node.type === "Identifier") {
    return bareErrors.has(node.name) ? Option.some(node.name) : Option.none();
  }

  if (node.type !== "MemberExpression" || node.object.type !== "Identifier") {
    return Option.none();
  }

  const global = node.object.name;

  return globalObjects.has(global)
    ? memberNameOf(node).pipe(
        Option.filter((name) => bareErrors.has(name)),
        Option.map((name) => `${global}.${name}`),
      )
    : Option.none();
};

/**
 * Reports `new Error(…)`, or `new` of any other built-in error constructor, and a class that
 * extends one, the constructor read by its name or from a global object (`new globalThis.Error`).
 * A failure a caller can tell apart is a tagged error: its `_tag` is what `Effect.catchTag` and a
 * `Match` read, and a bare error carries none. Its nodes are oxlint's own, typed by the toolchain's
 * rule types, so the plugin is the preset's `Plugin`.
 */
const noBareError = {
  /**
   * @param context Oxlint rule context for reporting diagnostics.
   * @returns Visitor that inspects `new` expressions and classes.
   */
  create(context: Context): Visitor {
    /**
     * @param node What a `new` constructs, or what a class, declared or written as an expression,
     *   extends, none where it extends nothing: reported where it reads a built-in error
     *   ({@link bareErrorOf}).
     */
    const reportBare = (node: Expression | null): void => {
      if (node === null) {
        return;
      }

      const bare = bareErrorOf(node);

      if (Option.isSome(bare)) {
        context.report({ data: { name: bare.value }, messageId: "noBareError", node });
      }
    };

    return {
      ClassDeclaration: (node) => {
        reportBare(node.superClass);
      },
      ClassExpression: (node) => {
        reportBare(node.superClass);
      },
      NewExpression: (node) => {
        reportBare(node.callee);
      },
    };
  },
  meta: {
    docs: {
      description,
    },
    messages: {
      noBareError: message,
    },
    schema: [],
    type: "problem",
  },
} as const;

export default noBareError;
