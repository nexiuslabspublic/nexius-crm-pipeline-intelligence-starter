import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import path from "node:path";

test("sample workflow produces a human-controlled report", async () => {
  const result = spawnSync(process.execPath, [".agents/skills/" + JSON.parse(await readFile("starter.config.json", "utf8")).skillName + "/scripts/run.mjs"], { cwd: process.cwd(), encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  const report = await readFile(path.join("output", "starter-report.md"), "utf8");
  assert.match(report, /Human control/);
  assert.match(report, /Records assessed: [1-9]/);
  assert.match(report, /Next Codex prompt/);
});
