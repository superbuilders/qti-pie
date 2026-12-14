/**
 * What every Alpha harness serves its pages from, and how a harness's step fails: one loopback
 * server, its files read before it listens, so a request is answered from memory and never fails
 * part way; its listening, its errors and its close held by its scope; the scripts a page runs in
 * the browser served as modules, each a TypeScript module of this package or plate's export with
 * its types stripped (`stripTypeScriptTypes`, plate's own way of shipping its PCI modules), never a
 * function's source text written into a page; and one failure for a harness's step, naming the
 * harness, the step and its cause.
 *
 * Test support for the suites of `src/alpha/`.
 *
 * @module
 */
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { stripTypeScriptTypes } from "node:module";
import { inspect } from "node:util";
import { Data, Effect, Option, Schema } from "effect";
import type { Scope } from "effect";

/**
 * A step of a harness failed: Chrome, its server, a file it read, or a page's script.
 */
export class HarnessFailure extends Data.TaggedError("HarnessFailure")<{
  readonly cause: unknown;
  readonly harness: string;
  readonly step: string;
}> {
  /**
   * The harness, the step that failed and its cause.
   */
  override get message(): string {
    return `The ${this.harness} harness could not ${this.step}: ${inspect(this.cause, { depth: 4 })}`;
  }
}

/**
 * Run a promise as one step of a harness.
 */
export type Attempt = <A>(step: string, run: () => Promise<A>) => Effect.Effect<A, HarnessFailure>;

/**
 * Give a harness its steps: each promise run as a step that fails naming the harness and the step.
 *
 * @param harness The harness's name, as its failures say it (`mark-objects`).
 * @returns Its steps.
 */
export const attemptFor =
  (harness: string): Attempt =>
  (step, run) =>
    Effect.tryPromise({ catch: (cause) => new HarnessFailure({ cause, harness, step }), try: run });

/**
 * Give a harness's failure of a step that found something wrong.
 *
 * @param harness The harness.
 * @returns The failure of a step with what it found.
 */
export const failureFor =
  (harness: string) =>
  (step: string, cause: unknown): HarnessFailure =>
    new HarnessFailure({ cause, harness, step });

/**
 * A file the server answers with: its bytes and its response headers.
 */
export interface Served {
  readonly body: string | Uint8Array;
  readonly headers: Readonly<Record<string, string>>;
}

/**
 * The headers a script is served with: JavaScript, readable from any origin (a sandboxed frame's
 * origin is opaque), and never sniffed as anything else.
 */
const scriptHeaders = {
  "access-control-allow-origin": "*",
  "content-type": "text/javascript; charset=utf-8",
  "x-content-type-options": "nosniff",
} as const;

/**
 * Serve a script's text as JavaScript ({@link scriptHeaders}).
 *
 * @param text The script.
 * @returns The file.
 */
export const scriptOf = (text: string): Served => ({ body: text, headers: scriptHeaders });

/**
 * Serve an HTML page.
 *
 * @param html The page.
 * @returns The file.
 */
export const pageOf = (html: string): Served => ({
  body: html,
  headers: { "content-type": "text/html; charset=utf-8" },
});

/**
 * Read a TypeScript module as the browser loads it: its text with its types stripped, as a module
 * script. The module imports types alone, or modules the page maps to served addresses, and
 * reaches nothing else, as any module a page loads.
 *
 * @param harness The harness, for a failure.
 * @param module The module's file.
 * @returns The served module.
 */
export const browserModule = (
  harness: string,
  module: URL,
): Effect.Effect<Served, HarnessFailure> =>
  Effect.map(
    attemptFor(harness)(`read the browser module ${module.pathname}`, () =>
      readFile(module, "utf-8"),
    ),
    (source) => scriptOf(stripTypeScriptTypes(source)),
  );

/**
 * The address a listening server took, as Node reports it for a TCP server.
 */
const ListeningAddress = Schema.Struct({ port: Schema.Int });

/**
 * Close a server: stop listening, close every connection, and settle once it has closed.
 *
 * @param server The server.
 * @returns Once it has closed.
 */
const closed = (server: Server): Effect.Effect<void> =>
  Effect.callback<void>((resume) => {
    server.close(() => {
      resume(Effect.void);
    });
    server.closeAllConnections();
  });

/**
 * A server's answer to a request, its response written in full.
 */
export type Answer = (request: IncomingMessage, response: ServerResponse) => void;

/**
 * Answer each request by its path alone from what `lookup` gives, and with a 404 where it gives
 * nothing.
 *
 * @param lookup What each path is answered with, none for a 404.
 * @returns The answer.
 */
export const answeredFrom =
  (lookup: (pathname: string) => Option.Option<Served>): Answer =>
  (request, response) => {
    Option.match(lookup(new URL(request.url ?? "/", "http://localhost").pathname), {
      onNone: () => {
        response.writeHead(404).end();
      },
      onSome: ({ body, headers }) => {
        response.writeHead(200, headers).end(body);
      },
    });
  };

/**
 * A server on a loopback port the system chose, answering each request as `answer` does, and
 * closed with its scope. A failure to listen fails the scope's acquisition; an interruption while
 * it starts closes it; a client that goes away mid-answer is no failure of the server's.
 *
 * @param harness The harness, for a failure.
 * @param answer How it answers a request ({@link answeredFrom}).
 * @returns The server's origin, `http://127.0.0.1:<port>`.
 */
export const loopbackServer = (
  harness: string,
  answer: Answer,
): Effect.Effect<string, HarnessFailure, Scope.Scope> =>
  Effect.gen(function* serveLoopback() {
    const serve = (request: IncomingMessage, response: ServerResponse): void => {
      response.on("error", () => {
        response.destroy();
      });
      answer(request, response);
    };
    const server = yield* Effect.acquireRelease(
      Effect.callback<Server, HarnessFailure>((resume) => {
        const made = createServer(serve);

        made.once("error", (cause) => {
          resume(
            Effect.fail(new HarnessFailure({ cause, harness, step: "listen on the loopback" })),
          );
        });
        made.listen(0, "127.0.0.1", () => {
          made.on("error", () => {
            made.closeAllConnections();
          });
          resume(Effect.succeed(made));
        });

        return closed(made);
      }),
      closed,
    );
    const { port } = yield* Effect.mapError(
      Schema.decodeUnknownEffect(ListeningAddress)(server.address()),
      (cause) => new HarnessFailure({ cause, harness, step: "read the server's port" }),
    );

    return `http://127.0.0.1:${String(port)}`;
  });
