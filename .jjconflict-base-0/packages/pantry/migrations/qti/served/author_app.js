/**
 * The served workload of login author_app, its served file author_app.json; author_app.d.ts types it as the configuration's
 * login of its name. Written by grizzle generate; grizzle check holds it to the compile.
 */
import * as gRuntime from "@bjornpagen/grizzle/runtime"
import file from "./author_app.json" with { type: "json" }

export default gRuntime.servedLogin(file, "author_app")
