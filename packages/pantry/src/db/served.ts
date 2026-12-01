/**
 * The author login's served workload, as this package's runtime opens it: the served module
 * `grizzle generate` commits for the login, `migrations/qti/served/author_app.ts`, which serves its
 * file `author_app.json` as the configuration's login of its name, imported by the layer
 * (`#pantry/db/layer.ts`), so the layer and every `Db.open` hold one value and no schema module is
 * evaluated.
 */
import type * as gRuntime from "@bjornpagen/grizzle/runtime";
import { Context } from "effect";
import type { AuthorAppLogin } from "#pantry/qti/logins.ts";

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
