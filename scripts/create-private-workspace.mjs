#!/usr/bin/env node
import { cp, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const source = process.cwd();
const packageJson = JSON.parse(await readFile(path.join(source, "package.json"), "utf8"));
const requested = process.argv.indexOf("--destination");
const destination = requested >= 0 && process.argv[requested + 1]
  ? path.resolve(process.argv[requested + 1])
  : path.resolve(source, "..", packageJson.name.replace(/-starter$/, "-private"));

try {
  const entries = await readdir(destination);
  if (entries.length) throw new Error(`Destination is not empty: ${destination}`);
} catch (error) {
  if (error.code !== "ENOENT") throw error;
  await mkdir(destination, { recursive: true });
}

await cp(source, destination, {
  recursive: true,
  filter: (entry) => ![".git", "output", "node_modules"].includes(path.basename(entry)),
});
await writeFile(path.join(destination, ".private-workspace"), "Created from a Nexius public starter. Keep operational data private.\n", "utf8");
console.log(`Private workspace created at ${destination}`);
