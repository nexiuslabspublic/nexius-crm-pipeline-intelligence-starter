#!/usr/bin/env node
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const skillDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = path.resolve(skillDir, "..", "..", "..");
const config = JSON.parse(await readFile(path.join(repoRoot, "starter.config.json"), "utf8"));

function parseCsv(text) {
  const rows = [];
  let row = [];
  let value = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    const next = text[index + 1];
    if (character === '"' && quoted && next === '"') {
      value += '"';
      index += 1;
    } else if (character === '"') {
      quoted = !quoted;
    } else if (character === "," && !quoted) {
      row.push(value);
      value = "";
    } else if ((character === "\n" || character === "\r") && !quoted) {
      if (character === "\r" && next === "\n") index += 1;
      row.push(value);
      if (row.some((cell) => cell.trim() !== "")) rows.push(row);
      row = [];
      value = "";
    } else {
      value += character;
    }
  }
  if (value || row.length) {
    row.push(value);
    rows.push(row);
  }
  const [headers, ...data] = rows;
  return data.map((cells) => Object.fromEntries(headers.map((header, index) => [header.trim(), (cells[index] ?? "").trim()])));
}

function bool(value) {
  return ["true", "yes", "1", "y"].includes(String(value).trim().toLowerCase());
}

function matches(row, rule) {
  const value = row[rule.field] ?? "";
  const numeric = Number(value);
  switch (rule.operator) {
    case "equals": return String(value).toLowerCase() === String(rule.value).toLowerCase();
    case "notEquals": return String(value).toLowerCase() !== String(rule.value).toLowerCase();
    case "includes": return String(value).toLowerCase().includes(String(rule.value).toLowerCase());
    case "empty": return String(value).trim() === "";
    case "notEmpty": return String(value).trim() !== "";
    case "true": return bool(value);
    case "false": return !bool(value);
    case "gt": return Number.isFinite(numeric) && numeric > Number(rule.value);
    case "gte": return Number.isFinite(numeric) && numeric >= Number(rule.value);
    case "lt": return Number.isFinite(numeric) && numeric < Number(rule.value);
    case "lte": return Number.isFinite(numeric) && numeric <= Number(rule.value);
    case "differenceGt": {
      const other = Number(row[rule.otherField]);
      const tolerance = rule.toleranceField ? Number(row[rule.toleranceField]) : Number(rule.value ?? 0);
      return Number.isFinite(numeric) && Number.isFinite(other) && Math.abs(numeric - other) > tolerance;
    }
    case "differenceLte": {
      const other = Number(row[rule.otherField]);
      const tolerance = rule.toleranceField ? Number(row[rule.toleranceField]) : Number(rule.value ?? 0);
      return Number.isFinite(numeric) && Number.isFinite(other) && Math.abs(numeric - other) <= tolerance;
    }
    default: throw new Error(`Unsupported operator: ${rule.operator}`);
  }
}

const inputPath = path.join(repoRoot, config.sampleInput);
const records = parseCsv(await readFile(inputPath, "utf8"));
if (!records.length) throw new Error("The sample input contains no records.");

const assessed = records.map((record) => {
  const score = config.scoreRules.reduce((total, rule) => total + (matches(record, rule) ? rule.points : 0), 0);
  const flags = config.reviewRules.filter((rule) => matches(record, rule)).map((rule) => rule.message);
  const band = config.bands.find((candidate) => score >= candidate.minimum)?.label ?? config.bands.at(-1).label;
  return { record, score, band, flags };
}).sort((left, right) => right.score - left.score || String(left.record[config.idColumn]).localeCompare(String(right.record[config.idColumn])));

const escapeCell = (value) => String(value ?? "").replaceAll("|", "\\|").replaceAll("\n", " ");
const lines = [
  `# ${config.reportTitle}`,
  "",
  `Generated from \`${config.sampleInput}\` using transparent starter rules.`,
  "",
  "> This is decision support, not an autonomous decision. A named human must review every flagged or consequential item.",
  "",
  `## Summary`,
  "",
  `- Records assessed: ${assessed.length}`,
  `- Records requiring human review: ${assessed.filter((item) => item.flags.length).length}`,
  `- Highest band: ${assessed[0].band}`,
  "",
  "## Review queue",
  "",
  `| ${config.idLabel} | Score | Band | Human-review flags |`,
  "|---|---:|---|---|",
  ...assessed.map(({ record, score, band, flags }) => `| ${escapeCell(record[config.idColumn])} | ${score} | ${band} | ${escapeCell(flags.join("; ") || "None")} |`),
  "",
  "## Human control",
  "",
  ...config.humanControl.map((item) => `- ${item}`),
  "",
  "## Next Codex prompt",
  "",
  "```text",
  config.nextPrompt,
  "```",
  "",
];

const outputDir = path.join(repoRoot, "output");
await mkdir(outputDir, { recursive: true });
const outputPath = path.join(outputDir, "starter-report.md");
await writeFile(outputPath, lines.join("\n"), "utf8");
console.log(`Created ${path.relative(repoRoot, outputPath)} with ${assessed.length} assessed records.`);
