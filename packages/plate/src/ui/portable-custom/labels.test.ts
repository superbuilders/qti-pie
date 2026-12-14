/**
 * The status a Portable Custom Interaction's island says when its frame fails
 * (`failedPhase` and `statusText` in `#plate/ui/portable-custom/labels.ts`), with the catalog's
 * English labels as the server fills them: a frame that refuses the page's `load` as stale asks the
 * child to reload the page, and every other failure says the activity cannot open.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { labelsOf } from "#plate/ui/item/interactions/labels.ts";
import { failedPhase, portableCustomKeys, statusText } from "#plate/ui/portable-custom/labels.ts";

/**
 * The island's labels, in English, as the server fills them from the catalog.
 */
const labels = labelsOf(portableCustomKeys, "en", {});

describe("a Portable Custom Interaction's status when its frame fails", () => {
  it("asks the child to reload the page for a stale frame, and says the activity cannot open for any other failure", () => {
    assert.strictEqual(
      statusText(failedPhase({ cause: "stale", digest: "another" }), labels),
      "This activity changed. Reload the page.",
      "a stale frame, which named another frame page",
    );
    assert.strictEqual(
      statusText(failedPhase({ cause: "stale" }), labels),
      "This activity changed. Reload the page.",
      "a stale frame, whose load named none",
    );
    assert.strictEqual(
      statusText(
        failedPhase({
          cause: "route",
          locations: [{ cause: "load", module: "a", url: "https://host.test/a.js" }],
        }),
        labels,
      ),
      "This activity can't open.",
      "a module that did not load",
    );
    assert.strictEqual(
      statusText(failedPhase({ cause: "loader", loader: "::" }), labels),
      "This activity can't open.",
      "a frame page's URL that is no URL",
    );
    assert.strictEqual(statusText("ready", labels), "", "and nothing once the PCI is ready");
  });
});
