// Tiny loader for unit tests: transpile one dependency-free TypeScript module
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
  fs.writeFileSync(file, outputText);
  return import(pathToFileURL(file).href);
}
