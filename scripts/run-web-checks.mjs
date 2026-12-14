import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const checks = [
  "checks/web-library.cjs",
  "checks/web-button-sizes.cjs",
  "checks/web-action-layer-calibration.cjs",
  "checks/web-field-sizes.cjs",
  "checks/web-field-aria.cjs",
  "checks/web-form-feedback-motion.cjs",
  "checks/web-mention-caret.cjs",
  "checks/web-composer-mentions.cjs",
  "checks/web-combobox-form.cjs",
  "checks/web-card-density.cjs",
  "checks/web-slider-foundation.cjs",
  "checks/web-checkbox-foundation.cjs",
  "checks/web-list-foundation.cjs",
  "checks/web-collection-long-content.cjs",
  "checks/web-avatar-foundation.cjs",
  "checks/web-pagination-motion.cjs",
  "checks/web-calendar-foundation.cjs",
  "checks/web-tooltip-motion.cjs",
  "checks/web-anchored-layers.cjs",
  "checks/web-composer-foundation.cjs",
  "checks/web-spring-input-foundation.cjs",
  "checks/web-top-spacing.cjs",
  "checks/web-disclosure-motion.cjs",
  "checks/web-restored-motion.cjs",
  "checks/web-sidebar-motion-feedback.cjs",
  "checks/web-sidebar-hide-motion.cjs",
  "checks/web-chart-foundation.cjs",
  "checks/web-agent-controls-layout.cjs",
  "checks/web-conversation-media-layout.cjs",
  "checks/web-ghost-textarea.cjs",
  "checks/web-records-layout.cjs",
  "checks/web-disclosure-toolbar.cjs",
  "checks/web-guide-composition.cjs",
  "checks/web-navigation-feedback-layout.cjs",
  "checks/web-navigation-long-content.cjs",
  "checks/web-navigation-direction-motion.cjs",
  "checks/web-data-long-content.cjs",
  "checks/web-segmented.cjs",
  "checks/web-select.cjs",
  "checks/web-workspaces.cjs",
  "checks/web-sidebars.cjs",
  "checks/web-motion.cjs",
  "checks/web-motion-comparison.cjs",
  "checks/web-motion-patterns.cjs",
  "checks/web-action-menu.cjs",
  "checks/web-otp-motion.cjs",
  "checks/web-spring-dropdown-motion.cjs",
  "checks/web-copy-action.cjs",
  "checks/web-motion-gallery-interactions.cjs",
  "checks/web-workflows.cjs",
  "checks/web-studio-workspace.cjs",
  "checks/web-yogurt-2-atelier.cjs",
  "checks/web-atelier-invariants.cjs",
  "checks/web-agent-native.cjs",
  "checks/web-honesty-fencing.cjs",
  "checks/web-sdk-p2-invariants.cjs",
];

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

const ciCheckSet = new Set(ciChecks);
const needsGalleries = selected.some((file) => !ciCheckSet.has(file));
if (needsGalleries) {
  const requiredGalleries = [
    "apps/guide/generated/components.html",
    "apps/guide/generated/motion-comparison.html",
    "apps/guide/generated/motion-patterns.html",
    "apps/guide/generated/workflows.html",
  ];
  const missing = requiredGalleries.filter((rel) => !existsSync(path.join(rootDir, rel)));
  if (missing.length > 0) {
    console.error(
      `Missing offline galleries (${missing.join(", ")}). Run "npm run build && npm run gallery:all" before "npm run check:web" (or use "npm run check:web:ci").`,
    );
    process.exit(1);
  }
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
