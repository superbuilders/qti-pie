/**
 * The type of login check_reader's served module, check_reader.js: the configuration's login of its name. Written by grizzle
 * generate; grizzle check holds it to the compile.
 */
import type * as gRuntime from "@bjornpagen/grizzle/runtime"
import type config from "../../../grizzle.config.ts"

declare const login: gRuntime.ServedLogin<gRuntime.LoginNamed<typeof config, "check_reader">>
export default login
