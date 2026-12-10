# pantry

> *No mystery jars.*
>
> pantry keeps everything labeled: it stores QTI in PostgreSQL and refuses anything it can't name.

Store QTI 3.0.1 packages in a strict PostgreSQL model, and export them unchanged.

pantry imports a QTI 3.0.1 package, a directory or a `.zip` file, into a local PostgreSQL database, and exports it back
to files. It exists first to put [grizzle](../../vendor/README.md) through a large, real data model, so delivery is
out of scope. It is pre-release, and it reads XML through crust (`packages/crust`, whose source documents its reader
and writer).

## As a library

Its `package.json` exports plain grizzle values an application composes into its own grizzle config, and the steps
around them. There is no pantry runtime: the application opens its own connections and `Db`.

| Module | Values |
| --- | --- |
| `qti/schema.ts` | `Qti`, the one schema constant, every relation public and typed on `Qti.relations` |
| `qti/media.ts` | `QtiMedia`, the package-media level to stack with `schema.extend`; its policy is `MediaType` and `KindedMediaType` rows, and `ServedFile.type` is a served file's one media type |
| `qti/media-policy.ts` | `extensionMediaTypes`, each extension that fixes its files' media type, as data alone, importing nothing |
| `qti/kinded-media-policy.ts` | `kindedMediaTypes`, the media types of the extensions whose type the reference decides (`audio/webm`, `video/webm`), as data alone, importing nothing |
| `qti/package.ts` | `PackageItemRef`, `(package, path, start) → itemPackage, itemPath`: each item ref of a test or a section document whose `href`, `qti-package:<name>/<path>`, names an item document of another package the database holds (spec reading `package-item-ref`), the pair a reader joins the item on in its own package |
| `qti/roles.ts`, `qti/logins.ts` | `Uploader` and `UploaderApp`, whose one program is `insertWrite`, the import's insert-only publish (a package is never changed or removed), and `uploaderWrites`; `Author` and `AuthorApp`, which read and write nothing |
| `package/read.ts` | `locatePackage(path)`: a path parsed once into a `PackageLocation`, a `Directory` or a `Zip`, which the reader and the export take |
| `import/read.ts` | `readPackage(location, name)`: one read under the name the package is stored by, bytes to documents, and every file's bytes by its path |
| `import/program.ts` | `importRowsOf`: the rows a read package is written as, for `insertWrite`, and its media files with their digests |
| `import/package.ts` | `importPackage(db.workload, pkg)`: its media put in the `MediaStore`, then `importRowsOf` applied once through an uploader `Db`'s `insertWrite` |
| `package/media.ts` | `MediaStore`, the content-addressed store media bytes live in, whose `put(bytes)` returns the digest it computes, and its folder and in-memory layers |
| `package/media-laws.ts` | `mediaStoreBreaches(bytes)`: the laws every media store holds, for a host to run over its own |
| `import/refusal.ts`, `vocab/laws.ts` | `lawNameOf`, `rulesOf` and `lawTable`: a refused law's QTI rule |
| `export/scan.ts`, `export/render.ts` | `documentScan` and `entriesOf` (grizzle queries), `documentScanOf(document)`, and `documentXml(document, rows)` |
| `test/package-judgment.ts` | `judgePackage(dir, samples)`: the law oracle's prediction, with no database, of what the import's laws refuse in a package |

Uploading and reading are two logins, each a trust boundary of its own: `UploaderApp` (`uploader_app`) runs
`insertWrite` and nothing else, and `AuthorApp` (`author_app`) runs the export's reads and writes nothing. An
application whose schema stacks levels over `Qti` lists `AuthorApp`, where it serves the reads, in its grizzle config's
`logins` beside its own, since grizzle installs a login over any level of a listed schema. Which login publishes depends
on what is installed above `Qti`:

- **Where the ledger is installed** (`@qti-pie/ledger`), the one door is the ledger's `PublisherApp` (`publisher_app`,
  `publisherOf(delivery)` in `@qti-pie/ledger/publication.ts`), whose one program, `publish`, writes the package's
  rows and its compile's verdicts in one transaction, its input built by `publishInputOf(pkg)`. `UploaderApp` is no
  door there: its write founds a package with no verdict, which the ledger's "Compiled at publication" refuses as
  `refused` of kind `above`.
- **Where no ledger is installed** (pantry's own tests and command line), `UploaderApp` is the door.

The database holds no file's bytes. A document is its tree alone, which the export writes back as canonical XML, and a
media file is its `Media` row, the SHA-256 of its bytes, which a content-addressed store holds: the application's own
(the QTI install's media CDN), which it fills before it writes the rows. An installation with no ledger writes its
import through `insertWrite`, in its own transaction:

```ts
const location = yield* locatePackage(dir)
const pkg = yield* readPackage(location, yield* Schema.decodeUnknownEffect(StoredName)("g3-science"))
const { insert, media } = yield* importRowsOf(pkg)
yield* Effect.forEach(media, ({ bytes, digest }) => upload(digest, bytes))
const db = yield* Db.open(UploaderServed.roles.uploader, {})
const outcome = yield* db.workload.insertWrite.once({ facts: { insert }, params: { package: pkg.name } })
```

A package is stored under the name `readPackage` is given, a `StoredName` (`qti/limits.ts`): an NCName of at most 255
UTF-8 bytes, which the caller parses before anything is read, never under its manifest's identifier, which IMS Content Packaging makes
unique within one manifest alone (spec reading `package-name`). A name is one revision for as long as it stands: a package under a
new name is `accepted`, the same package again under its name is `unchanged`, and another package under a stored name
is refused on the keys the two share. A refusal is grizzle's `refused` call error; `rulesOf(error.refused.laws)` names
its QTI rules.

Or it imports one with its media put in its `MediaStore` (`package/media.ts`) and its refusal named, through its
uploader `Db`'s workload, `UploaderApp`'s or an application's own login that serves `insertWrite`. Its outcome is `accepted` or
`unchanged`; a commit with no answer fails it with grizzle's `commitUnknown`, and importing the package again answers
`unchanged` where it committed:

```ts
const { outcome, package: name } = yield* importPackage(db.workload, pkg)
```

An application reads a document inside its own read with `documentScanOf`, the scan `documentScan` pages, unpaged,
over a document term its attachment mints. Each row is a `ScanRow` (`export/pages.ts`):

```ts
.attach("document", (served) => documentScanOf(served.item), "array")
```

## Install

From the repository root, after the setup in [qti-pie's README](../../README.md#install):

```bash
pnpm install --frozen-lockfile
```

The database is a database of your own on the machine's one shared PostgreSQL 19 (`localhost:5432`, verify-full TLS
against `$PGSSLROOTCERT`), under an owner role of your own, which `scripts/db.sh` and the command line reach through the
`QTI_PIE_PG_*` settings, every one required; pantry never starts or makes a server. [`AGENTS.md`](../../AGENTS.md#local-database)
describes the settings, the owner role and the role prefix.

## Start

```console
$ cd packages/pantry
$ scripts/db.sh create
$ scripts/db.sh migrate
$ node src/qti-import.ts ./my-package my-package
$ node src/qti-export.ts ./out my-package
$ node src/qti-roundtrip.ts ./my-package my-package
```

`import` stores the package under the name it is given, an NCName such as `my-package`, which `export` takes, and its
media files' bytes in the local media store, the folder `QTI_PIE_MEDIA` names, by their SHA-256. A manifest's identifier is unique within its manifest alone (IMS Content Packaging 1.2, §6.11.4), so it names
no package: another package under a stored name is refused, since a name is one revision, and two packages that share a
manifest identifier are two names.

## Commands

Each command that does the work is a program of its own, whose module loads its engine; `qti` (`src/cli.ts`) loads
none, and prints the help of every command, the completion scripts and the schemas.

| Program                                  | Writes                     | Does                                       |
| ---------------------------------------- | -------------------------- | ------------------------------------------ |
| `qti-import` (`src/qti-import.ts`)       | the database, media        | Imports a package and prints its id        |
| `qti-export` (`src/qti-export.ts`)       | files                      | Writes an imported package back out        |
| `qti-roundtrip` (`src/qti-roundtrip.ts`) | the database, media, files | Imports, exports and compares the two      |
| `qti schema`                             | no                         | Prints the JSON Schema of `--output json`  |
| `qti completions`                        | no                         | Prints a program's shell completion script |

Every input is a path. Nothing is read from standard input. `--dry-run` reads and checks without writing. `qti-export`
needs `--yes` to replace a directory that already has content. `--output json` prints one JSON value. `--help` is the reference for the flags and the exit codes.

An item ref may name an LTI link instead of an item. pantry accepts it and does not check the variable mappings or the
item-prefixed names that pass through it, because the package declares nothing the tool reports (spec reading `mapping-and-default-names`).

`scripts/db.sh reset` drops the database and this package's roles, then creates and migrates again.

## Optional settings

- `QTI_PIE_PG_PASSWORD_COMMAND` names an executable that prints a role's password. Every connection attempt runs it,
  without a shell, with the role's name as its one argument, in place of `QTI_PIE_PG_MIGRATION_PASSWORD` and the logins'
  password files (`QTI_PIE_PG_SECRETS`).

Package-media mode is no setting of pantry's: an application lists `QtiMedia` (or a level of its own over it) in its
grizzle config, and the schema states the policy, closed relations no program writes. `ServedFile` is each media file
a document names, in the package, that the policy types, with its digest and its media type, the one place an
application reads a file's `Content-Type`: by its extension where a `MediaType` row lists it (in any ASCII case), and
for a `.webm`, which holds sound or film alike, by the kind its references fix (`KindedMediaType`): an `<audio>` or
a `<video>`, a `source` as its parent, or a declared type (a `source`'s or an `object`'s `type`, a card file's
`mime-type`), so a spoken card's recording is `audio/webm`. A `.webm` its references fix as no kind or as both, or
whose declared type is neither `audio/webm` nor `video/webm`, is refused under Media kind fixed, Media kind one or
Media type declared, naming the file. Nothing else `Qti` admits is refused (QTI 3.0 Conformance §3: an application must
"ignore or remove the unsupported data"): `WithheldFile` is each named file the policy does not type, stored and never
served. An address outside the package, a `data:` one among them, is stored unresolved and names no file. Each media
entry's `Media.digest`, the SHA-256 of its bytes that the import states and under which it put them in the
application's content-addressed store, is what such an application serves the file by.

## Limits

A key holds each of its texts as itself: grizzle hashes no key behind its author's back, and refuses a schema
whose key, containment target or family axis a text could make outgrow PostgreSQL's B-tree entry (`BTMaxItemSize`,
2,704 bytes). So each kind of text a key holds has one byte bound, what the widest key it stands in leaves it beside a
package's name and the bounds before it, each derived by grizzle's `keyTextBytes` and documented where it is declared
(`src/qti/limits.ts`): a package's name 255 bytes (`nameMaxBytes`, Linux's `NAME_MAX`, since every producer writes a
package as a directory of its name), an entry's path 790, a QTI identifier 503, an `xs:ID` 795, a namespace name 792,
an XML name 793, a LOM term's text and a reading's number 777, a base value's text 1,501, a `data-ssml` member's name
1,592 and an attribute's lexical form an overlay copies into a key 1,601 (an interaction's attribute, an `m:cn`'s
`type` or `base`, a rounding's `figures`, collapsed or not). A longer text is
valid QTI the store cannot hold: the import is refused under `key-text-bound`, which names the field. A text a query
reads by a pattern keeps PostgreSQL's regex limit (`matchedTextBytes`, grizzle's `regexTextMaxBytes`): a node's string
value, a map key, a lookup value. A decimal a query parses keeps the parse's
(`parsedDecimalBytes`, grizzle's `numericTextMaxBytes`): an ARIA bound of a pair, which "Aria value range" parses under
its own byte guard and "Key text bound" refuses past it. No ordered read orders by a name, a prefix or a path: the host
orders them.

## Development

[`docs/spec-readings.md`](../../docs/spec-readings.md) records how the model reads QTI where it is silent or split, and
AGENTS.md's "QTI first" what decides: the spec and the XSDs. Read both before changing the model. From the repository
root:

```bash
pnpm types
pnpm --filter @qti-pie/pantry test
```

Tests that need the database open one of their own on the shared server for the run, and drop it when the run ends ([`AGENTS.md`](../../AGENTS.md#local-database)). Agents start at [`AGENTS.md`](../../AGENTS.md).

The vocabulary's derivations and the XSD differentials read the 18 XSDs that
[`src/vocab/derive/sources.ts`](src/vocab/derive/sources.ts) pins by URL and SHA-256, all published by 1EdTech under
`https://purl.imsglobal.org/spec/`; the spec tests read the specifications
[`src/test/spec-cache/pins.ts`](src/test/spec-cache/pins.ts) pins, and the fixtures are made from 1EdTech's QTI 3
examples tarball. All are cached outside the repository, in `~/.cache/qti-pie/`, and the suite fetches them itself: its
global setup, [`src/test/inputs.ts`](src/test/inputs.ts), puts each in the cache before the first test, checked against
its digest (`@qti-pie/inputs`), so no test waits on a file fetched by hand.

## License

MIT
