import classesLiveInStyles from "#tools/classes-live-in-styles.ts";
import noBareError from "#tools/no-bare-error.ts";
import noBuiltInTryCatch from "#tools/no-built-in-try-catch.ts";
import onePlayer from "#tools/one-player.ts";
import throwNewError from "#tools/throw-new-error.ts";

/**
 * Enforces explicit Effect error boundaries, tagged errors over bare ones, `new` for errors
 * outside Effect's class factories, plate's look in its separate stylesheets alone, and every
 * sound plate plays in its one player.
 */
export default {
  meta: { name: "workspace" },
  rules: {
    "classes-live-in-styles": classesLiveInStyles,
    "no-bare-error": noBareError,
    "no-built-in-try-catch": noBuiltInTryCatch,
    "one-player": onePlayer,
    "throw-new-error": throwNewError,
  },
};
