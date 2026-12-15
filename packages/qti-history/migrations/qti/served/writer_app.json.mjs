/**
 * The loader of login writer_app's served file writer_app.json, the one module that imports its JSON, which TypeScript
 * reads as its declaration writer_app.json.d.mts, so no TypeScript program parses it. Written by grizzle generate;
 * grizzle check holds it to the compile.
 */
import file from "./writer_app.json" with { type: "json" }

export default file
