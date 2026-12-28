import { spawn } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Dedicated checks run once in their own verify steps.
const standalone = new Set([
  "web-guide-shell.cjs",
  "web-template-gallery.cjs",
  "web-agent-family.cjs",
]);
const checks = readdirSync(path.join(rootDir, "checks"))
  .filter((name) => /^web-.*\.cjs$/.test(name) && !standalone.has(name))
  .sort()
  .map((name) => `checks/${name}`);

const ciChecks = [
  "checks/web-yogurt-2-atelier.cjs",
  "checks/web-atelier-invariants.cjs",
  "checks/web-agent-native.cjs",
  "checks/web-honesty-fencing.cjs",
  "checks/web-sdk-p2-invariants.cjs",
  "checks/web-studio-workspace.cjs",
];

const rawArgs = process.argv.slice(2);
const ciOnly = rawArgs.includes("--ci");
const filters = rawArgs.filter((arg) => arg !== "--ci");
const pool = ciOnly ? ciChecks : checks;
const selected = filters.length
  ? pool.filter((file) => filters.some((f) => file.includes(f)))
  : pool;

if (selected.length === 0) {
  console.error(`No web checks matched filters: ${filters.join(", ")}`);
  process.exit(1);
}

const requiredDist = ["packages/web/dist/index.js", "packages/web/dist/agent-kit.js"];
const missingDist = requiredDist.filter((rel) => !existsSync(path.join(rootDir, rel)));
if (missingDist.length > 0) {
  console.error(
    `Missing built SDK (${missingDist.join(", ")}). Run "npm run build" (or "npm run guide:build" for hosted guide/Studio checks) before running web checks.`,
  );
  process.exit(1);
}

if (!existsSync(path.join(rootDir, "site/index.html")) && !process.env.YOGURT_GUIDE_URL) {
  console.error("Run npm run guide:build before browser checks.");
  process.exit(1);
}

const defaultConcurrency = Math.max(2, Math.min(4, os.cpus().length));
const concurrency = Math.max(
  1,
  Number.parseInt(process.env.YOGURT_CHECK_CONCURRENCY ?? "", 10) || defaultConcurrency,
);

const startedAt = Date.now();
let nextIndex = 0;
let passed = 0;
const failures = [];

const SCRIPT_TIMEOUT_MS = Math.max(
  15_000,
  Number.parseInt(process.env.YOGURT_CHECK_TIMEOUT_MS ?? "", 10) || 120_000,
);
const useProcessGroups = process.platform !== "win32";
const activeChildren = new Set();

function terminateChildTree(child, signal) {
  if (!child.pid) return;
  if (useProcessGroups) {
    try {
      process.kill(-child.pid, signal);
      return;
    } catch (error) {
      if (error.code === "ESRCH" || error.code === "EPERM") return;
    }
  }
  try {
    child.kill(signal);
  } catch (error) {
    if (error.code !== "ESRCH" && error.code !== "EPERM") throw error;
  }
}

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    for (const child of activeChildren) {
      try {
        terminateChildTree(child, signal);
      } catch {
        // Best-effort cleanup across all remaining child trees.
      }
    }
    process.exit(signal === "SIGINT" ? 130 : 143);
  });
}

function runOne(file) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [file], {
      cwd: rootDir,
      stdio: ["ignore", "pipe", "pipe"],
      env: process.env,
      detached: useProcessGroups,
    });
    activeChildren.add(child);
    let output = "";
    let timedOut = false;
    let settled = false;
    let killTimer;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      activeChildren.delete(child);
      clearTimeout(timer);
      if (killTimer) clearTimeout(killTimer);
      resolve(result);
    };
    const timer = setTimeout(() => {
      if (settled) return;
      timedOut = true;
      terminateChildTree(child, "SIGTERM");
      killTimer = setTimeout(() => terminateChildTree(child, "SIGKILL"), 5_000);
      killTimer.unref();
    }, SCRIPT_TIMEOUT_MS);
    child.stdout.on("data", (chunk) => {
      output += chunk;
    });
    child.stderr.on("data", (chunk) => {
      output += chunk;
    });
    child.on("error", (error) => {
      finish({ file, code: 1, output: `${output}\nFailed to spawn ${file}: ${error.message}` });
    });
    child.on("close", (code, signal) => {
      if (timedOut) {
        terminateChildTree(child, "SIGKILL");
        finish({
          file,
          code: 124,
          output: `${output}\nTimed out after ${SCRIPT_TIMEOUT_MS}ms (signal=${signal ?? "none"}).`,
        });
        return;
      }
      finish({ file, code: code ?? 1, output });
    });
  });
}

async function worker() {
  while (nextIndex < selected.length) {
    const file = selected[nextIndex++];
    const result = await runOne(file);
    if (result.code === 0) {
      passed++;
    } else {
      failures.push(result);
      console.error(`FAIL ${file} (exit ${result.code})\n${result.output.trim()}`);
    }
  }
}

await Promise.all(Array.from({ length: Math.min(concurrency, selected.length) }, () => worker()));

const seconds = ((Date.now() - startedAt) / 1000).toFixed(1);
if (failures.length > 0) {
  console.error(
    `${passed}/${selected.length} web checks passed, ${failures.length} failed in ${seconds}s (concurrency=${concurrency}).`,
  );
  process.exit(1);
}
console.log(
  `${passed}/${selected.length} web checks passed in ${seconds}s (concurrency=${concurrency}).`,
);
