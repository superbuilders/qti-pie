/**
 * The two roles qti-pie opens over `Qti`: the uploader, which publishes a package, and the author,
 * which reads what is published. Every relation of `Qti` is closed, so a write is an insert, never
 * an update or a delete: a package is published whole (`insertWrite` of `#pantry/qti/logins.ts`)
 * and never changed or removed. Each role is in a login of its own (`#pantry/qti/logins.ts`), so a
 * process that uploads holds no author read and one that reads can write nothing.
 */
import * as g from "@bjornpagen/grizzle";
import { Qti } from "#pantry/qti/schema.ts";

/**
 * The uploader role over `Qti`: it writes every stored relation of `Qti` by the mode `Qti` declares
 * it in (grizzle's `wholeWritesOf`), every one closed, so its insert list names them all and it
 * holds SELECT and INSERT on each and no UPDATE or DELETE: a direct UPDATE or DELETE through it is
 * 42501.
 *
 * Its entries are whole, every relation and roster of `Qti` (grizzle's `wholeEntriesOf`), the
 * fewest grizzle admits for its one program: `insertWrite` is a ChangeSet over `Qti` itself, so an
 * application unions it with writes of its own level, and grizzle runs a program over a schema only
 * on a role that holds every relation of that schema whole (`MalformedDescription` at `workload`,
 * grizzle's `program/workload/value.ts` `workloadProgram`; access.md, "A full role"). A role
 * holding only the relations it writes is refused there. So it may read every whole view of
 * `Qti`, as grizzle offers no write-only role (an insert reads its rows back; access.md, "Not
 * offered"), but its login serves no read: `uploaderAppOf`'s login's one workload is the publish.
 *
 * Grizzle puts a role in one login only: the uploader login holds this one (`#pantry/qti/logins.ts`
 * `uploaderAppOf`).
 *
 * @see https://github.com/bjornpagen/grizzle/blob/ba267d2a60aa526167e00b2395cbe17d9dc12b68/packages/engine/src/program/workload/value.ts#L405-L413
 * @see https://github.com/bjornpagen/grizzle/blob/ba267d2a60aa526167e00b2395cbe17d9dc12b68/docs/access.md#permissions
 */
export const Uploader = g.role(Qti, "uploader", g.wholeEntriesOf(Qti), {
  contexts: [],
  scope: {},
  writes: g.wholeWritesOf(Qti),
});

/**
 * The uploader role, the type of {@link Uploader}.
 */
export type UploaderRole = typeof Uploader;

/**
 * The author role over `Qti`, a read role: it holds every stored relation and roster of `Qti` whole
 * (grizzle's `wholeEntriesOf`), so every query over `Qti` runs on it, and writes nothing. Its
 * entries leave out the closed relations and the derived ones, no role's entries: the role reads a
 * stored derived relation's table, which grizzle keeps and no role writes, through its whole view,
 * since it holds every relation the definition reads whole. A roster has no view, and every query
 * reads its handles as codes. It holds SELECT on the whole views alone and no privilege on a table:
 * an INSERT, UPDATE or DELETE through it is 42501, and a ChangeSet compiled for it is
 * `OutsideRole`.
 *
 * Grizzle puts a role in one login only: the author login holds this one (`#pantry/qti/logins.ts`
 * `authorAppOf`).
 */
export const Author = g.role(Qti, "author", g.wholeEntriesOf(Qti), {
  contexts: [],
  scope: {},
  writes: {},
});

/**
 * The author role, the type of {@link Author}.
 */
export type AuthorRole = typeof Author;
