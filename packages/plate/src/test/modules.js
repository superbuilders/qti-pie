/**
 * Plate's table of core's modules, every one outside an `alpha/` folder but this table's own entry:
 * each script entry of the exports map, by its subpath, and each `"use client"` module under
 * `src/`, by its path there, with its exports as name and value pairs, imported statically: the
 * entries through the package's own name, as a host loads them, and the client modules through
 * `#plate/*`, as the server shell does, but a client module an entry names, imported once,
 * through its entry. `src/test/emit-modules.ts` writes it, and its check holds it to the sources.
 *
 * @module
 */
import * as entry0 from "@qti-pie/plate";
import * as entry1 from "@qti-pie/plate/browser-floor";
import * as entry2 from "@qti-pie/plate/codec";
import * as entry3 from "@qti-pie/plate/colour-vocabulary";
import * as entry4 from "@qti-pie/plate/rich-text";
import * as entry5 from "@qti-pie/plate/speech/qc";
import * as entry6 from "@qti-pie/plate/speech/said";
import * as entry7 from "@qti-pie/plate/speech/spoken";
import * as entry8 from "@qti-pie/plate/speech/voiced";
import * as entry9 from "@qti-pie/plate/speech/xml";
import * as entry10 from "@qti-pie/plate/stray-details";
import * as entry11 from "@qti-pie/plate/ui";
import * as entry12 from "@qti-pie/plate/ui/client";
import * as entry13 from "@qti-pie/plate/ui/hotspot";
import * as entry14 from "@qti-pie/plate/ui/props";
import * as entry15 from "@qti-pie/plate/ui/pci-frame";
import * as entry16 from "@qti-pie/plate/ui/responses";
import * as entry17 from "@qti-pie/plate/test/admitted";
import * as entry18 from "@qti-pie/plate/test/browser-floor";
import * as entry19 from "@qti-pie/plate/test/catalog-shown";
import * as entry20 from "@qti-pie/plate/test/coverage";
import * as entry21 from "@qti-pie/plate/test/corpus";
import * as entry22 from "@qti-pie/plate/test/records";
import * as entry23 from "@qti-pie/plate/test/refusals";
import * as entry24 from "@qti-pie/plate/words";
import * as entry25 from "@qti-pie/plate/interactions/area";
import * as client0 from "#plate/ui/associate/associate.tsx";
import * as client1 from "#plate/ui/choice/choice.tsx";
import * as client2 from "#plate/ui/end-attempt/end-attempt.tsx";
import * as client3 from "#plate/ui/extended-text/extended-text.tsx";
import * as client4 from "#plate/ui/extended-text/rich-text.tsx";
import * as client5 from "#plate/ui/gap-match/gap-match.tsx";
import * as client6 from "#plate/ui/graphic-associate/graphic-associate.tsx";
import * as client7 from "#plate/ui/graphic-gap-match/graphic-gap-match.tsx";
import * as client8 from "#plate/ui/graphic-order/graphic-order.tsx";
import * as client9 from "#plate/ui/graphic/stage.tsx";
import * as client11 from "#plate/ui/hottext/hottext.tsx";
import * as client12 from "#plate/ui/inline-choice/inline-choice.tsx";
import * as client13 from "#plate/ui/match/match.tsx";
import * as client14 from "#plate/ui/match/table.tsx";
import * as client15 from "#plate/ui/order/order.tsx";
import * as client16 from "#plate/ui/passages/passage-tabs.tsx";
import * as client17 from "#plate/ui/picks/eliminated.tsx";
import * as client18 from "#plate/ui/picks/picks-group.tsx";
import * as client19 from "#plate/ui/placement/boxes.tsx";
import * as client20 from "#plate/ui/placement/parts.tsx";
import * as client21 from "#plate/ui/player/player.tsx";
import * as client22 from "#plate/ui/portable-custom/failures.tsx";
import * as client23 from "#plate/ui/portable-custom/portable-custom.tsx";
import * as client24 from "#plate/ui/position-object/position-object.tsx";
import * as client25 from "#plate/ui/presence/beacon.ts";
import * as client26 from "#plate/ui/read-aloud/session.tsx";
import * as client28 from "#plate/ui/select-point/select-point.tsx";
import * as client29 from "#plate/ui/slider/slider.tsx";
import * as client30 from "#plate/ui/text-entry/keys.tsx";
import * as client31 from "#plate/ui/text-entry/text-entry.tsx";
import * as client32 from "#plate/ui/upload/upload.tsx";

/**
 * The table's script entries, each subpath with its module's exports, in the map's order.
 */
export const entries = Object.freeze([
  [".", Object.entries(entry0)],
  ["./browser-floor", Object.entries(entry1)],
  ["./codec", Object.entries(entry2)],
  ["./colour-vocabulary", Object.entries(entry3)],
  ["./rich-text", Object.entries(entry4)],
  ["./speech/qc", Object.entries(entry5)],
  ["./speech/said", Object.entries(entry6)],
  ["./speech/spoken", Object.entries(entry7)],
  ["./speech/voiced", Object.entries(entry8)],
  ["./speech/xml", Object.entries(entry9)],
  ["./stray-details", Object.entries(entry10)],
  ["./ui", Object.entries(entry11)],
  ["./ui/client", Object.entries(entry12)],
  ["./ui/hotspot", Object.entries(entry13)],
  ["./ui/props", Object.entries(entry14)],
  ["./ui/pci-frame", Object.entries(entry15)],
  ["./ui/responses", Object.entries(entry16)],
  ["./test/admitted", Object.entries(entry17)],
  ["./test/browser-floor", Object.entries(entry18)],
  ["./test/catalog-shown", Object.entries(entry19)],
  ["./test/coverage", Object.entries(entry20)],
  ["./test/corpus", Object.entries(entry21)],
  ["./test/records", Object.entries(entry22)],
  ["./test/refusals", Object.entries(entry23)],
  ["./words", Object.entries(entry24)],
  ["./interactions/area", Object.entries(entry25)],
]);

/**
 * The table's `"use client"` modules, each path under `src/` with its exports, sorted.
 */
export const clients = Object.freeze([
  ["ui/associate/associate.tsx", Object.entries(client0)],
  ["ui/choice/choice.tsx", Object.entries(client1)],
  ["ui/end-attempt/end-attempt.tsx", Object.entries(client2)],
  ["ui/extended-text/extended-text.tsx", Object.entries(client3)],
  ["ui/extended-text/rich-text.tsx", Object.entries(client4)],
  ["ui/gap-match/gap-match.tsx", Object.entries(client5)],
  ["ui/graphic-associate/graphic-associate.tsx", Object.entries(client6)],
  ["ui/graphic-gap-match/graphic-gap-match.tsx", Object.entries(client7)],
  ["ui/graphic-order/graphic-order.tsx", Object.entries(client8)],
  ["ui/graphic/stage.tsx", Object.entries(client9)],
  ["ui/hotspot/hotspot.tsx", Object.entries(entry13)],
  ["ui/hottext/hottext.tsx", Object.entries(client11)],
  ["ui/inline-choice/inline-choice.tsx", Object.entries(client12)],
  ["ui/match/match.tsx", Object.entries(client13)],
  ["ui/match/table.tsx", Object.entries(client14)],
  ["ui/order/order.tsx", Object.entries(client15)],
  ["ui/passages/passage-tabs.tsx", Object.entries(client16)],
  ["ui/picks/eliminated.tsx", Object.entries(client17)],
  ["ui/picks/picks-group.tsx", Object.entries(client18)],
  ["ui/placement/boxes.tsx", Object.entries(client19)],
  ["ui/placement/parts.tsx", Object.entries(client20)],
  ["ui/player/player.tsx", Object.entries(client21)],
  ["ui/portable-custom/failures.tsx", Object.entries(client22)],
  ["ui/portable-custom/portable-custom.tsx", Object.entries(client23)],
  ["ui/position-object/position-object.tsx", Object.entries(client24)],
  ["ui/presence/beacon.ts", Object.entries(client25)],
  ["ui/read-aloud/session.tsx", Object.entries(client26)],
  ["ui/responses.tsx", Object.entries(entry16)],
  ["ui/select-point/select-point.tsx", Object.entries(client28)],
  ["ui/slider/slider.tsx", Object.entries(client29)],
  ["ui/text-entry/keys.tsx", Object.entries(client30)],
  ["ui/text-entry/text-entry.tsx", Object.entries(client31)],
  ["ui/upload/upload.tsx", Object.entries(client32)],
]);

/**
 * Plate's `src/` folder, as a `file:` URL: the folder every client module's path in `clients` is
 * under.
 */
export const sourceRoot = new URL("../", import.meta.url).href;
