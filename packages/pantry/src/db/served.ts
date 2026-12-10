/**
 * Pantry's two logins' served workloads, as this package's runtime opens them: the served modules
 * `grizzle generate` commits for each login, `migrations/qti/served/uploader_app.ts` and
 * `migrations/qti/served/author_app.ts`, each serving its file as the configuration's login of its
 * name, imported by the layers (`#pantry/db/layer.ts`), so a layer and every `Db.open` on it hold
 * one value and no schema module is evaluated.
 */
import type * as gRuntime from "@bjornpagen/grizzle/runtime";
import { Context } from "effect";
import type { AuthorAppLogin, UploaderAppLogin } from "#pantry/qti/logins.ts";

/**
 * The uploader login, served by its committed served module: the one value the uploader layer is
 * built over and every import's `Db.open` takes its role from, as `Db.open(login.roles.uploader,
 * {})`. `#pantry/db/layer.ts` provides it beside the login's `DbLayer`, read from the file the
 * install names, so its roles are the layer's own.
 */
export class UploaderLogin extends Context.Service<
  UploaderLogin,
  gRuntime.ServedLogin<UploaderAppLogin, "transaction">
>()("pantry/db/UploaderLogin") {}

/**
 * The author login, served by its committed served module: the one value the author layer is built
 * over and every export's `Db.open` takes its role from, as `Db.open(login.roles.author, {})`.
 * `#pantry/db/layer.ts` provides it beside the login's `DbLayer`, read from the file the install
 * names, so its roles are the layer's own.
 */
export class AuthorLogin extends Context.Service<
  AuthorLogin,
  gRuntime.ServedLogin<AuthorAppLogin, "transaction">
>()("pantry/db/AuthorLogin") {}
