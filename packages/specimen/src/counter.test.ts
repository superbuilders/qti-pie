/**
 * The Portable Custom counter reports the state it was given back when it is ready: IMS PCI 1.0's
 * `getInstance(dom, configuration, state)` restores `state`, and `onready(instance, state)` tells
 * the host the instance and its state once it is ready. The module the counter's host facts route
 * to is run against a document of its own.
 *
 * @module
 */
import { runInNewContext } from "node:vm";
import { assert, describe, it } from "@effect/vitest";
import { Option } from "effect";
import { generate, recorder, simplestChooser } from "@bjornpagen/testing/source";
import { parseHTML } from "linkedom";
import { roster } from "#specimen/kinds/index.ts";
import { kindQuery } from "#specimen/test/kinds.ts";

describe("the Portable Custom counter", () => {
  it("tells the host the restored count when the Portable Custom counter is ready", () => {
    const written = roster["portable-custom"].write(
      generate(
        recorder(),
        roster["portable-custom"].arm(kindQuery("portable-custom", [], {})),
        simplestChooser,
      ).value.settings,
      { prompt: Option.none() },
    );
    const facts = Option.getOrElse(written.host, () => assert.fail("the counter gives host facts"));
    const address = Option.getOrElse(
      Option.flatMap(Option.fromUndefinedOr(facts.pci?.modules.get("RESPONSE")?.[0]), (module) =>
        module.kind === "fallback" ? Option.none() : Option.some(module.primary),
      ),
      () => assert.fail("the counter's module has a primary"),
    );
    const source = new TextDecoder().decode(
      Uint8Array.from(atob(address.slice(address.indexOf(",") + 1)), (unit) => unit.charCodeAt(0)),
    );
    const { document } = parseHTML("<!doctype html><html><body><div></div></body></html>");
    const factories: {
      getInstance: (dom: unknown, configuration: unknown, state: unknown) => unknown;
    }[] = [];
    const define = (_needs: readonly string[], body: (context: unknown) => void) =>
      body({ register: (factory: (typeof factories)[number]) => factories.push(factory) });
    runInNewContext(source, { define });
    const ready: unknown[] = [];
    factories[0]?.getInstance(
      document.querySelector("div"),
      {
        onready: (_instance: unknown, state: unknown) => ready.push(state),
        properties: { maxCount: "5", start: "0" },
        responseIdentifier: "RESPONSE",
      },
      { count: 3 },
    );

    assert.deepStrictEqual(ready, [{ count: 3 }]);
  });
});
