/**
 * An item ref's `href` of the scheme `qti-package:`, read as the name of another package's item
 * (spec reading `package-item-ref`). Every other href of a package resolves by the one resolver of
 * `@qti-pie/crust/href.ts`, and a PCI's module locations by `@qti-pie/crust/pci.ts`.
 *
 * @module
 */
import type * as gSchema from "@bjornpagen/grizzle/schema";
import { regex } from "arkregex";
import { Option, Result } from "effect";
import { hrefPathOf, packageRoot, resolveIn, segmentNameOf } from "@qti-pie/crust/href.ts";
import type { Limit } from "@qti-pie/crust/href.ts";
import { nameOfHex } from "#qti/qti/limits.ts";

/**
 * The scheme of an item ref's `href` that names an item of another package (spec reading
 * `package-item-ref`), its ASCII letters in either case: "schemes are case-insensitive" (RFC 3986,
 * §3.1), and a scheme is ASCII alone, so no Unicode case folding reads one (the Kelvin sign is no
 * `k`). It is `packageHrefPattern` of `#qti/qti/package.ts`, which the database reads a
 * `Reference`'s target by.
 */
const packageScheme = regex("^[Qq][Tt][Ii]-[Pp][Aa][Cc][Kk][Aa][Gg][Ee]:", "u");

/**
 * What an item ref's `href` of the scheme `qti-package:` names (spec reading `package-item-ref`):
 * an item document of another package, by that package's name and the document's path there, its
 * `PackageItemRef` (`#qti/qti/package.ts`); or nothing this representation reads, under a
 * {@link Limit}, refused under "Href form".
 */
export type PackageItemResolution =
  | { readonly itemPackage: gSchema.Sha256; readonly itemPath: string; readonly scope: "package" }
  | { readonly limit: Limit; readonly scope: "unresolved" };

/**
 * Read an item ref's `href` as the name of another package's item (spec reading
 * `package-item-ref`), where it has the scheme `qti-package:`: its path piece ({@link hrefPathOf})
 * after the scheme is the package's name as one segment, its 64 lowercase hex digits (`nameHexOf`
 * of `#qti/qti/limits.ts`), percent-encoded as any segment is (RFC 3986, §2.1), then a `/`, then
 * the item document's path from that package's root, resolved from the package's root as a PCI's
 * configuration is (`configurationFileOf` of `@qti-pie/crust/pci.ts`): its dot segments removed and
 * each segment decoded. Its query and fragment name nothing, as any item ref's do.
 *
 * A name that meets a {@link Limit} as written or decoded is unresolved under it; one that decodes
 * to no package name's hex ({@link nameOfHex}), or a path that is empty, starts with `/`, has a
 * scheme, climbs above the package's root or resolves to the root itself (`.`), names no item of a
 * package, under `package`.
 *
 * @param value - The text the href resolves from ({@link hrefTextOf}).
 * @returns What it names, none where it is of no scheme or another one.
 */
export const packageItemRefOf = (value: string): Option.Option<PackageItemResolution> => {
  const scheme = packageScheme.exec(value);
  if (scheme === null) {
    return Option.none();
  }

  const rest = hrefPathOf(value).slice(scheme[0].length);
  const slash = rest.indexOf("/");
  if (slash === -1) {
    return Option.some({ limit: "package", scope: "unresolved" });
  }

  const name = segmentNameOf(rest.slice(0, slash));
  if (Result.isFailure(name)) {
    return Option.some({ limit: name.failure, scope: "unresolved" });
  }

  const itemPackage = nameOfHex(name.success);
  if (Option.isNone(itemPackage)) {
    return Option.some({ limit: "package", scope: "unresolved" });
  }

  const item = resolveIn(rest.slice(slash + 1), packageRoot);
  switch (item.scope) {
    case "entry": {
      return Option.some(
        item.path === ""
          ? { limit: "package", scope: "unresolved" }
          : { itemPackage: itemPackage.value, itemPath: item.path, scope: "package" },
      );
    }
    case "unresolved": {
      return Option.some(item);
    }
    case "document":
    case "external": {
      return Option.some({ limit: "package", scope: "unresolved" });
    }
  }
};
