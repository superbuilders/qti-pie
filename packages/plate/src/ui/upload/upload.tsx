"use client";

/**
 * The Upload interaction's client island (`qti-upload-interaction`): the child chooses or drops a
 * file, the host stores it, and the response is the file value of its digest, its content type and
 * its name (`QtiFile` in `@qti-pie/processing/value.ts`). Plate never reads the octets: the island
 * hands the file to the host's upload capability (`FileUploads` in `#plate/ui/responses.tsx`),
 * whose server stores them and gives back their digest and media type, and only then writes the
 * response.
 *
 * - **What it checks first.** The file's name, its folders gone, must hold a name a value can keep
 *   (`fileNameOf` in `#plate/interactions/upload-files.ts`), else the island refuses it and says
 *   so; it never invents one. A file larger than the host takes (`maxBytes`), or of a type the
 *   interaction does not accept, is refused before it is sent, by UI SDK's file input, which reads
 *   `type/*` and `*` over `*` as ranges (spec reading `upload-type-ranges`). A file whose browser
 *   reports no type is sent all the same: the host's server reads its type from its octets and
 *   decides. None of these checks decides anything the server does not decide again.
 * - **One file at a time, the newest.** Choosing a file while another goes up aborts the first, and
 *   only the upload begun last writes the response: a slow or cancelled upload never overwrites a
 *   newer choice or a removal. The file held stays the response until its replacement's digest
 *   comes back; Stop leaves it held, and Remove empties the response to NULL. An upload is aborted
 *   as the island unmounts, and one begun before the host restores its state (a save restored or a
 *   fresh start) writes nothing after it, as a refusal shown before it is cleared. Each result
 *   writes through the latest render's setter.
 * - **Presence.** A system file picker and an upload give the page's window no input it hears, so the
 *   island touches the presence beacon as the child chooses, as the file goes and as it lands.
 *
 * @module
 */
import { Button } from "@ui-sdk/react/button";
import { FileInput, FileInputDropzone, FileInputTrigger } from "@ui-sdk/react/file-input";
import type { FileRejection } from "@ui-sdk/react/file-input";
import { Progress, ProgressIndicator, ProgressLabel, ProgressTrack } from "@ui-sdk/react/progress";
import { useLayoutEffect, useRef, useState } from "react";
import type { Text } from "@qti-pie/processing/value.ts";
import { fileNameOf } from "#plate/interactions/upload-files.ts";
import type { Declared } from "#plate/model/values.ts";
import { flag } from "#plate/ui/attributes.ts";
import type { Authored, Named } from "#plate/ui/attributes.ts";
import type { Labels } from "#plate/ui/item/interactions/labels.ts";
import { usePresenceTouch } from "#plate/ui/presence/beacon.ts";
import { PromptPart } from "#plate/ui/prompt.tsx";
import type { Prompt } from "#plate/ui/prompt.tsx";
import { fileSingles, useFileUploads, useResponse, useRestored } from "#plate/ui/responses.tsx";
import type { UploadFailure, UploadResult } from "#plate/ui/responses.tsx";
import type { uploadKeys } from "#plate/ui/upload/labels.ts";

/**
 * What the server gives an Upload's island, as QTI's `qti-upload-interaction` and plate's
 * presentation of it say: nothing of the response's value, which the island reads from the host's
 * `<Responses>`.
 *
 * @see https://www.imsglobal.org/spec/qti/v3p0/info#Root_UploadInteraction
 */
export interface UploadProps extends Authored<Named> {
  /**
   * The media types `type` lists, lower-cased, none for any type (§5.165.1): the file chooser
   * offers them and the island refuses a file of another.
   */
  readonly accepted: readonly string[];
  /**
   * The response the upload writes, as its declaration types it: a single `file` (§5.165).
   */
  readonly declared: Declared<"file", "single">;
  readonly labels: Labels<typeof uploadKeys>;
  /**
   * The `qti-prompt`, server-rendered under its scoped id, which `naming` then names the chooser's
   * group by; undefined when the interaction has none.
   */
  readonly prompt: Prompt | undefined;
}

/**
 * Why the island holds no new file: the host's failures but `aborted`, which leaves it as it was,
 * and `unnamed`, a file whose name no value can keep.
 */
type Refusal = Exclude<UploadFailure, "aborted"> | "unnamed";

/**
 * What the island is doing beside the file the response holds: nothing, sending a file (its name
 * and the share sent, none while unknown), or showing why the last file was refused, with the file
 * to send again where sending it again can succeed, and the count of refusals so far, which writes
 * each one's alert anew.
 */
type Phase =
  | { readonly kind: "idle" }
  | {
      readonly count: number;
      readonly kind: "refused";
      readonly refusal: Refusal;
      readonly retry: File | undefined;
    }
  | { readonly kind: "sending"; readonly name: Text; readonly share: number | null };

/**
 * Give the label that says why a file was refused.
 *
 * @param labels The island's labels.
 * @param refusal Why.
 * @returns The text.
 */
const refusalText = (labels: Labels<typeof uploadKeys>, refusal: Refusal): string => {
  switch (refusal) {
    case "failed": {
      return labels.failed;
    }
    case "tooLarge": {
      return labels.tooLarge;
    }
    case "unnamed": {
      return labels.unnamed;
    }
    case "unsupportedType": {
      return labels.unsupported;
    }
  }
};

/**
 * Give a share sent as a fraction from 0 to 1: a host's report outside it, or no number, at the
 * nearer end.
 *
 * @param fraction The host's report.
 * @returns The share.
 */
const shareOf = (fraction: number): number =>
  Number.isNaN(fraction) ? 0 : Math.min(1, Math.max(0, fraction));

/**
 * Render an Upload for the child to answer, holding its response in the item's `<Responses>`.
 *
 * The parts:
 *
 * - `plate-upload`, the root, with what the author wrote on it (`root`), `data-state` (`idle`,
 *   `sending` or `refused`) and `data-empty` while the response holds no file;
 * - `plate-prompt`, the prompt;
 * - `plate-upload-chooser`, a group named by `naming`, holding UI SDK's `file-input`, its
 *   `file-input-dropzone` (which shows `data-dragging`, `data-drag-accept` and `data-drag-reject`)
 *   with the `file-input-trigger` that opens the system's file picker and `plate-upload-drop`, the
 *   drop zone's line;
 * - `plate-upload-file`: `plate-upload-held`, a polite live region holding the held file's
 *   `plate-upload-name` and `plate-upload-type`, or `plate-upload-none`, the `empty` label; and,
 *   beside it and outside it, so its words are never read as the file's, UI SDK's `button` that
 *   removes the file;
 * - `plate-upload-sending`, while a file goes up: UI SDK's `progress` (indeterminate until the host
 *   reports a share), labelled with the file's name, and the `button` that stops it;
 * - `plate-upload-refused`, where a file was refused: `plate-upload-error`, an alert saying why,
 *   written anew for each refusal so a screen reader hears a second one of the same words, and the
 *   `button` that sends it again where sending it again can succeed.
 *
 * Remove, Stop and Send again each go from the page as they are pressed, so each hands the focus
 * to the chooser's trigger, which stays, never letting it fall to the page's body (WCAG 2.4.3).
 *
 * @param props The interaction, its response and its labels ({@link UploadProps}).
 * @returns The Upload, its file bound to the response.
 * @see https://ui-sdk.dev/docs/react/components/file-input
 */
export const Upload = (props: UploadProps) => {
  const { accepted, declared, labels, naming, prompt, root } = props;
  const [files, set] = useResponse(declared, fileSingles);
  const { begin, uploads } = useFileUploads();
  const touch = usePresenceTouch();
  const restored = useRestored();
  /**
   * The chooser's trigger, which stays while the buttons that go as they are pressed hand it the
   * focus.
   */
  const trigger = useRef<HTMLButtonElement>(null);
  const [kept, keep] = useState<{ readonly at: typeof restored; readonly phase: Phase }>({
    at: restored,
    phase: { kind: "idle" },
  });
  const phase: Phase = kept.at === restored ? kept.phase : { kind: "idle" };
  const setPhase = (next: Phase) => {
    keep({ at: restored, phase: next });
  };
  const sending = useRef<AbortController | undefined>(undefined);
  const ending = useRef<(() => void) | undefined>(undefined);
  const begunUnder = useRef<typeof restored | undefined>(undefined);
  const chosen = useRef(false);
  const refusals = useRef(0);
  const latest = useRef({ restored, set, touch });
  const [held] = files;

  useLayoutEffect(() => {
    latest.current = { restored, set, touch };
  });

  /**
   * Abort the upload under way, if any, so its result writes nothing, and count it no longer going
   * up.
   */
  const stop = () => {
    sending.current?.abort();
    sending.current = undefined;
    begunUnder.current = undefined;
    ending.current?.();
    ending.current = undefined;
  };

  useLayoutEffect(() => {
    if (begunUnder.current === undefined || begunUnder.current === restored) {
      return;
    }

    sending.current?.abort();
    sending.current = undefined;
    begunUnder.current = undefined;
    ending.current?.();
    ending.current = undefined;
  }, [restored]);

  useLayoutEffect(
    () => () => {
      sending.current?.abort();
      sending.current = undefined;
      begunUnder.current = undefined;
      ending.current?.();
      ending.current = undefined;
    },
    [],
  );

  /**
   * Hold a refusal the island makes before it sends a file, aborting any upload under way: one
   * sending the same file again cannot lift.
   *
   * @param refusal Why.
   */
  const refuse = (refusal: Refusal) => {
    stop();
    refusals.current += 1;
    setPhase({ count: refusals.current, kind: "refused", refusal, retry: undefined });
  };

  /**
   * Take the result of the upload begun with a controller: nothing where another began since or it
   * was aborted; else the response written from its digest and type, or why it failed, and only
   * then the upload counted done, so the host's gate (`onPending`) opens after the value is handed
   * to its `onChange`.
   *
   * @param controller The upload's controller.
   * @param begun The state the host had last restored when the upload began: a result after
   *   another restore writes nothing.
   * @param file The file sent.
   * @param name The name its value holds.
   * @param result What the host gave.
   */
  const landed = (
    controller: AbortController,
    begun: typeof restored,
    file: File,
    name: Text,
    result: UploadResult,
  ) => {
    if (sending.current !== controller || controller.signal.aborted) {
      return;
    }

    if (latest.current.restored !== begun) {
      stop();

      return;
    }

    const end = ending.current;

    sending.current = undefined;
    begunUnder.current = undefined;
    ending.current = undefined;
    latest.current.touch();

    if (result.ok) {
      latest.current.set([{ contentType: result.contentType, digest: result.digest, name }]);
      setPhase({ kind: "idle" });
    } else if (result.failure === "aborted") {
      setPhase({ kind: "idle" });
    } else {
      refusals.current += 1;
      setPhase({
        count: refusals.current,
        kind: "refused",
        refusal: result.failure,
        retry: result.failure === "failed" ? file : undefined,
      });
    }

    end?.();
  };

  /**
   * Send a file the child chose: refused where its name keeps nothing or it is too large, else
   * handed to the host's upload, counted going up before any upload under way is aborted, so the
   * host's count (`onPending`) never passes through 0 as one file replaces another.
   *
   * @param file The file.
   */
  const send = (file: File) => {
    touch();

    const name = fileNameOf(file.name);

    if (name === undefined) {
      refuse("unnamed");

      return;
    }

    if (file.size > uploads.maxBytes) {
      refuse("tooLarge");

      return;
    }

    const end = begin();
    const controller = new AbortController();

    stop();
    sending.current = controller;
    begunUnder.current = restored;
    ending.current = end;
    setPhase({ kind: "sending", name, share: null });

    const upload = new Promise<UploadResult>((resolve) => {
      resolve(
        uploads.upload({
          file,
          onProgress: (fraction) => {
            if (
              sending.current === controller &&
              !controller.signal.aborted &&
              latest.current.restored === restored
            ) {
              latest.current.touch();
              setPhase({ kind: "sending", name, share: shareOf(fraction) });
            }
          },
          responseIdentifier: declared.identifier,
          signal: controller.signal,
        }),
      );
    }).catch((): UploadResult => ({ failure: "failed", ok: false }));

    void upload.then((result) => {
      landed(controller, restored, file, name, result);
    });
  };

  /**
   * Take a file UI SDK's checks refused, where the same choice accepted none ({@link chosen}): one
   * too large, or of a type the interaction does not accept, is refused; one refused only for its
   * type where its browser reports none is sent, for the host's server to read its type. A file
   * refused only as one too many, the second of a drop, is let go: the first is the choice. Of a
   * drop of several, the one UI SDK accepts, whose type the browser knows and the item takes, wins
   * over one of no known type before it.
   *
   * @param rejected The files refused.
   */
  const onReject = (rejected: readonly FileRejection[]) => {
    if (chosen.current) {
      return;
    }

    touch();

    const first = rejected.find(({ reasons }) =>
      reasons.some((reason) => reason === "file-type" || reason === "file-too-large"),
    );

    if (first === undefined) {
      return;
    }

    if (first.reasons.includes("file-too-large")) {
      refuse("tooLarge");
    } else if (first.file.type === "") {
      send(first.file);
    } else {
      refuse("unsupportedType");
    }
  };

  return (
    <div
      {...root}
      data-empty={flag(held === undefined)}
      data-state={phase.kind}
      data-slot="plate-upload"
    >
      <PromptPart prompt={prompt} />
      <div {...naming} data-slot="plate-upload-chooser" role="group">
        <FileInput
          {...(accepted.length > 0 ? { accept: accepted } : {})}
          announcement={() => null}
          maxSize={uploads.maxBytes}
          value={[]}
          onReject={onReject}
          onValueChange={(value) => {
            const [file] = value;

            if (file === undefined) {
              return;
            }

            chosen.current = true;
            queueMicrotask(() => {
              chosen.current = false;
            });
            send(file);
          }}
        >
          <FileInputDropzone>
            <FileInputTrigger ref={trigger} onClick={touch}>
              {held === undefined ? labels.choose : labels.replace}
            </FileInputTrigger>
            <p data-slot="plate-upload-drop">{labels.drop}</p>
          </FileInputDropzone>
        </FileInput>
      </div>
      <div data-slot="plate-upload-file">
        <span aria-live="polite" data-slot="plate-upload-held">
          {held === undefined ? (
            <span data-slot="plate-upload-none">{labels.empty}</span>
          ) : (
            <>
              <span data-slot="plate-upload-name">{held.name}</span>
              <span data-slot="plate-upload-type">
                {labels.type}: {held.contentType}
              </span>
            </>
          )}
        </span>
        {held === undefined ? null : (
          <Button
            onClick={() => {
              set([]);
              stop();
              setPhase({ kind: "idle" });
              trigger.current?.focus();
            }}
          >
            {labels.remove}
          </Button>
        )}
      </div>
      {phase.kind === "sending" ? (
        <div data-slot="plate-upload-sending">
          <Progress max={1} value={phase.share}>
            <ProgressLabel>
              {labels.sending}: {phase.name}
            </ProgressLabel>
            <ProgressTrack>
              <ProgressIndicator />
            </ProgressTrack>
          </Progress>
          <Button
            onClick={() => {
              stop();
              setPhase({ kind: "idle" });
              trigger.current?.focus();
            }}
          >
            {labels.cancel}
          </Button>
        </div>
      ) : null}
      {phase.kind === "refused" ? (
        <div data-slot="plate-upload-refused">
          <p key={phase.count} data-slot="plate-upload-error" role="alert">
            {refusalText(labels, phase.refusal)}
          </p>
          {phase.retry === undefined ? null : (
            <Button
              onClick={() => {
                if (phase.retry !== undefined) {
                  send(phase.retry);
                  trigger.current?.focus();
                }
              }}
            >
              {labels.retry}
            </Button>
          )}
        </div>
      ) : null}
    </div>
  );
};
