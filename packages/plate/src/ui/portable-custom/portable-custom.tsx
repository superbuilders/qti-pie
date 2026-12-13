"use client";

/**
 * The Portable Custom Interaction's client island (`qti-portable-custom-interaction`, Q-16): the
 * author's PCI, run in a sandboxed frame of its own (`#plate/ui/portable-custom/host.ts`) on the
 * host's frame page, its response bound to the host's `<Responses>`.
 *
 * - **What the PCI is given.** Its `dom` holds the markup the server rendered, each `template` at its
 *   end, inert. Its configuration holds the author's `data-*` properties by dataset name, the
 *   response identifier, the status `interacting`, and `boundTo`, the response's value as the host
 *   holds it when the frame is instantiated, written by the JSON binding (`#plate/pci/json.ts`), so
 *   a PCI the child comes back to can show the answer. Its template and context variables are empty
 *   objects: the payload node carries their identifiers alone. It is handed no state: a stored
 *   state is the server's to restore.
 * - **What it writes.** Each change the frame relays, the PCI's `qti-interaction-changed` or its
 *   `getResponse()` after each input event the frame sees, is read by the JSON binding against the
 *   response's declaration and held whole as the response's value through `useResponseValue`, a
 *   record as the PCI gives it. JSON that does not fit the declaration is no valid response, as the
 *   PCI contract has `getResponse()` give none for one, so the response is NULL. A value the host
 *   sets from outside, such as a refused save set back, is not sent to a running PCI: it reaches
 *   the PCI when its frame is next made.
 * - **Lazy.** The frame is made only once the island has hydrated, as no message could be trusted
 *   before, and loads lazily, when the child nears it; until the PCI is ready the island says it is
 *   loading. The shell renders the island inside a Suspense boundary of its own.
 * - **Presence.** Each `touched` the frame relays, the child's input inside it, is handed to the
 *   presence beacon's `touch` (`usePresenceTouch` in `#plate/ui/presence/beacon.ts`), since the
 *   beacon's own listeners on the page's window cannot hear inside the frame.
 * - **Teardown.** When the island's effect is cleaned up, the PCI is asked to complete, its
 *   `oncompleted()` among it, before its frame goes.
 * - **Access.** The island's root is the group `naming` names, which the server resolved: by the
 *   prompt, else by the author's `aria-labelledby` or `aria-label`, and no group when nothing names
 *   it. The frame's `title` is that name's text, else the `frame` label (WCAG 4.1.2). Mounting
 *   moves no focus; Tab moves into the frame and out of it as the browser moves it. The status is a
 *   polite live region (WCAG 4.1.3). When the frame fails while it holds the focus, the status
 *   takes the focus, so the child is not dropped onto the page (WCAG 2.4.3). What the PCI draws
 *   inside its frame is its own: plate's K–3 rules, its target sizes among them, cannot reach it.
 * - **Failure.** A frame that cannot run the PCI, or a frame page's URL that is no URL, shows the
 *   `failed` label, a frame that refuses the page's `load` as stale the `stale` label, which asks
 *   the child to reload the page, and the island tells the host's `<PciFailures>` the response, the
 *   type identifier and the failure's closed cause (`#plate/ui/portable-custom/failures.tsx`),
 *   which only the host can log.
 *
 * The parts:
 *
 * - `plate-portable-custom`, the root, with the author's `class` (`root`; its `data-*` are the PCI's
 *   properties, never the root's, decision D24), `data-loading` until the PCI is ready and
 *   `data-failed` once its frame cannot run it;
 * - `plate-prompt`, the prompt;
 * - `plate-portable-custom-stage`, which holds the frame, `plate-portable-custom-frame`, an `iframe`
 *   whose height is its `height` attribute;
 * - `plate-portable-custom-status`, the `loading`, `failed` or `stale` label, empty once the PCI is
 *   ready;
 * - `plate-portable-custom-source`, `hidden`: the markup as `plate-portable-custom-markup` and each
 *   template's content as `plate-portable-custom-template`, which the island sends the frame.
 *
 * A review or a solution renders on the server with no frame
 * (`#plate/ui/item/interactions/portable-custom.tsx`).
 *
 * @module
 * @see https://www.imsglobal.org/spec/qti/v3p0/info#Data_PortableCustomInteraction
 * @see https://www.imsglobal.org/spec/qti/v3p0/impl
 */
import { Option, Result } from "effect";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { ReactNode } from "react";
import { nullOf } from "@qti-pie/processing/value.ts";
import type { Value } from "@qti-pie/processing/value.ts";
import { pciValueOf, toPciJson } from "#plate/pci/json.ts";
import { ResponseMistyped } from "#plate/ui/defects.ts";
import type { PciBaseType, PciJsonRefused } from "#plate/pci/json.ts";
import type { Declared, RecordDeclared } from "#plate/model/values.ts";
import { flag } from "#plate/ui/attributes.ts";
import { sameResponse } from "#plate/held.ts";
import type { Authored, ClassRoot } from "#plate/ui/attributes.ts";
import type { Group } from "#plate/ui/item/interactions/group.ts";
import { usePciFailed } from "#plate/ui/portable-custom/failures.tsx";
import type { PciFailureCause } from "#plate/ui/portable-custom/failures.tsx";
import { hostFrame } from "#plate/ui/portable-custom/host.ts";
import type { FrameFacts } from "#plate/ui/portable-custom/host.ts";
import type { Labels } from "#plate/ui/item/interactions/labels.ts";
import { failedPhase, statusText } from "#plate/ui/portable-custom/labels.ts";
import type { PortableCustomPhase, portableCustomKeys } from "#plate/ui/portable-custom/labels.ts";
import type { BoundDeclaration } from "#plate/interactions/contract.ts";
import { usePresenceTouch } from "#plate/ui/presence/beacon.ts";
import { PromptPart } from "#plate/ui/prompt.tsx";
import type { Prompt } from "#plate/ui/prompt.tsx";
import { useResponseValue } from "#plate/ui/responses.tsx";
import { asciiTokens, collapsedText } from "#plate/model/whitespace.ts";

/**
 * What the server gives a Portable Custom Interaction's island, as QTI's
 * `qti-portable-custom-interaction` and the host's `pci` facts say.
 *
 * @see https://www.imsglobal.org/spec/qti/v3p0/info#Data_PortableCustomInteraction
 */
export interface PortableCustomProps extends Authored<Group, ClassRoot> {
  /**
   * Where the PCI runs: the host's frame page, the routes of its modules, and its entry module.
   */
  readonly frame: FrameFacts;
  readonly labels: Labels<typeof portableCustomKeys>;
  /**
   * The content of the `qti-interaction-markup`, server-rendered, but for its `template`s: the
   * children of the PCI's `dom`.
   */
  readonly markup: ReactNode;
  /**
   * The response the PCI writes, as its declaration types it.
   */
  readonly posted: Declared<PciBaseType> | RecordDeclared;
  /**
   * The `qti-prompt`, server-rendered under its scoped id, which `naming` then names the group by;
   * undefined when the interaction has none.
   */
  readonly prompt: Prompt | undefined;
  /**
   * The author's `data-*` attributes, each named as HTML's `dataset` names it, in document order:
   * the PCI's `properties`.
   */
  readonly properties: readonly { readonly name: string; readonly value: string }[];
  /**
   * The `response-identifier`, which the configuration names.
   */
  readonly responseIdentifier: string;
  /**
   * The content of each HTML `template` of the markup, server-rendered, in document order.
   */
  readonly templates: readonly ReactNode[];
  /**
   * `custom-interaction-type-identifier`, as written.
   */
  readonly typeIdentifier: string;
}

/**
 * The markup's part inside the source.
 */
const markupSelector = ':scope > [data-slot="plate-portable-custom-markup"]';

/**
 * A template's part inside the source.
 */
const templateSelector = ':scope > [data-slot="plate-portable-custom-template"]';

/**
 * Give the NULL value of a PCI's response, of its declaration's type.
 *
 * @param declared The response's declaration.
 * @returns NULL of the declared type.
 */
const nullOfDeclared = (declared: BoundDeclaration): Value =>
  nullOf(
    declared.cardinality === "record"
      ? { cardinality: "record" }
      : { base: declared.baseType, cardinality: declared.cardinality },
  );

/**
 * Give the text of the elements an `aria-labelledby` names, in order, as one line.
 *
 * @param document The document they stand in.
 * @param ids The ids, separated by white space.
 * @returns Their text, its white space collapsed; empty when they hold none.
 */
const textOfIds = (document: Document, ids: string): string =>
  collapsedText(
    asciiTokens(ids)
      .map((id) => document.querySelector(`#${CSS.escape(id)}`)?.textContent ?? "")
      .join(" "),
  );

/**
 * Give the value of an attribute on the nearest element that writes it, the element itself
 * included.
 *
 * @param element The element.
 * @param name The attribute.
 * @returns Its value, empty when no element above writes it.
 */
const inherited = (element: Element, name: "dir" | "lang"): string =>
  element.closest(`[${name}]`)?.getAttribute(name) ?? "";

/**
 * Render a Portable Custom Interaction for the child to answer in its frame, its response bound
 * to the item's `<Responses>`.
 *
 * The island makes its frame once: the server shell keys it by what the frame runs, so a change of
 * that mounts a new island and frame, and a render that changes nothing of it, the response's value
 * among them, keeps the running PCI.
 *
 * The templates are the author's, in document order, and never reorder.
 *
 * @param props The interaction, where it runs, its response and its labels
 *   ({@link PortableCustomProps}).
 * @returns The island: the prompt, the frame's stage, its status and the hidden source.
 */
export const PortableCustom = (props: PortableCustomProps) => {
  const {
    frame,
    labels,
    markup,
    naming,
    posted,
    prompt,
    properties,
    responseIdentifier,
    root,
    templates,
    typeIdentifier,
  } = props;
  const [responded, set] = useResponseValue(posted);
  const value = Option.getOrThrowWith(
    pciValueOf(responded),
    () => new ResponseMistyped({ response: posted.identifier }),
  );
  const failed = usePciFailed();
  const touch = usePresenceTouch();
  const [phase, setPhase] = useState<PortableCustomPhase>("loading");
  const stage = useRef<HTMLDivElement>(null);
  const source = useRef<HTMLDivElement>(null);
  const status = useRef<HTMLParagraphElement>(null);

  /**
   * Give the response's value as the PCI is bound to it, the value the response holds now.
   *
   * @returns The value's JSON.
   */
  const bound = useEffectEvent(() => toPciJson(value));

  /**
   * The value the island last set, and the value the response held when it set it: while the
   * response still holds that same value (a commit alone replaces it), the set has not committed,
   * and the frame's next change is judged against the value set, never against the render's.
   */
  const pending = useRef<{ readonly over: Value; readonly value: Value } | undefined>(undefined);

  /**
   * Hold the value the frame's change reads as, NULL for JSON that does not fit, unless it is the
   * value the response holds, or will hold once the value the island last set commits.
   *
   * @param read The value, or why the JSON does not fit.
   * @constraint A change from A to B and back to A before React commits B, judged against the
   *   render's value A, was dropped, and the response kept B: the child's PCI answer lost.
   */
  const respond = useEffectEvent((read: Result.Result<Value, PciJsonRefused>) => {
    const next = Result.getOrElse(read, (): Value => nullOfDeclared(posted));
    const unsettled = pending.current?.over === responded ? pending.current.value : undefined;

    if (!sameResponse(next, unsettled ?? value)) {
      pending.current = { over: responded, value: next };
      set(next);
    }
  });

  /**
   * Show that the frame cannot run the PCI, take the focus where the frame held it, and tell the
   * host why, by its closed cause ({@link usePciFailed}).
   *
   * @param failure Why, never shown to the child.
   * @param focused Whether the frame held the focus when it went.
   */
  const fail = useEffectEvent((failure: PciFailureCause, focused: boolean) => {
    setPhase(failedPhase(failure));

    if (focused) {
      status.current?.focus();
    }

    failed({ failure, response: responseIdentifier, typeIdentifier });
  });

  /**
   * Make the frame in the stage, from the source the server rendered and the names around it.
   *
   * @param at The stage.
   * @param held The source.
   * @returns The frame's teardown; none where the frame page's URL is no URL, and the island
   *   shows it failed.
   */
  const host = useEffectEvent((at: HTMLElement, held: HTMLElement): (() => void) | undefined => {
    const page = URL.parse(frame.loader, at.ownerDocument.baseURI);
    const labelledby = naming["aria-labelledby"];
    const text = labelledby === undefined ? "" : textOfIds(at.ownerDocument, labelledby);

    setPhase("loading");

    if (page === null) {
      fail({ cause: "loader", loader: frame.loader }, false);

      return undefined;
    }

    return hostFrame(
      at,
      page,
      {
        configuration: {
          contextVariables: {},
          properties: Object.fromEntries(properties.map((each) => [each.name, each.value])),
          responseIdentifier,
          status: "interacting",
          templateVariables: {},
        },
        facts: frame,
        placed: { dir: inherited(at, "dir"), lang: inherited(at, "lang") },
        posted,
        source: {
          markup: held.querySelector(markupSelector)?.innerHTML ?? "",
          templates: [...held.querySelectorAll(templateSelector)].map((each) => each.innerHTML),
        },
        title: text === "" ? (naming["aria-label"] ?? labels.frame) : text,
        typeIdentifier,
      },
      {
        bound: () => bound(),
        failed: (failure, focused) => {
          fail(failure, focused);
        },
        ready: () => {
          setPhase("ready");
        },
        response: (read) => {
          respond(read);
        },
        touched: () => {
          touch();
        },
      },
    );
  });

  useEffect((): (() => void) | undefined => {
    const at = stage.current;
    const held = source.current;

    return at === null || held === null ? undefined : host(at, held);
  }, []);

  return (
    <div
      {...root}
      {...naming}
      data-failed={flag(phase === "failed" || phase === "stale")}
      data-loading={flag(phase === "loading")}
      data-slot="plate-portable-custom"
    >
      <PromptPart prompt={prompt} />
      <div data-slot="plate-portable-custom-stage" ref={stage} />
      <p data-slot="plate-portable-custom-status" ref={status} role="status" tabIndex={-1}>
        {statusText(phase, labels)}
      </p>
      <div data-slot="plate-portable-custom-source" hidden ref={source}>
        <div data-slot="plate-portable-custom-markup">{markup}</div>
        {templates.map((content, index) => (
          <div data-slot="plate-portable-custom-template" key={index}>
            {content}
          </div>
        ))}
      </div>
    </div>
  );
};
