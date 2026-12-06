// Tiny loader for unit tests: transpile one TypeScript module with native .mjs dependencies
// with the TypeScript compiler already in devDependencies and import it.
// Keeps the repo free of a test framework — tests run on `node --test`.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..", "..");

export async function loadTs(relPath) {
  const source = fs.readFileSync(path.join(ROOT, relPath), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 },
  });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "help-unit-"));
  const file = path.join(dir, path.basename(relPath).replace(/\.ts$/, ".mjs"));
  // The temporary module keeps relative .mjs imports anchored to the real source.
  const js = outputText.replace(/(\bfrom\s*)(['"])(\.[^'"]+\.mjs)\2/g,
    (_match, prefix, _quote, specifier) => prefix + JSON.stringify(pathToFileURL(path.resolve(ROOT, path.dirname(relPath), specifier)).href));
  fs.writeFileSync(file, js);
  return import(pathToFileURL(file).href);
}
