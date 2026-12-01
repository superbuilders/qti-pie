/**
 * The author login's served workload, as this package's runtime opens it: the served module
 * `grizzle generate` commits for the login, `migrations/qti/served/author_app.ts`, which serves its
 * file `author_app.json` as the configuration's login of its name, imported by the layer when it is
 * built (`#pantry/db/layer.ts`), so the layer and every `Db.open` hold one value and no schema
 * module is evaluated.
 */
import type * as gRuntime from "@bjornpagen/grizzle/runtime";
import { Context, Schema } from "effect";
import type { AuthorAppLogin } from "#pantry/qti/logins.ts";

/**
 * The author login's served module could not be imported: its served file could not be read or is
 * no JSON. The usual cause is a checkout made without git-lfs, which leaves a pointer file where a
 * committed migration file belongs.
 */
export class ServedLoadError extends Schema.TaggedError<ServedLoadError>()("ServedLoadError", {
  path: Schema.String,
  reason: Schema.Unknown,
}) {
  /**
   * The file, why that is likely, and the commands that fix it.
   */
  override get message(): string {
    return `Cannot read the author login's served workload at ${this.path}. Without git-lfs a committed migration file checks out as a pointer file: run \`git lfs pull\` in the checkout that holds it.`;
  }
}

/**
 * The author login, served by its committed served module: the one value the layer is
 * built over and every `Db.open` takes its role from, as `Db.open(login.roles.author, {})`.
 * `#pantry/db/layer.ts` provides it beside the login's `DbLayer`, read from the file the install
 * names, so its roles are the layer's own.
 */
export class AuthorLogin extends Context.Service<
  AuthorLogin,
  gRuntime.ServedLogin<AuthorAppLogin>
>()("pantry/db/AuthorLogin") {}
