"use client";

/**
 * Where a Portable Custom Interaction's failure goes: the host's, through `<PciFailures>`. The
 * island shows the child it failed (`plate-portable-custom-status`) and hands the host the failure
 * by its closed cause, which only the host can log or count: the frame is sandboxed, the island
 * runs in the child's browser, and plate has no log of its own. {@link pciFailureText} writes a
 * cause as one English sentence for a log. Outside a `<PciFailures>`, a failure reaches the
 * child's status alone.
 *
 * @module
 */
import { Function } from "effect";
import { createContext, use } from "react";
import type { ReactNode } from "react";
import type { FrameFailure, LocationFailure, RouteFailure } from "#plate/pci/frame-protocol.ts";

/**
 * Why a Portable Custom Interaction cannot run, by a closed cause: the frame's
 * (`FrameFailure` in `#plate/pci/frame-protocol.ts`), or the island's own: `no-factory`, no factory
 * the PCI's modules registered serves its type identifier, by the registered ones, and none is the
 * only one (`factoryFor` in `#plate/pci/type-identifier.ts`); `loader`, the frame page's URL the
 * host gave is no URL; `unparsed-route`, a route the host gave locations of, none a URL
 * ({@link UnparsedRoute}).
 */
export type PciFailureCause =
  | FrameFailure
  | { readonly cause: "loader"; readonly loader: string }
  | {
      readonly cause: "no-factory";
      readonly registered: readonly string[];
      readonly typeIdentifier: string;
    }
  | UnparsedRoute;

/**
 * A route the host gave locations of, none of which is a URL: its module, and its locations as the
 * host wrote them, its primary's before its fallback's, at least one.
 */
export interface UnparsedRoute {
  readonly cause: "unparsed-route";
  readonly locations: readonly string[];
  readonly module: string;
}

/**
 * A Portable Custom Interaction its frame could not run: the response it binds, its
 * `custom-interaction-type-identifier` as written, and why, by its closed cause, never shown to
 * the child.
 */
export interface PciFailure {
  readonly failure: PciFailureCause;
  readonly response: string;
  readonly typeIdentifier: string;
}

/**
 * Write how one location of a module failed as one English sentence.
 *
 * @param failure The location's failure.
 * @returns The sentence.
 */
const locationText = (failure: LocationFailure): string => {
  switch (failure.cause) {
    case "load": {
      return `The module script at ${failure.url} did not load: the request failed, or its server sent no Access-Control-Allow-Origin.`;
    }
    case "masked": {
      return `The module script at ${failure.url} threw an error the browser masked, so its message, file and line are unknown.`;
    }
    case "threw": {
      return `The module "${failure.module}" threw as it loaded, at ${failure.url}:${String(failure.line)}:${String(failure.column)}: ${failure.message}`;
    }
    case "timeout": {
      return `The module script at ${failure.url} did not load within ${String(failure.waitSeconds)} seconds.`;
    }
    case "undefined-module": {
      return `The module script at ${failure.url} defined no module "${failure.module}".`;
    }
  }
};

/**
 * Write how a route failed as English: how each location it tried failed, in order, so why its
 * primary was left comes before how its fallback failed.
 *
 * @param failure The route's failure.
 * @returns The text.
 */
const routeText = (failure: RouteFailure): string =>
  failure.locations.map((location) => locationText(location)).join(" ");

/**
 * Write a stale frame page's failure as one English sentence: the island was built with another
 * frame page, of the digest it sent, or before the frame page it opened, where it sent none.
 *
 * @param digest The digest of the frame page the island was built with, none where it sent none.
 * @returns The sentence.
 */
const staleText = (digest: string | undefined): string =>
  digest === undefined
    ? "The page's island sent its frame no digest of the frame page it was built with, so it was built before the frame page it opened: reload the page."
    : `The page's island was built with the frame page of digest ${digest}, and the host serves another: reload the page.`;

/**
 * Write a Portable Custom Interaction's failure as one English sentence for a host's log: what
 * failed, naming the module, the script or the type identifier, and, for a route whose fallback
 * failed after its primary, why the primary was left first.
 *
 * @param failure The failure, by its closed cause.
 * @returns The sentence, never shown to the child.
 */
export const pciFailureText = (failure: PciFailureCause): string => {
  switch (failure.cause) {
    case "anonymous-define": {
      return "An anonymous define() ran outside every module script the frame loaded, in a later task or in a script the PCI added itself, so it names no module and was refused. Define a module while its own script runs, and list each script that defines one anonymously among the PCI's modules.";
    }
    case "dependency": {
      return `The module "${failure.from}" depends on "${failure.module}", which no route defines.`;
    }
    case "loader": {
      return `The frame page's URL "${failure.loader}" is no URL.`;
    }
    case "masked": {
      return "A script in the frame threw an error the browser masked, a script the PCI added without CORS, so its message, file and line are unknown.";
    }
    case "no-factory": {
      return failure.registered.length === 0
        ? "The interaction's modules registered no factory."
        : `No registered factory serves the type identifier "${failure.typeIdentifier}", and ${String(failure.registered.length)} registered, so none is the only one.`;
    }
    case "no-instance": {
      return `The factory of the type identifier "${failure.typeIdentifier}" gave no interaction.`;
    }
    case "pins": {
      return "The frame page's content-security policy refused the boot's own stylesheet, the pins of the root's geometry, so no height the frame posts could be trusted: its style-src must allow 'unsafe-inline', with no nonce or hash in style-src (which would make it ignored), as PCIs' own inline styles need.";
    }
    case "rejected": {
      return failure.message === undefined
        ? "A promise in the frame was rejected."
        : `A promise in the frame was rejected: ${failure.message}`;
    }
    case "stale": {
      return staleText(failure.digest);
    }
    case "route": {
      return routeText(failure);
    }
    case "threw": {
      return `A script in the frame threw at ${failure.url}:${String(failure.line)}:${String(failure.column)}: ${failure.message}`;
    }
    case "undefined-entry": {
      return `The entry module "${failure.module}" was not defined by any route.`;
    }
    case "unparsed-route": {
      return `The module "${failure.module}" has no location that is a URL: ${failure.locations.map((location) => JSON.stringify(location)).join(", ")}.`;
    }
    case "unpinned": {
      return `The frame page's ${failure.element} element does not take the boot's pin of ${failure.property}: a declaration outranks it, so no height the frame posts could be trusted. No declaration may outrank a pinned property.`;
    }
  }
};

/**
 * What the host is told of each failure, once per failure, as it happens.
 */
type OnPciFailed = (failure: PciFailure) => void;

/**
 * The host's listener the islands inside a `<PciFailures>` tell; outside one, a listener that
 * hears nothing.
 */
const PciFailuresContext = createContext<OnPciFailed>(Function.constVoid);

/**
 * Tell the host of every Portable Custom Interaction inside it that fails.
 *
 * @param props.onFailed Called with each failure as its island meets it ({@link PciFailure}).
 * @param props.children The item, with its islands.
 * @returns The children, under the listener.
 */
export const PciFailures = ({
  onFailed,
  children,
}: Readonly<{ onFailed: OnPciFailed; children: ReactNode }>) => (
  <PciFailuresContext value={onFailed}>{children}</PciFailuresContext>
);

/**
 * Read the host's listener for the island's failures.
 *
 * @returns The listener of the nearest `<PciFailures>`, or one that hears nothing.
 */
export const usePciFailed = (): OnPciFailed => use(PciFailuresContext);
