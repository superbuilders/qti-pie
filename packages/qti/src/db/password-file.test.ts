/**
 * The password-file sign-in ({@link filePassword}, `src/db/connection.ts`): the one source of a
 * login's password where no password command is set, which `grizzle migrate`'s sign-in and every
 * connection attempt read, and which never writes one. A role that exists keeps the password it has
 * (a role renamed by the V1 crossing keeps its former role's), so an absent file is a refusal
 * naming the role and the path, never a new password; only `scripts/db.sh secrets` writes one.
 *
 * @module
 */
import * as gSchema from "@bjornpagen/grizzle/schema";
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { dictionary, word } from "@bjornpagen/testing/dictionary";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, FileSystem, Formatter, Redacted, Result } from "effect";
import { filePassword, PasswordFileEmpty, PasswordFileMissing } from "#qti/db/connection.ts";

/**
 * What the login's password file holds, the values the sign-in branches on: nothing (absent), only
 * whitespace, or a password.
 */
const fileStates = dictionary(["absent", "blank", "holding"] as const);

/**
 * The roles a case signs in as: one at its stem, as production names it, and one under a lane's
 * prefix.
 */
const roles = dictionary(["qti__reader_app", "qti_pie__qti__loader_app"] as const);

/**
 * One case: the role and what its file holds.
 */
interface SignInCase {
  readonly role: (typeof roles)[number];
  readonly state: (typeof fileStates)[number];
}

/**
 * Every case: each file state for each role.
 */
const everySignIn: Gen<SignInCase> = (source) => ({
  role: word(roles)(source),
  state: word(fileStates)(source),
});

/**
 * The secrets folder every case reads.
 */
const secrets = "/secrets";

/**
 * The password a holding file gives, with the whitespace around it the reader trims.
 */
const held = "a-held-password";

/**
 * A file system whose one file is in the case's state, recording every call that would make or
 * change a file or folder; every other call fails, as `FileSystem.makeNoop` makes it.
 *
 * @param state - What the password file holds.
 * @param changes - Where each making or changing call is recorded.
 * @returns The file system.
 */
const recordingFileSystem = (
  state: SignInCase["state"],
  changes: string[],
): FileSystem.FileSystem =>
  FileSystem.makeNoop({
    chmod: (path) => Effect.sync(() => void changes.push(`chmod ${path}`)),
    exists: () => Effect.succeed(state !== "absent"),
    makeDirectory: (path) => Effect.sync(() => void changes.push(`makeDirectory ${path}`)),
    readFileString: () => Effect.succeed(state === "blank" ? "  \n" : `  ${held}  \n`),
    writeFile: (path) => Effect.sync(() => void changes.push(`writeFile ${path}`)),
    writeFileString: (path) => Effect.sync(() => void changes.push(`writeFileString ${path}`)),
  });

describe("a login's password file at sign-in", () => {
  it.effect(
    "refuses an absent file as PasswordFileMissing naming the role and the path, an empty one as PasswordFileEmpty, gives a held one's password trimmed, and never makes or changes a file: every case, exhausted",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "each file state (absent, whitespace only, holding a password) for a stem's role and a prefixed role",
            caseHang: Duration.seconds(10),
            coverage: noCoverage,
            generator: everySignIn,
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "the sign-in's stated rule: a role that exists keeps its password, so the sign-in only reads <QTI_PIE_PG_SECRETS>/<role>.password, refuses it absent (PasswordFileMissing, role and path) or empty (PasswordFileEmpty), and writes nothing",
            },
            suite: "qti/db/password-file",
          },
          ({ role, state }) =>
            Effect.gen(function* signInCase() {
              const changes: string[] = [];
              const fs = recordingFileSystem(state, changes);
              const result = yield* Effect.result(filePassword(fs, secrets, role));
              const path = `${secrets}/${role}.password`;

              assert.deepStrictEqual(changes, [], `${state}: the sign-in made or changed a file`);

              if (Result.isSuccess(result)) {
                assert.strictEqual(state, "holding", `${state}: the sign-in gave a password`);
                assert.strictEqual(Redacted.value(result.success), held);
                return;
              }

              assert.notStrictEqual(state, "holding", "a held password is given");
              assert.instanceOf(result.failure, __v1_g_CredentialRefused__awaits_port(/* v1: g.CredentialRefused */));
              const { cause } = result.failure;

              if (state === "absent") {
                if (!(cause instanceof PasswordFileMissing)) {
                  assert.fail(
                    `an absent file is refused as PasswordFileMissing, not ${String(cause)}`,
                  );
                }

                assert.deepInclude(cause, { path, role });
                assert.include(cause.message, path);
                assert.include(cause.message, role);
                return;
              }

              assert.instanceOf(cause, PasswordFileEmpty);
              assert.deepInclude(cause, { path });
            }),
        ),
      ),
  );
});
