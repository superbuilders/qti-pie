/**
 * MathLive's static math elements taken first and silent, a page's module: it names the DOM's
 * custom element registry and `HTMLElement`. The page's MathLive module runs it before MathLive's
 * own loads (`#plate/alpha/math-entry/silent-static.ts`), and a page that counts what MathLive says
 * runs it itself (specimen's `#specimen/alpha/math-entry-heard.ts`, through
 * `@qti-pie/plate/alpha/math-entry/statics`). The field's data module
 * (`#plate/alpha/math-entry/field.ts`), which a Node process loads for its class and keyboards,
 * names no DOM global, and plate's Node program (`tsconfig.node.json`) holds it to that.
 *
 * @module
 */

/**
 * Define MathLive's static math elements' names, `math-span` and `math-div`, as elements with no
 * behaviour, where none is defined by them yet, before MathLive loads. MathLive's browser build
 * defines both as its module evaluates (`registerStaticElements`, which defines each only where
 * `customElements.get` finds none), and each speaks its `aria-label` through the browser's speech
 * synthesis when it has a `tabindex` and takes Space or Enter (`MathStaticElement`'s keydown
 * handler: `speechSynthesis.speak(new SpeechSynthesisUtterance(description))`). Every sound a
 * candidate hears is a recording baked into the content (Bjorn's ruling of 2026-12-09: "No
 * just-in-time or real-time voiceover anywhere"), so these names are taken first, and MathLive's
 * registration skips them: no element of the page reaches that handler. Plate draws neither
 * element, but a host's own markup on the same page could. It touches nothing of MathLive's, so it
 * holds whatever MathLive's version; a release that registers a static element of another name is
 * caught by specimen's ME7 (`#specimen/alpha/math-entry.ts`), which presses every element MathLive
 * registers.
 *
 * @param registry The page's custom element registry.
 */
export const silenceStatics = (registry: CustomElementRegistry): void => {
  for (const name of ["math-span", "math-div"]) {
    if (registry.get(name) === undefined) {
      registry.define(name, class extends HTMLElement {});
    }
  }
};
