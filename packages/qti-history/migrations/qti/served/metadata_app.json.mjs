/**
 * The loader of login metadata_app's served file metadata_app.json, the one module that imports its JSON, which TypeScript
 * reads as its declaration metadata_app.json.d.mts, so no TypeScript program parses it. Written by grizzle generate;
 * grizzle check holds it to the compile.
 */
import file from "./metadata_app.json" with { type: "json" }

export default file
