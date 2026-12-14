/**
 * Plate's Portable Custom Interaction island (`PortableCustom` in
 * `#plate/ui/portable-custom/portable-custom.tsx`) rendered by React into a document of linkedom's,
 * under a `<Responses>` and the presence beacon's `<PresenceTouches>`, its frame answered by the
 * test as the frame boot answers: what the child sees and what reaches the beacon when the frame
 * relays the child's input, and when it refuses the island's `load` as stale.
 *
 * The oracle is the island's contract as `#plate/ui/portable-custom/portable-custom.tsx` and
 * `#plate/ui/presence/beacon.ts` state it, written by hand: a `touched` is handed to the beacon's
 * `touch`; a stale frame shows the `stale` label, asking the child to reload the page, and flags
 * the root `data-failed`.
 *
 * @module
 */
import { parseHTML } from "linkedom";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, assert, describe, it, vi } from "vitest";
import type { FrameToPage } from "#plate/pci/frame-protocol.ts";
import { framePage } from "#plate/ui/portable-custom/frame-page.ts";
import { heldOf } from "#plate/held.ts";
import { nullOf } from "@qti-pie/processing/value.ts";
import { portableCustomKeys } from "#plate/ui/portable-custom/labels.ts";
import { PortableCustom } from "#plate/ui/portable-custom/portable-custom.tsx";
import { PresenceTouches } from "#plate/ui/presence/beacon.ts";
import { Responses } from "#plate/ui/responses.tsx";
import { Effect, Option } from "effect";
import { Digest } from "effect/crypto";
import { classRootOf, labelsOf } from "#plate/ui/item/interactions/labels.ts";

/**
 * The digest of the frame page this build writes, as `framePage` computes it, which the host
 * hands the island.
 */
const { digest: frameDigest } = await Effect.runPromise(
  framePage.pipe(Effect.provide(Digest.layerWebCrypto)),
);

/**
 * The island as the test holds it: its root element, the frame's `contentWindow` the test stands
 * in for, a way to post the island a message from the frame, and how many times the beacon's
 * `touch` was called.
 */
interface Island {
  readonly from: (message: FrameToPage) => void;
  readonly root: HTMLElement;
  readonly touches: () => number;
}

/**
 * Render the island into a fresh document, and stand in for its frame's window once React has made
 * the frame.
 *
 * @returns The island.
 */
const rendered = (): Island => {
  const { document, window } = parseHTML("<!doctype html><html><body><main></main></body></html>");

  Object.defineProperty(document, "baseURI", { value: "https://host.test/item" });
  vi.stubGlobal("window", window);
  vi.stubGlobal("document", document);
  vi.stubGlobal("devicePixelRatio", 1);
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);

  const main = document.querySelector("main");
  let touched = 0;

  assert.isNotNull(main);

  const root = createRoot(main);

  act(() => {
    root.render(
      <PresenceTouches
        touch={() => {
          touched += 1;
        }}
      >
        <Responses
          onChange={() => {}}
          uploads={{
            maxBytes: 0,
            onPending: () => {},
            upload: async () => ({ failure: "failed", ok: false }),
          }}
          value={heldOf({ RESPONSE: nullOf({ base: "integer", cardinality: "single" }) })}
        >
          <PortableCustom
            frame={{
              digest: frameDigest,
              loader: "https://host.test/frame",
              routes: [{ id: "a", kind: "primary", primary: "https://host.test/a.js" }],
            }}
            labels={labelsOf(portableCustomKeys, "en", {})}
            markup={null}
            naming={{}}
            posted={{ baseType: "integer", cardinality: "single", identifier: "RESPONSE" }}
            prompt={undefined}
            properties={[]}
            responseIdentifier="RESPONSE"
            root={classRootOf({ className: Option.none() })}
            templates={[]}
            typeIdentifier="urn:qti-pie:test:island"
          />
        </Responses>
      </PresenceTouches>,
    );
  });

  const frame = main.querySelector("iframe");

  assert.isNotNull(frame, "the island made its frame");

  const contentWindow = { postMessage: () => {} };

  Object.defineProperty(frame, "contentWindow", { value: contentWindow });

  const nonce = decodeURIComponent(new URL(frame.getAttribute("src") ?? "").hash.slice(1));

  return {
    from: (message) => {
      act(() => {
        window.dispatchEvent(
          Object.assign(new window.Event("message"), {
            data: { ...message, nonce },
            source: contentWindow,
          }),
        );
      });
    },
    root: main.querySelector<HTMLElement>('[data-slot="plate-portable-custom"]') ?? main,
    touches: () => touched,
  };
};

describe("plate's PCI island, rendered", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("hands each touched its frame relays to the beacon's touch through PresenceTouches", () => {
    const island = rendered();

    island.from({ kind: "booted", nonce: "" });
    island.from({ kind: "touched", nonce: "" });
    island.from({ kind: "touched", nonce: "" });
    assert.strictEqual(island.touches(), 2, "each touched reached the beacon");
  });

  it("shows the stale label and flags the root failed when the frame refuses its load as stale", () => {
    const island = rendered();

    island.from({ kind: "booted", nonce: "" });
    island.from({
      failure: { cause: "stale", digest: "another" },
      kind: "failed",
      nonce: "",
    });
    assert.strictEqual(
      island.root.querySelector('[data-slot="plate-portable-custom-status"]')?.textContent,
      "This activity changed. Reload the page.",
      "the status asks the child to reload the page",
    );
    assert.isTrue(Object.hasOwn(island.root.dataset, "failed"), "the root is flagged failed");
  });
});
