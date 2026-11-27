import { existsSync } from "node:fs";
import { dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const appRoot = resolvePath(here, "../..");
const SHIMS = { "expo-crypto": resolvePath(here, "shims/expo-crypto.mjs") };
const EXTS = ["", ".ts", ".tsx", "/index.ts", "/index.tsx"];

function findFile(base) {
  for (const ext of EXTS) if (existsSync(base + ext) && !existsSync(base + ext + "/")) return base + ext;
  return null;
}

export async function resolve(specifier, context, next) {
  if (SHIMS[specifier]) return { url: pathToFileURL(SHIMS[specifier]).href, shortCircuit: true };
  let base = null;
  if (specifier.startsWith("@/")) base = resolvePath(appRoot, specifier.slice(2));
  else if ((specifier.startsWith("./") || specifier.startsWith("../")) && context.parentURL?.startsWith("file:"))
    base = resolvePath(dirname(fileURLToPath(context.parentURL)), specifier);
  const file = base && findFile(base);
  if (file) return { url: pathToFileURL(file).href, shortCircuit: true };
  return next(specifier, context);
}
