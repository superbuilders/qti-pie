/**
 * The watch on every frame a suite's Chrome opens, each document of an opaque origin, a PCI's
 * frame: V8's precise block coverage of it, merged by the digest of each script's source, whatever
 * address a harness serves it at, so a suite reads which blocks of a module no frame ran
 * ({@link unrunModuleBlocks}), as the frame boot's suite reads its own boot's; and the CSS it
 * applies, read whenever its coverage is taken, so a suite holds every style a frame applied to
 * the hosts' browser floor however the frame's code wrote it ({@link stylesPastFloor}).
 *
 * **Why a session of its own.** Chrome runs a sandboxed frame in a process of its own, out of the
 * page's (`IsolateSandboxedIframes`), so the page's coverage (Playwright's `page.coverage`) never
 * sees a module run, and turning the isolation off crashes the renderer (Chrome 158, 2026-11-28).
 * Each page holds one DevTools session of the watch's ({@link watchFrames}) that attaches to each
 * of the page's frames as Chrome makes it and holds the frame before its first script
 * (`Target.setAutoAttach`, `waitForDebuggerOnStart`), so the frame's coverage starts before any
 * script of it is compiled and every run of it counts. The watch attaches without `flatten`, and
 * speaks to each frame through `Target.sendMessageToTarget`: Playwright's connection drops each
 * message of a flattened session it did not open itself. The coverage is binary, each block run or
 * not (`callCount: false`), which is all a suite reads; a frame's source is digested from the
 * response that served it, so the frame's session starts no debugger.
 *
 * **Why a renderer a frame.** V8's precise coverage is its isolate's: a session that starts it
 * resets the counts of every frame in the process, and one that ends, as a removed frame's does,
 * stops it for all of them. Chrome runs every sandboxed frame of a site in one process by default,
 * so a take there lost what a frame beside it ran: of two live frames, one leaving made a block
 * both ran read unrun (RED's probe, 4 runs of 4, 2026-11-29), and a frame's session leaving after
 * the next frame's start stopped that one's. One process also hands a later frame the functions an
 * earlier one compiled, and with them their coverage. So the suites' Chrome runs each sandboxed
 * document in a renderer process of its own (`#specimen/ui/chrome.ts`, `framePerProcess`): each
 * frame's coverage is its own, from its first script to its take, whatever any other frame starts
 * or ends, with no collection, no restart and no order of detaches to keep. The watch reads each
 * frame's isolate as it attaches, and a frame in an isolate another frame ran in is a loss the
 * reader fails on, never a block unrun or run.
 *
 * **What it costs.** A frame costs its renderer's start, its coverage's start, the pause that takes
 * it as it leaves (about 50 ms: the take 10 ms, its CSS 21 ms), and then what the coverage makes it
 * do: run its boot and its module counted. Mark-objects' MO6, 278 frames, took 106 and 108 s
 * alone and 138 and 144 s watched, at a load average of 380 to 430 (2026-11-29): 33 to 36 s, about
 * 0.12 s a frame, where a shared renderer's collection and detach cost 0.36 s.
 *
 * **Why a pause before a frame leaves.** A frame's counts live in its process and go with the
 * frame, so the watch takes them while the frame is still there: the page's script that removes a
 * frame pauses first in a function of the watch's ({@link frameCoverage}), and the watch takes the
 * leaving frame's coverage before it lets the page go on. A context takes every frame's before it
 * closes ({@link takeFrames}). The watch keeps each frame by its session, and holds a document
 * taken only once its coverage and CSS were read: a frame's session that ends with its document
 * untaken, a document another replaces in its frame untaken (a frame pointed at another address, or
 * reloaded, which Chrome does with no pause the watch could take it in), and a page whose own
 * document is opaque that closes before its context, are each a loss the reader fails on, never a
 * block unrun and never CSS unread (RED, 2026-11-29: a frame that wrote a style past the floor and
 * was pointed elsewhere passed the floor).
 *
 * @module
 */
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { Data, Effect, Schema } from "effect";
import type { BrowserContext, Page } from "playwright-core";
import { lackedCssIn } from "@qti-pie/plate/test/browser-floor";
import { coveredLength, mergedCoverage, unrunBlocks } from "@qti-pie/plate/test/coverage";
import type { ScriptCoverage } from "@qti-pie/plate/test/coverage";

/**
 * The name of the function an opaque document's first script pauses in, so a watch whose page's
 * own document is opaque starts the page's coverage before its scripts run.
 */
const startsName = "frameCoverageStarts";

/**
 * The name of the function a page pauses in before it removes a frame, given the frame.
 */
const leavesName = "frameCoverageTaken";

/**
 * The script every context runs in each document before the document's own scripts: in a document
 * of an opaque origin served over HTTP, a pause in {@link startsName}; in every other document, a
 * pause in {@link leavesName} for each frame that `remove`, `removeChild`, `replaceChild`,
 * `replaceWith` or `replaceChildren` takes out of the document, before it does. A page with no
 * watch, and a frame, whose sessions debug nothing, run through each pause as if it were not there.
 */
export const frameCoverage = `if (window.origin === "null" && location.protocol.startsWith("http")) {
  (function ${startsName}() { debugger; })();
} else {
  const leaving = function ${leavesName}(frame) { debugger; };
  const leave = (node) => {
    if (node instanceof Element && node.isConnected) {
      if (node.localName === "iframe") leaving(node);
      for (const frame of node.getElementsByTagName("iframe")) leaving(frame);
    }
  };
  const wrap = (owner, name, nodes) => {
    const own = owner.prototype[name];
    Object.defineProperty(owner.prototype, name, { configurable: true, enumerable: true, writable: true, value: { [name](...given) { for (const node of nodes(this, given)) leave(node); return own.apply(this, given); } }[name] });
  };
  wrap(Element, "remove", (self) => [self]);
  wrap(Element, "replaceWith", (self) => [self]);
  wrap(Element, "replaceChildren", (self) => Array.from(self.children));
  wrap(Node, "removeChild", (self, given) => [given[0]]);
  wrap(Node, "replaceChild", (self, given) => [given[1]]);
}`;

/**
 * An expression that gives the CSS a document applies, as Chrome serializes it, each text once: the
 * rules of each sheet its `style` and `link` elements and its adopted sheets hold, its shadow
 * roots' as well, and a rule `x{…}` of each element's own style. A sheet and a style are given
 * apart, so the watch judges each distinct one once across every frame: a frame's own sheets are
 * the frame page's, the same in every frame, and one text of them all, its styles among it, was a
 * text no frame before had, read again in full each time (24 s of MO6's 278 frames, 2026-11-28).
 */
const appliedCss = `(() => {
  const roots = [document, ...Array.from(document.querySelectorAll("*"), (element) => element.shadowRoot).filter((root) => root !== null)];
  const texts = new Set();
  for (const root of roots) {
    for (const sheet of [...root.styleSheets, ...root.adoptedStyleSheets]) texts.add(Array.from(sheet.cssRules, (rule) => rule.cssText).join("\\n"));
    for (const element of root.querySelectorAll("[style]")) texts.add("x{" + element.style.cssText + "}");
  }
  return [...texts];
})()`;

/**
 * The value `Runtime.evaluate` gives of {@link appliedCss}.
 */
const Applied = Schema.Struct({ result: Schema.Struct({ value: Schema.Array(Schema.String) }) });

/**
 * A document committed in a frame: the frame, the loader that committed it, its URL.
 */
const Committed = Schema.Struct({ id: Schema.String, loaderId: Schema.String, url: Schema.String });

/**
 * The result of `Page.getFrameTree`: the frame's document as it stands.
 */
const FrameTree = Schema.Struct({ frameTree: Schema.Struct({ frame: Committed }) });

/**
 * A message a frame's session sent through the page's: a reply to a command when it has an `id`,
 * its `result` or its `error`; an event when it has a `method`, of which the watch reads
 * `Page.frameNavigated`, the frame a new document committed in.
 */
const FrameMessage = Schema.fromJsonString(
  Schema.Struct({
    error: Schema.optionalKey(Schema.Struct({ message: Schema.String })),
    id: Schema.optionalKey(Schema.Number),
    method: Schema.optionalKey(Schema.String),
    params: Schema.optionalKey(
      Schema.Struct({
        frame: Schema.optionalKey(Committed),
      }),
    ),
    result: Schema.optionalKey(Schema.Unknown),
  }),
);

/**
 * The result of `Profiler.takePreciseCoverage`: each script's coverage since the last take.
 */
const Taken = Schema.Struct({
  result: Schema.Array(
    Schema.Struct({
      functions: Schema.Array(
        Schema.Struct({
          ranges: Schema.Array(
            Schema.Struct({
              count: Schema.Number,
              endOffset: Schema.Number,
              startOffset: Schema.Number,
            }),
          ),
        }),
      ),
      scriptId: Schema.String,
      url: Schema.String,
    }),
  ),
});

/**
 * The SHA-256 of a script's source, hex: the key its coverage is merged under, so a module's
 * coverage is its source's however a harness's server named it.
 *
 * @param source The source.
 * @returns The digest.
 */
const digestOf = (source: string): string => createHash("sha256").update(source).digest("hex");

/**
 * A script's source as the watch read it from a response: its digest, or why the body could not be
 * read (Chrome drops a response's body once its document goes, which can be before the watch
 * reads it).
 */
type Source = { readonly digest: string } | { readonly unread: string };

/**
 * Read a response's body as a script's source, never rejecting: a body Chrome no longer holds is
 * an unread source, which a take of the script reports as a loss.
 *
 * @param body The response's body, read.
 * @returns The source.
 */
const digested = async (body: () => Promise<Buffer>): Promise<Source> => {
  const [read] = await Promise.allSettled([body()]);

  return read.status === "fulfilled"
    ? { digest: digestOf(read.value.toString("utf8")) }
    : { unread: String(read.reason) };
};

/**
 * A command's parameters, as a frame's session takes them through the page's.
 */
type Parameters = Readonly<Record<string, boolean | number | string>>;

/**
 * A command's result the watch reads nothing of.
 */
const Done = Schema.Struct({});

/**
 * The result of `Runtime.getIsolateId`: the frame's V8 isolate, one a process.
 */
const Isolate = Schema.Struct({ id: Schema.String });

/**
 * A frame, by its session: its target, the loader of the document it holds (none until its first
 * commits) and its URL, whether it is going (taken as it leaves, or by its context's
 * last take) and whether its document's coverage was taken. A session that ends with its document
 * untaken is a loss, and so is a document another replaces in the frame untaken: Chrome keeps a
 * frame's session across a navigation, to a new process too, so the document goes with no pause
 * the watch could take it in (a `pagehide` pause of its own never stops: its process runs it after
 * the session moved to the next document's, 2026-11-29).
 */
interface FrameDocument {
  going: boolean;
  loader: string | undefined;
  taken: boolean;
  readonly targetId: string;
  url: string;
}

/**
 * The frames' watch could not tell what the frames ran or applied: a frame left before its
 * coverage was taken, a take failed, no frame ran a module's source, or its file could not be read.
 */
export class FrameWatchFailure extends Data.TaggedError("FrameWatchFailure")<{
  readonly read: string;
  readonly reason: string;
}> {
  /**
   * What could not be read, and why.
   */
  override get message(): string {
    return `The frames' watch cannot read ${this.read}: ${this.reason}`;
  }
}

/**
 * A module a suite reads the coverage of: its name, and its file, which the frames ran as served.
 */
export interface CoveredModule {
  readonly id: string;
  readonly script: URL;
}

/**
 * Make the failure of a read of the frames' watch.
 *
 * @param read What could not be read.
 * @returns What makes the failure from why.
 */
const failedRead =
  (read: string) =>
  (reason: string): FrameWatchFailure =>
    new FrameWatchFailure({ read, reason });

/**
 * The uses of a CSS feature past the floor that a frame applies, each reviewed:
 *
 * - `anchor-name`, the frame boot's declaration of the root's anchor name (`wrapper` in
 *   `#plate/ui/portable-custom/frame-boot.ts`), which Chrome has from 125, Firefox from 147 and
 *   Safari from 26: a browser of the floor without it names no anchor by a page's rule either, so
 *   it has nothing there for the declaration to hold;
 * - `interactivity`, the frame boot's declaration of the wrapper's interactivity (`wrapper` in
 *   `#plate/ui/portable-custom/frame-boot.ts`), which Chrome has from 135 and Firefox and Safari in
 *   no release yet: a browser without it reads a page's `interactivity: inert` no more than the
 *   boot's `auto`, so it has nothing there for the declaration to hold;
 * - `overscroll-behavior-x`, the frame boot's declaration of the root's sideways overscroll
 *   (`wrapper` in `#plate/ui/portable-custom/frame-boot.ts`), which every browser of the floor has
 *   in part: it holds no scroll container without scrollable overflow (Chrome in full from 144,
 *   Firefox from 150, Safari in no release yet), so a frame that cannot scroll sideways chains a
 *   swipe on as it did before the declaration, as the stylesheets' `overscroll-behavior` findings
 *   do;
 * - `position-area`, the frame boot's declaration of the body's position area (`wrapper` in
 *   `#plate/ui/portable-custom/frame-boot.ts`), which Chrome has from 129, Firefox from 147 and
 *   Safari from 26: a browser of the floor without it places no box by a page's area either, so it
 *   has nothing there for the declaration to hold;
 * - `position-visibility`, the frame boot's declaration of the body's position visibility (`wrapper`
 *   in `#plate/ui/portable-custom/frame-boot.ts`), which Chrome has from 125, Firefox from 147 and
 *   Safari from 26.2: a browser of the floor without it hides no box by a page's `no-overflow`
 *   either, so it has nothing there for the declaration to hold;
 * - `user-select`, which the floor's Safari reads only as `-webkit-user-select`. A module writes
 *   both, as the stylesheets do (`#plate/test/browser-floor.test.ts`'s guarded findings), and
 *   Chrome, which reads the prefixed one as the other's name, serializes the two as one, so the
 *   guard is not there to read.
 */
export const reviewedAppliedStyles: readonly string[] = [
  "open property anchor-name",
  "open property interactivity",
  "open property overscroll-behavior-x",
  "open property position-area",
  "open property position-visibility",
  "open property user-select",
];

/**
 * What a suite reads of the frames a Chrome's pages opened, and the hooks that watch them: each
 * page's watch ({@link FrameWatch.watchFrames}), each context's last take
 * ({@link FrameWatch.takeFrames}), and the blocks of a module no frame ran and the CSS past the
 * floor a frame applied, after a take of every frame still open.
 */
export interface FrameWatch {
  readonly stylesPastFloor: () => Effect.Effect<readonly string[], FrameWatchFailure>;
  readonly takeFrames: (context: BrowserContext) => Promise<void>;
  readonly unrunModuleBlocks: (
    module: CoveredModule,
  ) => Effect.Effect<readonly string[], FrameWatchFailure>;
  readonly watchFrames: (page: Page) => Promise<void>;
}

/**
 * Make a watch on the frames of a Chrome's pages, its takes its own: `#specimen/ui/chrome.ts`
 * makes one for each harness's Chrome, and a suite reads its harness's.
 *
 * @returns The watch.
 */
export const frameWatch = (): FrameWatch => {
  /**
   * Each use of a CSS feature past the floor a frame applied, as `lackedCssIn` of
   * `@qti-pie/plate/test/browser-floor` gives it, so far.
   */
  const lackedStyles = new Set<string>();

  /**
   * Each CSS text read so far, a sheet or an element's style, so each is judged once.
   */
  const judged = new Set<string>();

  /**
   * Judge the CSS a document applied against the floor, into {@link lackedStyles}.
   *
   * @param css A sheet or an element's style, as {@link appliedCss} gives it.
   */
  const judge = (css: string): void => {
    if (!judged.has(css)) {
      judged.add(css);

      for (const use of lackedCssIn(css)) {
        lackedStyles.add(use);
      }
    }
  };

  /**
   * Every take of every frame's coverage so far, merged by the digest of its script's source.
   */
  const taken = new Map<string, ScriptCoverage>();

  /**
   * The source of each script a page loaded, by its URL, from the first response of it whose body
   * the watch could read.
   */
  const digests = new Map<string, Promise<Source>>();

  /**
   * Each loss so far: a frame that left before its coverage was taken, or a take that failed.
   */
  const losses: string[] = [];

  /**
   * The isolate of each frame so far, so a frame in an isolate another ran in is a loss.
   */
  const isolates = new Set<string>();

  /**
   * A page's watch: its context, and the take of every frame of it, the last when `final`.
   */
  interface Watch {
    readonly context: BrowserContext;
    readonly take: (final: boolean) => Promise<void>;
  }

  /**
   * The watch of each page open.
   */
  const watches = new Set<Watch>();

  /**
   * Run a step of the watch's, and give its failure, if it fails, to {@link losses}: a step that
   * failed is a loss a reader fails on, never a block unrun.
   *
   * @param step What the step does, as a verb phrase.
   * @param run The step.
   * @returns Whether it succeeded.
   */
  const attempted = async (step: string, run: () => Promise<void>): Promise<boolean> => {
    const [outcome] = await Promise.allSettled([run()]);

    if (outcome.status === "rejected") {
      losses.push(`the frames' watch could not ${step}: ${String(outcome.reason)}`);

      return false;
    }

    return true;
  };

  /**
   * Merge one take's coverage into {@link taken}, each script's by the digest of the source its URL
   * served; a script no response of a watched page served, an inline one, is none of a module's.
   *
   * @param result The take's coverage of each script.
   */
  const kept = async (result: readonly ScriptCoverage[]): Promise<void> => {
    const sources = await Promise.all(
      result.map(async (script) => ({ script, source: await digests.get(script.url) })),
    );

    for (const { script, source } of sources) {
      if (source !== undefined && "unread" in source) {
        losses.push(`the source of ${script.url} could not be read: ${source.unread}`);
      } else if (source !== undefined) {
        const before = taken.get(source.digest);

        taken.set(
          source.digest,
          mergedCoverage(
            script.url,
            coveredLength(script),
            before === undefined ? [script] : [before, script],
          ),
        );
      }
    }
  };

  /**
   * Watch a page's frames before it loads anything: each frame's coverage from its first script,
   * the page's own when its document is opaque, each frame's taken before it leaves, and every
   * one's when its context closes.
   *
   * @param page The page, new.
   */
  const watchFrames = async (page: Page): Promise<void> => {
    const session = await page.context().newCDPSession(page);
    const frames = new Map<string, FrameDocument>();
    const replies = new Map<
      number,
      { readonly reply: PromiseWithResolvers<unknown>; readonly sessionId: string }
    >();
    const state = { asked: 0, covered: false, finished: false };
    /**
     * Ask one of the page's frames a method through the watch's session. The send and the reply
     * are awaited together, so when the frame leaves first (its send refused, its reply rejected
     * as it detaches), the reply's rejection is the call's, never one nothing awaits.
     */
    const call = async <A>(
      sessionId: string,
      method: string,
      params: Parameters,
      result: Schema.Decoder<A>,
    ): Promise<A> => {
      state.asked += 1;

      const reply = Promise.withResolvers<unknown>();

      replies.set(state.asked, { reply, sessionId });

      const [, answer] = await Promise.all([
        session.send("Target.sendMessageToTarget", {
          message: JSON.stringify({ id: state.asked, method, params }),
          sessionId,
        }),
        reply.promise,
      ]);

      return Schema.decodeUnknownSync(result)(answer);
    };
    const takeFrame = async (sessionId: string): Promise<void> => {
      const { result } = await call(sessionId, "Profiler.takePreciseCoverage", {}, Taken);
      const applied = await call(
        sessionId,
        "Runtime.evaluate",
        { expression: appliedCss, returnByValue: true },
        Applied,
      );

      await kept(result);
      for (const css of applied.result.value) {
        judge(css);
      }
    };
    const takePage = async (): Promise<void> => {
      if (!state.covered) {
        return;
      }

      const { result } = await session.send("Profiler.takePreciseCoverage");
      const applied = Schema.decodeUnknownSync(Applied)(
        await session.send("Runtime.evaluate", { expression: appliedCss, returnByValue: true }),
      );

      await kept(result);
      for (const css of applied.result.value) {
        judge(css);
      }
    };
    const takeGoing = async (sessionId: string, frame: FrameDocument): Promise<void> => {
      frame.going = true;
      await takeFrame(sessionId);
      frame.taken = true;
    };
    const take = async (final: boolean): Promise<void> => {
      const each = [...frames].filter(([, frame]) => !frame.going);

      state.finished = final;

      await attempted(`take the coverage of the frames of ${page.url()}`, async () => {
        await Promise.all([
          takePage(),
          ...each.map(([sessionId, frame]) =>
            final ? takeGoing(sessionId, frame) : takeFrame(sessionId),
          ),
        ]);
      });
    };
    const leaving = async (callFrameId: string): Promise<void> => {
      const { result } = await session.send("Debugger.evaluateOnCallFrame", {
        callFrameId,
        expression: "frame",
      });
      const described =
        result.objectId === undefined
          ? undefined
          : await session.send("DOM.describeNode", { objectId: result.objectId });
      const frameId = described?.node.frameId;
      const documents = [...frames].filter(
        ([, frame]) => frame.targetId === frameId && !frame.going,
      );

      await (documents.length === 0
        ? takePage()
        : Promise.all(documents.map(([sessionId, frame]) => takeGoing(sessionId, frame))));
    };
    const paused = async (
      top: { readonly callFrameId: string; readonly functionName: string } | undefined,
    ): Promise<void> => {
      await attempted(`take the coverage of a frame of ${page.url()} as it left`, async () => {
        if (top?.functionName === startsName && !state.covered) {
          await session.send("Profiler.enable");
          await session.send("Profiler.startPreciseCoverage", { callCount: false, detailed: true });
          state.covered = true;
        } else if (top?.functionName === leavesName) {
          await leaving(top.callFrameId);
        }
      });
      await attempted(`let ${page.url()} go on`, async () => {
        await session.send("Debugger.resume");
      });
    };
    const attached = async (sessionId: string, type: string, url: string): Promise<void> => {
      if (type === "iframe") {
        await attempted(`start the coverage of the frame at ${url}`, async () => {
          const { id } = await call(sessionId, "Runtime.getIsolateId", {}, Isolate);

          if (isolates.has(id)) {
            losses.push(
              `a frame of ${page.url()} runs in an isolate another frame ran in, so neither's coverage is its own: Chrome runs each sandboxed document in a renderer of its own only with #specimen/ui/chrome.ts's framePerProcess`,
            );
          }

          isolates.add(id);
          await call(sessionId, "Profiler.enable", {}, Done);
          await call(
            sessionId,
            "Profiler.startPreciseCoverage",
            { callCount: false, detailed: true },
            Done,
          );
          await call(sessionId, "Page.enable", {}, Done);

          const { frameTree } = await call(sessionId, "Page.getFrameTree", {}, FrameTree);
          const frame = frames.get(sessionId);

          if (frame !== undefined && frameTree.frame.url.startsWith("http")) {
            frame.loader = frameTree.frame.loaderId;
            frame.url = frameTree.frame.url;
          }
        });
      }

      await attempted(`let the ${type} at ${url} run`, async () => {
        await call(sessionId, "Runtime.runIfWaitingForDebugger", {}, Done);

        if (type !== "iframe") {
          await session.send("Target.detachFromTarget", { sessionId });
        }
      });
    };

    const navigated = (sessionId: string, committed: typeof Committed.Type) => {
      const frame = frames.get(sessionId);

      if (
        frame === undefined ||
        committed.id !== frame.targetId ||
        committed.loaderId === frame.loader
      ) {
        return;
      }

      if (frame.loader !== undefined && !frame.taken) {
        losses.push(
          `a frame of ${page.url()} went from its document to ${committed.url} before that document's coverage was taken`,
        );
      }

      frame.loader = committed.loaderId;
      frame.url = committed.url;
      frame.taken = false;
    };

    session.on("Target.receivedMessageFromTarget", ({ message, sessionId }) => {
      const { error, id, method, params, result } = Schema.decodeUnknownSync(FrameMessage)(message);
      const waiting = replies.get(id ?? 0);

      if (method === "Page.frameNavigated" && params?.frame !== undefined) {
        navigated(sessionId, params.frame);
      }

      if (id !== undefined && waiting !== undefined) {
        replies.delete(id);

        if (error === undefined) {
          waiting.reply.resolve(result ?? {});
        } else {
          waiting.reply.reject(new Error(error.message));
        }
      }
    });
    session.on("Target.attachedToTarget", ({ sessionId, targetInfo }) => {
      if (targetInfo.type === "iframe") {
        frames.set(sessionId, {
          going: false,
          loader: undefined,
          taken: false,
          targetId: targetInfo.targetId,
          url: targetInfo.url,
        });
      }

      void attached(sessionId, targetInfo.type, targetInfo.url);
    });
    session.on("Target.detachedFromTarget", ({ sessionId }) => {
      for (const [id, waiting] of replies) {
        if (waiting.sessionId === sessionId) {
          replies.delete(id);
          waiting.reply.reject(new Error("the frame left"));
        }
      }

      const frame = frames.get(sessionId);

      frames.delete(sessionId);

      if (frame !== undefined && !frame.taken) {
        losses.push(
          `a document of a frame of ${page.url()} at ${frame.url} went before its coverage was taken`,
        );
      }
    });
    page.on("response", (response) => {
      if (response.request().resourceType() !== "script") {
        return;
      }

      const before = digests.get(response.url());
      const read = () => digested(() => response.body());
      const again = async (earlier: Promise<Source>): Promise<Source> => {
        const source = await earlier;

        return "digest" in source ? source : await read();
      };

      digests.set(response.url(), before === undefined ? read() : again(before));
    });
    session.on("Debugger.paused", ({ callFrames }) => {
      void paused(callFrames[0]);
    });

    const watch: Watch = { context: page.context(), take };

    watches.add(watch);
    page.on("close", () => {
      watches.delete(watch);

      if (state.covered && !state.finished) {
        losses.push(`${page.url()} closed before its coverage was taken`);
      }
    });
    await session.send("Debugger.enable");
    await session.send("Target.setAutoAttach", {
      autoAttach: true,
      flatten: false,
      waitForDebuggerOnStart: true,
    });
  };

  /**
   * Take the coverage of every frame of every page of a context, the last before it closes.
   *
   * @param context The context.
   */
  const takeFrames = async (context: BrowserContext): Promise<void> => {
    await Promise.all(
      [...watches].filter((watch) => watch.context === context).map((watch) => watch.take(true)),
    );
  };

  /**
   * Give the source of each block of one of Alpha's PCI modules that no frame of this process's
   * Chrome ran, after a take of every frame still open.
   *
   * @param module The module.
   * @returns Each unrun block's source, after the source just before it.
   */
  const unrunModuleBlocks = (
    module: CoveredModule,
  ): Effect.Effect<readonly string[], FrameWatchFailure> =>
    Effect.gen(function* unrunInModule() {
      const failed = failedRead(`the coverage of ${module.id}`);
      const source = yield* Effect.tryPromise({
        catch: (cause) => failed(`its file could not be read: ${String(cause)}`),
        try: () => readFile(module.script, "utf-8"),
      });

      yield* Effect.promise(() => Promise.all([...watches].map((watch) => watch.take(false))));

      const coverage = taken.get(digestOf(source));

      if (losses.length > 0) {
        return yield* failed(losses.join("; "));
      }

      if (coverage === undefined) {
        return yield* failed("no frame ran its file's source");
      }

      return unrunBlocks(source, [coverage]);
    });

  /**
   * Give each use of a CSS feature past the floor that a frame of this process's Chrome applied,
   * after a take of every frame still open: each frame's applied CSS is read whenever its coverage
   * is taken, so before it leaves, whatever wrote the CSS.
   *
   * @returns The uses, as `lackedCssIn` of `@qti-pie/plate/test/browser-floor` gives them, sorted.
   */
  const stylesPastFloor = (): Effect.Effect<readonly string[], FrameWatchFailure> =>
    Effect.gen(function* pastFloor() {
      yield* Effect.promise(() => Promise.all([...watches].map((watch) => watch.take(false))));

      if (losses.length > 0) {
        return yield* new FrameWatchFailure({
          read: "the frames' styles",
          reason: losses.join("; "),
        });
      }

      return [...lackedStyles].toSorted();
    });

  return { stylesPastFloor, takeFrames, unrunModuleBlocks, watchFrames };
};
