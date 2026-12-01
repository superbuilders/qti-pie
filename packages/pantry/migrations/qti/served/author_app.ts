/**
 * The served workload of login author_app, its served file author_app.json, typed as the configuration's login of its
 * name: an application imports it whole. Written by grizzle generate; grizzle check holds it to the compile.
 */
import { servedLogin } from "@bjornpagen/grizzle/runtime"
import type config from "../../../grizzle.config.ts"
import file from "./author_app.json" with { type: "json" }

export default servedLogin<typeof config, "author_app">(file, "author_app")
