/**
 * An item as a host shows it: wrapped in plate's `<Responses>`, which holds the state the item's
 * islands answer from and hands each change to the host, and, in a scene, under an `<Activity>` the
 * host may hide. The one place specimen's harnesses and suites wrap an item so, written in JSX,
 * where a child is the element's own child and never a prop.
 *
 * @module
 */
import { Function } from "effect";
import { Activity } from "react";
import type { ComponentProps, ReactNode } from "react";
import { Responses } from "@qti-pie/plate/ui/client";
import type { Held } from "@qti-pie/plate/ui/client";
import { specimenUploads } from "#specimen/ui/uploads.ts";

/**
 * An item wrapped in plate's `<Responses>`, holding `value`, handing each change to `onChange`,
 * and storing an Upload's file through specimen's capability ({@link specimenUploads}).
 *
 * @param item The item, with its islands.
 * @param value The state it holds.
 * @param onChange What a change is handed to, as `<Responses>` calls it.
 * @returns The item, answering.
 */
export const answering = (
  item: ReactNode,
  value: Held,
  onChange: ComponentProps<typeof Responses>["onChange"],
) => (
  <Responses onChange={onChange} uploads={specimenUploads} value={value}>
    {item}
  </Responses>
);

/**
 * An item wrapped in plate's `<Responses>` as a server render shows it: holding `value`, with an
 * `onChange` it never calls, since a server render runs no event handler.
 *
 * @param item The item, with its islands.
 * @param value The state it holds.
 * @returns The item, answering.
 */
export const answeringServed = (item: ReactNode, value: Held) =>
  answering(item, value, Function.constVoid);

/**
 * An item of a scene under an `<Activity>` the host may hide.
 *
 * @param hidden Whether the host hides it.
 * @param item The item.
 * @returns The item, shown or hidden.
 */
export const hideable = (hidden: boolean, item: ReactNode) => (
  <Activity mode={hidden ? "hidden" : "visible"}>{item}</Activity>
);
