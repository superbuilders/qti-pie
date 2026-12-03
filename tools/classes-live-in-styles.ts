import { regex } from "arkregex";
import { Option, Predicate, Schema } from "effect";
import type { RuleTester } from "oxlint/plugins-dev";

/**
 * A rule as Oxlint's plugin API types it.
 */
type Rule = Parameters<RuleTester["run"]>[1];

/**
 * A rule written as a `create` function over its context.
 */
type CreateRule = Extract<Rule, { create: unknown }>;

/**
 * The context Oxlint hands a rule's `create`: the linted file, its options and its reports.
 */
type Context = Parameters<CreateRule["create"]>[0];

/**
 * The visitor a rule's `create` returns.
 */
type Visitor = ReturnType<CreateRule["create"]>;

/**
 * Any node of a parsed file.
 */
type AnyNode = Extract<
  Context["sourceCode"]["ast"]["body"][number],
  { type: "ExpressionStatement" }
>["parent"];

/**
 * The node of one type.
 */
type NodeOf<T extends AnyNode["type"]> = Extract<AnyNode, { type: T }>;

/**
 * The rule's options, decoded once where the rule is created, each file by its path relative to
 * qti-pie's root: the files that set a declaration on an element through the CSSOM, by the
 * element's `.style.setProperty`, the PCI frame's boot (`cssomWrites`); the files whose stand-in
 * elements take those declarations on an object literal's `style`, the boot's test
 * (`styleStandIns`); and the files that pass the author's QTI class through to the markup
 * (`passthrough`).
 */
const Options = Schema.Struct({
  cssomWrites: Schema.Array(Schema.String),
  passthrough: Schema.Array(Schema.String),
  styleStandIns: Schema.Array(Schema.String),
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
const styleMessage = [
  "plate's UI writes no style: a part's look lives in plate/src/styles/*.css, keyed on data-slot and data-* states.",
  "A declaration the PCI frame needs is set by .style.setProperty at a site the rule's cssomWrites option lists, and a stand-in element's style is taken at a site its styleStandIns option lists.",
].join(" ");

/**
 * The diagnostic for a style in markup plate's UI writes as a string.
 */
const markupStyleMessage =
  "plate's UI writes no style in its markup: no style attribute and no style element.";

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
 * Count the styles of markup written as a string, the markup a string literal's value, or a
 * template's text with each substitution a space.
 *
 * @param node A string literal or a template.
 * @returns How many of each, none for anything else.
 */
const markupStylesOf = (node: AnyNode): MarkupStyles => {
  const textOf = (): string => {
    if (node.type === "Literal") {
      return Predicate.isString(node.value) ? node.value : "";
    }

    return node.type === "TemplateLiteral"
      ? node.quasis.map((quasi) => quasi.value.cooked ?? quasi.value.raw).join(" ")
      : "";
  };
  const text = textOf();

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
 * @returns Its key's text, or `undefined` for a computed key.
 */
const keyOf = (property: NodeOf<"Property">): string | undefined => {
  if (property.computed) {
    return undefined;
  }

  if (property.key.type === "Identifier") {
    return property.key.name;
  }

  return property.key.type === "Literal" && Predicate.isString(property.key.value)
    ? property.key.value
    : undefined;
};

/**
 * Read the name a member expression reads, where it is written as a name.
 *
 * @param member A member expression.
 * @returns The property's name, or `undefined` for a computed one.
 */
const memberNameOf = (member: NodeOf<"MemberExpression">): string | undefined =>
  !member.computed && member.property.type === "Identifier" ? member.property.name : undefined;

/**
 * Tell whether a `.style` read is the object of a `.setProperty` call,
 * `element.style.setProperty(…)`.
 *
 * @param style The member expression that reads `.style`.
 * @returns Whether it is.
 */
const isSetPropertyCall = (style: NodeOf<"MemberExpression">): boolean => {
  const { parent } = style;

  return (
    parent.type === "MemberExpression" &&
    parent.object === style &&
    memberNameOf(parent) === "setProperty" &&
    parent.parent.type === "CallExpression" &&
    parent.parent.callee === parent
  );
};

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
 * markup a string or a template writes) and no stylesheet import. Its look is the separate imports
 * `plate/src/styles/base.css` and `theme.css`, which a host chooses, so a part names itself by
 * `data-slot` and its state by `data-*`, and a new look replaces the stylesheet alone. The one
 * class plate writes is the author's QTI class, passed through at the sites the `passthrough`
 * option lists; a stylesheet has no such site, and a style one: a declaration the PCI frame needs
 * on an element, which its boot sets by the element's `.style.setProperty` call (`wrapper` in
 * `packages/plate/src/ui/portable-custom/frame-boot.ts`), at the sites the `cssomWrites` option
 * lists, and the object literal's `style` of a stand-in element that takes it in its test, at the
 * sites the `styleStandIns` option lists. Any other `.style` there fails, an object literal's
 * `style` at a `cssomWrites` site too, and a style in markup fails everywhere.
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
            message: `${context.id} takes one object option, { cssomWrites: string[], passthrough: string[], styleStandIns: string[] }, the files that set a declaration by an element's .style.setProperty, the files that pass the author's class through, and the files whose stand-in elements take a declaration on an object literal's style.`,
            node,
          });
        },
      };
    }

    const listed = (paths: readonly string[]): boolean =>
      paths.some((path) => context.filename === path || context.filename.endsWith(`/${path}`));
    const passes = listed(options.value.passthrough);
    const writes = listed(options.value.cssomWrites);
    const standIns = listed(options.value.styleStandIns);

    /**
     * @param node A string or a template, whose markup may carry a style: refused.
     */
    const reportMarkup = (node: AnyNode): void => {
      const styles = markupStylesOf(node);

      if (styles.attributes > 0 || styles.elements > 0) {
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
        if (node.left.type === "MemberExpression" && memberNameOf(node.left) === "className") {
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

        if (name === "style") {
          if (!(writes && isSetPropertyCall(node))) {
            reportStyle(node);
          }
        } else if (name === "classList") {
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

        if (key === "style") {
          if (!standIns) {
            reportStyle(node);
          }
        } else if (key !== undefined && isClassName(key)) {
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
        "Disallow classes, styles and stylesheet imports in plate's UI but the author's class at its passthrough sites, the PCI frame's declarations an element's .style.setProperty call sets at its cssomWrites sites, and a stand-in element's style at its styleStandIns sites, so plate's look is its separate stylesheets.",
    },
    schema: [{ type: "object" }],
    type: "problem",
  },
} as const satisfies CreateRule;

export default classesLiveInStyles;
