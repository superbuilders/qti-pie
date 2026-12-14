import type { Context, Visitor } from "@bjornpagen/devtools/oxlint/rule";

/**
 * The rule summary exposed by Oxlint configuration and editor tooling.
 */
const description =
  "Disallow built-in try/catch blocks so recoverable failures use Effect error channels and explicit error handling.";

/**
 * The diagnostic explaining the required typed Effect boundary.
 */
const message = [
  "Avoid built-in try/catch blocks: they can wrap multiple operations and hide which operation failed.",
  "Use Effect.try or Effect.tryPromise around the failing operation and handle its typed error.",
].join(" ");

/**
 * Reports built-in try/catch blocks that obscure atomic failure boundaries: a `try` with a `catch`,
 * its handler present. Its nodes are oxlint's own, typed by the toolchain's rule types, so the
 * plugin is the preset's `Plugin`.
 */
const noBuiltInTryCatch = {
  /**
   * @param context Oxlint rule context for reporting diagnostics.
   * @returns Visitor that inspects parsed try statements.
   */
  create(context: Context): Visitor {
    return {
      TryStatement: (node) => {
        if (node.handler !== null) {
          context.report({ messageId: "noBuiltInTryCatch", node });
        }
      },
    };
  },
  meta: {
    docs: {
      description,
    },
    messages: {
      noBuiltInTryCatch: message,
    },
    schema: [],
    type: "problem",
  },
} as const;

export default noBuiltInTryCatch;
