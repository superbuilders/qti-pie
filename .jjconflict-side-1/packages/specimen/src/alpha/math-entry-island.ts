/**
 * Alpha's math entry island as a host holds it: plate's `MathEntry`
 * (`alpha/math-entry/math-entry.tsx`), the very module plate's server shell loads, rendered in
 * headless Google Chrome under plate's `<Responses>` by the harness's host
 * (`#specimen/alpha/math-entry-host.ts`), which holds each change the island writes until the suite
 * releases it and restores a text of the suite's as a host restores a save. A suite types into the
 * field as a child does, lets the host's state lag the field by as many keystrokes as it likes, and
 * reads what the field shows and what the host would post.
 *
 * The page's modules are served by a Vite server in this process, set up as plate's hydration
 * harness sets up its own (`#specimen/ui/hydrated.ts`), so the island and plate's modules it
 * imports are turned into the browser's JavaScript as that harness's pages are, and MathLive's
 * module, which the island loads once it mounts, with them. Every wait ends on the page's own
 * event: the field's appearance, its `input` events counted, a commit of the host's state,
 * MathLive's timers after a focus (`focusDelay` in `#specimen/alpha/math-entry.ts`), and two frames
 * painted.
 *
 * Test support for the math entry's suite, `#specimen/alpha/math-entry.test.ts`.
 *
 * @module
 */
import { regex } from "arkregex";
import { realpathSync } from "node:fs";
import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inspect } from "node:util";
import { Data, Effect, Schema } from "effect";
import type { Scope } from "effect";
import type { Page } from "playwright-core";
import { focusDelay, timerFired } from "#specimen/alpha/math-entry.ts";
import type { MathHostBaseType } from "#specimen/alpha/math-entry-host.ts";
import { createViteServer } from "vitest/node";
import { chromeFor } from "#specimen/ui/chrome.ts";

/**
 * The island's page could not be served, Chrome could not start or be driven, or the page failed a
 * step.
 */
export class MathIslandFailure extends Data.TaggedError("MathIslandFailure")<{
  readonly cause: unknown;
  readonly step: string;
}> {
  /**
   * The step that failed and its cause.
   */
  override get message(): string {
    return `The math entry's island failed while it ${this.step}: ${inspect(this.cause, { depth: 3 })}`;
  }
}

/**
 * Run a promise of Chrome's or the server's as an effect that fails with the step it was.
 *
 * @param step What the promise does, for the failure.
 * @param run The promise.
 * @returns The effect.
 */
const attempt = <A>(step: string, run: () => Promise<A>): Effect.Effect<A, MathIslandFailure> =>
  Effect.tryPromise({ catch: (cause) => new MathIslandFailure({ cause, step }), try: run });

/**
 * The address the Vite server serves a file of this machine at.
 *
 * @param file The file's path.
 * @returns Its address, by its real path, as Vite names a module it resolves, so the page's
 *   modules and those plate's own imports reach are one module each.
 */
const servedAt = (file: string): string => `/@fs${realpathSync(file)}`;

/**
 * The page's host module.
 */
const hostModule = fileURLToPath(new URL("math-entry-host.ts", import.meta.url));

/**
 * The island's module, plate's own, beside the module of plate's `./alpha/math-entry` entry.
 */
const islandModule = path.join(
  path.dirname(fileURLToPath(import.meta.resolve("@qti-pie/plate/alpha/math-entry"))),
  "math-entry.tsx",
);

/**
 * Vite, serving the page's modules from this package for the scope, React bundled for the browser
 * before the first page, as plate's hydration harness starts it: modules alone, no HTML of its own,
 * no hot reload, and no discovery of dependencies while pages load.
 */
const vite = Effect.acquireRelease(
  attempt("started Vite", async () => {
    const server = await createViteServer({
      appType: "custom",
      configFile: false,
      logLevel: "error",
      optimizeDeps: {
        include: [
          "react",
          "react/jsx-dev-runtime",
          "react/jsx-runtime",
          "react-dom",
          "react-dom/client",
        ],
        noDiscovery: true,
      },
      root: path.dirname(path.dirname(path.dirname(hostModule))),
      /**
       * A deny list replaces Vite's own, so this is Vite 8.3's (`_serverConfigDefaults.fs.deny`)
       * with jj's store beside git's, which a page never reads.
       */
      server: {
        fs: {
          deny: [
            ".env",
            ".env.*",
            "*.{crt,pem,key,p12,pfx,cer,der}",
            ".npmrc",
            ".yarnrc.yml",
            "**/.git/**",
            "**/.jj/**",
          ],
        },
        hmr: false,
        middlewareMode: true,
        ws: false,
      },
    });

    await server.environments.client.depsOptimizer?.init();

    return server;
  }),
  (server) => Effect.promise(() => server.close()),
);

/**
 * The page's document for a response of a base type: an empty root, and a module script that
 * renders the harness's host around the island, both imported by their addresses on the Vite
 * server.
 *
 * @param baseType The response's base type.
 * @returns The document.
 */
const documentOf = (baseType: MathHostBaseType): string => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>math entry island</title><link rel="icon" href="data:,"></head>
<body><div id="root"></div>
<script type="module">
import { host } from ${JSON.stringify(servedAt(hostModule))};
import { MathEntry } from ${JSON.stringify(servedAt(islandModule))};
host(MathEntry, ${JSON.stringify(baseType)});
</script>
</body></html>`;

/**
 * A digit, whose key is `Digit` and the digit; every other character typed is a lowercase letter,
 * whose key is `Key` and the letter.
 */
const digit = regex("^[0-9]$", "u");

/**
 * The address a listening server took, as Node reports it for a TCP server.
 */
const ListeningAddress = Schema.Struct({ port: Schema.Number });

/**
 * The pages' server on a port of the loopback the system chose, closed with its scope: each page's
 * document at `/<base type>`, and every other address Vite's.
 *
 * @param middlewares Vite's middlewares.
 * @returns The server's address.
 */
const pageServer = (
  middlewares: (request: IncomingMessage, response: ServerResponse) => void,
): Effect.Effect<string, MathIslandFailure, Scope.Scope> => {
  const serve = (request: IncomingMessage, response: ServerResponse): void => {
    if (request.url === "/integer" || request.url === "/string") {
      response
        .writeHead(200, { "content-type": "text/html; charset=utf-8" })
        .end(documentOf(request.url === "/integer" ? "integer" : "string"));
    } else {
      middlewares(request, response);
    }
  };

  return Effect.flatMap(
    Effect.acquireRelease(
      Effect.callback<Server>((resume) => {
        const listening = createServer(serve);

        listening.listen(0, "127.0.0.1", () => {
          resume(Effect.succeed(listening));
        });
      }),
      (listening) =>
        Effect.callback<undefined>((resume) => {
          listening.close(() => {
            resume(Effect.undefined);
          });
          listening.closeAllConnections();
        }),
    ),
    (listening) =>
      Effect.mapError(
        Schema.decodeUnknownEffect(ListeningAddress)(listening.address()),
        (cause) => new MathIslandFailure({ cause, step: "read the pages' server's port" }),
      ).pipe(Effect.map(({ port }) => `http://127.0.0.1:${String(port)}`)),
  );
};

/**
 * Chrome, through the suites' one launcher (`#specimen/ui/chrome.ts`), its failures this harness's.
 */
const launched = chromeFor((step, cause) => new MathIslandFailure({ cause, step }));

/**
 * Wait in the page until it has painted twice since now, so what a change rendered has been laid
 * out.
 *
 * @returns The wait, in the page.
 */
const twoFrames = async (): Promise<void> => {
  const first = Promise.withResolvers<number>();

  requestAnimationFrame(first.resolve);
  await first.promise;
  const second = Promise.withResolvers<number>();

  requestAnimationFrame(second.resolve);
  await second.promise;
};

/**
 * What the field shows and what the host would post: the field's LaTeX, and the response's text
 * after each change the island wrote, in order.
 */
export interface Shown {
  readonly changes: readonly string[];
  readonly field: string;
}

/**
 * The island in a page of its own, as a suite drives it.
 */
export interface MathIsland {
  /**
   * Type `text`'s digits and lowercase letters into the field, a key each as a child presses it,
   * each landed: its `input` counted.
   */
  readonly typed: (text: string) => Effect.Effect<void, MathIslandFailure>;
  /**
   * Let the host apply the `count` oldest changes it holds, or every one where it holds fewer, in
   * order, each committed.
   */
  readonly released: (count: number) => Effect.Effect<void, MathIslandFailure>;
  /**
   * Restore `text` as the response's value, replacing the host's state, committed.
   */
  readonly restored: (text: string) => Effect.Effect<void, MathIslandFailure>;
  /**
   * What the field shows and what the host would post, once the page has painted twice.
   */
  readonly shown: Effect.Effect<Shown, MathIslandFailure>;
}

/**
 * Open the island in a page of its own, its field made and focused, the host holding nothing.
 *
 * @param page The page.
 * @param base The pages' server's address.
 * @param baseType The response's base type.
 * @returns The island.
 */
const islandIn = (
  page: Page,
  base: string,
  baseType: MathHostBaseType,
): Effect.Effect<MathIsland, MathIslandFailure> =>
  Effect.gen(function* island() {
    const pressed = { count: 0 };

    yield* attempt("opened the page", () => page.goto(`${base}/${baseType}`));
    yield* attempt("waited for the field", () =>
      page.evaluate(async () => {
        await window.mathHost?.made;
      }),
    );
    yield* attempt("focused the field", async () => {
      await page.click("math-field");
      await page.evaluate(timerFired, focusDelay);
    });

    return {
      released: (count) =>
        attempt(`released ${String(count)} of the host's changes`, () =>
          page.evaluate(async (releasing) => {
            await window.mathHost?.release(releasing);
          }, count),
        ),
      restored: (text) =>
        attempt(`restored ${text}`, () =>
          page.evaluate(async (restoring) => {
            await window.mathHost?.restore(restoring);
          }, text),
        ),
      shown: attempt("read the field and the host's changes", async () => {
        await page.evaluate(twoFrames);

        return await page.evaluate((): Shown => ({
          changes: [...(window.mathHost?.changes ?? [])],
          field: window.mathHost?.field() ?? "",
        }));
      }),
      typed: (text) =>
        Effect.forEach(
          text.split(""),
          (character) =>
            attempt(`typed ${character}`, async () => {
              await page.keyboard.press(
                digit.test(character) ? `Digit${character}` : `Key${character.toUpperCase()}`,
              );
              pressed.count += 1;
              await page.evaluate(async (count) => {
                await window.mathHost?.inputs(count);
              }, pressed.count);
            }),
          { discard: true },
        ),
    };
  });

/**
 * Vite, the pages' server and Chrome, for the scope: open the island for a response of a base type
 * in a page of its own, closed with the scope it is opened in. The pages share one browser context,
 * so the modules one page loads are in the cache of the next.
 */
export const mathIslands: Effect.Effect<
  (baseType: MathHostBaseType) => Effect.Effect<MathIsland, MathIslandFailure, Scope.Scope>,
  MathIslandFailure,
  Scope.Scope
> = Effect.gen(function* islands() {
  const server = yield* vite;
  const base = yield* pageServer((request, response) => {
    server.middlewares(request, response);
  });
  const context = yield* launched.context(yield* launched.browser, { reducedMotion: "reduce" });

  return (baseType) =>
    Effect.flatMap(
      Effect.acquireRelease(launched.page(context), (page) => Effect.promise(() => page.close())),
      (page) => islandIn(page, base, baseType),
    );
});
