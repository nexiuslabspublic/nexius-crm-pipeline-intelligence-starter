#!/usr/bin/env node
import { access, readFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const config = JSON.parse(await readFile(path.join(root, "starter.config.json"), "utf8"));
const required = [
  "README.md",
  "AGENTS.md",
  "LICENSE",
  "SECURITY.md",
  "starter.config.json",
  config.sampleInput,
  `.agents/skills/${config.skillName}/SKILL.md`,
  `.agents/skills/${config.skillName}/agents/openai.yaml`,
  `.agents/skills/${config.skillName}/references/output-contract.md`,
  `.agents/skills/${config.skillName}/scripts/run.mjs`,
];
for (const file of required) await access(path.join(root, file));
const skill = await readFile(path.join(root, `.agents/skills/${config.skillName}/SKILL.md`), "utf8");
if (skill.includes("TODO")) throw new Error("SKILL.md still contains TODO markers.");
if (!skill.includes(`name: ${config.skillName}`)) throw new Error("SKILL.md name does not match the configured skill.");
console.log(`Validated ${required.length} required starter files.`);
