/**
 * The loader of login author_app's served file author_app.json, the one module that imports its JSON, which TypeScript
 * reads as its declaration author_app.json.d.mts, so no TypeScript program parses it. Written by grizzle generate;
 * grizzle check holds it to the compile.
 */
import file from "./author_app.json" with { type: "json" }

export default file
