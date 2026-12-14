# qti-pie

qti-pie is the IMS QTI 3.0.1 stack of metis and AlphaTest: the packages under `packages/`.

This repository is `superbuilders/qti-pie`. Every qti-pie change is committed here and pushed to `main`, and its
downstreams take it from there: metis, which folds it in at `vendor/qti-pie`, and AlphaTest. No downstream commits a
qti-pie change in its own tree.

- `crust` (`@qti-pie/crust`) reads and writes XML, bytes to a tree and back, through its own single-pass tokenizer
  (`src/scan.ts`), whose budget against the read's floor `src/throughput.test.ts` holds. It depends only on `effect`,
  `arkregex` (the toolchain's one form of a regular expression, `regex()`, a typed `new RegExp` with no runtime of its
  own) and `@bjornpagen/grizzle-text`, grizzle's dependency-free, browser-safe text package, whose regex engine, text
  primitives and RFC 3986 resolution it re-exports for plate (`@qti-pie/crust/regex.ts`, `@qti-pie/crust/text.ts`,
  `@qti-pie/crust/uri.ts`), so the rest of grizzle stays out of anything that depends on it.
- `afa-pnp` (`@qti-pie/afa-pnp`) is 1EdTech AfA PNP 3.0 as QTI 3.0.1 carries it: the typed model of every class of
  the QTI 3.0 profile (`model.ts`, Effect Schemas, each feature `unstated`, `prohibited` or `permitted`, and
  `profileStating`, the profile a host builds from only the features it knows), the strict reader whose judge is the profile XSD (`read.ts`), the
  canonical writer (`write.ts`), the profile in force for a person and an appointment (`profile.ts`, IG §5.5), the
  supports a profile asks for with their one JSON form (`supports.ts`: `Supports`, `PnpSupports`, `pnpSupportsOf`,
  `supportsOf`, `pnpSupportsJson` and `pnpSupportsFromJson`) and a max-time with additional testing time applied
  (`time.ts`). It depends only on crust, `effect`, `arkregex` and grizzle-text's `isNcName`
  (`@bjornpagen/grizzle-text/regex/xml`).
  Its XSD oracle's schemas are pinned in `~/.cache/qti-pie/afa-pnp-3p0/xsd/`, which its suite fetches itself
  (`src/test/inputs.ts`).
- `pantry` (`@qti-pie/qti`) imports QTI 3.0.1 packages into a strict PostgreSQL model on grizzle, and exports them
  back.
- `plate` (`@qti-pie/plate`) renders QTI 3.0.1 and scores the responses, for the supports `@qti-pie/afa-pnp` reads
  (`<Item>`'s `supports`). Its UI is UI SDK through React: `<Item>` from
  `@qti-pie/plate/ui` is a server component, and each interaction is a client island in `plate/src/ui/`. It depends on
  crust and afa-pnp, never on pantry.
- `ledger` (`@qti-pie/ledger`) holds QTI's session facts as grizzle levels above pantry's: item and test sessions,
  saves, attempts, assertions and operator evaluations, delivery and test outcomes, the SQL grader, and the one item
  opening every application serves (`served-item.ts`).
- `processing` (`@qti-pie/processing`) is QTI 3.0.1 processing as one pure function: the value model, the typed
  program compiled from a stored document, every operator (the registry, Alpha's under `src/alpha/`), and response,
  outcome and template processing. It is effect-free (`toolchain.config.ts`'s `effectFree`): no Effect, Node module,
  clock, timer, ambient randomness or I/O at run time; seeds and instants are arguments, and its one grade is a
  `Graded` result only its evaluator mints. The Effect shell that reads its inputs and writes its grade lives outside it.
- `specimen` (`@qti-pie/specimen`) generates specimen items and the child's responses as data, drawn at random, in
  order or from a test's replay token, for the suites and for headless pages.

QTI comes first: the specification and its XSD defaults decide. `docs/spec-readings.md` records how the packages read
the specifications.

## Toolchain

- Effect is pinned to `4.1.7`, one copy in the workspace. plate's UI SDK (`@ui-sdk/core`, `@ui-sdk/react`) is at
  `0.1.0-beta.24`, the lockfile's resolution of the catalog's `>=0.1.0-beta.24`. Versions live in this repository's
  catalog (`pnpm-workspace.yaml`).
- grizzle is this repository's submodule `vendor/grizzle`, at its pinned commit. Move it one exact commit at a time, never
  floating, and run the whole gate on the bump before pushing it.
- After an edit, typecheck the packages it touches and what depends on them, each on its own (`pnpm --filter
  <package> run typecheck`; `pnpm -r` skips every dependent of a package that failed): each package checks its own
  tsconfig (crust, plate with its UI
  program, pantry, specimen with its UI program, and qti-pie's root over `tools/` and `oxlint.config.ts`), so an edit
  re-checks its package and what depends on it. Nothing gates a push: before pushing to `main`, run what the change
  needs. The whole gate is `pnpm trunk` at qti-pie's root: every package's typecheck, oxlint with qti-pie's own
  `oxlint.config.ts`, oxfmt with its `.oxfmtrc.json`, pantry's `grizzle:check`, and every
  package's tests (specimen's, its UI and Alpha suites, under the testing library's hardened flags) and the tools'
  tests at the pinned seed.

## Local database

pantry runs on the machine's one shared PostgreSQL 19 (`systemctl --user start postgres`: grizzle's pinned build on
`localhost:5432`, verify-full TLS against the CA `$PGSSLROOTCERT` names). It never starts, makes or stops a server:
never run `initdb` or `pg_ctl`. A lane takes a database of its own there and an owner role of its own, and drops both
when it is done.

Roles are the server's, unlike databases, so two lanes must never share one. The database's name is its installation's
role prefix (every role grizzle installs is `<database>__<role>`), so a lane names its database for itself
(`qtipie_<lane>`, `metis_<lane>`; never `qtitest_`, the test runs' mark), and its owner role sits under that prefix,
`<database>_owner`. Make the owner as `bjorn`, with a random password in a mode-600 file:

```sh
db=qtipie_<lane>; secrets=~/.local/var/qti-pie/$db; mkdir -p "$secrets"; chmod 700 "$secrets"
(umask 077 && openssl rand -hex 24 > "$secrets/owner.password")
psql -h localhost -d postgres -c "CREATE ROLE ${db}_owner LOGIN CREATEDB CREATEROLE REPLICATION PASSWORD '$(cat "$secrets/owner.password")'"
psql -h localhost -d postgres -c "GRANT SET ON PARAMETER session_preload_libraries TO ${db}_owner"
```

Every database is made, copied and dropped through grizzle's deploy entry (`gDeploy.ensureDatabase`, `copyDatabase`,
`dropDatabase`, called by pantry's `src/db/lifecycle.ts`, which each grizzle config runs as `node <config>
ensure|drop`): `scripts/db.sh create` and `drop`, and each test file's copy. grizzle makes and copies a database as the
owner, so the owner needs CREATEDB and SET on `session_preload_libraries`: grizzle sets `session_preload_libraries =
'pg_plan_advice'` on each database it makes or copies, since every session it serves loads pg_plan_advice and its
migrate refuses a database that does not.

Every setting is required, and a missing one is refused, naming it:

```sh
export QTI_PIE_PG_HOST=localhost QTI_PIE_PG_PORT=5432 QTI_PIE_PG_CA="$PGSSLROOTCERT"
export QTI_PIE_PG_ROUTING=direct   # how each connection names its role: direct here; branch:<id> on PlanetScale
export QTI_PIE_PG_ROLE_SPACE=prefixed:$db   # where the roles live: prefixed:<this database> here; stems in production
export QTI_PIE_PG_LOCK_WAIT=60   # seconds grizzle migrate waits for a folder's locks (its --lock-wait)
export QTI_PIE_PG_DATABASE=$db QTI_PIE_PG_MIGRATION_ROLE=${db}_owner
export QTI_PIE_PG_MIGRATION_PASSWORD_FILE=$secrets/owner.password
export QTI_PIE_PG_SECRETS=$secrets QTI_PIE_MEDIA=$secrets/media-store QTI_PIE_PG_PROCESSES=1
export QTI_PIE_GRIZZLE_DIR="$PWD/vendor/grizzle"   # from qti-pie's root: the grizzle whose pinned psql db.sh runs
```

From `packages/qti-pie/packages/qti`:

```sh
scripts/db.sh create    # the database, from template0 under grizzle's locale, owned by the owner role
scripts/db.sh secrets   # each login's NEW password file, only where none of the installation's login roles exists yet
scripts/db.sh migrate   # grizzle migrate, which signs each login in by its password
scripts/db.sh reset     # drop the database and the installation's roles, then create, secrets and migrate
scripts/db.sh drop      # drop the database, the installation's roles and its password folder
scripts/db.sh check-clear  # list this installation's roles (the catalog's ${db}__ role space) and database left on the server
```

Run `grizzle migrate` through `scripts/db.sh`, which exports the settings and the owner's password for the config's
migration connection; migrate sets each login's password (the config's `signIn`). Login passwords live in
`QTI_PIE_PG_SECRETS` (`<role>.password` in that folder), which the sign-in only reads: a login whose file is absent
refuses the migrate, naming the role and the path, and only `scripts/db.sh secrets` writes new files, for a database
where none of the installation's login roles exists (a fresh lane database: `create`, `secrets`, `migrate`). A role
that exists keeps its password; a role renamed by a crossing keeps its former role's, carried to the new name's file
before migrate;
`QTI_PIE_PG_PASSWORD_COMMAND` gives every role's password in their place. `QTI_PIE_PG_PROCESSES` is how many processes open the installation's logins at once (1 for
the command line); each takes that share of every login's connection limit as its pool (`src/db/pool.ts`), and a
test run sets it for its workers. The command line's media store is the
folder `QTI_PIE_MEDIA` names. When the lane is done, drop any other database under its name first, `${db}_*`, since
one may hold grants of the installation's roles, then `scripts/db.sh drop`, then the owner, and remove its secrets
folder:

```sh
psql -h localhost -d postgres -Atc "SELECT format('DROP DATABASE %I;', datname) FROM pg_database WHERE starts_with(datname, '${db}_')" \
  | psql -h localhost -d postgres
scripts/db.sh drop
psql -h localhost -d postgres -c "REVOKE SET ON PARAMETER session_preload_libraries FROM ${db}_owner"
psql -h localhost -d postgres -c "DROP ROLE ${db}_owner"
```

Tests never run on a lane's database, whatever `QTI_PIE_PG_*` the shell sets. Each run of a suite with database files
(pantry's `*.db.test.ts` and `*.packaging.test.ts`, checks', the ledger's, `pnpm run test:specimen-db`) opens one of its
own in its global setup (`packages/qti/src/test/run-database.ts`): as `bjorn` it takes a name no other run holds,
`qtitest_` and twelve hexadecimal digits, makes `<name>_owner` with a random password in
`~/.local/var/qti-pie/<name>`, and creates, writes the secrets of and migrates each of the suite's installations through `scripts/db.sh`:
pantry's in `<name>`, checks' in `<name>_k`, the ledger's result composition in `<name>_r`. Each file that writes runs
on a copy of its own (`src/test/file-database.ts`), `<database>_<file>`. When the run ends, its teardown drops every
database and role under the name, the owner last, and its folders, then reads the catalog again and fails the run,
naming anything left. A run killed or interrupted (Ctrl-C) before its teardown leaves what it made; once no run of
that name is running, drop its databases, then its roles, the owner last, then its folders:

```sh
name=qtitest_<hex>
psql -h localhost -d postgres -Atc "SELECT format('DROP DATABASE %I WITH (FORCE);', datname) FROM pg_database WHERE starts_with(datname, '$name')" \
  | psql -h localhost -d postgres
psql -h localhost -d postgres -Atc "SELECT format('DROP OWNED BY %I; DROP ROLE %I;', rolname, rolname) FROM pg_roles WHERE starts_with(rolname, '${name}_') ORDER BY rolname = '${name}_owner', rolname" \
  | psql -h localhost -d postgres
rm -rf ~/.local/var/qti-pie/"$name" ~/.local/var/qti-pie/"$name"_*
```

## grizzle

Load grizzle's skill (`vendor/grizzle/packages/grizzle/skills/grizzle/SKILL.md`) before editing a schema, role, login,
workload or `grizzle.config.ts`, and before `grizzle generate` or `grizzle migrate`. Run grizzle from pantry's
directory: `pnpm grizzle <command> grizzle.config.ts`.

- The lint's `sort-keys` rule orders a relation's fields, and field order is column order: fix lint before
  `grizzle generate`, or the fix becomes an ungenerated schema change that `grizzle check` refuses.
- Read every drafted SQL file and resolve its markers; write no SQL by hand. Never edit `snapshot.json`,
  `manifest.json`, `meta.json`, a `served/*.json` file or a `served/*.ts` module: `grizzle generate` writes them.
- grizzle refuses what its README's Limits section lists: no nullable columns, no timestamp type, no outer joins, no
  window functions, no raw SQL at run time, no JSON or XML type. Model within them.
- When grizzle behaves wrongly or a limit blocks a correct model, triage it against grizzle's source and the newest
  trunk: our misuse (fix it here), a documented limit, or a grizzle defect (its cause at `file:line` and a minimal
  reproduction that needs nothing from this repository). Record it in `docs/grizzle-findings.md` and report it to
  Bjorn. A workaround here does not close a finding.

## Code

Read `node_modules/effect/AGENTS.md` before writing Effect code, and UI SDK's docs
(`node_modules/@ui-sdk/{core,react}/docs/`) before writing UI code, using only published exports. The skills in
`.agents/skills/` apply: `effect-design`, `trace-effect`, `error-messages`, `document-code`, `conventional-commits`.

- Effect error channels; no try/catch. Generator functions passed to `Effect.gen` are named.
- Never write a core count or concurrency width as a literal: derive it from the machine (`os.availableParallelism()`,
  `nproc`, Vitest's `"100%"`).
- Each package exposes its public parts through its `"exports"` map, imports its own files through its `#<package>/*`
  alias (never relative paths), and reaches no file another package's map does not list. No package of qti-pie
  depends on pantry.
- Environment-backed settings use Effect `Config`; tests use `ConfigProvider.fromUnknown`.
- Tests sit beside the code and have an independent oracle: the specification, an exhaustive search against stated
  invariants, or a real fixture with a known answer. No style tests, markup snapshots or tests that restate the
  implementation. A database test uses a real cluster through a login's `DbLayer`, never a mock.
- plate's UI (`plate/src/ui/`) has no tests: its correctness is carried by types (Bjorn, 2026-11-15). Write none
  there, and no test support for one.
- plate's islands take serializable props built only from the redacted item, and the types hold it: an island is
  handed its payload node, its redacted model node and an `IslandContext` (`plate/src/ui/item/context.ts`) alone,
  none of which has a field for a correct response, a mapping or a template value the redaction withheld, and a
  module's `parse` reads nothing of its declaration but its type (`BoundDeclaration`), so no island's props can carry
  one, of any type. Only a review is handed the shell's server data (`InteractionContext`).

The corpus verdict file `packages/qti/verdicts/<corpus tarball basename>.tsv` records what the importer did with
each 1EdTech example zip (`file`, `verdict`, `rule`; sorted; no 1EdTech content). Regenerate it with the corpus witness
(`QTI_PIE_CORPUS=1`, pantry's `src/cli.corpus.db.test.ts`, on the run's own database) and adopt the file its failure
message names.

## Schema intent

Before changing a schema, establish the domain meaning, the data to preserve and the compatibility wanted, from Bjorn's
instructions, the specification and `docs/spec-readings.md`; ask when they are unclear. No legacy repair paths,
transitional models or compatibility layers. A value that may be missing is a row of its own relation, and that
relation represents a real optional value.

## Machine resources

Leftovers are a defect: drop the databases and private clusters you made, keep downloaded inputs (specifications,
schema files, 1EdTech's examples) in `~/.cache/qti-pie/`, scratch in a package's git-ignored `work/`, never `/tmp`, and
let no process outlive its task. Each suite fetches the inputs it reads itself: its Vitest global setup
(`src/test/inputs.ts`) puts every one in the cache, pinned by SHA-256, before the first test (`packages/inputs`,
`@qti-pie/inputs`), so no test rests on a file fetched by hand and deleting any of them is always safe.
