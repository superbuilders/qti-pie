/**
 * The loader of login uploader_app's served file uploader_app.json, the one module that imports its JSON, which TypeScript
 * reads as its declaration uploader_app.json.d.mts, so no TypeScript program parses it. Written by grizzle generate;
 * grizzle check holds it to the compile.
 */
import file from "./uploader_app.json" with { type: "json" }

export default file
