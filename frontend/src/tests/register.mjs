// Lets Node (22+) run app TypeScript directly, for tests and scripts:
//   node --import ./src/tests/register.mjs --test "tests/**/*.test.ts"
// - resolves the "@/..." alias and extensionless imports to .ts/.tsx files, like Metro does;
// - swaps native-only modules for Node shims in ./shims.
import { register } from "node:module";

register("./loader.mjs", import.meta.url);
