/**
 * Pantry's two logins' served workloads, as this package's runtime opens them: the served modules
 * `grizzle generate` commits for each login, `migrations/qti/served/uploader_app.ts` and
 * `migrations/qti/served/author_app.ts`, each serving its file as the configuration's login of its
 * name, imported by the layers (`#pantry/db/layer.ts`), so a layer and every `Db.open` on it hold
 * one value and no schema module is evaluated.
 */
import type { LoginPool } from "#pantry/db/pool.ts";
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

/**
 * The author login's pool in this process, its share of the login's connection limit
 * (`#pantry/db/pool.ts` `loginPoolOf`), which `#pantry/db/layer.ts` builds the author `DbLayer`
 * over and provides beside it: an export scans as many documents at once as it holds sessions.
 */
export class AuthorPool extends Context.Service<AuthorPool, LoginPool>()("pantry/db/AuthorPool") {}

/**
 * The uploader login's pool in this process, its share of the login's connection limit
 * (`#pantry/db/pool.ts` `uploaderConnections` and `loginPoolOf`), which `#pantry/db/layer.ts`
 * builds the uploader `DbLayer` over and provides beside it: a loader writes with as many writers
 * at once as it holds sessions (`scripts/admit.ts`), so its writers never pass the login.
 */
export class UploaderPool extends Context.Service<UploaderPool, LoginPool>()(
  "pantry/db/UploaderPool",
) {}
