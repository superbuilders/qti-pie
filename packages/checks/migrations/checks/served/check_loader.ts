/**
 * The served workload of login check_loader, its served file check_loader.json, typed as the configuration's login of its
 * name: an application imports it whole. Written by grizzle generate; grizzle check holds it to the compile.
 */
import { servedLogin } from "@bjornpagen/grizzle/runtime"
import type config from "../../../grizzle.config.ts"
import file from "./check_loader.json" with { type: "json" }

export default servedLogin<typeof config, "check_loader">(file, "check_loader")
