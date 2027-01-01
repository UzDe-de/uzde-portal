import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative, resolve } from "node:path";

// P01 public visual matrix only. Fail closed if its contract changes.
const profiles = new Map([
  ["mobile-320-chromium", true],
  ["iphone-390-webkit", true],
  ["ipad-portrait-webkit", true],
  ["ipad-landscape-webkit", false],
  ["ipad-pro-landscape-webkit", false],
  ["macbook-1440-chromium", false],
  ["desktop-1920-chromium", false],
  ["wide-2560-chromium", false],
  ["wide-3840-chromium", false],
]);
const root = realpathSync(process.cwd());
const testDir = join(root, "tests", "qa");
const snapshotRoot = join(testDir, "__screenshots__", process.platform);
const qaDir = join(root, ".next", "uzde-qa");
const version = "1.62.1";
const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const require = createRequire(join(root, "package.json"));

function fail(message) { throw new Error(message); }

function inspectFile(path) {
  // Do not follow symlinks or read files outside this project.
  let current = root;
  for (const part of relative(root, path).split("/")) {
    if (!part || part === "..") fail("Unexpected path: " + path);
    current = join(current, part);
    if (!existsSync(current)) {
      // lstat also detects dangling symlinks.
      try { lstatSync(current); } catch (error) {
        if (error.code === "ENOENT") return false;
        throw error;
      }
    }
    const stat = lstatSync(current);
    if (stat.isSymbolicLink()) fail("Symbolic link requires review: " + current);
    if (current !== path && !stat.isDirectory()) fail("Expected directory: " + current);
    if (current === path && !stat.isFile()) fail("Expected file: " + current);
  }
  return true;
}

function fingerprint(path) {
  if (!inspectFile(path)) return null;
  const bytes = readFileSync(path);
  if (!bytes.subarray(0, 8).equals(pngSignature)) fail("Not a PNG: " + path);
  return createHash("sha256").update(bytes).digest("hex");
}

function entries(report) {
  const result = [];
  function visit(suite) {
    for (const spec of suite.specs ?? []) {
      if (spec.file !== "public-pages.spec.ts") fail("Unknown @visual suite: " + spec.file);
      const match = /^(uz|de) · (light|dark) · (guide and menu|404) @visual$/.exec(spec.title);
      if (!match) fail("Unknown @visual test: " + spec.title);
      const [, locale, theme, kind] = match;
      for (const test of spec.tests) {
        const project = test.projectName;
        if (!profiles.has(project)) fail("Unknown visual project: " + project);
        const names = kind === "404" ? [`404-${locale}-${theme}.png`] : [
          `guide-${locale}-${theme}.png`,
          ...(profiles.get(project) ? [`mobile-menu-${locale}-${theme}.png`] : []),
        ];
        result.push({
          key: `[${project}] › ${spec.file} › ${spec.title}`,
          files: names.map((name) => join(snapshotRoot, project, spec.file, name)),
          test,
        });
      }
    }
    for (const child of suite.suites ?? []) visit(child);
  }
  for (const suite of report.suites ?? []) visit(suite);
  if (new Set(result.map((entry) => entry.key)).size !== result.length) fail("Duplicate tests in report.");
  return result;
}

function checkReport(report, mode) {
  if (report.config?.version !== version || report.config?.updateSnapshots !== mode ||
      resolve(report.config.rootDir) !== testDir || !Array.isArray(report.errors) || report.errors.length) {
    fail("Unexpected Playwright configuration or runner error; inspect the report.");
  }
}

function main() {
  if (process.argv.length !== 2) fail("Usage: node scripts/qa-visual-baseline.mjs");
  const manifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  if (manifest.name !== "uzde-portal" || manifest.devDependencies?.["@playwright/test"] !== version) {
    fail("Run from the P01/P02 UzDe project with the pinned Playwright dependency.");
  }
  const pwPackage = require.resolve("playwright/package.json");
  if (JSON.parse(readFileSync(pwPackage, "utf8")).version !== version) fail("Installed Playwright version differs.");
  const cli = join(dirname(pwPackage), "cli.js");
  // These paths are part of P01's verified QA-only build, not a production server.
  const env = { ...process.env };
  delete env.PLAYWRIGHT_JSON_OUTPUT_FILE;
  delete env.PLAYWRIGHT_JSON_OUTPUT_DIR;
  delete env.PLAYWRIGHT_JSON_OUTPUT_NAME;
  const args = ["test", "--grep", "@visual"];
  const listed = JSON.parse(execFileSync(process.execPath, [cli, ...args, "--list", "--update-snapshots=none", "--reporter=json"], {
    cwd: root, env, encoding: "utf8", maxBuffer: 8 * 1024 * 1024,
  }));
  checkReport(listed, "none");
  const all = entries(listed);
  const files = all.flatMap((entry) => entry.files);
  if (all.length !== 72 || files.length !== 84 || new Set(files).size !== 84 ||
      listed.config.projects.length !== profiles.size) {
    fail("P01 visual matrix changed; review script and tests together.");
  }
  const before = new Map(files.map((file) => [file, fingerprint(file)]));
  const missing = new Set(files.filter((file) => before.get(file) === null));
  console.log(`Baselines: ${files.length - missing.size}/${files.length} present; ${missing.size} missing.`);
  if (!missing.size) {
    console.log("Nothing to create. Review references, then run npm run test:visual (strict comparison).");
    return;
  }
  const selected = all.filter((entry) => entry.files.some((file) => missing.has(file)));
  // Verify destination paths before creating our own generated report/list.
  inspectFile(join(qaDir, ".baseline-preflight"));
  mkdirSync(qaDir, { recursive: true });
  const runDir = mkdtempSync(join(qaDir, "baseline-"));
  const selectionPath = join(runDir, "baseline-test-list.txt");
  const reportPath = join(runDir, "baseline-report.json");
  writeFileSync(selectionPath, selected.map((entry) => entry.key).join("\n") + "\n");
  console.log("Report: " + relative(root, reportPath));
  console.log(`Creating only missing references in ${selected.length} selected tests (one worker).\nPlaywright 1.62.1 reports newly written references as failed; other failures remain errors.`);
  const result = spawnSync(process.execPath, [cli, ...args, "--test-list", selectionPath,
    "--update-snapshots=missing", "--workers=1", "--retries=0", "--reporter=list,json"], {
    cwd: root, env: { ...env, PLAYWRIGHT_JSON_OUTPUT_FILE: reportPath }, stdio: "inherit",
  });
  if (result.error || result.signal || ![0, 1].includes(result.status)) fail("Baseline run did not finish normally.");
  // Never accept an old report from a previous interrupted run.
  const report = JSON.parse(readFileSync(reportPath, "utf8"));
  checkReport(report, "missing");
  if (report.config.workers !== 1) fail("Visual capture must use exactly one worker.");
  if (!report.config.argv.includes(selectionPath)) fail("Unexpected baseline report.");
  const actual = entries(report);
  const expected = new Map(selected.map((entry) => [entry.key, entry]));
  const created = new Set();
  for (const entry of actual) {
    if (!expected.delete(entry.key) || entry.test.expectedStatus !== "passed" ||
        entry.test.results.length !== 1) fail("Unexpected or incomplete test result: " + entry.key);
    const run = entry.test.results[0];
    const errors = run.errors ?? [];
    if (!["passed", "failed"].includes(run.status) || (run.status === "failed") !== (errors.length > 0)) {
      fail("Unexpected test status: " + entry.key);
    }
    for (const error of errors) {
      // A missing reference must have been absent before this run, belong to this
      // exact test, and now exist. No screenshot diff/timeout/assertion is ignored.
      const firstLine = (error.message ?? "").split("\n")[0];
      const match = /^Error: A snapshot doesn't exist at (.+), writing actual\.$/.exec(firstLine);
      const path = match ? resolve(match[1]) : null;
      if (!path || !entry.files.includes(path) || !missing.has(path) || !fingerprint(path)) {
        fail("Real test failure (not baseline creation): " + entry.key + "\n" + firstLine);
      }
      created.add(path);
    }
  }
  if (expected.size || actual.length !== selected.length ||
      created.size !== missing.size || (result.status !== 1 && created.size)) {
    fail("Incomplete reference creation or unexpected exit; inspect baseline-report.json.");
  }
  for (const [file, hash] of before) {
    const after = fingerprint(file);
    if (!after || (hash !== null && hash !== after)) fail("Missing or modified reference: " + file);
  }
  console.log(`CREATED: ${created.size} missing PNG references. PRESENT: ${files.length}/${files.length}. Existing references unchanged.`);
  console.log("These are candidates, not approved goldens. Review tests/qa/__screenshots__, then npm run test:visual.");
}

try { main(); } catch (error) {
  console.error("STOP: " + error.message);
  process.exitCode = 1;
}
