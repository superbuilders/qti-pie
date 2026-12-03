/**
 * The served workload of login check_loader, its served file check_loader.json; check_loader.d.ts types it as the configuration's
 * login of its name. Written by grizzle generate; grizzle check holds it to the compile.
 */
import * as gRuntime from "@bjornpagen/grizzle/runtime"
import file from "./check_loader.json" with { type: "json" }

export default gRuntime.servedLogin(file, "check_loader")
