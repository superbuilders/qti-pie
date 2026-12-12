/**
 * Plate's table of Alpha's modules, every one inside an `alpha/` folder: each script entry of the
 * exports map, by its subpath, and each `"use client"` module under `src/`, by its path there, with
 * its exports as name and value pairs, imported statically: the entries through the package's own
 * name, as a host loads them, and the client modules through `#plate/*`, as the server shell does,
 * but a client module an entry names, imported once, through its entry. `src/test/emit-modules.ts`
 * writes it, and its check holds it to the sources.
 *
 * @module
 */
import * as entry0 from "@qti-pie/plate/alpha";
import * as entry1 from "@qti-pie/plate/alpha/answer-wire";
import * as entry2 from "@qti-pie/plate/alpha/attributes";
import * as entry3 from "@qti-pie/plate/alpha/authored";
import * as entry4 from "@qti-pie/plate/alpha/body-flow";
import * as entry5 from "@qti-pie/plate/alpha/calculator";
import * as entry6 from "@qti-pie/plate/alpha/read-aloud-recorded";
import * as entry7 from "@qti-pie/plate/alpha/math-entry";
import * as entry8 from "@qti-pie/plate/alpha/math-entry/island";
import * as entry9 from "@qti-pie/plate/alpha/math-entry/statics";
import * as entry10 from "@qti-pie/plate/alpha/pci-modules";
import * as entry11 from "@qti-pie/plate/alpha/pci-pins";
import * as entry12 from "@qti-pie/plate/alpha/route";
import * as entry13 from "@qti-pie/plate/alpha/checks";
import * as entry14 from "@qti-pie/plate/alpha/mastery-gate";
import * as entry15 from "@qti-pie/plate/alpha/record-keys";
import * as entry16 from "@qti-pie/plate/alpha/test-part-modes";
import * as entry17 from "@qti-pie/plate/alpha/timeback-repairs";

/**
 * The table's script entries, each subpath with its module's exports, in the map's order.
 */
export const entries = Object.freeze([
  ["./alpha", Object.entries(entry0)],
  ["./alpha/answer-wire", Object.entries(entry1)],
  ["./alpha/attributes", Object.entries(entry2)],
  ["./alpha/authored", Object.entries(entry3)],
  ["./alpha/body-flow", Object.entries(entry4)],
  ["./alpha/calculator", Object.entries(entry5)],
  ["./alpha/read-aloud-recorded", Object.entries(entry6)],
  ["./alpha/math-entry", Object.entries(entry7)],
  ["./alpha/math-entry/island", Object.entries(entry8)],
  ["./alpha/math-entry/statics", Object.entries(entry9)],
  ["./alpha/pci-modules", Object.entries(entry10)],
  ["./alpha/pci-pins", Object.entries(entry11)],
  ["./alpha/route", Object.entries(entry12)],
  ["./alpha/checks", Object.entries(entry13)],
  ["./alpha/mastery-gate", Object.entries(entry14)],
  ["./alpha/record-keys", Object.entries(entry15)],
  ["./alpha/test-part-modes", Object.entries(entry16)],
  ["./alpha/timeback-repairs", Object.entries(entry17)],
]);

/**
 * The table's `"use client"` modules, each path under `src/` with its exports, sorted.
 */
export const clients = Object.freeze([
  ["alpha/math-entry/math-entry.tsx", Object.entries(entry8)],
]);

/**
 * Plate's `src/` folder, as a `file:` URL: the folder every client module's path in `clients` is
 * under.
 */
export const sourceRoot = new URL("../", import.meta.url).href;
