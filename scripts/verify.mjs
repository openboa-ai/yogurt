import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const NPM_CMD = process.platform === "win32" ? "npm.cmd" : "npm";
const DEFAULT_TIMEOUT_MS = 600_000;

function buildSteps(runAll) {
  const fastSteps = [
    {
      name: "Evergreen docs hygiene",
      command: [process.execPath, "--test", "checks/docs-hygiene.mjs"],
      timeoutMs: 60_000,
    },
    {
      name: "Token freshness",
      command: [NPM_CMD, "run", "check:tokens"],
      timeoutMs: 60_000,
    },
    {
      name: "Biome format & lint",
      command: [NPM_CMD, "run", "lint"],
      timeoutMs: 120_000,
    },
    {
      name: "SDK package build",
      command: [NPM_CMD, "run", "build"],
      timeoutMs: 180_000,
    },
    {
      name: "Hardened TypeScript (SDK + recipes + guide)",
      command: [NPM_CMD, "run", "typecheck"],
      timeoutMs: 180_000,
    },
    {
      name: "AST architecture guard",
      command: [NPM_CMD, "run", "check:arch"],
      timeoutMs: 60_000,
    },
    {
      name: "Dead code, exports & dependencies (knip)",
      command: [NPM_CMD, "run", "check:dead"],
      timeoutMs: 60_000,
    },
    {
      name: "Design sources contract",
      command: [process.execPath, "--test", "checks/design-sources.mjs"],
      timeoutMs: 60_000,
    },
    {
      name: "CLI, plugin & eval contract tests",
      command: [
        process.execPath,
        "--test",
        "checks/cli-install.test.mjs",
        "checks/plugin-feedback.test.mjs",
        "checks/plugin-contract.test.mjs",
        "checks/evals/grade.test.mjs",
        "checks/evals/issue-fixture.test.mjs",
      ],
      timeoutMs: 60_000,
    },
    {
      name: "UI tokens, contrast & layer guard",
      command: [NPM_CMD, "run", "check:ui"],
      timeoutMs: 120_000,
    },
    {
      name: "Repository control tests (.github/scripts)",
      command: ["python3", "-I", ".github/scripts/run_required_tests.py", ".github/scripts"],
      timeoutMs: 60_000,
    },
  ];

  if (!runAll) return fastSteps;

  return [
    ...fastSteps,
    {
      name: "Vite guide build",
      command: [NPM_CMD, "run", "guide:build"],
      timeoutMs: 180_000,
    },
    {
      name: "Guide shell verification",
      command: [process.execPath, "checks/web-guide-shell.cjs"],
      timeoutMs: 180_000,
    },
    {
      name: "Playwright domain specs",
      command: [NPM_CMD, "run", "test:e2e"],
      timeoutMs: 300_000,
    },
    {
      name: "Guide route and example contract",
      command: [process.execPath, "--test", "checks/guide-routes.mjs"],
      timeoutMs: 180_000,
    },
    {
      name: "Agent family checks",
      command: [NPM_CMD, "run", "check:agents"],
      timeoutMs: 180_000,
    },
    {
      name: "Full Playwright web suite",
      command: [NPM_CMD, "run", "check:web"],
      timeoutMs: DEFAULT_TIMEOUT_MS,
    },
    {
      name: "Guide template gallery check",
      command: [process.execPath, "checks/web-template-gallery.cjs"],
      timeoutMs: 180_000,
    },
  ];
}

function runStep(step) {
  const started = performance.now();
  const [exe, ...args] = step.command;
  process.stdout.write(`==> ${step.name}: ${step.command.join(" ")}\n`);
  const result = spawnSync(exe, args, {
    cwd: REPO_ROOT,
    stdio: "inherit",
    timeout: step.timeoutMs,
  });
  const elapsed = ((performance.now() - started) / 1000).toFixed(1);

  if (result.error) {
    const code = result.error.code === "ETIMEDOUT" ? 124 : 127;
    process.stderr.write(`FAIL ${step.name}: ${result.error.message} (${elapsed}s)\n`);
    return code;
  }
  if (result.status !== 0) {
    process.stderr.write(`FAIL ${step.name} (exit ${result.status ?? 1}, ${elapsed}s)\n`);
    return result.status ?? 1;
  }
  process.stdout.write(`PASS ${step.name} (${elapsed}s)\n`);
  return 0;
}

function main() {
  const args = new Set(process.argv.slice(2));
  if (args.has("--help") || args.has("-h")) {
    process.stdout.write(
      "Usage: node scripts/verify.mjs [--fast | --all]\n" +
        "  --fast  Run fast deterministic pre-flight checks and SDK package build (default).\n" +
        "  --all   Run --fast plus guide build, Playwright domain specs, agent checks, and full web checks.\n",
    );
    return 0;
  }
  if (args.has("--fast") && args.has("--all")) {
    process.stderr.write("Choose either --fast or --all, not both.\n");
    return 2;
  }
  const runAll = args.has("--all");
  const steps = buildSteps(runAll);
  const started = performance.now();
  for (const step of steps) {
    const rc = runStep(step);
    if (rc !== 0) return rc;
  }
  const elapsed = ((performance.now() - started) / 1000).toFixed(1);
  process.stdout.write(
    `All ${steps.length} verification steps (${runAll ? "--all" : "--fast"}) passed in ${elapsed}s.\n`,
  );
  return 0;
}

process.exitCode = main();
