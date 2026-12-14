import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { checkProject } from "../bin/check-project.mjs";
import { installFiles } from "../bin/install/files.mjs";
import { issueLedger } from "../plugins/yogurt/bin/issue-ledger.mjs";
import {
  listBoundedIssues,
  readStdinJson,
  reportIssue,
} from "../plugins/yogurt/bin/report-issue.mjs";
import { inspectSdk } from "../plugins/yogurt/bin/resolve-sdk.mjs";

const kit = fileURLToPath(new URL("../", import.meta.url));
const cli = join(kit, "bin/yogurt.mjs");

function scratch(t) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "yogurt-cli-hardening-")));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test("installFiles rejects root traversal, escaping parent symlinks, and dangling target symlinks", (t) => {
  const project = scratch(t);
  const outside = scratch(t);

  assert.throws(
    () => installFiles(project, new Map([["../escape.tsx", Buffer.from("x")]])),
    /escapes project root/,
  );

  mkdirSync(join(project, "src/components"), { recursive: true });
  symlinkSync(outside, join(project, "src/components/ui"));
  assert.throws(
    () => installFiles(project, new Map([["src/components/ui/button.tsx", Buffer.from("x")]])),
    /traverses symbolic link/,
  );

  const project2 = scratch(t);
  mkdirSync(join(project2, "src/components/ui"), { recursive: true });
  symlinkSync(join(outside, "nonexistent.tsx"), join(project2, "src/components/ui/button.tsx"));
  assert.throws(
    () => installFiles(project2, new Map([["src/components/ui/button.tsx", Buffer.from("x")]])),
    /Existing edit/,
  );
  assert.equal(existsSync(join(outside, "nonexistent.tsx")), false);
});

test("yogurt CLI fails closed on missing, unknown, duplicate, or invalid = flags without writing to cwd", (t) => {
  const cwd = scratch(t);
  const addRun = spawnSync(process.execPath, [cli, "add", "button", "--dir"], {
    cwd,
    encoding: "utf8",
  });
  assert.equal(addRun.status, 1);
  assert.match(addRun.stderr, /--dir/);
  assert.equal(existsSync(join(cwd, "src")), false);

  const eqTargetRun = spawnSync(
    process.execPath,
    [cli, "add", "button", "--target=native", `--dir=${cwd}`],
    { cwd, encoding: "utf8" },
  );
  assert.equal(eqTargetRun.status, 1);
  assert.equal(existsSync(join(cwd, "src")), false);

  const typoFlagRun = spawnSync(process.execPath, [cli, "add", "button", "--dr", cwd], {
    cwd,
    encoding: "utf8",
  });
  assert.equal(typoFlagRun.status, 1);
  assert.equal(existsSync(join(cwd, "src")), false);

  const dupFlagRun = spawnSync(
    process.execPath,
    [cli, "add", "button", "--dir", cwd, "--dir", cwd],
    { cwd, encoding: "utf8" },
  );
  assert.equal(dupFlagRun.status, 1);
  assert.match(dupFlagRun.stderr, /Duplicate option --dir/);
  assert.equal(existsSync(join(cwd, "src")), false);

  const checkRun = spawnSync(process.execPath, [cli, "check", "--dir"], {
    cwd,
    encoding: "utf8",
  });
  assert.equal(checkRun.status, 1);
  assert.match(checkRun.stderr, /--dir/);
  assert.doesNotMatch(checkRun.stderr, /TypeError/);
});

test("checkProject rejects string/template-literal raw bypasses, escaping config symlinks, and prototype palette lookups", (t) => {
  const consumer = scratch(t);
  const outside = scratch(t);
  const srcDir = join(consumer, "src");
  mkdirSync(srcDir, { recursive: true });
  writeFileSync(
    join(consumer, "yogurt.config.json"),
    JSON.stringify({ surfaces: { app: { target: "web", root: "src" } } }),
  );
  writeFileSync(
    join(srcDir, "App.tsx"),
    [
      'import { Button } from "@openboa/yogurt/button";',
      'const note = "/* yogurt-allow-raw */";',
      "export const App = () => <button title={note}><Button>Ok</Button></button>;",
    ].join("\n"),
  );
  assert.throws(() => checkProject(consumer, kit), /raw-control/);

  writeFileSync(
    join(srcDir, "App.tsx"),
    [
      'import { Button } from "@openboa/yogurt/button";',
      'export const App = () => <button title="/* yogurt-allow-raw */"><Button>Ok</Button></button>;',
    ].join("\n"),
  );
  assert.throws(() => checkProject(consumer, kit), /raw-control/);

  writeFileSync(
    join(srcDir, "App.tsx"),
    [
      'import { Button } from "@openboa/yogurt/button";',
      "const doc = `",
      "// yogurt-allow-raw-file",
      "`;",
      "export const App = () => <button title={doc}><Button>Ok</Button></button>;",
    ].join("\n"),
  );
  assert.throws(() => checkProject(consumer, kit), /raw-control/);

  writeFileSync(
    join(srcDir, "App.tsx"),
    [
      'import { Button } from "@openboa/yogurt/button";',
      "const backtickRe = /`/g;",
      "const msg = <Button>Don't break comments</Button>;",
      "/* yogurt-allow-raw: intentional HUD control */",
      "export const App = () => <button data-re={String(backtickRe)}>{msg}</button>;",
    ].join("\n"),
  );
  assert.match(checkProject(consumer, kit), /1 declared surfaces/);

  writeFileSync(
    join(srcDir, "App.tsx"),
    [
      'import { Button } from "@openboa/yogurt/button";',
      'export const App = () => <a href="https://openboa.ai"><button>Raw</button></a>;',
    ].join("\n"),
  );
  assert.throws(() => checkProject(consumer, kit), /raw-control/);

  writeFileSync(
    join(srcDir, "App.tsx"),
    [
      'import { Button } from "@openboa/yogurt/button";',
      'const docs = "https://openboa.ai"; const style = { fontSize: 9 };',
      "export const App = () => <Button data-docs={docs} style={style}>Ok</Button>;",
    ].join("\n"),
  );
  assert.throws(() => checkProject(consumer, kit), /font-floor/);

  writeFileSync(
    join(srcDir, "App.tsx"),
    [
      'import { Button } from "@openboa/yogurt/button";',
      "// <button>commented out raw control</button>",
      "/* const style = { fontSize: 9 }; */",
      "export const App = () => <Button>Ok</Button>;",
    ].join("\n"),
  );
  assert.match(checkProject(consumer, kit), /1 declared surfaces/);

  writeFileSync(
    join(srcDir, "App.tsx"),
    [
      'import { Button } from "@openboa/yogurt/button";',
      "export const App = () => <div><span>Glob: src/*</span><button>Raw</button></div>;",
    ].join("\n"),
  );
  assert.throws(() => checkProject(consumer, kit), /raw-control/);

  writeFileSync(
    join(srcDir, "App.tsx"),
    [
      'import { Button } from "@openboa/yogurt/button";',
      "export const App = () => <p>Don't panic {/* <button>commented</button> */}<Button>Ok</Button></p>;",
    ].join("\n"),
  );
  assert.match(checkProject(consumer, kit), /1 declared surfaces/);

  writeFileSync(
    join(srcDir, "App.tsx"),
    [
      'import { Button } from "@openboa/yogurt/button";',
      "export const App = () => (",
      "  <div>",
      "    * <button>Starred raw</button>",
      "    <Button>Ok</Button>",
      "  </div>",
      ");",
    ].join("\n"),
  );
  assert.throws(() => checkProject(consumer, kit), /raw-control/);

  writeFileSync(
    join(srcDir, "App.tsx"),
    'import { Button } from "@openboa/yogurt/button";\r\nconst s = "hello \\\r\nworld // not a comment"; const st = { fontSize: 9 };\r\nexport const App = () => <Button title={s} style={st}>Ok</Button>;\r\n',
  );
  assert.throws(() => checkProject(consumer, kit), /font-floor/);

  writeFileSync(
    join(srcDir, "App.tsx"),
    'import { Button } from "@openboa/yogurt/button";\nexport const App = () => <Button>Ok</Button>;\n',
  );
  writeFileSync(join(srcDir, "bad.css"), ".x { color: var(--boa-color-constructor-0); }\n");
  assert.throws(() => checkProject(consumer, kit), /palette-reference/);

  const symlinkProject = scratch(t);
  const extCfg = join(outside, "yogurt.config.json");
  writeFileSync(extCfg, JSON.stringify({ surfaces: { app: { target: "web", root: "src" } } }));
  symlinkSync(extCfg, join(symlinkProject, "yogurt.config.json"));
  assert.throws(() => checkProject(symlinkProject, kit), /escapes the project root/);
});

test("resolve-sdk rejects symlinked yogurt.config.json escaping the project root", (t) => {
  const project = scratch(t);
  const outside = scratch(t);
  const secretConfig = join(outside, "yogurt.config.json");
  writeFileSync(secretConfig, JSON.stringify({ version: "2.0.0" }));
  symlinkSync(secretConfig, join(project, "yogurt.config.json"));
  assert.throws(() => inspectSdk(project, "web"), /outside its declared root/);
});

test("issueLedger rejects attempt counts exceeding the hard safety bound", (t) => {
  const root = scratch(t);
  const ledgerDir = join(root, "ledger");
  mkdirSync(ledgerDir, { recursive: true, mode: 0o700 });
  chmodSync(ledgerDir, 0o700);
  const ledger = issueLedger(ledgerDir);
  for (let i = 1; i <= 1000; i += 1) {
    const file = join(ledgerDir, `overflow.${i}.json`);
    writeFileSync(file, '{"status":"rejected"}\n', { mode: 0o600 });
  }
  assert.throws(() => ledger.inspect("overflow"), /attempt limit exceeded/);
});

test("reportIssue rejects symlinked yogurt.config.json and oversized stdin payloads", async (t) => {
  const project = scratch(t);
  const outside = scratch(t);
  const secretConfig = join(outside, "yogurt.config.json");
  writeFileSync(secretConfig, JSON.stringify({ issueRouting: { sdk: "openboa-ai/yogurt" } }));
  symlinkSync(secretConfig, join(project, "yogurt.config.json"));
  await assert.rejects(
    () =>
      reportIssue({
        project,
        report: {
          mode: "draft",
          owner: "sdk",
          title: "Test",
          pin: "2.0.0",
          renderer: "web",
          publicId: "button",
          symptom: "s",
          reproduction: "r",
          expected: "e",
          observed: "o",
          impact: "i",
          acceptance: "a",
        },
        readPolicy: () => [],
        connector: {},
        openLedger: () => {
          throw Error("unused");
        },
      }),
    /escapes the project root/,
  );

  const reportBin = join(kit, "plugins/yogurt/bin/report-issue.mjs");
  const big = "x".repeat(260 * 1024);
  const run = spawnSync(process.execPath, [reportBin, project], {
    input: big,
    encoding: "utf8",
  });
  assert.equal(run.status, 1);
  assert.match(run.stderr, /byte limit/);

  const danglingProject = scratch(t);
  symlinkSync(join(outside, "missing.json"), join(danglingProject, "yogurt.config.json"));
  await assert.rejects(
    () =>
      reportIssue({
        project: danglingProject,
        report: {
          mode: "draft",
          owner: "sdk",
          title: "Test",
          pin: "2.0.0",
          renderer: "web",
          publicId: "button",
          symptom: "s",
          reproduction: "r",
          expected: "e",
          observed: "o",
          impact: "i",
          acceptance: "a",
        },
        readPolicy: () => [],
        connector: {},
        openLedger: () => {
          throw Error("unused");
        },
      }),
    /ENOENT/,
  );

  const delayed = Readable.from(
    (async function* () {
      await new Promise((resolveDelay) => setTimeout(resolveDelay, 15));
      yield '{"ok":true}';
    })(),
  );
  assert.deepEqual(await readStdinJson(delayed, 1024), { ok: true });

  const exactIssues = listBoundedIssues(
    (path) => {
      if (path.includes("per_page=1&page=5")) return [];
      return [{ number: 1 }, { number: 2 }];
    },
    "openboa-ai/yogurt",
    { maxPages: 2, perPage: 2 },
  );
  assert.equal(exactIssues.length, 4);

  assert.throws(
    () =>
      listBoundedIssues(
        (path) =>
          path.includes("per_page=1&page=5") ? [{ number: 5 }] : [{ number: 1 }, { number: 2 }],
        "openboa-ai/yogurt",
        { maxPages: 2, perPage: 2 },
      ),
    /exceeds bounded issue reconciliation window/,
  );
});
