/**
 * The public inputs a suite reads, and the one mechanism that puts them in the cache
 * (`#inputs/cache.ts`): {@link ensureInputs}, which every suite's global setup runs before its
 * first test file opens (`#inputs/setup.ts`), so a suite fetches what it reads itself and no run
 * rests on a file fetched by hand.
 *
 * An input is one of four kinds:
 *
 * - A {@link Download}, a file as it is published, held to the SHA-256 of its bytes;
 * - A {@link Rendering}, the text one of the recorded commands (`#inputs/render.ts`) makes of a
 *   downloaded page, held to the SHA-256 of that text;
 * - A {@link RenderHeld}, a page its publisher serves with a token of its own on every request, held
 *   to its rendering alone and written with it;
 * - An {@link Extraction}, a downloaded tarball unpacked into a directory, its top directory stripped
 *   and each `X.zip` in it unzipped into the `X.zip.d/` beside it.
 *
 * An input the cache already holds as pinned is kept, and nothing is requested for it; any other
 * is made anew: downloaded, rendered or unpacked into a scratch directory inside the cache, written
 * only once it hashes to its pin, and then renamed into place. So a pinned path never holds a
 * partial or unpinned file, an extraction appears whole or not at all, two runs that make one
 * input at once each rename a whole copy into place, and deleting any input from the cache is
 * always safe: the next run makes it again. The inputs are settled one after another, the
 * downloads first; every one is attempted, and the run then fails naming each one it could not
 * settle, so the next run requests only those.
 *
 * @module
 */
import { regex } from "arkregex";
import { Effect, FileSystem, Match, Option, Path, Result, Schema, Stream } from "effect";
import type { PlatformError } from "effect";
import { Digest } from "effect/crypto";
import { HttpClient } from "effect/http";
import type { HttpClientError } from "effect/http";
import { ChildProcess, ChildProcessSpawner } from "effect/process";
import { cacheDirectory } from "#inputs/cache.ts";
import { render } from "#inputs/render.ts";
import type { RenderKind } from "#inputs/render.ts";

/**
 * A file the cache holds as it is published, held to the SHA-256 of its bytes.
 */
export interface Download {
  readonly _tag: "Download";
  /**
   * Where the file sits, relative to the cache.
   */
  readonly path: string;
  /**
   * The SHA-256 of its bytes, 64 lower-case hexadecimal digits.
   */
  readonly sha256: string;
  /**
   * The URL it is published at.
   */
  readonly url: string;
}

/**
 * A file the cache holds as the rendering of a downloaded page by one of the recorded commands,
 * held to the SHA-256 of the rendering.
 */
export interface Rendering {
  readonly _tag: "Rendering";
  /**
   * The {@link Download.path} of the page it is rendered from, a download of the same list.
   */
  readonly from: string;
  /**
   * The recorded command that renders it.
   */
  readonly kind: RenderKind;
  /**
   * Where the rendering sits, relative to the cache.
   */
  readonly path: string;
  /**
   * The SHA-256 of the rendering's bytes, 64 lower-case hexadecimal digits.
   */
  readonly sha256: string;
}

/**
 * A page its publisher serves with a token of its own on every request, so that no two downloads
 * share their bytes, held to its rendering alone: where the token stands inside what the recorded
 * command strips as a tag, every download renders to the same text, so the cached page is any
 * download whose rendering hashes to the rendering's pin, and the page and its rendering are
 * written together.
 */
export interface RenderHeld {
  readonly _tag: "RenderHeld";
  /**
   * Where the page sits, relative to the cache.
   */
  readonly path: string;
  /**
   * The rendering it is held to: the recorded command, where the rendering sits relative to the
   * cache, and the SHA-256 of its bytes.
   */
  readonly rendering: {
    readonly kind: RenderKind;
    readonly path: string;
    readonly sha256: string;
  };
  /**
   * The URL the page is published at.
   */
  readonly url: string;
}

/**
 * A directory the cache holds as a downloaded gzipped tarball unpacked: its one top directory
 * stripped, then each `X.zip` in it unzipped into the `X.zip.d/` beside it, a file already there
 * kept. It is held to its tarball: it is present once its directory is, which only the rename of a
 * whole extraction makes.
 */
export interface Extraction {
  readonly _tag: "Extraction";
  /**
   * The {@link Download.path} of the tarball, a download of the same list.
   */
  readonly from: string;
  /**
   * Where the directory sits, relative to the cache.
   */
  readonly path: string;
}

/**
 * One public input of a suite.
 */
export type Input = Download | Extraction | RenderHeld | Rendering;

/**
 * Make a {@link Download}.
 *
 * @param pin - Its path, SHA-256 and URL.
 * @returns The input.
 */
export const download = (pin: Omit<Download, "_tag">): Download => ({ _tag: "Download", ...pin });

/**
 * Make a {@link Rendering}.
 *
 * @param pin - Its page, command, path and SHA-256.
 * @returns The input.
 */
export const rendering = (pin: Omit<Rendering, "_tag">): Rendering => ({
  _tag: "Rendering",
  ...pin,
});

/**
 * Make a {@link RenderHeld}.
 *
 * @param pin - Its path, rendering and URL.
 * @returns The input.
 */
export const renderHeld = (pin: Omit<RenderHeld, "_tag">): RenderHeld => ({
  _tag: "RenderHeld",
  ...pin,
});

/**
 * Make an {@link Extraction}.
 *
 * @param pin - Its tarball and path.
 * @returns The input.
 */
export const extraction = (pin: Omit<Extraction, "_tag">): Extraction => ({
  _tag: "Extraction",
  ...pin,
});

/**
 * The rules a list of inputs keeps, each the name of the fault {@link inputFaults} reports when an
 * input breaks it.
 *
 * - `digest`: every SHA-256 is 64 lower-case hexadecimal digits, the form `Digest.digestHex` writes
 *   and the cache's pins are compared in as text.
 * - `url`: every URL is an `https` URL written as the WHATWG URL standard serializes it; the XSD
 *   catalogs find a pin by comparing a schema location's resolved `href` with the pin's URL as
 *   text, so a pin in any other spelling is never found.
 * - `url-shared`: no two inputs have one URL, so a location names one file.
 * - `path`: every path an input writes is relative, of segments of ASCII letters, digits, `.`, `_`
 *   and `-`, none `.` or `..`, so it lies inside the cache on every file system.
 * - `path-collision`: no two paths name one file on a case-insensitive file system, the default on
 *   macOS and Windows, and no path lies inside another, which would have to be both a file and a
 *   directory.
 * - `source`: a rendering's page and an extraction's tarball are downloads of the same list, which
 *   the mechanism fetches first.
 */
export const inputRules = [
  "digest",
  "url",
  "url-shared",
  "path",
  "path-collision",
  "source",
] as const;

/**
 * One input that breaks one of {@link inputRules}: the path it is known by, the rule, and what is
 * wrong with it, in a phrase that follows the path.
 */
const InputFault = Schema.Struct({
  detail: Schema.String,
  path: Schema.String,
  rule: Schema.Literals(inputRules),
});

/**
 * One fault {@link inputFaults} reports.
 */
type InputFault = typeof InputFault.Type;

/**
 * A SHA-256 digest as `Digest.digestHex` writes it.
 */
const digestForm = regex("^[\\da-f]{64}$", "u");

/**
 * One segment of a path in the cache.
 */
const segmentForm = regex("^[\\w.-]+$", "u");

/**
 * Whether a path keeps the `path` rule of {@link inputRules}.
 *
 * @param path - A path an input writes.
 * @returns Whether it is relative segments of the portable letters, none `.` or `..`.
 */
const isPortablePath = (path: string): boolean =>
  path
    .split("/")
    .every((segment) => segmentForm.test(segment) && segment !== "." && segment !== "..");

/**
 * Whether one path lies inside the directory another names, compared case-folded.
 *
 * @param inner - The path that may lie inside.
 * @param outer - The path that may be its directory.
 * @returns Whether `outer` followed by `/` begins `inner`.
 */
const liesInside = (inner: string, outer: string): boolean =>
  inner.toLowerCase().startsWith(`${outer.toLowerCase()}/`);

/**
 * The paths an input writes in the cache: a render-held page's and its rendering's, and every other
 * input's own.
 *
 * @param input - The input.
 * @returns Its paths.
 */
const writtenPaths = (input: Input): readonly string[] =>
  input._tag === "RenderHeld" ? [input.path, input.rendering.path] : [input.path];

/**
 * The SHA-256 pins an input holds: none for an extraction, which its tarball's pin holds.
 *
 * @param input - The input.
 * @returns Its pins.
 */
const pinsOf = (input: Input): readonly string[] => {
  if (input._tag === "Extraction") {
    return [];
  }

  return input._tag === "RenderHeld" ? [input.rendering.sha256] : [input.sha256];
};

/**
 * The URL an input is fetched from: none for a rendering or an extraction, which are made in the
 * cache.
 *
 * @param input - The input.
 * @returns Its URL.
 */
const urlOf = (input: Input): Option.Option<string> =>
  input._tag === "Download" || input._tag === "RenderHeld" ? Option.some(input.url) : Option.none();

/**
 * The faults of each path a list of inputs writes, against the `path` and `path-collision` rules;
 * a collision is reported on the later of the two paths and names the earlier.
 *
 * @param written - Every path the list writes, in its order.
 * @returns Each fault, in that order.
 */
const pathFaults = (written: readonly string[]): readonly InputFault[] =>
  written.flatMap((path, index) => {
    const collider = written
      .slice(0, index)
      .find(
        (held) =>
          held.toLowerCase() === path.toLowerCase() ||
          liesInside(path, held) ||
          liesInside(held, path),
      );

    return [
      ...(isPortablePath(path)
        ? []
        : [
            {
              detail:
                'it is not a relative path of segments of letters, digits, ".", "_" and "-", none "." or ".."',
              path,
              rule: "path" as const,
            },
          ]),
      ...(collider === undefined
        ? []
        : [
            {
              detail: `it names the same file as ${collider}, or a file inside it or around it, on a case-insensitive file system`,
              path,
              rule: "path-collision" as const,
            },
          ]),
    ];
  });

/**
 * Report every input of a list that breaks one of {@link inputRules}. A rule that relates two
 * inputs, `url-shared` and `path-collision`, is reported on the later of the two in the list's
 * order and names the earlier.
 *
 * @param inputs - The list.
 * @returns Each fault, every input's own in the list's order and then every path's; none when the
 *   list keeps every rule.
 */
export const inputFaults = (inputs: readonly Input[]): readonly InputFault[] => {
  const downloads = new Set(
    inputs.flatMap((input) => (input._tag === "Download" ? [input.path] : [])),
  );
  const own = inputs.flatMap((input, index): readonly InputFault[] => {
    const { path } = input;
    const url = urlOf(input);
    const sharer = Option.flatMap(url, (held) =>
      Option.fromUndefinedOr(
        inputs.slice(0, index).find((earlier) => Option.contains(urlOf(earlier), held)),
      ),
    );

    return [
      ...pinsOf(input).flatMap((sha256) =>
        digestForm.test(sha256)
          ? []
          : [
              {
                detail: `its sha256 ${JSON.stringify(sha256)} is not 64 lower-case hexadecimal digits`,
                path,
                rule: "digest" as const,
              },
            ],
      ),
      ...Option.toArray(url).flatMap((held) =>
        URL.parse(held)?.protocol === "https:" && URL.parse(held)?.href === held
          ? []
          : [
              {
                detail: `its url ${JSON.stringify(held)} is not an https URL written as the URL standard serializes it`,
                path,
                rule: "url" as const,
              },
            ],
      ),
      ...Option.toArray(sharer).map((earlier) => ({
        detail: `its url is also the url of ${earlier.path}, so it names two files`,
        path,
        rule: "url-shared" as const,
      })),
      ...((input._tag === "Rendering" || input._tag === "Extraction") && !downloads.has(input.from)
        ? [
            {
              detail: `it is made from ${input.from}, which is no download of the list`,
              path,
              rule: "source" as const,
            },
          ]
        : []),
    ];
  });

  return [...own, ...pathFaults(inputs.flatMap(writtenPaths))];
};

/**
 * The list of inputs breaks one of {@link inputRules}, so nothing was fetched. `faults` lists each
 * input that breaks a rule.
 */
export class InputsInvalid extends Schema.TaggedError<InputsInvalid>()("InputsInvalid", {
  faults: Schema.Array(InputFault),
}) {
  /**
   * Which inputs are malformed, how, and where they are corrected.
   */
  override get message(): string {
    const malformed = new Set(this.faults.map(({ path }) => path)).size;

    return [
      `${malformed === 1 ? "1 input is" : `${String(malformed)} inputs are`} malformed, so nothing was fetched:`,
      ...this.faults.map(({ detail, path }) => `  - ${path}: ${detail}.`),
      "Correct each where its suite's src/test/inputs.ts takes it from, then run the suite again.",
    ].join("\n");
  }
}

/**
 * A download, of a file or a render-held page, failed. `reason` says what the request ended with;
 * `staleCopy` is whether the cache held a file at the path that is not the pinned one, which is
 * left as it was.
 */
export class InputDownloadFailed extends Schema.TaggedError<InputDownloadFailed>()(
  "InputDownloadFailed",
  { path: Schema.String, reason: Schema.String, staleCopy: Schema.Boolean, url: Schema.String },
) {
  /**
   * Which file was not downloaded, from where, and why.
   */
  override get message(): string {
    return `${this.path} was not downloaded from ${this.url}: ${this.reason}.${this.staleCopy ? " The cached copy, which is not the pinned one, was left as it was." : ""}`;
  }
}

/**
 * A download's URL serves bytes that do not hash to its pin, so they were not written. `expected`
 * is the pin and `actual` the SHA-256 of the bytes served.
 */
export class InputPublishedChanged extends Schema.TaggedError<InputPublishedChanged>()(
  "InputPublishedChanged",
  {
    actual: Schema.String,
    expected: Schema.String,
    path: Schema.String,
    staleCopy: Schema.Boolean,
    url: Schema.String,
  },
) {
  /**
   * Which URL serves other bytes than its pin, and that nothing was written for it.
   */
  override get message(): string {
    return `${this.url} serves a file with SHA-256 ${this.actual}, not the pinned ${this.expected}, so ${this.path} was not written.${this.staleCopy ? " The cached copy, which does not match its pin either, was left as it was." : ""}`;
  }
}

/**
 * A render-held page, as now published, renders to a text that does not hash to its rendering's
 * pin, so neither was written. `actual` is the SHA-256 of the download's rendering, or the
 * reference it holds that the command does not decode.
 */
export class InputPublishedRenderingChanged extends Schema.TaggedError<InputPublishedRenderingChanged>()(
  "InputPublishedRenderingChanged",
  {
    actual: Schema.String,
    expected: Schema.String,
    path: Schema.String,
    rendering: Schema.String,
    staleCopy: Schema.Boolean,
    url: Schema.String,
  },
) {
  /**
   * Which page, what its rendering hashed to against the pin, and whether a stale copy is left.
   */
  override get message(): string {
    return `${this.url} serves a page whose rendering, ${this.rendering}, has SHA-256 ${this.actual}, not the pinned ${this.expected}, so ${this.path} was not written.${this.staleCopy ? " The cached copy, which does not render to its pin, was left as it was." : ""}`;
  }
}

/**
 * A rendering made from its pinned page does not hash to its pin, so it was not written.
 */
export class InputRenderingChanged extends Schema.TaggedError<InputRenderingChanged>()(
  "InputRenderingChanged",
  {
    actual: Schema.String,
    expected: Schema.String,
    from: Schema.String,
    path: Schema.String,
    staleCopy: Schema.Boolean,
  },
) {
  /**
   * Which rendering differs from its pin, and that nothing was written for it.
   */
  override get message(): string {
    return `${this.path}, rendered from ${this.from}, has SHA-256 ${this.actual}, not the pinned ${this.expected}, so it was not written.${this.staleCopy ? " The cached copy, which does not match its pin either, was left as it was." : ""}`;
  }
}

/**
 * A pinned page holds a character reference the recorded command does not decode, so its rendering
 * was not made. `entity` is the reference and `offset` where it stands in the page's text with its
 * tags stripped.
 */
export class InputUndecodable extends Schema.TaggedError<InputUndecodable>()("InputUndecodable", {
  entity: Schema.String,
  from: Schema.String,
  offset: Schema.Number,
  path: Schema.String,
}) {
  /**
   * Which rendering was not made, and the reference that stopped it.
   */
  override get message(): string {
    return `${this.path} was not rendered: ${this.from} holds ${this.entity} at offset ${String(this.offset)} of its text with the tags stripped, which the recorded command does not decode.`;
  }
}

/**
 * A tarball was not unpacked: `tar` or `unzip` did not start, or exited other than 0. `detail` is
 * the command and what it said.
 */
export class InputExtractionFailed extends Schema.TaggedError<InputExtractionFailed>()(
  "InputExtractionFailed",
  { detail: Schema.String, from: Schema.String, path: Schema.String },
) {
  /**
   * Which directory was not made, from what, and why.
   */
  override get message(): string {
    return `${this.path} was not unpacked from ${this.from}: ${this.detail}.`;
  }
}

/**
 * A rendering or an extraction was not made, because the download it is made from is not in the
 * cache; that download's own failure says why.
 */
export class InputSourceMissing extends Schema.TaggedError<InputSourceMissing>()(
  "InputSourceMissing",
  { from: Schema.String, path: Schema.String },
) {
  /**
   * Which input was not made, and the download it waits on.
   */
  override get message(): string {
    return `${this.path} was not made: ${this.from}, which it is made from, is not in the cache.`;
  }
}

/**
 * Why one input could not be settled.
 */
const InputFailure = Schema.Union([
  InputDownloadFailed,
  InputPublishedChanged,
  InputPublishedRenderingChanged,
  InputRenderingChanged,
  InputUndecodable,
  InputExtractionFailed,
  InputSourceMissing,
]);

/**
 * One of the failures {@link InputFailure} lists.
 */
type InputFailure = typeof InputFailure.Type;

/**
 * What settles each kind of failure, in the order {@link InputsIncomplete} gives them.
 */
const repairs: readonly (readonly [InputFailure["_tag"], string])[] = [
  [
    "InputDownloadFailed",
    "For a download that failed, check that its URL answers, then run the suite again; it requests only what is still missing.",
  ],
  [
    "InputPublishedChanged",
    "For a file that changed where it is published, review the change, then re-pin it where its suite's src/test/inputs.ts takes it from, re-anchor the tests that cite its lines, and run them again.",
  ],
  [
    "InputPublishedRenderingChanged",
    "For a page held to its rendering alone whose rendering changed, download it twice: when both render to the same new text, review that text, then re-pin the rendering where its suite's src/test/inputs.ts takes it from.",
  ],
  [
    "InputRenderingChanged",
    "For a rendering whose digest differs, the recorded command (@qti-pie/inputs's src/render.ts) no longer gives the pinned text: review the new text, then re-pin it where its suite's src/test/inputs.ts takes it from, re-anchor the tests that cite its lines, and run them again.",
  ],
  [
    "InputUndecodable",
    "For a reference the recorded command does not decode, check the page against its pin, and add the entity to @qti-pie/inputs's src/render.ts only if the pinned rendering decodes it.",
  ],
  [
    "InputExtractionFailed",
    "For an extraction that failed, check that tar and unzip run and that the cache's file system has room, then run the suite again.",
  ],
];

/**
 * Some inputs could not be put in the cache. `failures` lists each one and why, `inputs` is how
 * many the list holds, and every input not among the failures is in the cache as pinned.
 */
export class InputsIncomplete extends Schema.TaggedError<InputsIncomplete>()("InputsIncomplete", {
  directory: Schema.String,
  failures: Schema.Array(InputFailure),
  inputs: Schema.Number,
}) {
  /**
   * Which inputs are missing and why, that the rest are in place, and what settles each kind of
   * failure.
   */
  override get message(): string {
    const missing = this.failures.length;
    const rest = this.inputs - missing;

    return [
      `${String(missing)} of the suite's ${String(this.inputs)} inputs could not be put in ${this.directory}:`,
      ...this.failures.map((failure) => `  - ${failure.message}`),
      rest === 1
        ? "The remaining 1 is in place as pinned."
        : `The remaining ${String(rest)} are in place as pinned.`,
      ...repairs.flatMap(([tag, repair]) =>
        this.failures.some((failure) => failure._tag === tag) ? [repair] : [],
      ),
    ].join("\n");
  }
}

/**
 * What a run did with one input: `present` when the cache already held it as pinned, `fetched`
 * when it downloaded it, `made` when it rendered or unpacked it; a stale copy replaced counts as
 * fetched or made.
 */
export type Outcome = "present" | "fetched" | "made";

/**
 * What a run left in the cache: the cache directory and every input's path with what the run did
 * with it, the downloads first. Each is in the cache as pinned.
 */
export interface InputsReport {
  readonly directory: string;
  readonly settled: readonly { readonly outcome: Outcome; readonly path: string }[];
}

/**
 * One input's path with what the run did with it, or why it could not be settled.
 */
interface Attempt {
  readonly path: string;
  readonly result: Result.Result<Outcome, InputFailure>;
}

/**
 * What the cache holds at a pinned path: `pinned` when the file there hashes to the pin, `stale`
 * when its bytes differ, `absent` when there is no file there.
 */
type Held = "absent" | "stale" | "pinned";

/**
 * Read a file of the cache, or none when there is no file there.
 *
 * @param file - The file's path.
 * @returns Its bytes; any file system failure but a missing file.
 */
const readHeld = Effect.fn("inputs.readHeld")(function* readHeld(file: string) {
  const fs = yield* FileSystem.FileSystem;

  return yield* fs.readFile(file).pipe(
    Effect.map(Option.some),
    Effect.catchIf(
      (error) => error.reason._tag === "NotFound",
      () => Effect.succeedNone,
    ),
  );
});

/**
 * Compare the file the cache holds at a pinned path with its pin.
 *
 * @param destination - The file's path.
 * @param sha256 - Its pin.
 * @returns What the cache holds there; any file system failure but a missing file.
 */
const heldAgainstPin = Effect.fn("inputs.heldAgainstPin")(function* heldAgainstPin(
  destination: string,
  sha256: string,
) {
  const digest = yield* Digest.Digest;
  const cached = yield* readHeld(destination);

  if (Option.isNone(cached)) {
    return "absent" satisfies Held;
  }

  return (yield* digest.digestHex(Digest.sha256, cached.value)) === sha256
    ? ("pinned" satisfies Held)
    : ("stale" satisfies Held);
});

/**
 * What the client said of a failure it met before or around the exchange: its own description,
 * else its cause's message, with the system code the cause carries; any of them may be missing.
 *
 * @param reason - A transport or encoding failure.
 * @returns The phrase.
 */
const clientSaid = (
  reason: HttpClientError.TransportError | HttpClientError.EncodeError,
): string => {
  const cause = Option.liftPredicate(reason.cause, (held): held is Error => Error.isError(held));
  const detail = Option.orElse(Option.fromNullishOr(reason.description), () =>
    cause.pipe(Option.map(({ message }) => message)),
  );
  const code = cause.pipe(
    Option.flatMap((held) =>
      Error.isError(held.cause) && "code" in held.cause
        ? Option.some(String(held.cause.code))
        : Option.none(),
    ),
  );

  return Option.match(detail, {
    onNone: () =>
      Option.match(code, {
        onNone: () => "the client gave no reason",
        onSome: (held) => `the client gave only the code ${held}`,
      }),
    onSome: (held) =>
      Option.match(code, { onNone: () => held, onSome: (named) => `${held} (${named})` }),
  });
};

/**
 * Say what a download ended with, for {@link InputDownloadFailed}'s `reason`: one phrase for each
 * of the client's six reasons, the three that end a request before any answer (the URL unread, the
 * request unencoded, the transport broken) and the three that end it at the answer (its status,
 * its body undecoded, its body empty).
 *
 * @param error - The request's failure.
 * @returns A phrase that follows "was not downloaded from <url>:".
 */
const reasonOf = (error: HttpClientError.HttpClientError): string =>
  Match.valueTags(error.reason, {
    DecodeError: (reason) => `the answer could not be read: ${reason.message}`,
    EmptyBodyError: (reason) => `the answer had no body: ${reason.message}`,
    EncodeError: (reason) => `the request could not be written: ${clientSaid(reason)}`,
    InvalidUrlError: (reason) => `the URL could not be read: ${reason.message}`,
    StatusCodeError: (reason) => `the server answered HTTP ${String(reason.response.status)}`,
    TransportError: (reason) => `the request did not complete: ${clientSaid(reason)}`,
  });

/**
 * Download a file's bytes. `fetch` itself ends a request whose answer stalls (Node's undici waits
 * 300 seconds for the headers and between two chunks of the body), so nothing here bounds a
 * download's time.
 *
 * @param client - The client the download is made with, refusing every status but 2xx.
 * @param url - The file's URL.
 * @returns The bytes served; the request's failure, which {@link reasonOf} describes.
 */
const downloadBytes = (client: HttpClient.HttpClient, url: string) =>
  client.get(url).pipe(
    Effect.flatMap((response) => response.arrayBuffer),
    Effect.map((buffer) => new Uint8Array(buffer)),
  );

/**
 * Put bytes checked against their pin at their path: write them to a scratch file inside the
 * cache, then rename it into place, so the path never holds a partial file.
 *
 * @param bytes - The bytes, which hash to the pin.
 * @param scratch - A path in the run's scratch directory that nothing else uses.
 * @param destination - The pinned path.
 * @returns Nothing once the file is in place; the file system's failure.
 */
const placeFile = Effect.fn("inputs.placeFile")(function* placeFile(
  bytes: Uint8Array,
  scratch: string,
  destination: string,
) {
  const fs = yield* FileSystem.FileSystem;
  const paths = yield* Path.Path;

  yield* fs.makeDirectory(paths.dirname(destination), { recursive: true });
  yield* fs.writeFile(scratch, bytes);
  yield* fs.rename(scratch, destination);
});

/**
 * Render a page by its recorded command and hash the rendering.
 *
 * @param kind - The command.
 * @param bytes - The page's bytes, UTF-8.
 * @returns The rendering's SHA-256 and bytes, or, for a page that holds a reference the command
 *   does not decode, that reference as the `actual` and no bytes.
 */
const renderedOf = Effect.fn("inputs.renderedOf")(function* renderedOf(
  kind: RenderKind,
  bytes: Uint8Array,
) {
  const digest = yield* Digest.Digest;
  const rendered = render(kind, new TextDecoder().decode(bytes));

  if (Result.isFailure(rendered)) {
    const { entity, offset } = rendered.failure;

    return {
      actual: `an undecodable ${entity} at offset ${String(offset)}`,
      text: Option.none<Uint8Array>(),
    };
  }

  const text = new TextEncoder().encode(rendered.success);

  return { actual: yield* digest.digestHex(Digest.sha256, text), text: Option.some(text) };
});

/**
 * Settle a download: keep the cached file when it hashes to the pin, and otherwise download it and
 * write it when the download does.
 *
 * @param input - The download.
 * @param scratch - A path in the run's scratch directory that no other input uses.
 * @param directory - The cache.
 * @param client - The client the download is made with, refusing every status but 2xx.
 * @returns What was done; an {@link InputDownloadFailed} or an {@link InputPublishedChanged}.
 */
const settleDownload = Effect.fn("inputs.settleDownload")(function* settleDownload(
  input: Download,
  scratch: string,
  directory: string,
  client: HttpClient.HttpClient,
) {
  const { path, sha256, url } = input;

  yield* Effect.annotateCurrentSpan({ path, url });

  const paths = yield* Path.Path;
  const digest = yield* Digest.Digest;
  const destination = paths.join(directory, path);
  const held = yield* heldAgainstPin(destination, sha256);

  if (held === "pinned") {
    return "present" satisfies Outcome;
  }

  const staleCopy = held === "stale";
  const bytes = yield* downloadBytes(client, url).pipe(
    Effect.mapError(
      (error) => new InputDownloadFailed({ path, reason: reasonOf(error), staleCopy, url }),
    ),
  );
  const actual = yield* digest.digestHex(Digest.sha256, bytes);

  if (actual !== sha256) {
    return yield* new InputPublishedChanged({ actual, expected: sha256, path, staleCopy, url });
  }

  yield* placeFile(bytes, scratch, destination);

  return "fetched" satisfies Outcome;
});

/**
 * Settle a render-held page with its rendering: keep both when the cached page renders to the pin
 * and the cached rendering is that text, and otherwise download the page, render it, and write
 * both when the rendering hashes to the pin.
 *
 * @param input - The render-held page.
 * @param scratch - A path in the run's scratch directory that no other input uses; the page is
 *   written there and its rendering beside it before each is renamed into place.
 * @param directory - The cache.
 * @param client - The client the download is made with, refusing every status but 2xx.
 * @returns What was done; an {@link InputDownloadFailed} or an
 *   {@link InputPublishedRenderingChanged}.
 */
const settleRenderHeld = Effect.fn("inputs.settleRenderHeld")(function* settleRenderHeld(
  input: RenderHeld,
  scratch: string,
  directory: string,
  client: HttpClient.HttpClient,
) {
  const { path, rendering: held, url } = input;

  yield* Effect.annotateCurrentSpan({ path, rendering: held.path, url });

  const paths = yield* Path.Path;
  const destination = paths.join(directory, path);
  const textDestination = paths.join(directory, held.path);
  const cached = yield* readHeld(destination);

  if (Option.isSome(cached)) {
    const page = yield* renderedOf(held.kind, cached.value);
    const text = yield* heldAgainstPin(textDestination, held.sha256);

    if (page.actual === held.sha256 && text === "pinned") {
      return "present" satisfies Outcome;
    }
  }

  const staleCopy = Option.isSome(cached);
  const bytes = yield* downloadBytes(client, url).pipe(
    Effect.mapError(
      (error) => new InputDownloadFailed({ path, reason: reasonOf(error), staleCopy, url }),
    ),
  );
  const published = yield* renderedOf(held.kind, bytes);

  if (published.actual !== held.sha256 || Option.isNone(published.text)) {
    return yield* new InputPublishedRenderingChanged({
      actual: published.actual,
      expected: held.sha256,
      path,
      rendering: held.path,
      staleCopy,
      url,
    });
  }

  yield* placeFile(bytes, scratch, destination);
  yield* placeFile(published.text.value, `${scratch}.rendering`, textDestination);

  return "fetched" satisfies Outcome;
});

/**
 * Settle a rendering: keep the cached file when it hashes to the pin, and otherwise render its page
 * and write the rendering when it does.
 *
 * @param input - The rendering, whose page is in the cache as pinned.
 * @param scratch - A path in the run's scratch directory that no other input uses.
 * @param directory - The cache.
 * @returns What was done; an {@link InputRenderingChanged} or an {@link InputUndecodable}.
 */
const settleRendering = Effect.fn("inputs.settleRendering")(function* settleRendering(
  input: Rendering,
  scratch: string,
  directory: string,
) {
  const { from, kind, path, sha256 } = input;

  yield* Effect.annotateCurrentSpan({ from, path });

  const fs = yield* FileSystem.FileSystem;
  const paths = yield* Path.Path;
  const digest = yield* Digest.Digest;
  const destination = paths.join(directory, path);
  const held = yield* heldAgainstPin(destination, sha256);

  if (held === "pinned") {
    return "present" satisfies Outcome;
  }

  const text = render(kind, yield* fs.readFileString(paths.join(directory, from)));

  if (Result.isFailure(text)) {
    const { entity, offset } = text.failure;

    return yield* new InputUndecodable({ entity, from, offset, path });
  }

  const bytes = new TextEncoder().encode(text.success);
  const actual = yield* digest.digestHex(Digest.sha256, bytes);

  if (actual !== sha256) {
    return yield* new InputRenderingChanged({
      actual,
      expected: sha256,
      from,
      path,
      staleCopy: held === "stale",
    });
  }

  yield* placeFile(bytes, scratch, destination);

  return "made" satisfies Outcome;
});

/**
 * Collect a byte stream into text.
 *
 * @param bytes - A process's output stream.
 * @returns The whole stream decoded as UTF-8.
 */
const collect = (bytes: Stream.Stream<Uint8Array, PlatformError.PlatformError>) =>
  Stream.mkString(Stream.decodeText(bytes));

/**
 * Run one step of an extraction, `tar` or `unzip`, to its end.
 *
 * @param input - The extraction the step belongs to.
 * @param command - The command.
 * @param args - Its arguments.
 * @returns Nothing once it exited 0; an {@link InputExtractionFailed} when it did not start or
 *   exited otherwise, with what it wrote to standard error.
 */
const step = Effect.fn("inputs.step")(function* step(
  input: Extraction,
  command: "tar" | "unzip",
  args: readonly string[],
) {
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
  const shown = `\`${[command, ...args].join(" ")}\``;
  const failed = (detail: string) =>
    new InputExtractionFailed({ detail, from: input.from, path: input.path });
  const run = yield* Effect.scoped(
    Effect.gen(function* collectStep() {
      const handle = yield* spawner.spawn(ChildProcess.make(command, args, { stdin: "ignore" }));

      return yield* Effect.all(
        { code: handle.exitCode, stderr: collect(handle.stderr), stdout: collect(handle.stdout) },
        { concurrency: "unbounded" },
      );
    }),
  ).pipe(Effect.mapError((error) => failed(`${shown} did not run: ${error.message}`)));

  if (run.code !== ChildProcessSpawner.ExitCode(0)) {
    return yield* failed(`${shown} exited ${String(run.code)}: ${run.stderr.trim()}`);
  }
});

/**
 * Settle an extraction: keep its directory when the cache holds it, and otherwise unpack the
 * tarball into a scratch directory, its top directory stripped, unzip each `X.zip` in it into the
 * `X.zip.d/` beside it, and rename the whole into place. When another run renamed its own copy
 * into place first, that copy is kept and this one discarded with the scratch directory.
 *
 * @param input - The extraction, whose tarball is in the cache as pinned.
 * @param scratch - A path in the run's scratch directory that no other input uses, made the
 *   extraction's directory.
 * @param directory - The cache.
 * @returns What was done; an {@link InputExtractionFailed}.
 */
const settleExtraction = Effect.fn("inputs.settleExtraction")(function* settleExtraction(
  input: Extraction,
  scratch: string,
  directory: string,
) {
  const { from, path } = input;

  yield* Effect.annotateCurrentSpan({ from, path });

  const fs = yield* FileSystem.FileSystem;
  const paths = yield* Path.Path;
  const destination = paths.join(directory, path);

  if (yield* fs.exists(destination)) {
    return "present" satisfies Outcome;
  }

  yield* fs.makeDirectory(scratch, { recursive: true });
  yield* step(input, "tar", [
    "-xzf",
    paths.join(directory, from),
    "-C",
    scratch,
    "--strip-components=1",
  ]);

  const zips = (yield* fs.readDirectory(scratch, { recursive: true }))
    .filter((entry) => entry.endsWith(".zip"))
    .toSorted();

  yield* Effect.forEach(
    zips,
    (zip) =>
      step(input, "unzip", [
        "-q",
        "-n",
        paths.join(scratch, zip),
        "-d",
        paths.join(scratch, `${zip}.d`),
      ]),
    { discard: true },
  );
  yield* fs.makeDirectory(paths.dirname(destination), { recursive: true });
  yield* fs
    .rename(scratch, destination)
    .pipe(
      Effect.catch((error) =>
        Effect.flatMap(fs.exists(destination), (made) => (made ? Effect.void : Effect.fail(error))),
      ),
    );

  return "made" satisfies Outcome;
});

/**
 * Keep an input's failure as a value, so a run attempts every input before it fails: an input's
 * own failure is kept and the others go on, where a file system failure ends the run.
 *
 * @param failure - The input's failure.
 * @returns The failure as a failed result, in the success channel.
 */
const kept = (failure: InputFailure) =>
  Effect.succeed<Result.Result<Outcome, InputFailure>>(Result.fail(failure));

/**
 * Hold an input's outcome as a succeeded result, beside the failures {@link kept} holds.
 *
 * @param outcome - What was done.
 * @returns The outcome as a result.
 */
const done = (outcome: Outcome): Result.Result<Outcome, InputFailure> => Result.succeed(outcome);

/**
 * Pair an input's path with what was done with it.
 *
 * @param path - The input's path.
 * @returns The pairing of a result with the path.
 */
const attemptAt =
  (path: string) =>
  (result: Result.Result<Outcome, InputFailure>): Attempt => ({ path, result });

/**
 * Settle one download or render-held page.
 *
 * @param input - The input.
 * @param scratch - A path in the run's scratch directory that no other input uses.
 * @param directory - The cache.
 * @param client - The client the download is made with.
 * @returns The input's path and outcome, its own failure kept as a value; the file system's
 *   failure.
 */
const settleFetched = (
  input: Download | RenderHeld,
  scratch: string,
  directory: string,
  client: HttpClient.HttpClient,
): Effect.Effect<
  Attempt,
  PlatformError.PlatformError,
  Digest.Digest | FileSystem.FileSystem | Path.Path
> =>
  input._tag === "Download"
    ? settleDownload(input, scratch, directory, client).pipe(
        Effect.map(done),
        Effect.catchTags({ InputDownloadFailed: kept, InputPublishedChanged: kept }),
        Effect.map(attemptAt(input.path)),
      )
    : settleRenderHeld(input, scratch, directory, client).pipe(
        Effect.map(done),
        Effect.catchTags({ InputDownloadFailed: kept, InputPublishedRenderingChanged: kept }),
        Effect.map(attemptAt(input.path)),
      );

/**
 * Settle one rendering or extraction whose download is in the cache.
 *
 * @param input - The input.
 * @param scratch - A path in the run's scratch directory that no other input uses.
 * @param directory - The cache.
 * @returns The input's path and outcome, its own failure kept as a value; the file system's
 *   failure.
 */
const settleMade = (
  input: Extraction | Rendering,
  scratch: string,
  directory: string,
): Effect.Effect<
  Attempt,
  PlatformError.PlatformError,
  ChildProcessSpawner.ChildProcessSpawner | Digest.Digest | FileSystem.FileSystem | Path.Path
> =>
  input._tag === "Rendering"
    ? settleRendering(input, scratch, directory).pipe(
        Effect.map(done),
        Effect.catchTags({ InputRenderingChanged: kept, InputUndecodable: kept }),
        Effect.map(attemptAt(input.path)),
      )
    : settleExtraction(input, scratch, directory).pipe(
        Effect.map(done),
        Effect.catchTags({ InputExtractionFailed: kept }),
        Effect.map(attemptAt(input.path)),
      );

/**
 * Put every input of a list in the cache as pinned.
 *
 * The list is checked against {@link inputRules} before any request. The downloads and render-held
 * pages are settled first, one after another, with the `HttpClient` the caller provides, a status
 * other than 2xx counting as a failure; then each rendering and extraction whose download is in
 * place. A failed download is reported, never retried: the next run requests only what is still
 * missing. The run's scratch directory is removed when it ends, however it ends.
 *
 * @param inputs - The list, a suite's own.
 * @returns What the run did with each input; an {@link InputsInvalid} when the list breaks a rule,
 *   an {@link InputsIncomplete} naming each input that could not be settled once every input was
 *   attempted, or the file system's failure.
 */
export const ensureInputs = Effect.fn("inputs.ensure")(function* ensureInputs(
  inputs: readonly Input[],
) {
  const faults = inputFaults(inputs);

  if (faults.length > 0) {
    return yield* new InputsInvalid({ faults });
  }

  const fs = yield* FileSystem.FileSystem;
  const paths = yield* Path.Path;
  const directory = yield* cacheDirectory;
  const client = (yield* HttpClient.HttpClient).pipe(HttpClient.filterStatusOk);

  yield* Effect.annotateCurrentSpan({ directory, inputs: inputs.length });
  yield* fs.makeDirectory(directory, { recursive: true });

  const scratch = yield* fs.makeTempDirectoryScoped({ directory, prefix: ".inputs-" });
  const fetched = yield* Effect.forEach(
    inputs.filter((input) => input._tag === "Download" || input._tag === "RenderHeld"),
    (input, index) =>
      settleFetched(input, paths.join(scratch, `fetched-${String(index)}`), directory, client),
  );
  const inPlace = new Set(
    fetched.flatMap(({ path, result }) => (Result.isSuccess(result) ? [path] : [])),
  );
  const made = yield* Effect.forEach(
    inputs.filter((input) => input._tag === "Rendering" || input._tag === "Extraction"),
    (input, index) =>
      inPlace.has(input.from)
        ? settleMade(input, paths.join(scratch, `made-${String(index)}`), directory)
        : Effect.succeed<Attempt>({
            path: input.path,
            result: Result.fail(new InputSourceMissing({ from: input.from, path: input.path })),
          }),
  );
  const attempts = [...fetched, ...made];
  const failures = attempts.flatMap(({ result }) =>
    Result.isFailure(result) ? [result.failure] : [],
  );

  if (failures.length > 0) {
    return yield* new InputsIncomplete({ directory, failures, inputs: attempts.length });
  }

  return {
    directory,
    settled: attempts.flatMap(({ path, result }) =>
      Result.isSuccess(result) ? [{ outcome: result.success, path }] : [],
    ),
  } satisfies InputsReport;
}, Effect.scoped);

/**
 * Write the line a run that settled every input closes with.
 *
 * @param report - What the run did.
 * @returns How many inputs are in the cache, and how many of them the run fetched, made or found
 *   present.
 */
export const summaryOf = (report: InputsReport): string => {
  const count = (outcome: Outcome) =>
    String(report.settled.filter((held) => held.outcome === outcome).length);

  return `All ${String(report.settled.length)} inputs are in ${report.directory} as pinned: ${count("fetched")} fetched, ${count("made")} made from them, ${count("present")} already present.`;
};
