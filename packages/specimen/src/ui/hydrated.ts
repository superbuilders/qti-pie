/**
 * Plate's item pages hydrated as a child meets them: an item rendered by `<Item>` in answering, as
 * a host renders it, its tree shipped to headless Google Chrome on the suite's stand-in for React
 * Server Components' wire (`#specimen/ui/wire.ts`) with the server's markup, and hydrated there by
 * the harness's page (`#specimen/ui/hydrate-page.tsx`) with `<Responses>` around it, so a suite
 * presses keys and taps on plate's islands as a child does and reads every change they write. Every
 * other suite of plate's UI reads the server's markup alone; what an island does once it runs, its
 * focus, its keys and its pointer, only a browser shows.
 *
 * The page's modules are served by a Vite server in this process, which turns the page's
 * TypeScript and plate's islands, the very files the server shell loads, into the browser's
 * JavaScript, and bundles React, the one dependency written as CommonJS, before the first page
 * loads; so nothing loads from another host, and no page waits on a bundle Vite discovers late.
 * Chrome is the machine's, through Playwright's `chrome` channel, headless.
 *
 * A page may show several items, as a host does, each in a `section` of its own under an
 * `<Activity>`, and move between them as a host moves from item to item ({@link scenePages}). The
 * pages' server also serves synthetic recordings, sine tones: one of a stated length, or one that
 * never ends, streamed for as long as the page reads it, so a suite that reads whether it sounds at
 * a moment rests on no length; each answered at once, held back until the suite releases it, or
 * refused, as a slow or broken network would, with the server's report of when it was asked for
 * one and when it began to deliver it, so a suite waits on what comes, never on a delay. Every page
 * keeps an account of its media (`#specimen/ui/hydrate-account.ts`).
 *
 * Test support for plate's UI suite under `src/ui/`.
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
import { Brand, Data, Effect, Option, Schema } from "effect";
import type { Scope } from "effect";
import { Digest } from "effect/crypto";
import type { BrowserContext, ConsoleMessage, Frame, Page, Request } from "playwright-core";
import { chromeFor, floorRealm } from "#specimen/ui/chrome.ts";
import { createElement } from "react";
import { watched } from "#specimen/ui/frame-messages.ts";
import { renderToString } from "react-dom/server";
import type { Responses as ResponseValues } from "@qti-pie/plate";
import { solution, startingResponses } from "@qti-pie/plate";
import { nullOf } from "@qti-pie/processing/value.ts";
import { PostedResponses } from "@qti-pie/plate/codec";
import { recordOf } from "@qti-pie/plate/test/records";
import { Item, pageNamer, standardRenderers } from "@qti-pie/plate/ui";
import type { ItemProps, Renderers } from "@qti-pie/plate/ui";
import { heldOf } from "@qti-pie/plate/ui/client";
import { answeringServed, hideable } from "#specimen/ui/answering.tsx";
import { framePage, selfAncestor } from "@qti-pie/plate/ui/pci-frame";
import type { FramePage } from "@qti-pie/plate/ui/pci-frame";
import { createViteServer } from "vitest/node";
import { clientExports, plateSource } from "#specimen/ui/clients.ts";
import { instance } from "#specimen/ui/rules.ts";
import type { SourceItem } from "#specimen/ui/rules.ts";
import type { Scene } from "#specimen/ui/hydrate-page.tsx";
import { toWire, treeFromWire, wireNodes, wiredIslandName } from "#specimen/ui/wire.ts";
import type { Wire } from "#specimen/ui/wire.ts";

/**
 * A step of hosting a hydrated page failed: the Vite server, the page's server or Chrome would not
 * start, a page would not load or hydrate, or the page reported an error while hydrating.
 */
export class HydrationFailure extends Data.TaggedError("HydrationFailure")<{
  readonly cause: unknown;
  readonly step: string;
}> {
  /**
   * The step that failed and its cause.
   */
  override get message(): string {
    return `A hydrated page failed while it ${this.step}: ${inspect(this.cause, { depth: 4 })}`;
  }
}

/**
 * Run a promise of Chrome's, Vite's or the server's as an effect that fails with the step it was.
 *
 * @param step What the promise does, for the failure.
 * @param run The promise.
 * @returns The effect.
 */
const attempt = <A>(step: string, run: () => Promise<A>): Effect.Effect<A, HydrationFailure> =>
  Effect.tryPromise({ catch: (cause) => new HydrationFailure({ cause, step }), try: run });

/**
 * An item as a host shows it in answering: `<Item>`'s props, the renderers it draws each
 * interaction with, plate's standard ones or a suite's composed over them, and the responses its
 * `<Responses>` starts from.
 */
export interface Answering {
  readonly props: ItemProps;
  readonly renderers: Renderers;
  readonly responses: ResponseValues;
}

/**
 * Give an item as a host shows it in answering, the child's responses its correct ones: the
 * attempt's start, with the solution laid over it as a save is laid over a start, and the record a
 * page shows with no database, each outcome the item declares at NULL, as the suite's own pages
 * show it (`see` in `#specimen/ui/rules.ts`).
 *
 * @param item The item, as the suite reads it.
 * @returns The item in answering, solved.
 */
export const solved = (item: SourceItem): Answering => {
  const { accepted, configuration, stimuli } = item;
  const record = Option.getOrElse(item.taken, () =>
    recordOf({
      outcomes: Object.fromEntries(
        Array.from(accepted.item.outcomes, ([identifier, declared]) => [
          identifier,
          nullOf({ base: declared.baseType, cardinality: declared.cardinality }),
        ]),
      ),
    }),
  );
  const shownBy = { record, showFeedback: true } as const;

  return {
    props: {
      ...shownBy,
      configuration,
      instance,
      item: accepted,
      mode: "answering",
      stimuli,
      ...Option.match(item.host, { onNone: () => ({}), onSome: (host) => ({ host }) }),
    },
    renderers: standardRenderers,
    responses: { ...startingResponses(accepted, shownBy), ...solution(accepted, record) },
  };
};

/**
 * A page as its server writes it: the server's markup, the data the harness's page reads, and the
 * modules whose islands its trees hold, each by its file under plate's `src/`, as the islands'
 * names start, and the address the Vite server serves it at.
 */
interface Written {
  readonly data: string;
  readonly html: string;
  readonly modules: readonly { readonly file: string; readonly url: string }[];
}

/**
 * An item of a page's first scene: its key, one of the page's items, the place the host gives it,
 * and whether the host hides it. It stands in the page itself, never in a frame: the server writes
 * the first scene's markup, which no frame's document holds, so a later scene moves an item into a
 * frame.
 */
export type FirstEntry = Omit<Scene[number], "frame">;

/**
 * A page as a suite asks for it: the items it may show, each in answering, by its key; the first
 * scene, each of its items one the page shows, in the page; and whether React renders it under
 * `<StrictMode>`.
 */
interface PageSpec {
  readonly scene: readonly FirstEntry[];
  readonly shows: ReadonlyMap<string, Answering>;
  readonly strict: boolean;
}

/**
 * Name every island a wired tree holds, in tree order, an island named as often as it stands.
 *
 * @param wire The wired tree.
 * @returns Each island's name.
 */
const islandNames = (wire: Wire): readonly string[] =>
  wireNodes(wire).flatMap((node) => Option.toArray(wiredIslandName(node)));

/**
 * The address the Vite server serves a file of this machine at.
 *
 * @param file The file's path.
 * @returns Its address, by its real path, as Vite names a module it resolves, so the page's
 *   modules and those plate's own imports reach are one module each.
 */
const servedAt = (file: string): string => `/@fs${realpathSync(file)}`;

/**
 * The harness's page module.
 */
const pageModule = fileURLToPath(new URL("hydrate-page.tsx", import.meta.url));

/**
 * The page's account of its media.
 */
const accountModule = fileURLToPath(new URL("hydrate-account.ts", import.meta.url));

/**
 * Write a page of items in answering as a host serves it, `<Item>` drawing each interaction with
 * the item's renderers, plate's standard ones as specimen's other pages draw it (`render` in
 * `#specimen/ui/rendered.ts`) unless a suite composes its own: each item's tree, every server
 * component expanded, wired; the server's markup of the first scene as the page's host renders it
 * (`#specimen/ui/hydrate-page.tsx`), each item in a `section` under an `<Activity>`, with
 * `<Responses>` around its tree as the page reads it back, so the markup is the tree the page
 * hydrates; and the modules whose islands the trees hold.
 *
 * @param spec The page.
 * @param clients Every export of plate's `"use client"` modules, by value, with its name.
 * @returns The page's markup and data.
 */
const written = (spec: PageSpec, clients: ReadonlyMap<unknown, string>): Written => {
  const byName = new Map(Array.from(clients, ([value, name]) => [name, value] as const));
  const shows = Array.from(spec.shows, ([key, answering]) => ({
    answering,
    key,
    tree: toWire(
      createElement(Item, {
        ...answering.props,
        namer: pageNamer(),
        renderers: answering.renderers,
      }),
      clients,
      "the root",
    ),
  }));
  const html = renderToString(
    createElement(
      "main",
      null,
      spec.scene.map(({ hidden, key, slot }) => {
        const show = shows.find((each) => each.key === key);

        if (show === undefined) {
          throw new Error(
            `The first scene names the item ${key}, which the page does not show: give it among the page's shows.`,
          );
        }

        return createElement(
          "section",
          { "data-show": key, key: slot },
          hideable(
            hidden,
            answeringServed(treeFromWire(show.tree, byName), heldOf(show.answering.responses)),
          ),
        );
      }),
    ),
  );
  const modules = Array.from(
    new Set(
      shows.flatMap(({ tree }) =>
        islandNames(tree).map((name) => name.slice(0, name.lastIndexOf("#"))),
      ),
    ),
    (file) => ({ file, url: servedAt(path.join(plateSource, file)) }),
  );
  const data = {
    scene: spec.scene.map((entry): Scene[number] => ({ ...entry, frame: false })),
    shows: Object.fromEntries(
      shows.map(({ answering, key, tree }) => [
        key,
        { responses: Schema.encodeSync(PostedResponses)(answering.responses), tree },
      ]),
    ),
    strict: spec.strict,
  };

  return { data: JSON.stringify(data), html, modules };
};

/**
 * A page's document, with an empty icon of its own, so the browser asks the server for none: the
 * server's markup in `#hydrated-root`, the data in `#hydrated-data`, its
 * `</` escaped so no string in it ends the script, and a module script that installs the page's
 * account of its media (`#specimen/ui/hydrate-account.ts`), then loads the modules whose islands
 * the trees hold and hands them to the harness's page (`hydrate`). The script imports each module
 * by its address, statically, so the browser loads every one before it runs, and Vite, which never
 * sees the document, adds nothing of its own to it.
 *
 * @param page The page.
 * @returns The document.
 */
const documentOf = (page: Written): string => {
  const imports = page.modules.map(
    ({ url }, index) => `import * as module${String(index)} from ${JSON.stringify(url)};`,
  );
  const modules = page.modules.map(
    ({ file }, index) => `${JSON.stringify(file)}: module${String(index)}`,
  );

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>hydrated</title><link rel="icon" href="data:,"></head>
<body><div id="hydrated-root">${page.html}</div>
<script id="hydrated-data" type="application/json">${page.data.replaceAll("</", "<\\/")}</script>
<script type="module">
import { installAccount } from ${JSON.stringify(servedAt(accountModule))};
import { hydrate } from ${JSON.stringify(servedAt(pageModule))};
${imports.join("\n")}
installAccount();
hydrate({ ${modules.join(", ")} });
</script>
</body></html>`;
};

/**
 * Vite's development server, as `createViteServer` starts it.
 */
type ViteServer = Effect.Success<ReturnType<typeof viteServer>>;

/**
 * Start Vite, serving the page's modules from this package, React bundled for the browser before
 * the first page. It serves modules alone: no HTML of its own, no hot reload, and no discovery of
 * dependencies while pages load.
 *
 * @returns Vite, started.
 */
const viteServer = () =>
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
      root: path.dirname(path.dirname(path.dirname(pageModule))),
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
  });

/**
 * Vite, for the scope, closed with it.
 */
const vite: Effect.Effect<ViteServer, HydrationFailure, Scope.Scope> = Effect.acquireRelease(
  viteServer(),
  (server) => Effect.promise(() => server.close()),
);

/**
 * The address a listening server took, as Node reports it for a TCP server.
 */
const ListeningAddress = Schema.Struct({ port: Schema.Number });

/**
 * The sample rate of a synthetic recording, in samples a second: telephone speech's (G.711's),
 * enough for a tone and small to serve; the suite's own choice of input.
 */
const sampleRate = 8000;

/**
 * The length of a WAV file's header of 16-bit PCM: the RIFF chunk's head, the `fmt ` chunk, and the
 * `data` chunk's head, after which its samples begin.
 *
 * @formatConstant The canonical WAVE file format's header, 44 bytes.
 * @see {@link http://soundfile.sapp.org/doc/WaveFormat/ | The canonical WAVE file format}
 */
const headerBytes = 44;

/**
 * The largest size a WAV header's 32-bit fields declare, the RIFF chunk's and the `data` chunk's.
 * FFmpeg, which demuxes WAV for Chrome, reads a `data` chunk of this size as one of no stated end
 * and plays its samples for as long as they come, so a recording whose header declares it has no
 * end but its stream's.
 *
 * @formatConstant The largest unsigned 32-bit integer, `0xFFFFFFFF`, which FFmpeg's WAV demuxer
 *   reads as no size ("Ignoring maximum wav data size"), its data's end at `INT64_MAX`.
 * @see {@link https://github.com/FFmpeg/FFmpeg/blob/master/libavformat/wavdec.c | FFmpeg's WAV demuxer, `wav_read_header`}
 */
const largestSize = 0xff_ff_ff_ff;

/**
 * Write a WAV file's header of 16-bit mono PCM at {@link sampleRate}.
 *
 * @param riffBytes The RIFF chunk's size, as the header declares it.
 * @param dataBytes The `data` chunk's size, as the header declares it.
 * @returns The header's bytes.
 * @see {@link http://soundfile.sapp.org/doc/WaveFormat/ | The canonical WAVE file format}
 */
const headerOf = (riffBytes: number, dataBytes: number): Buffer => {
  const header = Buffer.alloc(headerBytes);

  header.write("RIFF", 0, "ascii");
  header.writeUInt32LE(riffBytes, 4);
  header.write("WAVEfmt ", 8, "ascii");
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36, "ascii");
  header.writeUInt32LE(dataBytes, 40);

  return header;
};

/**
 * Write samples of a synthetic recording's tone: a 440 Hz sine at a third of full scale, as 16-bit
 * PCM.
 *
 * @param samples How many, from the tone's start.
 * @returns Their bytes.
 */
const samplesOf = (samples: number): Buffer => {
  const bytes = Buffer.alloc(samples * 2);

  for (let at = 0; at < samples; at += 1) {
    bytes.writeInt16LE(
      Math.round(10_000 * Math.sin((2 * Math.PI * 440 * at) / sampleRate)),
      at * 2,
    );
  }

  return bytes;
};

/**
 * Write a synthetic recording of a length: a WAV file of 16-bit mono PCM holding the tone for that
 * long.
 *
 * @param milliseconds Its length.
 * @returns The file's bytes.
 */
const toneOf = (milliseconds: number): Buffer => {
  const samples = samplesOf(Math.round((sampleRate * milliseconds) / 1000));

  return Buffer.concat([headerOf(36 + samples.length, samples.length), samples]);
};

/**
 * The header of a synthetic recording that never ends: both its sizes the largest a header
 * declares ({@link largestSize}).
 */
const endlessHeader = headerOf(largestSize, largestSize);

/**
 * One second of the tone, which holds 440 of its periods whole, so the second written again and
 * again is the tone unbroken.
 */
const toneSecond = samplesOf(sampleRate);

/**
 * Answer a request with a recording that never ends: the header of {@link endlessHeader}, then the
 * tone, a second at a time, for as long as the page reads it, each second written once the
 * connection has taken the last; its wait for the connection to take more goes when the response
 * closes, so a stream the page let go leaves nothing listening. The answer states no length and
 * offers no ranges, so Chrome plays it as a stream, from its start, and it ends only when the page
 * lets the request go: no rule's length is bounded by it. Chrome holds the connection for as long
 * as the recording's element lives, paused or gone from the page alike, which is why every
 * recording has a host of its own and a page at most six of its requests open at once
 * ({@link connectionsPerHost}).
 *
 * @param response The response.
 * @see {@link https://www.rfc-editor.org/rfc/rfc9110#section-14.3 | RFC 9110 §14.3, Accept-Ranges}
 */
const answerEndless = (response: ServerResponse): void => {
  const more = (): void => {
    while (!response.destroyed) {
      if (!response.write(toneSecond)) {
        response.once("drain", more);

        return;
      }
    }
  };

  response.once("close", () => {
    response.off("drain", more);
  });
  response.writeHead(200, { "content-type": "audio/wav" });
  response.write(endlessHeader);
  more();
};

/**
 * How long the server's broken endless answer (`ending`) runs before it ends cleanly, in
 * milliseconds: as RED h6's END50T ended the next endless answer of a host.
 */
const brokenAfter = 50;

/**
 * Tell whether a text is a run of decimal digits, empty included.
 *
 * @param text The text.
 * @returns Whether every character of it is a digit.
 */
const digitsOnly = (text: string): boolean => {
  for (const character of text) {
    if (character < "0" || character > "9") {
      return false;
    }
  }

  return true;
};

/**
 * Read a request's `Range` header of one byte range, `bytes=<from>-<to>`, either end empty.
 *
 * @param header The header, absent where the request asks for the whole file.
 * @returns The range's two ends as written, none where the header asks for no such range.
 */
const rangeOf = (
  header: string | undefined,
): Option.Option<readonly [from: string, to: string]> => {
  const prefix = "bytes=";

  if (header === undefined || !header.startsWith(prefix)) {
    return Option.none();
  }

  const ends = header.slice(prefix.length).split("-");
  const [from, to] = ends;

  return ends.length === 2 &&
    from !== undefined &&
    to !== undefined &&
    digitsOnly(from) &&
    digitsOnly(to)
    ? Option.some([from, to] as const)
    : Option.none();
};

/**
 * Answer a recording's request, a byte range of it where Chrome asks for one, as a media element
 * reads a file it may seek in. A range may name an end past the file's, which is its last byte
 * (RFC 9110 §14.1.2).
 *
 * @param request The request.
 * @param response Its response.
 * @param bytes The recording.
 */
const answerRange = (request: IncomingMessage, response: ServerResponse, bytes: Buffer): void => {
  const range = Option.getOrUndefined(rangeOf(request.headers.range));
  const last = bytes.length - 1;
  const from = range === undefined || range[0] === "" ? 0 : Number(range[0]);
  const to = range === undefined || range[1] === "" ? last : Math.min(Number(range[1]), last);

  if (range === undefined) {
    response
      .writeHead(200, {
        "accept-ranges": "bytes",
        "content-length": String(bytes.length),
        "content-type": "audio/wav",
      })
      .end(bytes);
  } else if (from > to) {
    response.writeHead(416, { "content-range": `bytes */${String(bytes.length)}` }).end();
  } else {
    response
      .writeHead(206, {
        "accept-ranges": "bytes",
        "content-length": String(to - from + 1),
        "content-range": `bytes ${String(from)}-${String(to)}/${String(bytes.length)}`,
        "content-type": "audio/wav",
      })
      .end(bytes.subarray(from, to + 1));
  }
};

/**
 * A recording the server holds back, as the server knows it: whether it was asked for, the
 * suite's release of it, and whether an answer began to reach the page; and, for one it redirects,
 * the addresses its next requests are redirected to, in turn.
 */
interface Held {
  readonly delivered: PromiseWithResolvers<boolean>;
  readonly redirects: string[];
  readonly release: PromiseWithResolvers<void>;
  readonly requested: PromiseWithResolvers<void>;
}

/**
 * The recordings the server holds back, by their path's page and name, each made at its first
 * mention, the suite's or a request's.
 */
type HeldRecordings = Map<string, Held>;

/**
 * Give a held-back recording, making it where it is not known yet.
 *
 * @param held The recordings the server holds back.
 * @param key Its page and name.
 * @returns It.
 */
const heldAt = (held: HeldRecordings, key: string): Held => {
  const known = held.get(key);

  if (known !== undefined) {
    return known;
  }

  const made: Held = {
    delivered: Promise.withResolvers(),
    redirects: [],
    release: Promise.withResolvers(),
    requested: Promise.withResolvers(),
  };

  held.set(key, made);

  return made;
};

/**
 * How the server answers a synthetic recording, as its path names it: `tone`, a tone of its length,
 * at once; `endless`, a tone that never ends ({@link answerEndless}), at once; `ending`, an
 * endless answer's header and a second of its tone, ended cleanly 50 ms in, a broken endless answer
 * a rule makes on purpose; `held`, a tone that never ends, once the suite releases it;
 * `held-refused`, a 404, once released; and `redirected`, a 302 to the next address the suite
 * named for it, or else to its recording's own `endless` address, as a CDN or a signed address
 * answers.
 */
type Answered =
  | { readonly kind: "endless" | "ending" | "held" | "held-refused" | "redirected" }
  | { readonly kind: "tone"; readonly milliseconds: number };

/**
 * A synthetic recording's path as the server reads it: how it is answered, the page it belongs
 * to, and its name.
 */
interface RecordingPath {
  readonly answered: Answered;
  readonly name: string;
  readonly page: string;
}

/**
 * The ways the server answers a recording of no stated length, each by its path's segment.
 */
const unlengthedKinds: ReadonlyMap<
  string,
  "endless" | "ending" | "held" | "held-refused" | "redirected"
> = new Map([
  ["ending", "ending"],
  ["endless", "endless"],
  ["held", "held"],
  ["held-refused", "held-refused"],
  ["redirected", "redirected"],
]);

/**
 * The extension of every synthetic recording's file.
 */
const wav = ".wav";

/**
 * Read how a synthetic recording's path says it is answered: a `tone` by the one segment of its
 * length in milliseconds, every other kind by none.
 *
 * @param kind The path's kind segment.
 * @param lengths The segments between the page's and the file's.
 * @returns How it is answered, none where the path names no such answer.
 */
const answeredOf = (
  kind: string | undefined,
  lengths: readonly string[],
): Option.Option<Answered> => {
  const [length] = lengths;
  const unlengthed = unlengthedKinds.get(kind ?? "");

  if (kind === "tone") {
    return lengths.length === 1 && length !== undefined && length !== "" && digitsOnly(length)
      ? Option.some({ kind, milliseconds: Number(length) })
      : Option.none();
  }

  return unlengthed !== undefined && lengths.length === 0
    ? Option.some({ kind: unlengthed })
    : Option.none();
};

/**
 * Read a request's path as a synthetic recording's:
 * `/recording/tone/<page>/<milliseconds>/<name>.wav` for a tone of a length,
 * `/recording/<kind>/<page>/<name>.wav` for every other.
 *
 * @param url The request's path.
 * @returns The recording's path, none where it names no synthetic recording.
 */
const recordingPath = (url: string): Option.Option<RecordingPath> => {
  const [root, area, kind, page, ...rest] = url.split("/");
  const file = rest.at(-1);

  return root === "" &&
    area === "recording" &&
    page !== undefined &&
    page !== "" &&
    file !== undefined &&
    file.endsWith(wav) &&
    file.length > wav.length
    ? Option.map(answeredOf(kind, rest.slice(0, -1)), (answered) => ({
        answered,
        name: file.slice(0, -wav.length),
        page,
      }))
    : Option.none();
};

/**
 * Tell whether an address names a synthetic recording the server answers as endless: at once
 * (`endless`), once released (`held`), or broken on purpose (`ending`), whose end the harness
 * names ({@link EndedEndless}).
 *
 * @param address The address, as a page holds it; empty where an element names none yet.
 * @returns Whether it names an endless recording.
 */
export const endlessAddress = (address: string): boolean =>
  address !== "" &&
  Option.exists(
    recordingPath(new URL(address).pathname),
    ({ answered }) =>
      answered.kind === "endless" || answered.kind === "ending" || answered.kind === "held",
  );

/**
 * The host a page's recording is served from: its name under the page's segment under
 * `localhost`, which Chrome resolves to the loopback itself.
 *
 * @param name The recording's name.
 * @param page The page's segment.
 * @returns The host's name.
 * @see {@link https://www.rfc-editor.org/rfc/rfc6761#section-6.3 | RFC 6761 §6.3, localhost names}
 */
const recordingHost = (name: string, page: string): string => `${name}.${page}.localhost`;

/**
 * Answer a request for a synthetic recording, as its path says: a tone of a length as a file the
 * page may seek in, every other as it comes; a held-back one once the suite releases it, its
 * delivery reported as begun, its 404 written whole or its endless tone begun, or as the page
 * letting the request go first, whichever of the two comes first, a request the page let go before
 * the release among them. Every answer, a redirect's and a refusal's among them, allows any origin
 * to read it with no credentials, as the media CDN does (metis's media module, `anyOriginReads`):
 * each recording's host is an origin other than the page's, and plate's media elements are
 * `crossorigin="anonymous"`, so a read with no such answer fails as the CDN's would not.
 *
 * @param asked The recording's path.
 * @param request The request.
 * @param response Its response.
 * @param held The recordings the server holds back.
 */
const answerRecording = (
  asked: RecordingPath,
  request: IncomingMessage,
  response: ServerResponse,
  held: HeldRecordings,
): void => {
  const { answered } = asked;

  response.setHeader("access-control-allow-origin", "*");
  response.setHeader("access-control-expose-headers", "Content-Length, Content-Range");

  if (answered.kind === "tone") {
    answerRange(request, response, toneOf(answered.milliseconds));

    return;
  }

  if (answered.kind === "endless") {
    answerEndless(response);

    return;
  }

  if (answered.kind === "redirected") {
    const port = String(request.socket.localPort);
    const own = `//${recordingHost(asked.name, asked.page)}:${port}/recording/endless/${asked.page}/${asked.name}${wav}`;

    response
      .writeHead(302, {
        location: heldAt(held, `${asked.page}/${asked.name}`).redirects.shift() ?? own,
      })
      .end();

    return;
  }

  if (answered.kind === "ending") {
    response.writeHead(200, { "content-type": "audio/wav" });
    response.write(endlessHeader);
    response.write(toneSecond);
    setTimeout(() => {
      response.end();
    }, brokenAfter);

    return;
  }

  const recording = heldAt(held, `${asked.page}/${asked.name}`);
  const begun = (): void => {
    recording.delivered.resolve(true);
  };

  recording.requested.resolve();

  const released = async (): Promise<void> => {
    await recording.release.promise;

    if (response.destroyed) {
      recording.delivered.resolve(false);

      return;
    }

    response.once("close", () => {
      recording.delivered.resolve(false);
    });

    if (answered.kind === "held-refused") {
      response.once("finish", begun);
      response.writeHead(404).end();
    } else {
      answerEndless(response);
      begun();
    }
  };

  void released();
};

/**
 * What a page's recordings met on the wire, each line written as it is read: every answer the
 * server gave one, and every request of one that Chrome reports failed.
 */
type Traffic = Map<string, (() => string)[]>;

/**
 * Note a line of what a page's recordings met on the wire, read when the page's faults are told.
 *
 * @param traffic What each page's recordings met.
 * @param page The page's segment.
 * @param line The line, as it reads at that time.
 */
const noted = (traffic: Traffic, page: string, line: () => string): void => {
  traffic.set(page, [...(traffic.get(page) ?? []), line]);
};

/**
 * Note the server's answer to a request for a synthetic recording, as the server knows it when
 * the line is read: the range Chrome asked for, the status, and whether the answer was written
 * whole, the page let it go before it was, or it is still open, as an endless one stays.
 *
 * @param traffic What each page's recordings met.
 * @param asked The recording's path.
 * @param request The request.
 * @param response Its response.
 */
const notedAnswer = (
  traffic: Traffic,
  asked: RecordingPath,
  request: IncomingMessage,
  response: ServerResponse,
): void => {
  const range = request.headers.range ?? "the whole";
  let ending = "still open";

  response.once("finish", () => {
    ending = "written whole";
  });
  response.once("close", () => {
    if (!response.writableFinished) {
      ending = "let go by the page before it was written whole";
    }
  });
  noted(
    traffic,
    asked.page,
    () =>
      `server: ${asked.name} asked for ${range}, answered ${response.headersSent ? String(response.statusCode) : "not yet"}, ${ending}`,
  );
};

/**
 * The address of plate's PCI frame page, the `loader` the specimen's Portable Custom names
 * (`#specimen/kinds/portable-custom.ts`), at which the pages' server serves it.
 */
const pciLoader = "/pci/frame.html";

/**
 * The address the pages' server gives a service worker that passes every request of the pages it
 * controls through to the network, a rule's own, which a page registers for its own address and
 * unregisters once the rule is done: it claims the page at once.
 */
export const passThroughWorker = "/pass-through-worker.js";

/**
 * The pass-through worker's script ({@link passThroughWorker}).
 */
const passThroughScript = `self.addEventListener("install", () => { void self.skipWaiting(); }); self.addEventListener("activate", (event) => { event.waitUntil(self.clients.claim()); }); self.addEventListener("fetch", (event) => { event.respondWith(fetch(event.request)); });`;

/**
 * The pages' server on a port of the loopback the system chose, closed with its scope: each page
 * at `/page/<n>`, each synthetic recording at `/recording/…` ({@link recordingPath}), each of its
 * answers noted on its page's wire, plate's PCI frame page at {@link pciLoader} with plate's
 * headers, and every other address Vite's.
 *
 * @param server Vite.
 * @param pages The pages, by address.
 * @param held The recordings the server holds back.
 * @param traffic What each page's recordings met on the wire.
 * @param frame Plate's PCI frame page.
 * @returns The server's address.
 */
const pageServer = (
  server: ViteServer,
  pages: ReadonlyMap<string, Written>,
  held: HeldRecordings,
  traffic: Traffic,
  frame: FramePage,
): Effect.Effect<string, HydrationFailure, Scope.Scope> => {
  const serve = (request: IncomingMessage, response: ServerResponse) => {
    const page = pages.get(request.url ?? "");

    if (new URL(request.url ?? "/", "http://localhost").pathname === pciLoader) {
      response.writeHead(200, frame.headersFor([selfAncestor])).end(frame.html);

      return;
    }

    const asked = Option.getOrUndefined(recordingPath(request.url ?? ""));

    if (request.url === passThroughWorker) {
      response.writeHead(200, { "content-type": "text/javascript; charset=utf-8" });
      response.end(passThroughScript);

      return;
    }

    if (asked !== undefined) {
      notedAnswer(traffic, asked, request, response);
      answerRecording(asked, request, response, held);

      return;
    }

    if (page === undefined) {
      server.middlewares(request, response);

      return;
    }

    response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    response.end(documentOf(page));
  };

  return Effect.flatMap(
    Effect.acquireRelease(
      Effect.callback<Server, HydrationFailure>((resume) => {
        const listening = createServer(serve);

        listening.once("error", (cause) => {
          resume(Effect.fail(new HydrationFailure({ cause, step: "started the pages' server" })));
        });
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
        (cause) => new HydrationFailure({ cause, step: "read the pages' server's port" }),
      ).pipe(Effect.map(({ port }) => `http://127.0.0.1:${String(port)}`)),
  );
};

/**
 * Chrome, through the suites' one launcher (`#specimen/ui/chrome.ts`), its failures this harness's.
 */
const launched = chromeFor((step, cause) => new HydrationFailure({ cause, step }));

/**
 * The machine's Google Chrome, headless, its sound to fake streams, closed with its scope.
 */
const chrome = launched.browser;

/**
 * What the harness's page keeps, as the harness reads it from the page.
 */
const KeptSchema = Schema.Struct({
  changes: Schema.Array(PostedResponses),
  errors: Schema.Array(Schema.String),
  hydrated: Schema.Boolean,
});

/**
 * An item's page, hydrated in Chrome: the page, to press and tap on, and what its islands wrote.
 */
export interface Hydrated {
  readonly page: Page;
  /**
   * The responses after each change an island wrote, in order, every response of the item in each.
   */
  readonly changes: Effect.Effect<readonly ResponseValues[], HydrationFailure>;
  /**
   * Wait in the page until it has painted twice since now, run what those frames scheduled and gone
   * idle, so what an input changed has been rendered and every effect, task and microtask it
   * started has run, every boundary hydrated; and fail where React has reported an error since the
   * page opened, the page has thrown one, or its console has logged one.
   */
  readonly settle: Effect.Effect<void, HydrationFailure>;
}

/**
 * A picture's address: a file whose extension names an image format.
 */
const pictureAddress = regex.as("\\.(?:avif|gif|jpe?g|png|svg|webp)(?:[?#]|$)", "iu");

/**
 * Tell whether a console message reports an error of the page's. React's development build reports
 * what it does not throw, a hydration mismatch among it, as an error; UI SDK's warns of what it
 * judges a misuse, two parts that share one key among it, as a warning that names it. A picture
 * the item names, which the harness does not serve, is no error of the page's, nor a recording the
 * harness refuses, which a suite asks for to see the page meet a failure: the browser reports
 * either's failed load as an error at its address, which is excepted, and no other.
 *
 * @param message The message.
 * @returns Whether it reports an error.
 */
const reportsAnError = (message: ConsoleMessage): boolean => {
  if (message.type() === "warning") {
    return message.text().startsWith("[ui-sdk]");
  }

  return (
    message.type() === "error" &&
    !(
      message.text().startsWith("Failed to load resource") &&
      (pictureAddress.test(message.location().url) ||
        message.location().url.includes("/recording/held-refused/"))
    )
  );
};

/**
 * The script each page and frame runs first: it keeps the page's `requestIdleCallback`, as
 * `harnessIdle`, a property no script of the page can write, before {@link floorPages} takes it
 * out, since Safari, a browser of the hosts' floor, has none; a PCI's frame, floored before it
 * runs, keeps none, and the harness waits in none. No API of the floor's browsers waits
 * for the page's next idle period, which only the browser knows; the harness's wait for it is its
 * own instrument, kept as the alpha harnesses keep their clock (`#specimen/alpha/delivered.ts`).
 */
const keptIdle =
  'if (window.requestIdleCallback !== undefined) Object.defineProperty(window, "harnessIdle", { value: window.requestIdleCallback.bind(window) });';

/**
 * The script each page and frame of the harness runs before its own: every member the hosts'
 * browser floor lacks taken out of its realm (`floorRealm` of `#specimen/ui/chrome.ts`), so each
 * island plate hydrates, the Portable Custom's host among them, runs as the floor's oldest browser
 * runs it.
 */
const floorPages = `if (location.protocol.startsWith("http")) ${floorRealm}`;

/**
 * Wait in the page for two frames, the task after them, and the page's next idle period, which
 * comes only once the page has no task to run: so React has hydrated every Suspense boundary it
 * still had to, an island's among them, and run their effects, which it schedules as tasks of its
 * own, whatever the machine's load. A boundary hydrates after the page's root, so two frames alone
 * left a press on a control whose effect had yet to run. The idle period is the one the page's
 * `requestIdleCallback` gives, which the harness keeps before the page's realm is floored
 * ({@link keptIdle}): an instrument of the harness's, never the page's own code.
 *
 * @returns The wait, in the page.
 */
const framesAndIdle = async (): Promise<void> => {
  const first = Promise.withResolvers<number>();

  requestAnimationFrame(first.resolve);
  await first.promise;
  const second = Promise.withResolvers<number>();

  requestAnimationFrame(second.resolve);
  await second.promise;
  const task = Promise.withResolvers<undefined>();

  setTimeout(task.resolve, 0);
  await task.promise;
  const idle = Promise.withResolvers<IdleDeadline>();
  const { harnessIdle } = window;

  if (harnessIdle === undefined) {
    throw new Error(
      "The page holds no harnessIdle, the requestIdleCallback the harness keeps before it floors the page (keptIdle), so it cannot wait for the page's idle period; run the page in a Chrome that has requestIdleCallback.",
    );
  }

  harnessIdle(idle.resolve);
  await idle.promise;
};

/**
 * Open a page, closed with the scope, and wait until React has hydrated it, failing where React
 * reported an error or the page threw.
 *
 * @param context The browser context.
 * @param address The page's address.
 * @returns The page, hydrated.
 */
const openedAt = (
  context: BrowserContext,
  address: string,
): Effect.Effect<Hydrated, HydrationFailure, Scope.Scope> =>
  Effect.gen(function* opening() {
    const page = yield* Effect.acquireRelease(
      Effect.map(launched.page(context), watched),
      (opened) => Effect.promise(() => opened.close()),
    );
    const thrown: string[] = [];
    /**
     * Settled at the first error the page throws or its console reports, which ends the wait for
     * its hydration at once: a module that failed to load never hydrates the page.
     */
    const errored = Promise.withResolvers<null>();

    page.on("pageerror", (cause) => {
      thrown.push(cause.stack ?? cause.message);
      errored.resolve(null);
    });
    page.on("console", (message) => {
      if (reportsAnError(message)) {
        thrown.push(`console: ${message.text()} (${message.location().url})`);
        errored.resolve(null);
      }
    });
    yield* attempt("loaded the page", () => page.goto(address));

    /**
     * Wait for the page's hydration on its own event (`window.hydration`, which React's hydration
     * or the first error it reports settles), or the first error the page throws or logs, whichever
     * comes first; then fail where the page holds an error, or never began its hydration. The page
     * has loaded, so its module script has run, or failed and been reported.
     */
    const hydration = yield* Effect.raceFirst(
      attempt("waited for the page to hydrate", () =>
        page.evaluate(async () => {
          await window.hydration;

          return {
            began: window.hydration !== undefined,
            errors: window.hydrated?.errors ?? [],
          };
        }),
      ),
      Effect.as(
        Effect.promise(() => errored.promise),
        { began: true, errors: [] },
      ),
    );
    const failures = [...thrown, ...hydration.errors];

    if (failures.length > 0 || !hydration.began) {
      return yield* new HydrationFailure({
        cause: failures.length > 0 ? failures : "the page's script never began its hydration",
        step: "loaded the page",
      });
    }

    const kept = Effect.flatMap(
      attempt("read what the page kept", () => page.evaluate(() => window.hydrated ?? null)),
      (read) =>
        Effect.mapError(
          Schema.decodeUnknownEffect(KeptSchema)(read),
          (cause) => new HydrationFailure({ cause, step: "read what the page kept" }),
        ),
    );
    const settle = attempt("waited for the page to settle", () =>
      page.evaluate(framesAndIdle),
    ).pipe(
      Effect.andThen(kept),
      Effect.flatMap((reported) => {
        const errors = [...thrown, ...reported.errors];

        return errors.length > 0
          ? Effect.fail(new HydrationFailure({ cause: errors, step: "ran the page" }))
          : Effect.void;
      }),
    );

    yield* settle;

    return {
      changes: kept.pipe(Effect.map(({ changes }) => changes)),
      page,
      settle,
    } satisfies Hydrated;
  });

/**
 * The most connections Chrome opens to one host over HTTP/1.1, past which a request waits for one
 * to close. A recording that never ends holds its request open for as long as its element lives,
 * paused or gone from the page alike, and every recording has a host of its own
 * ({@link recordingsOf}), so a page with more requests of one recording open at once than this
 * would leave the one past them waiting for good, and the rule that waits on it: the harness
 * counts every request Chrome makes that the page still wants, from Chrome's own request events
 * and the page's own letting go, and fails the page's rule at the one past this
 * ({@link CrowdedRecording}).
 *
 * @limitKind published
 * @owner Google Chrome 158.0.8127.88's network stack (net/socket/client_socket_pool_manager.cc,
 *   g_max_sockets_per_group), the machine's Chrome the harness drives
 * @unit connections
 * @scope each host a page's recordings are served from, in Chrome's normal socket pool, its
 *   default, which every page of the harness's one browser context shares
 * @constraint configurable default
 * @source https://github.com/chromium/chromium/blob/158.0.8127.88/net/socket/client_socket_pool_manager.cc#L46
 * @quote // Default to allow up to 6 connections per host.
 * @verified 2026-11-26
 */
export const connectionsPerHost = 6;

/**
 * Chrome was asked for more requests of one recording open at once than it opens connections to its
 * host ({@link connectionsPerHost}), so the one past them waits for a connection, and the rule with
 * it, for good: whoever made it, an item's control, a host's media or a rule's own script. Counted
 * from Chrome's own request event, which fires for the request held back too, until the first of
 * its end (`requestfinished`, `requestfailed`) and its element letting its load go (its
 * `emptied`, or the call that ends a resumed load), its data come or not, where the harness
 * credited the load that request, which the page reports through the harness's binding before it
 * starts its next load: Chrome reports a new load's request before the end of the one it
 * replaces, which never waits on it, so its end alone would count both.
 */
export class CrowdedRecording extends Data.TaggedError("CrowdedRecording")<{
  readonly host: string;
  readonly name: string;
  readonly open: number;
}> {
  /**
   * The recording, its host, how many of its requests were open, and Chrome's cap.
   */
  override get message(): string {
    return `Chrome was asked for ${String(this.open)} requests of recording ${this.name} open at once on one page, more than the ${String(connectionsPerHost)} connections it opens to one host (${this.host}), so the one past them would wait for good, and the rule's step that asked for it is refused. Give one page at most ${String(connectionsPerHost)} streams of ${this.name} at once, and name another recording for the rest.`;
  }
}

/**
 * Give the key of the ledger of an address that a frame's account keeps, by the account's id for
 * the frame's document.
 *
 * @param realm The account's id for the frame's document.
 * @param address The address.
 * @returns The key.
 */
const ledgerOf = (realm: string, address: string): string => `${realm} ${address}`;

/**
 * Give the key of the endless requests of an address made to a host: the address of their
 * chain's first hop, the one the page told, and the host, with its port, they were made to.
 *
 * @param address The address.
 * @param host The host.
 * @returns The key.
 */
const streamOf = (address: string, host: string): string => `${address} ${host}`;

/**
 * Give the request that began a request's redirect chain: the request itself where Chrome followed
 * no redirect to it. The page told the chain's first address, and Playwright reports each hop as a
 * request of its own, the hop before it its `redirectedFrom()`.
 *
 * @param request The request.
 * @returns The chain's first request.
 * @see https://playwright.dev/docs/api/class-request#request-redirected-from
 */
const firstHop = (request: Request): Request => {
  const from = request.redirectedFrom();

  return from === null ? request : firstHop(from);
};

/**
 * Tell whether the harness counts a request: a frame's own, never a navigation, which no recording
 * is and whose frame may not exist yet, nor a service worker's. A page whose worker passes its
 * media through asks the worker, and the worker asks the network, two requests Playwright reports
 * for one stream: the page's is counted, which its frame made and its account told, and the
 * worker's is not, so each stream counts once. What it leaves: a worker that asks the network on
 * its own, or keeps its fetch past the page's let-go, holds connections no request of the page's
 * shows, an undercount no rule of the harness's makes.
 *
 * @param request The request.
 * @returns Whether it counts.
 * @constraint Playwright reports a service worker's own request with its worker and a frame's
 *   request with none, a frame's request to a controlling worker included, and `request.frame()`
 *   throws for a navigation request issued before its frame exists.
 * @source Playwright 1.65.1's `Request.serviceWorker()` and `Request.frame()`
 *   (https://playwright.dev/docs/api/class-request); RED h6's probe of a worker passing media
 *   through (qp-red-h6.md, FORM-AUDIO's reviews), each stream counted twice before; RC44 of
 *   `#specimen/ui/read-aloud-browser.test.ts` holds it on every run.
 * @verified 2026-11-27
 */
const counted = (request: Request): boolean =>
  !request.isNavigationRequest() && request.serviceWorker() === null;

/**
 * A recording the harness answers endlessly has ended: the page knows its length, finite, or Chrome
 * reported its request finished, or failed otherwise than as aborted. The harness's endless answer
 * broke, so no reading of the page can tell the page's silence from the recording's own end, and
 * the count of a host's requests, which credits each endless load the one request it holds open
 * until the page lets it go, would discount a stream still live at that load's let-go. Every read
 * of a page's account refuses the first, and the harness's wire the second.
 */
export class EndedEndless extends Data.TaggedError("EndedEndless")<{
  readonly end: string;
  readonly name: string;
}> {
  /**
   * The recording and how its end showed.
   */
  override get message(): string {
    return `Recording ${this.name} was to be endless, but ${this.end}: the harness's endless answer broke, so no reading of the page can tell the page's doing from the recording's end, nor the count a live stream from an ended one. Mend the endless answer (answerEndless in #specimen/ui/hydrated.ts).`;
  }
}

/**
 * A request of an endless recording that a frame made where the page's account had told of no load
 * of that frame and address that may still ask for one: a load began by a call the account does
 * not wrap, a parser's entry point or a realm it never hooks, or the page asked for the address by
 * itself. The harness tells whose a request is by elimination over the loads the page told of, so
 * such a request could be credited to a load that never asked: the rule fails naming the request,
 * before any count rests on it.
 *
 * It fires by design on a page's own `fetch` of an endless recording, or a
 * `<link rel="preload" as="audio">` of one: each holds a connection no told load asked for (RC49).
 * A redirect's chain is read as one request, placed by its first hop's address, the one the page
 * told, and checked at its endless hop.
 *
 * What it cannot see:
 *
 * - An untold request that comes while a told load of the same frame and address waits. Elimination
 *   credits it to that load, and where the load is let go before it asks, its let-go discounts the
 *   untold stream, which still holds its connection: an undercount, the unsafe direction. So the
 *   count rests on every load start being told, which the account's wrappers hold and this rule
 *   checks only where the ledger is empty;
 * - A request from a frame between its navigation and the next word of its scripts, within the
 *   document or to a new one: the rule is paused for that frame until the word, since a new
 *   document's requests before its account speaks would be read against the old document's ledgers.
 *   A missed failure, never a false one, bounded by that frame's next word; no count rests on it.
 */
export class UntoldRequest extends Data.TaggedError("UntoldRequest")<{
  readonly address: string;
  readonly name: string;
}> {
  /**
   * The request, why it fails the rule, and the repair.
   */
  override get message(): string {
    return `Chrome was asked for ${this.address}, recording ${this.name}, by a frame whose account told of no load of that address that may still ask, so the harness cannot tell whose request it is and the rule is refused. Start the load by a call the page's account follows, or wrap the call that started it in #specimen/ui/hydrate-account.ts.`;
  }
}

/**
 * A route a rule tried to put on the harness's context or one of its pages, refused: request
 * interception makes Playwright report each request at the browser's `Fetch.requestPaused`, in no
 * order with the page's words, and the harness tells whose a recording's request is by that order.
 */
export class RouteRefused extends Data.TaggedError("RouteRefused")<{
  readonly on: string;
  readonly what: string;
}> {
  /**
   * What was refused and where, why, and what a rule does instead.
   */
  override get message(): string {
    return `The harness refuses ${this.what} on ${this.on}: request interception would report each request in no order with the page's words about its loads, which the count of a recording's requests reads in order. Serve what the rule needs from the harness's own server, by a recording or a page.`;
  }
}

/**
 * Refuse every way a rule could turn on request interception in the harness's context or one of
 * its pages, each failing with {@link RouteRefused}: a route, by `route` or `routeFromHAR`, on
 * either, and HTTP credentials, by the context's `setHTTPCredentials`, which a page does not have.
 *
 * @param target The context or the page.
 * @param on What it is, as the failure names it.
 * @param names The members refused, each with what the failure calls it.
 */
const refusingInterception = (
  target: BrowserContext | Page,
  on: string,
  names: readonly (readonly [string, string])[],
): void => {
  for (const [name, what] of names) {
    Object.defineProperty(target, name, {
      configurable: false,
      value: () => Promise.reject(new RouteRefused({ on, what })),
      writable: false,
    });
  }
};

/**
 * The routes a page or a context could take, each with what a refusal calls it.
 */
const routing = [
  ["route", "a route"],
  ["routeFromHAR", "a route from a HAR"],
] as const;

/**
 * Change a count by one.
 *
 * @param counts The counts.
 * @param key What is counted.
 * @param change Up or down.
 * @returns The count now.
 */
const stepped = (counts: Map<string, number>, key: string, change: 1 | -1): number => {
  const now = (counts.get(key) ?? 0) + change;

  counts.set(key, now);

  return now;
};

/**
 * The arguments the page's binding is called with as it lets a load go: its address, the number
 * the page gave it, and the account's id for its document.
 */
const LetGoArguments = Schema.Tuple([
  Schema.String,
  Schema.Int.check(Schema.isGreaterThanOrEqualTo(0)),
  Schema.String,
]);

/**
 * The arguments the page's binding is called with as a load begins, as Chrome defers it, and as a
 * call is about to resume a deferred load, and as a load's `source` fails: the load's address, the
 * number the page gave it, which, and the account's id for its document.
 */
const LoadArguments = Schema.Tuple([
  Schema.String,
  Schema.Int.check(Schema.isGreaterThanOrEqualTo(0)),
  Schema.Literals(["begun", "deferred", "failed", "resuming"]),
  Schema.String,
]);

/**
 * Read a host's name as a recording's ({@link recordingHost}): its name and its page's segment.
 *
 * @param hostname The host's name.
 * @returns The recording's name and page, none where the host is no recording's.
 */
const recordingOfHost = (
  hostname: string,
): Option.Option<{ readonly name: string; readonly page: string }> => {
  const labels = hostname.split(".");
  const [name, page, top] = labels;

  return labels.length === 3 && name !== undefined && page !== undefined && top === "localhost"
    ? Option.some({ name, page })
    : Option.none();
};

/**
 * The name a rule gives a synthetic recording that never ends on its own ({@link
 * Recordings.endless}, {@link Recordings.held}): once it sounds, it sounds until the page stops it,
 * so whether it sounds now is a fact of the page a rule may read at any moment. A name is also the
 * first label of the recording's host ({@link recordingsOf}): lowercase letters, digits and
 * hyphens.
 */
export type Endless = Brand.Branded<string, "Endless">;

/**
 * The name a rule gives a synthetic recording that ends or never sounds: a tone of a length
 * ({@link Recordings.tone}), which may have played to its end by the moment a rule reads the page,
 * however soon after its press, or one the server refuses ({@link Recordings.refused}). Only its
 * events tell whether it sounded and whether it ended. A name is also the first label of the
 * recording's host ({@link recordingsOf}): lowercase letters, digits and hyphens.
 */
export type Finite = Brand.Branded<string, "Finite">;

/**
 * A recording's name, the first label of its host: one or more lowercase letters, digits and
 * hyphens, so `recordingOfHost` reads it back from the host and no name spans two labels.
 */
const recordingLabel = Schema.isPattern(regex("^[a-z0-9-]+$", "u"));

/**
 * Name a synthetic recording that never ends on its own; it throws for a name no host label holds
 * ({@link recordingLabel}).
 */
export const endlessName = Brand.check<Endless>(recordingLabel);

/**
 * Name a synthetic recording that ends or never sounds; it throws for a name no host label holds
 * ({@link recordingLabel}).
 */
export const finiteName = Brand.check<Finite>(recordingLabel);

/**
 * The addresses of a page's synthetic recordings on the pages' server, each by its name, and what
 * the server reports of those it holds back. A name is the page's own: another page's recording of
 * the same name is another recording.
 */
export interface Recordings {
  /**
   * Give a recording's address: a tone of the length given, answered at once, as a file the page
   * may seek in.
   *
   * @param name Its name.
   * @param milliseconds Its length.
   * @returns Its address.
   */
  readonly tone: (name: Finite, milliseconds: number) => string;
  /**
   * Give a recording's address: a tone that never ends, answered at once.
   *
   * @param name Its name.
   * @returns Its address.
   */
  readonly endless: (name: Endless) => string;
  /**
   * Give a recording's address: a tone answered as one that never ends, whose answer the server
   * ends cleanly 50 ms in, so the harness names the endless answer's end ({@link EndedEndless}).
   *
   * @param name Its name.
   * @returns Its address.
   */
  readonly ending: (name: Endless) => string;
  /**
   * Give a recording's address: a tone that never ends, which the server holds back until the
   * suite releases it.
   *
   * @param name Its name.
   * @returns Its address.
   */
  readonly held: (name: Endless) => string;
  /**
   * Give a recording's address: one the server answers with a 302, a stream of two hops: each
   * request to the next of the addresses given, a recording's own of any host and kind, in turn,
   * and then to the recording's own endless address.
   *
   * @param name Its name.
   * @param to The addresses its next requests are redirected to.
   * @returns Its address.
   */
  readonly redirected: (name: Endless, ...to: readonly string[]) => string;
  /**
   * Give a recording's address: one the server refuses, with a 404, once the suite releases it.
   *
   * @param name Its name.
   * @returns Its address.
   */
  readonly refused: (name: Finite) => string;
  /**
   * Wait until the server has been asked for a held-back recording.
   *
   * @param name Its name.
   * @returns The wait.
   */
  readonly requested: (name: string) => Effect.Effect<void>;
  /**
   * Let a held-back recording go: the server answers every request for it, now and from now on.
   *
   * @param name Its name.
   * @returns The release.
   */
  readonly release: (name: string) => Effect.Effect<void>;
  /**
   * Wait until the server has begun to deliver its answer to a request for a held-back recording,
   * its 404 written whole or its endless tone begun, or the page let the request go before it was.
   *
   * @param name Its name.
   * @returns Whether the answer began to reach the page.
   */
  readonly delivered: (name: string) => Effect.Effect<boolean>;
}

/**
 * A page of items hydrated in Chrome, with its recordings.
 */
export interface HydratedScene extends Hydrated {
  /**
   * Fail once Chrome has been asked for more requests of one of the page's recordings open at once
   * than it opens connections to its host: a wait raced with it ends at the request held back.
   */
  readonly crowded: Effect.Effect<never, CrowdedRecording | EndedEndless | UntoldRequest>;
  readonly recordings: Recordings;
  /**
   * Read what the page's recordings met on the wire, in order: every answer the server gave one,
   * its range, its status and whether it was written whole, and every request of one that Chrome
   * reports failed, with Chrome's reason; so a recording's failure names whether the server or
   * the browser broke it.
   */
  readonly traffic: Effect.Effect<readonly string[]>;
}

/**
 * Give a page's recordings: their addresses under its own segment of the server's, each on a host
 * of its own, and what the server reports of those it holds back. Chrome opens at most six
 * connections to one host over HTTP/1.1 ("Default to allow up to 6 connections per host"), and a
 * recording that never ends holds one for as long as its element lives ({@link answerEndless}),
 * paused or gone from the page, so on one host a seventh request, another recording or anything
 * else of the page, would wait for good. Each recording's host is its own ({@link recordingHost}),
 * so no recording waits on another's; and the harness counts each host's open requests at Chrome's
 * request events, failing the page's rule at the one past six ({@link connectionsPerHost}), so
 * none waits on its own.
 *
 * @param base The pages' server's address.
 * @param page The page's segment.
 * @param held The recordings the server holds back.
 * @returns The recordings.
 * @see {@link https://github.com/chromium/chromium/blob/158.0.8127.88/net/socket/client_socket_pool_manager.cc#L46 | Chrome 158's socket pools, six connections a host}
 * @see {@link https://www.rfc-editor.org/rfc/rfc6761#section-6.3 | RFC 6761 §6.3, localhost names}
 */
const recordingsOf = (base: string, page: string, held: HeldRecordings): Recordings => {
  const { port, protocol } = new URL(base);
  const at = (name: string, ...segments: readonly string[]): string =>
    `${protocol}//${recordingHost(name, page)}:${port}/${["recording", ...segments, `${name}.wav`].join("/")}`;
  const heldNamed = (name: string): Held => heldAt(held, `${page}/${name}`);

  return {
    delivered: (name) => Effect.promise(() => heldNamed(name).delivered.promise),
    ending: (name) => at(name, "ending", page),
    endless: (name) => at(name, "endless", page),
    held: (name) => at(name, "held", page),
    redirected: (name, ...to) => {
      heldNamed(name).redirects.push(...to);

      return at(name, "redirected", page);
    },
    refused: (name) => at(name, "held-refused", page),
    release: (name) =>
      Effect.sync(() => {
        heldNamed(name).release.resolve();
      }),
    requested: (name) => Effect.promise(() => heldNamed(name).requested.promise),
    tone: (name, milliseconds) => at(name, "tone", page, String(milliseconds)),
  };
};

/**
 * Vite, the pages' server and Chrome, for the scope, and how a page opens on them: each page at an
 * address of its own, hydrated, its recordings under a segment of their own, every request Chrome
 * makes to a recording's host counted, made and ended, at the browser context's own events, and let
 * go at the page's word, through a binding every page and frame of the context holds.
 */
const harness = Effect.gen(function* harness() {
  const clients = yield* clientExports;
  const server = yield* vite;
  const pages = new Map<string, Written>();
  const held: HeldRecordings = new Map();
  const traffic: Traffic = new Map();
  const pciFrame = yield* framePage.pipe(Effect.provide(Digest.layerWebCrypto));
  const base = yield* pageServer(server, pages, held, traffic, pciFrame);
  const context = yield* launched.context(yield* chrome, {
    viewport: { height: 900, width: 1200 },
  });

  yield* Effect.tryPromise({
    catch: (cause) => new HydrationFailure({ cause, step: "floor the pages' realm" }),
    try: async () => {
      await context.addInitScript({ content: keptIdle });
      await context.addInitScript({ content: floorPages });
    },
  });

  /**
   * Each page's crowding, by its segment: settled at the first request of one of its recordings
   * past Chrome's connections to its host.
   */
  const crowdings = new Map<
    string,
    PromiseWithResolvers<CrowdedRecording | EndedEndless | UntoldRequest>
  >();
  /**
   * The endless requests open to each recording's address and host, as Chrome reports them, each
   * under the address of its redirect chain's first hop ({@link firstHop}), the one the page told,
   * and the host, with its port, it was made to, which a redirect may move off the first hop's
   * ({@link streamOf}).
   */
  const openByStream = new Map<string, number>();
  /**
   * Of those, by address and host, the ones the page has let go, whose end Chrome has yet to
   * report.
   */
  const letGoByStream = new Map<string, number>();
  /**
   * The host, with its port, each redirect chain's endless request was made to, by the chain's
   * first request.
   */
  const hostOfChain = new WeakMap<Request, string>();
  /**
   * The requests that began a redirect chain each ledger heard since it last credited its loads
   * ({@link waiting}): a load credited is credited one of them.
   */
  const heardByLedger = new Map<string, readonly Request[]>();
  /**
   * The requests that began a redirect chain where their frame's account had told of no load of
   * their address that may still ask: an endless request at the end of such a chain is untold
   * ({@link UntoldRequest}).
   */
  const unplaced = new WeakSet<Request>();
  /**
   * The requests each recording's host, with its port, holds for a page that still wants them:
   * made, and neither ended nor let go.
   */
  const liveByHost = new Map<string, number>();
  /**
   * The loads the page told of, each by its address and the number the page gave it: the frame
   * whose script told of it, whether a call resumed it from deferral, and the redirect chains the
   * harness may have credited it, every one its ledger heard since it last credited
   * ({@link heardByLedger}): none where it credited the load no request.
   *
   * @constraint Chrome's request events carry no element, so the harness tells whose a request is
   *   by elimination, from what the page told: every load its account sees begin, every load
   *   Chrome defers, which asks for nothing until a call resumes it, and every call about to
   *   resume one, `play()` or a change of its `preload` ({@link waiting}). A request is a load's
   *   only where every told load of its frame and address that may still ask has asked: as many
   *   requests have come as such loads wait, the one waiting load credited the next request, and
   *   two or more credited together once as many have come. An endless recording's answer offers
   *   no ranges, so each of its loads asks once ({@link answerEndless}). A load let go while a
   *   request of its fellows stands unclaimed is credited none, and one fewer request is held as
   *   unclaimed, which keeps the count of unclaimed requests at most the count of waiting loads
   *   that asked. A sandboxed PCI frame can run in another renderer (site isolation), so an
   *   out-of-order report between a frame's request and the page's binding call is a real case:
   *   the two reach the harness on separate sessions, in no order between them, and the page's
   *   account never tells the frame's loads. So a request is credited only among loads told from
   *   its own frame, Playwright giving the frame of each request and of each binding call. A
   *   resumed load credited none is not discounted at its let-go: its request, if any, counts
   *   until Chrome reports its end, an overcount, never a discount of another element's stream;
   *   so is a load of a same-origin helper frame's realm, its request the helper frame's and its
   *   words the page's.
   * @source RED h6's seven timing variants and B3 probes (qp-red-h6.md, FORM-AUDIO's reviews,
   *   repoH6bh and repoH6fh) and COLD h6's probes (h6-b2.mjs, h6e-b2.mjs, h6g-steal.py,
   *   h6b3-cold.py): a deferred element played at its `suspend` and let go in that task or a
   *   microtask made no request, every run; played some frames after its `suspend`, it made its
   *   request inside `play()`, and played at its `suspend`, in a task Chrome posts, before a
   *   message channel's next task; another element's load of the address begun in the same task
   *   made its request in a later task; a deferred element resumed at another's `suspend` by a
   *   document's capture listener, ahead of the account's own, found the other still waiting; a
   *   sandboxed frame (`sandbox="allow-scripts"`, its own CDP target) let 26 of 600 of its requests
   *   be reported while a page's `play()` ran (FORM-AUDIO's logs-h, h6h-probe). RC25 to RC46 of
   *   `#specimen/ui/read-aloud-browser.test.ts` hold it on every run.
   * @verified 2026-11-27
   */
  const loads = new Map<
    string,
    {
      readonly chains: readonly Request[];
      readonly frame: Frame;
      readonly realm: string;
      readonly resumed: boolean;
    }
  >();
  /**
   * The told loads of each frame and address that may still ask, by the account's id for the
   * frame's document and the address, and how many requests of theirs have come that the harness
   * cannot yet tell apart. The id names one frame: the account makes it as it installs in a
   * document, and tells it only through that document's window, whose binding calls Playwright
   * gives that frame; so a frame's requests meet only its own document's loads.
   *
   * @constraint The harness reads one frame's requests and the words of its scripts in the
   *   renderer's order, which holds under two conditions: no request interception in the context,
   *   since a route, HTTP credentials or proxy credentials make Playwright hold each request until
   *   the browser's `Fetch.requestPaused`, which has no order with the frame's own events; and each
   *   frame's `Network.requestWillBeSent` read on that frame's own session, as Chrome writes it from
   *   the frame's renderer, in order with the binding calls of the frame's realms. The harness opens
   *   its context with no credentials and refuses a route and credentials ({@link refusingInterception}).
   * @source Playwright 1.65.1, packages/playwright-core/src/server/chromium/crNetworkManager.ts:
   *   `_onRequestWillBeSent` emits a request at once where protocol interception is off, and
   *   otherwise waits for its `Fetch.requestPaused`; `_updateProtocolRequestInterception` turns it
   *   on for a route, HTTP credentials or proxy credentials. crPage.ts: `_onAttachedToTarget` gives
   *   an `iframe` target a `FrameSession` of its own, whose session the network manager reads.
   *   COLD h6's review (qp-cold-h6.md, FORM-AUDIO's reviews) traced the order on through
   *   `PipeTransport` and a binding's dispatch.
   * @verified 2026-11-27
   */
  const waiting = new Map<
    string,
    { readonly members: readonly string[]; readonly unclaimed: number }
  >();
  /**
   * The account each frame's scripts last told of a load from, by its id for its document: the
   * frame's requests are credited in that account's ledgers, and an untold request of an endless
   * recording from such a frame fails its rule ({@link UntoldRequest}). A navigation within the
   * document keeps the account, and its loads go on; a new document's account has a new id, so its
   * loads are numbered and counted apart from the old document's, which went with it.
   */
  const realms = new WeakMap<Frame, string>();
  /**
   * The frames that navigated since their scripts last told of a load: until the account of the
   * document they now show tells of one, which may be a new document's not yet installed, an untold
   * request from them fails nothing.
   */
  const navigating = new WeakSet<Frame>();

  /**
   * Note that a frame navigated, within its document or to a new one, which Playwright reports
   * alike: its untold requests fail nothing until the account of the document it now shows tells of
   * a load. Nothing is forgotten: a new document's loads are counted under its own account's id.
   *
   * @param frame The frame.
   */
  const navigated = (frame: Frame): void => {
    navigating.add(frame);
  };

  /**
   * Credit a request that begins a redirect chain among the told loads of its frame and address
   * that may still ask ({@link loads}), each credit noted in the page's traffic with the frame the
   * load was told from; where none may, and the frame's account has told of loads and speaks for
   * its document, note the chain unplaced ({@link unplaced}).
   *
   * @param request The request.
   * @param page The page of its recording.
   * @param name The recording.
   */
  const credited = (request: Request, page: string, name: string): void => {
    const address = request.url();
    const { pathname } = new URL(address);
    const frame = request.frame();
    const realm = realms.get(frame);
    const ledger = realm === undefined ? "" : ledgerOf(realm, address);
    const { members, unclaimed } = waiting.get(ledger) ?? { members: [], unclaimed: 0 };
    const claimed = members.length > 0 ? unclaimed + 1 : 0;
    const heard = [...(heardByLedger.get(ledger) ?? []), request];

    if (members.length === 0 && realm !== undefined && !navigating.has(frame)) {
      unplaced.add(request);
    }

    if (claimed >= members.length) {
      heardByLedger.delete(ledger);

      for (const key of members) {
        for (const load of Option.toArray(Option.fromNullishOr(loads.get(key)))) {
          loads.set(key, { ...load, chains: heard });
          noted(
            traffic,
            page,
            () =>
              `chrome: ${name} (${pathname}) credited to its load ${key}, told from ${load.frame === frame ? "the request's frame" : "another frame"}`,
          );
        }
      }

      waiting.set(ledger, { members: [], unclaimed: 0 });
    } else {
      waiting.set(ledger, { members, unclaimed: claimed });
      heardByLedger.set(ledger, heard);
    }
  };

  /**
   * Count a request Chrome reports made, where its host is a recording's, and settle its page's
   * crowding where its host now holds more than Chrome's connections; and credit the request that
   * begins its redirect chain ({@link credited}). A redirect's hops are one stream: the chain is
   * credited once, at its first hop, under the first hop's address, the one the page told
   * ({@link firstHop}), and its endless request is counted open under that address. An endless
   * request whose chain began unplaced fails its rule ({@link UntoldRequest}).
   *
   * @param request The request.
   */
  const made = (request: Request): void => {
    const first = firstHop(request);
    const address = first.url();
    const own = request.url();
    const endless = endlessAddress(own);
    const { host, hostname } = new URL(own);

    for (const { name, page } of Option.toArray(recordingOfHost(hostname))) {
      if (first === request) {
        credited(request, page, name);
      }

      if (endless && unplaced.has(first)) {
        crowdings.get(page)?.resolve(new UntoldRequest({ address: own, name }));
      }

      if (endless) {
        stepped(openByStream, streamOf(address, host), 1);
        hostOfChain.set(first, host);
      }

      const now = stepped(liveByHost, host, 1);

      if (now > connectionsPerHost) {
        crowdings.get(page)?.resolve(new CrowdedRecording({ host, name, open: now }));
      }
    }
  };
  /**
   * Note what the page told of a load of a recording's address, under the number it gave it: that
   * it began and may ask from now on, that Chrome deferred it and it asks for nothing until a call
   * resumes it, that a call is about to resume it from deferral, or that its `source` failed and
   * its element went on to the next ({@link loads}). A failed load's request, if it made one, ended
   * as Chrome reports, so it leaves its ledger as a let-go does and discounts nothing.
   *
   * @param address The load's address.
   * @param load Its number.
   * @param phase Which.
   * @param frame The frame whose script told of it.
   * @param realm The account's id for the frame's document.
   */
  const told = (
    address: string,
    load: number,
    phase: "begun" | "deferred" | "failed" | "resuming",
    frame: Frame,
    realm: string,
  ): void => {
    const key = `${realm} ${address}#${String(load)}`;
    const known = loads.get(key);
    const ledger = ledgerOf(realm, address);

    realms.set(frame, realm);
    navigating.delete(frame);

    const { members, unclaimed } = waiting.get(ledger) ?? { members: [], unclaimed: 0 };

    if (phase === "deferred") {
      waiting.set(ledger, { members: members.filter((each) => each !== key), unclaimed });

      return;
    }

    if (phase === "failed") {
      loads.delete(key);

      if (members.includes(key)) {
        waiting.set(ledger, {
          members: members.filter((each) => each !== key),
          unclaimed: Math.max(0, unclaimed - 1),
        });
      }

      return;
    }

    if (phase === "begun" && known !== undefined) {
      return;
    }

    loads.set(key, { chains: [], frame, realm, resumed: phase === "resuming" });
    waiting.set(ledger, {
      members: members.includes(key) ? members : [...members, key],
      unclaimed,
    });
  };

  /**
   * Count a recording load the page let go, whether or not its data came: one request of its
   * address that Chrome holds open stops counting, where one is open and not let go already. No
   * load is discounted without a credit: only a load the harness credited a request
   * ({@link loads}), the requests Chrome reports deciding, never the element's state or a timer.
   * So a load that asked for nothing, a deferred `preload="none"` one or one resumed and let go
   * before Chrome made its request, discounts no other element's request, however it was resumed
   * and whatever other elements of its address do meanwhile; and a load an error ended is never
   * told, its number gone. Only an endless or held request is discounted, the only ones counted
   * open ({@link openByStream}), a redirect's under its first hop's address: a tone's request ends
   * on its own, and a let-go matched to it by address alone could discount another element's
   * request of the same tone. The discount is taken from the host the load's own stream was
   * counted on: the host every chain it may have been credited reached ({@link hostOfChain}), and
   * none where they reached two or more, or one has yet to reach its endless request, so a load
   * of an address that redirects to several hosts never discounts another host's stream (RED's
   * B5 on 8d26946b, RC54); its request then counts until Chrome reports its end.
   *
   * @param address The load's address.
   * @param load The number the page gave the load.
   * @param realm The account's id for the load's document.
   * @constraint Chrome 158 reports, through Playwright, a media element's let-go (its `emptied`,
   *   through the page's binding), then its next load's `request`, then the abandoned
   *   request's `requestfailed`, in that order, which no specification states; the count rests on
   *   it. Were the end to come before the let-go, the let-go would discount the new request, which
   *   holds its connection for good.
   * @source COLD h3's probe (order.mjs, FORM-AUDIO's reviews): one of k open endless streams of one
   *   address restarted (`load()` and `play()`) or given a new address, 12 trials each at k = 1, 3
   *   and 6, all 72 heard in that order; RC1 to RC46 of `#specimen/ui/read-aloud-browser.test.ts`
   *   hold the count both ways on every run: RC3 for loads let go before their first byte; RC4,
   *   RC6, RC7, RC8, RC11 to RC13 and RC18 to RC28 for a let-go that asked for nothing beside
   *   streams in the page, out of it, started in the same task, in a helper frame's realm and
   *   from the parser, or a deferred load resumed and let go before its request, by `play()` or
   *   by its `preload` (RC45, RC46);
   *   RC5 for a deferred load beside a restart; RC9 and RC10 for two restarts in one task, RC16 and
   *   RC17 for one element restarted twice in one task; RC14 and RC15 for a let-go whose
   *   `MediaError` follows its `emptied`. RED h6's B4 probes (PRELOAD, PRELOADATTR, qp-red-h6.md):
   *   a deferred load resumed by its `preload` in its `suspend` task and let go in it made no
   *   request, and a discount of it without a credit hung the seventh.
   * @verified 2026-11-27
   */
  const lost = (address: string, load: number, realm: string): void => {
    const { hostname, pathname } = new URL(address);
    const key = `${realm} ${address}#${String(load)}`;
    const known = loads.get(key);

    loads.delete(key);

    for (const ledger of Option.toArray(Option.fromNullishOr(known)).map((each) =>
      ledgerOf(each.realm, address),
    )) {
      const { members, unclaimed } = waiting.get(ledger) ?? { members: [], unclaimed: 0 };

      if (members.includes(key)) {
        waiting.set(ledger, {
          members: members.filter((each) => each !== key),
          unclaimed: Math.max(0, unclaimed - 1),
        });
      }
    }

    for (const { name, page } of Option.toArray(recordingOfHost(hostname))) {
      const hosts = new Set(known?.chains.map((chain) => hostOfChain.get(chain)));
      const [only] = hosts;
      const stream = only === undefined ? "" : streamOf(address, only);
      const discounted =
        hosts.size === 1 &&
        only !== undefined &&
        (openByStream.get(stream) ?? 0) > (letGoByStream.get(stream) ?? 0);

      if (discounted) {
        stepped(letGoByStream, stream, 1);
        stepped(liveByHost, only, -1);
      }

      noted(
        traffic,
        page,
        () =>
          `page: ${name} (${pathname}) let go its load ${key}, ${discounted ? "its request discounted" : "no request discounted"}`,
      );
    }
  };

  /**
   * Count a request Chrome reports finished or failed: one let go already only leaves the count of
   * those let go. An endless address's request that finished, or failed otherwise than aborted,
   * fails its rule ({@link EndedEndless}): the harness's server never ends an endless answer, and a
   * load credited it would discount a live stream at its let-go. The page ends an endless request
   * only by letting it go, or by leaving its document, and Chrome reports each such end aborted.
   *
   * A redirect's hop ends as Chrome follows it, its request finished, and is counted off its own
   * host; only an endless request is counted open, under its chain's first address.
   *
   * @param request The request.
   * @param how How it ended: finished, failed, or aborted.
   * @constraint Chrome 158 reports every request of an endless answer the page let go
   *   `net::ERR_ABORTED`, so no let-go excuses another end.
   * @source COLD's COLDFT probe on 109fee23 (qp-cold-h6.md, FORM-AUDIO's reviews): the failure
   *   texts of two let-gos' abandoned requests, both `net::ERR_ABORTED`; RC50 of
   *   `#specimen/ui/read-aloud-browser.test.ts` holds the finished case on every run.
   * @verified 2026-11-27
   */
  const ended = (request: Request, how: "aborted" | "failed" | "finished"): void => {
    const address = firstHop(request).url();
    const own = request.url();
    const endless = endlessAddress(own);
    const { host, hostname, pathname } = new URL(own);

    for (const { name, page } of Option.toArray(recordingOfHost(hostname))) {
      const stream = streamOf(address, host);

      if (endless) {
        stepped(openByStream, stream, -1);
      }

      if (endless && (letGoByStream.get(stream) ?? 0) > 0) {
        stepped(letGoByStream, stream, -1);
      } else {
        stepped(liveByHost, host, -1);
      }

      if (endless && how !== "aborted") {
        crowdings.get(page)?.resolve(
          new EndedEndless({
            end: `Chrome reported its request (${pathname}) ${how === "finished" ? "finished" : "failed"} with the page still holding it`,
            name,
          }),
        );
      }
    }
  };

  refusingInterception(context, "the context", [
    ...routing,
    ["setHTTPCredentials", "HTTP credentials"],
  ]);
  context.on("page", (opened) => {
    refusingInterception(opened, "a page", routing);
    opened.on("framenavigated", navigated);
  });

  /**
   * Note in a recording's page's traffic a request of the recording the harness does not count, a
   * service worker's own ({@link counted}).
   *
   * @param address The request's address.
   */
  const passed = (address: string): void => {
    const { hostname, pathname } = new URL(address);

    for (const { name, page } of Option.toArray(recordingOfHost(hostname))) {
      noted(
        traffic,
        page,
        () => `worker: ${name} (${pathname}) asked by a service worker, not counted`,
      );
    }
  };

  context.on("request", (request) => {
    if (counted(request)) {
      made(request);
    } else {
      passed(request.url());
    }
  });
  context.on("requestfinished", (request) => {
    if (counted(request)) {
      ended(request, "finished");
    }
  });
  context.on("requestfailed", (request) => {
    if (!counted(request)) {
      return;
    }

    const failure = request.failure()?.errorText ?? "no reason given";

    ended(request, failure === "net::ERR_ABORTED" ? "aborted" : "failed");

    const { hostname, pathname } = new URL(request.url());

    for (const { name, page } of Option.toArray(recordingOfHost(hostname))) {
      noted(traffic, page, () => `chrome: ${name} (${pathname}) failed, ${failure}`);
    }
  });
  yield* attempt("exposed the recordings' binding", () =>
    context.exposeBinding("recordingLetGo", (_page, ...called) => {
      for (const [address, load, realm] of Option.toArray(
        Schema.decodeUnknownOption(LetGoArguments)(called),
      )) {
        lost(address, load, realm);
      }
    }),
  );
  yield* attempt("exposed the loads' binding", () =>
    context.exposeBinding("recordingLoad", (source, ...called) => {
      for (const [address, load, phase, realm] of Option.toArray(
        Schema.decodeUnknownOption(LoadArguments)(called),
      )) {
        told(address, load, phase, source.frame, realm);
      }
    }),
  );

  return <E>(
    build: (recordings: Recordings) => Effect.Effect<PageSpec, E>,
  ): Effect.Effect<HydratedScene, E | HydrationFailure, Scope.Scope> =>
    Effect.suspend(() => {
      const page = `p${String(pages.size)}`;
      const recordings = recordingsOf(base, page, held);
      const crowding = Promise.withResolvers<CrowdedRecording | EndedEndless | UntoldRequest>();

      crowdings.set(page, crowding);

      return Effect.gen(function* opened() {
        const spec = yield* build(recordings);
        const address = `/page/${page}`;

        pages.set(
          address,
          yield* Effect.try({
            catch: (cause) => new HydrationFailure({ cause, step: "wrote the page" }),
            try: () => written(spec, clients),
          }),
        );

        const hydrated = yield* openedAt(context, `${base}${address}`);

        return {
          ...hydrated,
          crowded: Effect.promise(() => crowding.promise).pipe(Effect.flatMap(Effect.fail)),
          recordings,
          traffic: Effect.sync(() => (traffic.get(page) ?? []).map((line) => line())),
        };
      });
    });
});

/**
 * Vite, the pages' server and Chrome, for the scope: open an item in answering, hydrated, in a page
 * of its own.
 */
export const hydratedPages: Effect.Effect<
  (answering: Answering) => Effect.Effect<Hydrated, HydrationFailure, Scope.Scope>,
  HydrationFailure,
  Scope.Scope
> = harness.pipe(
  Effect.map(
    (open) => (answering: Answering) =>
      open(() =>
        Effect.succeed({
          scene: [{ hidden: false, key: "item", slot: "item" }],
          shows: new Map([["item", answering]]),
          strict: false,
        }),
      ),
  ),
);

/**
 * Vite, the pages' server and Chrome, for the scope: open a page of items in answering, hydrated,
 * as a host shows them, its first scene and its items built from the page's own recordings.
 */
export const scenePages: Effect.Effect<
  <E>(
    build: (recordings: Recordings) => Effect.Effect<PageSpec, E>,
  ) => Effect.Effect<HydratedScene, E | HydrationFailure, Scope.Scope>,
  HydrationFailure,
  Scope.Scope
> = harness;

declare global {
  interface Window {
    /**
     * The page's own `requestIdleCallback`, kept before the page's realm was floored
     * ({@link keptIdle}); absent in a PCI's frame, floored before it.
     */
    readonly harnessIdle?: (callback: IdleRequestCallback) => number;
  }
}
