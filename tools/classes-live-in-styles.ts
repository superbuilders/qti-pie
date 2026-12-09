import { regex } from "arkregex";
import { Option, Predicate, Schema } from "effect";
import { isFileAt } from "@bjornpagen/devtools/oxlint/rule";
import type {
  AnyNode,
  Context,
  CreateRule,
  NodeOf,
  Visitor,
} from "@bjornpagen/devtools/oxlint/rule";

/**
 * The rule's options, decoded once where the rule is created, each file by its path relative to
 * qti-pie's root: the files whose HTML markup pins its root's and its body's geometry in a `style`
 * element of its own (`markupPins`), the frame page's; and the files that pass the author's QTI
 * class through to the markup (`passthrough`).
 */
const Options = Schema.Struct({
  markupPins: Schema.Array(Schema.String),
  passthrough: Schema.Array(Schema.String),
});

/**
 * Decode the options Oxlint was configured with, none for options of another shape.
 */
const decodeOptions = Schema.decodeUnknownOption(Options);

/**
 * The diagnostic for a class plate writes outside the author's passthrough.
 */
const classMessage = [
  "plate's UI writes no class of its own: its look is the opt-in plate/src/styles/*.css, keyed on data-slot and data-* states.",
  "A class it writes is the author's QTI class, passed through at a site the rule's passthrough option lists.",
].join(" ");

/**
 * The diagnostic for a style plate writes.
 */
const styleMessage =
  "plate's UI writes no style: a part's look lives in plate/src/styles/*.css, keyed on data-slot and data-* states.";

/**
 * The diagnostic for a style in markup plate's UI writes as a string.
 */
const markupStyleMessage =
  "plate's UI writes no style in its markup: no style attribute anywhere, and one style element, the frame page's pins of its root and body, at the sites the rule's markupPins option lists.";

/**
 * A `style` element in markup written as a string.
 */
const styleElement = regex("<style[\\s>]", "giu");

/**
 * An element's opening tag that carries a `style` attribute, in markup written as a string.
 */
const styleAttribute = regex("<[A-Za-z][\\w-]*(?:\\s[^<>]*?)?\\sstyle\\s*=", "giu");

/**
 * The styles markup written as a string holds: its `style` elements and its `style` attributes.
 */
interface MarkupStyles {
  readonly attributes: number;
  readonly elements: number;
}

/**
 * Give the text a string literal or a template writes: a string literal's value, none for a
 * literal of another kind (a number, a regular expression); a template's text with each
 * substitution a space, each part as it is cooked, or as written where it holds an escape that
 * cooks to nothing.
 *
 * @param node A literal or a template.
 * @returns Its text.
 */
const textOf = (node: NodeOf<"Literal"> | NodeOf<"TemplateLiteral">): string => {
  switch (node.type) {
    case "Literal": {
      return Predicate.isString(node.value) ? node.value : "";
    }
    case "TemplateLiteral": {
      return node.quasis.map((quasi) => quasi.value.cooked ?? quasi.value.raw).join(" ");
    }
  }
};

/**
 * Count the styles of markup written as a string, the markup a string literal's value, or a
 * template's text with each substitution a space ({@link textOf}).
 *
 * @param node A literal or a template.
 * @returns How many of each.
 */
const markupStylesOf = (node: NodeOf<"Literal"> | NodeOf<"TemplateLiteral">): MarkupStyles => {
  const text = textOf(node);

  return {
    attributes: [...text.matchAll(styleAttribute)].length,
    elements: [...text.matchAll(styleElement)].length,
  };
};

/**
 * The diagnostic for a stylesheet plate's UI imports.
 */
const cssMessage =
  "plate's UI imports no stylesheet: a host imports @qti-pie/plate/styles/base.css and theme.css, or its own theme, itself.";

/**
 * Tell whether a name carries classes: `className`, `class`, or a component's `*ClassName` slot.
 *
 * @param name A JSX attribute's or an object key's name.
 * @returns Whether it carries classes.
 */
const isClassName = (name: string): boolean =>
  name === "className" || name === "class" || name.endsWith("ClassName");

/**
 * Read an object property's key as written, by an identifier or a string literal.
 *
 * @param property A property of an object literal.
 * @returns Its key's text, or none for a computed key or one of another literal.
 */
const keyOf = (property: NodeOf<"Property">): Option.Option<string> => {
  if (property.computed) {
    return Option.none();
  }

  if (property.key.type === "Identifier") {
    return Option.some(property.key.name);
  }

  return property.key.type === "Literal" && Predicate.isString(property.key.value)
    ? Option.some(property.key.value)
    : Option.none();
};

/**
 * Read the name a member expression reads, where it is written as a name.
 *
 * @param member A member expression.
 * @returns The property's name, or none for a computed one.
 */
const memberNameOf = (member: NodeOf<"MemberExpression">): Option.Option<string> =>
  !member.computed && member.property.type === "Identifier"
    ? Option.some(member.property.name)
    : Option.none();

/**
 * Tell whether a module specifier names a stylesheet.
 *
 * @param source A string literal or anything else a module's source is written as.
 * @returns Whether it is a `.css` specifier.
 */
const isStylesheet = (source: AnyNode | null): boolean =>
  source?.type === "Literal" && Predicate.isString(source.value) && source.value.endsWith(".css");

/**
 * Refuses a look written in plate's UI, on the files Oxlint's configuration runs it on: no class
 * (a JSX `className`, `class` or `*ClassName`, an object literal's key of those names, which a
 * spread writes as an attribute, a `.className` assignment or `.classList`), no style (a JSX
 * `style`, an object literal's `style`, a `.style` read or write, a `style` attribute or element in
 * markup a string or a template writes, but one `style` element in the whole of a `markupPins`
 * site's file, however its markup is split among strings) and no stylesheet import. Its
 * look is the separate imports `plate/src/styles/base.css` and `theme.css`, which a host chooses,
 * so a part names itself by `data-slot` and its state by `data-*`, and a new look replaces the
 * stylesheet alone. The one class plate writes is the author's QTI class, passed through at the
 * sites the `passthrough` option lists; a stylesheet has no such site, and a style one: the frame
 * page's own `style` element, which pins its root's and its body's geometry (`pins` in
 * `packages/plate/src/ui/portable-custom/frame-page.ts`), at the sites the `markupPins` option
 * lists, one per string. A `style` attribute in markup fails everywhere, and a second element
 * there too.
 */
const classesLiveInStyles = {
  /**
   * @param context Oxlint rule context for the linted file, its options and its reports.
   * @returns Visitor that refuses the file's classes, styles and stylesheet imports.
   */
  create(context: Context): Visitor {
    const options = decodeOptions(context.options[0]);

    if (Option.isNone(options)) {
      return {
        /**
         * @param node The file, which the malformed options keep from being linted.
         */
        Program(node) {
          context.report({
            message: `${context.id} takes one object option, { markupPins: string[], passthrough: string[] }, the files whose markup pins its root's and body's style, and the files that pass the author's class through.`,
            node,
          });
        },
      };
    }

    const listed = (paths: readonly string[]): boolean =>
      paths.some((path) => isFileAt(context.filename, path));
    const passes = listed(options.value.passthrough);
    const allowed = listed(options.value.markupPins) ? 1 : 0;
    /**
     * The `style` elements the file's markup has written so far, in every string and template
     * before this one: the file holds at most `allowed`, however its markup is split.
     */
    const written = { elements: 0 };

    /**
     * @param node A string or a template, whose markup may carry a style: refused but for one
     *   `style` element in the whole of a `markupPins` site's file.
     */
    const reportMarkup = (node: NodeOf<"Literal"> | NodeOf<"TemplateLiteral">): void => {
      const styles = markupStylesOf(node);

      written.elements += styles.elements;

      if (styles.attributes > 0 || (styles.elements > 0 && written.elements > allowed)) {
        context.report({ message: markupStyleMessage, node });
      }
    };

    /**
     * @param node A class plate writes.
     */
    const reportClass = (node: AnyNode): void => {
      if (!passes) {
        context.report({ message: classMessage, node });
      }
    };

    /**
     * @param node A style plate writes.
     */
    const reportStyle = (node: AnyNode): void => {
      context.report({ message: styleMessage, node });
    };

    /**
     * @param node A stylesheet plate's UI imports.
     */
    const reportStylesheet = (node: AnyNode): void => {
      context.report({ message: cssMessage, node });
    };

    return {
      /**
       * @param node An assignment, a `.className` one among them.
       */
      AssignmentExpression(node) {
        if (
          node.left.type === "MemberExpression" &&
          Option.contains(memberNameOf(node.left), "className")
        ) {
          reportClass(node);
        }
      },
      /**
       * @param node An export that may re-export a stylesheet.
       */
      ExportAllDeclaration(node) {
        if (isStylesheet(node.source)) {
          reportStylesheet(node);
        }
      },
      /**
       * @param node An export that may re-export from a stylesheet.
       */
      ExportNamedDeclaration(node) {
        if (isStylesheet(node.source)) {
          reportStylesheet(node);
        }
      },
      /**
       * @param node An import, a stylesheet's among them.
       */
      ImportDeclaration(node) {
        if (isStylesheet(node.source)) {
          reportStylesheet(node);
        }
      },
      /**
       * @param node A dynamic import, a stylesheet's among them.
       */
      ImportExpression(node) {
        if (isStylesheet(node.source)) {
          reportStylesheet(node);
        }
      },
      /**
       * @param node A JSX attribute, a class or a style among them.
       */
      JSXAttribute(node) {
        if (node.name.type !== "JSXIdentifier") {
          return;
        }

        if (node.name.name === "style") {
          reportStyle(node);
        } else if (isClassName(node.name.name)) {
          reportClass(node);
        }
      },
      /**
       * @param node A string literal, whose markup may carry a style.
       */
      Literal(node) {
        reportMarkup(node);
      },
      /**
       * @param node A member read or written: `.style`, `.classList`.
       */
      MemberExpression(node) {
        const name = memberNameOf(node);

        if (Option.contains(name, "style")) {
          reportStyle(node);
        } else if (Option.contains(name, "classList")) {
          reportClass(node);
        }
      },
      /**
       * @param node An object literal's property, which a spread writes as an attribute, or a
       *   pattern's, which only reads.
       */
      Property(node) {
        if (node.parent.type !== "ObjectExpression") {
          return;
        }

        const key = keyOf(node);

        if (Option.contains(key, "style")) {
          reportStyle(node);
        } else if (Option.exists(key, isClassName)) {
          reportClass(node);
        }
      },
      /**
       * @param node A template, whose markup may carry a style.
       */
      TemplateLiteral(node) {
        reportMarkup(node);
      },
    };
  },
  meta: {
    docs: {
      description:
        "Disallow classes, styles and stylesheet imports in plate's UI but the author's class at its passthrough sites and the frame page's own style element, its pins, at its markupPins sites, so plate's look is its separate stylesheets.",
    },
    schema: [{ type: "object" }],
    type: "problem",
  },
} as const satisfies CreateRule;

export default classesLiveInStyles;
