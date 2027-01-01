import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, lstatSync, mkdtempSync, readFileSync, realpathSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { parseEnv } from "node:util";

// Only the two explicit QA commands are allowed. Never start a production URL.
const mode = process.argv[2];
if (!["build", "start"].includes(mode) || process.argv.length !== 3) {
  throw new Error("Usage: node scripts/qa-local-server.mjs build|start");
}
const root = process.cwd();
const manifest = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8"));
if (manifest.name !== "uzde-portal") throw new Error("Run from the UzDe project root.");
const buildIdPath = resolve(root, ".next/BUILD_ID");
const marker = resolve(root, ".next/uzde-qa-build-id");

// Do not inherit credentials or arbitrary Node options from the caller.
// Next loads .env* files itself: explicitly shadow every key they define.
const env = {};
for (const file of [".env", ".env.local", ".env.production", ".env.production.local"]) {
  const path = resolve(root, file);
  if (!existsSync(path)) continue;
  for (const key of Object.keys(parseEnv(readFileSync(path, "utf8")))) env[key] = "";
}
for (const key of ["PATH", "HOME", "USER", "LOGNAME", "TMPDIR", "TMP", "TEMP", "LANG", "LC_ALL", "SystemRoot", "USERPROFILE"]) {
  if (process.env[key] !== undefined) env[key] = process.env[key];
}
const secret = randomBytes(32).toString("hex");
Object.assign(env, {
  NODE_ENV: "production", CI: "true", DATABASE_URL: "", DATABASE_PUBLIC_URL: "",
  AUTH_SECRET: secret, NEXTAUTH_SECRET: secret, AUTH_TRUST_HOST: "true",
  AUTH_URL: "http://127.0.0.1:3100", NEXTAUTH_URL: "http://127.0.0.1:3100",
  GOOGLE_CLIENT_ID: "", GOOGLE_CLIENT_SECRET: "", GEMINI_TRANSLATION_ENABLED: "false",
  GEMINI_API_KEY: "", TELEGRAM_BOT_TOKEN: "", TELEGRAM_WEBHOOK_SECRET: "", TELEGRAM_WORKER_SECRET: "",
  R2_ACCOUNT_ID: "", R2_BUCKET_NAME: "", R2_ACCESS_KEY_ID: "", R2_SECRET_ACCESS_KEY: "",
  R2_PRIVATE_BUCKET_NAME: "", R2_PRIVATE_ACCESS_KEY_ID: "", R2_PRIVATE_SECRET_ACCESS_KEY: "",
  NEXT_TELEMETRY_DISABLED: "1", TZ: "Europe/Berlin",
  HOSTNAME: "127.0.0.1", PORT: "3100",
});

if (mode === "build") {
  rmSync(marker, { force: true });
} else if (!existsSync(marker) || !existsSync(buildIdPath) || readFileSync(marker, "utf8") !== readFileSync(buildIdPath, "utf8")) {
  throw new Error("No verified QA build. Run npm run test:qa:build first (stop next dev before building).");
}

const require = createRequire(resolve(root, "package.json"));
const next = require.resolve("next/dist/bin/next");
const standalone = resolve(root, ".next/standalone");
const server = resolve(standalone, "server.js");
if (mode === "start") {
  if (!existsSync(server)) throw new Error("Standalone QA build missing. Run npm run test:qa:build again.");
  // A traced Next build can already contain part of public or static as a real
  // directory. Preserve that generated directory; expose the complete assets
  // through a local symlink without copying or deleting the project's originals.
  const expectedStandalone = resolve(realpathSync(root), ".next/standalone");
  if (realpathSync(standalone) !== expectedStandalone ||
      realpathSync(resolve(standalone, ".next")) !== resolve(expectedStandalone, ".next") ||
      readFileSync(resolve(standalone, ".next/BUILD_ID"), "utf8") !== readFileSync(buildIdPath, "utf8")) {
    throw new Error("Unexpected standalone build location or ID. Run npm run test:qa:build again.");
  }
  const assets = [
    [resolve(root, "public"), resolve(standalone, "public")],
    [resolve(root, ".next/static"), resolve(standalone, ".next/static")],
  ];
  // Preflight both paths before changing either one. Never follow or replace
  // an unexpected symlink, file, or other non-directory entry.
  const plan = assets.map(([source, destination]) => {
    if (!existsSync(source) || !statSync(source).isDirectory()) {
      throw new Error(`Missing QA asset directory: ${source}`);
    }
    const entry = lstatSync(destination, { throwIfNoEntry: false });
    if (!entry) return { source, destination, action: "link" };
    if (entry.isSymbolicLink() && existsSync(destination) && realpathSync(destination) === realpathSync(source)) {
      return { source, destination, action: "keep" };
    }
    if (entry.isDirectory()) return { source, destination, action: "preserve" };
    throw new Error(`Unexpected QA asset entry: ${destination}. No asset paths changed.`);
  });
  for (const { source, destination, action } of plan) {
    if (action === "keep") continue;
    if (action === "link") {
      symlinkSync(source, destination, "dir");
      continue;
    }
    // Move only the verified generated directory within the same filesystem.
    // Its contents remain available until the next QA build; recover on error.
    const backup = join(mkdtempSync(join(dirname(destination), ".uzde-qa-assets-")), "original");
    renameSync(destination, backup);
    try {
      symlinkSync(source, destination, "dir");
    } catch (error) {
      renameSync(backup, destination);
      throw error;
    }
    console.log(`Preserved generated QA assets: ${backup}`);
  }
}
const args = mode === "build" ? [next, "build"] : [server];
console.log(`UzDe QA ${mode}: database disabled; local-only server; no migration.`);
const child = spawn(process.execPath, args, { cwd: root, env, stdio: "inherit" });
let interrupted = false;
for (const signal of ["SIGTERM", "SIGINT"]) {
  process.on(signal, () => { interrupted = true; child.kill(signal); });
}
child.on("error", (error) => { console.error(error.message); process.exitCode = 1; });
child.on("exit", (code, signal) => {
  if (mode === "build" && code === 0 && !interrupted && !signal) {
    writeFileSync(marker, readFileSync(buildIdPath, "utf8"));
  }
  process.exitCode = code ?? (interrupted ? 0 : 1);
});
