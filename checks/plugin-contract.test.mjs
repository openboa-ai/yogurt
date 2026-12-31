import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const PLUGIN_ROOT = join(ROOT, "plugins", "yogurt");
const RESOLVER = join(PLUGIN_ROOT, "bin", "resolve-sdk.mjs");

function runResolver(project, ...args) {
  const result = spawnSync(process.execPath, [RESOLVER, project, ...args], {
    cwd: project,
    encoding: "utf8",
    timeout: 15_000,
  });
  if (result.error) throw result.error;
  return result;
}

function createInstalledFixture(t) {
  const project = realpathSync(mkdtempSync(join(tmpdir(), "yogurt-plugin-contract-")));
  t.after(() => rmSync(project, { recursive: true, force: true }));

  const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
  assert.ok(
    existsSync(join(ROOT, "packages/web/dist/index.js")),
    'Missing built SDK under packages/web/dist; run "npm run build" before plugin-contract tests.',
  );
  const installedSdk = join(project, "node_modules", "@openboa", "yogurt");
  mkdirSync(installedSdk, { recursive: true });

  for (const rel of [
    "package.json",
    "DESIGN.md",
    "bin",
    "catalog",
    "registry",
    "docs",
    "scripts/describe-pattern.mjs",
    "packages/web/dist",
  ]) {
    const dest = join(installedSdk, rel);
    mkdirSync(dirname(dest), { recursive: true });
    cpSync(join(ROOT, rel), dest, { recursive: true });
  }

  const lockPayload = `${JSON.stringify(
    {
      name: "fixture-consumer",
      lockfileVersion: 3,
      packages: {
        "node_modules/@openboa/yogurt": {
          version: pkg.version,
          resolved: "https://registry.invalid/openboa-yogurt-contract.tgz",
          integrity: "sha512-contract-fixture",
        },
      },
    },
    null,
    2,
  )}\n`;
  writeFileSync(join(project, "package-lock.json"), lockPayload);
  writeFileSync(join(project, "node_modules", ".package-lock.json"), lockPayload);
  writeFileSync(
    join(project, "yogurt.config.json"),
    `${JSON.stringify({ version: pkg.version })}\n`,
  );

  return { project, version: pkg.version };
}

test("plugin marketplace, manifest, compatibility catalog, and skills stay in parity", () => {
  const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
  const marketplace = JSON.parse(
    readFileSync(join(ROOT, ".agents", "plugins", "marketplace.json"), "utf8"),
  );
  const manifest = JSON.parse(
    readFileSync(join(PLUGIN_ROOT, ".codex-plugin", "plugin.json"), "utf8"),
  );
  const compatibility = JSON.parse(readFileSync(join(PLUGIN_ROOT, "compatibility.json"), "utf8"));

  assert.equal(marketplace.name, "openboa-yogurt");
  const entry = marketplace.plugins.find((item) => item.name === "yogurt");
  assert.ok(entry, "marketplace.json must publish the yogurt plugin");
  assert.equal(entry.source.path, "./plugins/yogurt");
  assert.equal(manifest.name, "yogurt");
  assert.equal(compatibility.sdk, pkg.name);
  assert.ok(
    compatibility.catalogs["1"]?.includes(pkg.version),
    `plugins/yogurt/compatibility.json must include current SDK version ${pkg.version}`,
  );

  for (const skill of [
    "yogurt-ui",
    "yogurt-build-react-apps-and-ui",
    "yogurt-review",
    "yogurt-feedback",
  ]) {
    const skillPath = join(PLUGIN_ROOT, manifest.skills, skill, "SKILL.md");
    assert.ok(existsSync(skillPath), `missing plugin skill ${skill}`);
    const body = readFileSync(skillPath, "utf8");
    assert.equal(body.match(/^name: (.+)$/m)?.[1], skill);
    if (skill === "yogurt-build-react-apps-and-ui") {
      const suffix = `/skills/${skill}/SKILL.md`;
      assert.ok(body.includes(suffix));
      assert.equal(skillPath.replace(suffix, "/bin/resolve-sdk.mjs"), RESOLVER);
      const guide = join(PLUGIN_ROOT, "references", "visual-direction.md");
      assert.ok(body.includes("../../references/visual-direction.md"));
      assert.match(readFileSync(guide, "utf8"), /^# Visual direction for product work\n/);
    }
    if (skill !== "yogurt-feedback") {
      assert.ok(body.includes("../../references/finishing-a-screen.md"));
    }
    if (skill === "yogurt-ui" || skill === "yogurt-review") {
      assert.ok(
        body.includes("](../../references/composition.md)"),
        `${skill} must link ../../references/composition.md`,
      );
    }
  }
  assert.match(
    readFileSync(join(PLUGIN_ROOT, "references", "composition.md"), "utf8"),
    /^# Composing a screen\n/,
  );
});

test("resolve-sdk resolves pinned local SDK, emits declarations within 4 KB budget, and fails closed", (t) => {
  const { project, version } = createInstalledFixture(t);

  const inspected = runResolver(project, "web", "--inspect");
  assert.equal(inspected.status, 0, inspected.stderr);
  const status = JSON.parse(inspected.stdout);
  assert.equal(status.status, "compatible");
  assert.equal(status.version, version);
  assert.deepEqual(status.missing, []);

  const guide = runResolver(project, "web", "--agent-guide");
  assert.equal(guide.status, 0, guide.stderr);
  assert.match(guide.stdout, /node_modules\/@openboa\/yogurt\/DESIGN\.md/);
  assert.match(guide.stdout, /work-direction/);
  assert.match(guide.stdout, /ordinary UI work.*running screen/);
  assert.ok(!guide.stdout.includes(project), "agent guide must not leak host absolute paths");

  const lookup = runResolver(
    project,
    "web",
    "--lookup",
    "pattern.review-decision",
    "confirm-dialog",
  );
  assert.equal(lookup.status, 0, lookup.stderr);
  const payload = JSON.parse(lookup.stdout);
  assert.deepEqual(
    payload.patterns.map((p) => p.id),
    ["pattern.review-decision"],
  );
  const dialogEntry = payload.components.find((c) => c.id === "confirm-dialog");
  assert.ok(dialogEntry?.types && payload.declarations[dialogEntry.types]);
  const totalBytes = Object.values(payload.declarations).reduce(
    (sum, body) => sum + Buffer.byteLength(body ?? ""),
    0,
  );
  assert.ok(totalBytes <= 4096, `lookup declarations exceeded 4 KB budget (${totalBytes} B)`);

  const foundationLookup = runResolver(project, "web", "--lookup", "text");
  assert.equal(foundationLookup.status, 0, foundationLookup.stderr);
  const foundationPayload = JSON.parse(foundationLookup.stdout);
  const textEntry = foundationPayload.components.find((c) => c.id === "text");
  assert.equal(textEntry?.status, "stable");
  assert.equal(textEntry?.replacedBy, undefined);
  assert.ok(
    textEntry?.types && foundationPayload.declarations[textEntry.types],
    "foundation.d.ts must fit within the 4 KB agent lookup budget",
  );

  // Deprecated compatibility entries surface status + replacedBy for agent routing.
  const deprecatedLookup = runResolver(project, "web", "--lookup", "message");
  assert.equal(deprecatedLookup.status, 0, deprecatedLookup.stderr);
  const deprecatedPayload = JSON.parse(deprecatedLookup.stdout);
  const messageEntry = deprecatedPayload.components.find((c) => c.id === "message");
  assert.equal(messageEntry?.status, "deprecated");
  assert.deepEqual(messageEntry?.replacedBy, ["execution-timeline", "receipt"]);

  // Decomposed leaf modules resolve directly to prop declarations, and 1-hop companion
  // type modules (agent-mesh-layout, risk-tier) stay bundled within the 4 KB budget.
  for (const [id, expectedSymbols] of [
    ["table", ["TableProps", "DataTable"]],
    ["calibrated-vernier", ["CalibratedVernierProps"]],
    ["agent-mesh", ["AgentMeshProps", "AgentMeshNode"]],
    ["approval-folio", ["ApprovalFolioProps", "RiskTier"]],
    [
      "diff-viewer",
      ["export declare function DiffViewer", "export type DiffRiskTier", "export type RiskTier"],
    ],
  ]) {
    const res = runResolver(project, "web", "--lookup", id);
    assert.equal(res.status, 0, `${id}: ${res.stderr}`);
    const body = JSON.parse(res.stdout);
    const bytes = Object.values(body.declarations).reduce(
      (sum, text) => sum + Buffer.byteLength(text ?? ""),
      0,
    );
    assert.ok(bytes <= 4096, `${id} declarations exceeded 4 KB budget (${bytes} B)`);
    const joined = Object.values(body.declarations)
      .filter((text) => typeof text === "string")
      .join("\n");
    for (const symbol of expectedSymbols) {
      assert.ok(joined.includes(symbol), `${id} lookup declarations must expose ${symbol}`);
    }
  }

  assert.equal(runResolver(project, "web", "--lookup", "nonexistent-control").status, 1);
  assert.equal(runResolver(project, "native").status, 1);

  rmSync(join(project, "node_modules", ".package-lock.json"));
  assert.equal(runResolver(project, "web").status, 1);
  assert.equal(runResolver(project, "web", "--inspect").status, 1);
});

test("an installed task, editable block and control share one set of verified imports and treatments", (t) => {
  const { project } = createInstalledFixture(t);
  const kit = join(project, "node_modules/@openboa/yogurt");
  const catalog = (name) => JSON.parse(readFileSync(join(kit, "catalog", `${name}.json`), "utf8"));
  const components = catalog("components");
  const blocks = catalog("blocks");
  const patterns = catalog("patterns").patterns;
  const treatments = catalog("motion");
  const ids = (items) => items.map((item) => item.id);

  const mixed = runResolver(
    project,
    "web",
    "--lookup",
    "agent-workspace",
    "pattern.review-decision",
    "agent-row",
    "agent-workspace",
  );
  assert.equal(mixed.status, 0, mixed.stderr);
  const selected = JSON.parse(mixed.stdout);
  assert.deepEqual(ids(selected.blocks), ["agent-workspace"]);
  assert.deepEqual(ids(selected.patterns), ["pattern.review-decision"]);
  const dependencies = [
    ...selected.blocks[0].components,
    ...patterns.find((p) => p.id === "pattern.review-decision").components,
  ];
  assert.deepEqual(ids(selected.components).sort(), [...new Set(dependencies)].sort());
  assert.equal(
    selected.components.find((c) => c.id === "agent-row").entry,
    "@openboa/yogurt/agent-row",
  );
  assert(!existsSync(join(project, "src")), "lookup must leave installation to the consumer");

  const all = runResolver(project, "web", "--lookup", ...ids(components), ...ids(blocks));
  assert.equal(all.status, 0, all.stderr);
  const result = JSON.parse(all.stdout);
  assert.deepEqual(ids(result.blocks), ids(blocks));
  assert.deepEqual(ids(result.components), ids(components));
  for (const item of [...result.components, ...result.blocks]) {
    const { role, treatment } = treatments.find((m) => m.id === item.id);
    assert.deepEqual(item.motion, { role, treatment }, item.id);
  }
  for (const block of result.blocks) {
    assert.equal(block.registry, join(kit, "registry", `${block.id}.json`));
    assert.equal(block.importStatement, undefined);
  }
  assert(
    Object.values(result.declarations).reduce((n, body) => n + Buffer.byteLength(body ?? ""), 0) <=
      4096,
  );
});

test("lookup respects the installed copy and distinguishes unavailable guidance from invalid data", (t) => {
  const { project } = createInstalledFixture(t);
  const kit = join(project, "node_modules/@openboa/yogurt");
  const motion = join(kit, "catalog/motion.json");
  const lookup = () => runResolver(project, "web", "--lookup", "metric-card");
  const rule = { id: "metric-card", role: "Outcome", treatment: "Keep the unit fixed." };
  writeFileSync(motion, JSON.stringify([rule]));
  assert.equal(JSON.parse(lookup().stdout).components[0].motion.treatment, rule.treatment);
  for (const invalid of [[rule, rule], [{ ...rule, treatment: " " }], {}]) {
    writeFileSync(motion, JSON.stringify(invalid));
    const bad = lookup();
    assert.equal(bad.status, 1);
    assert.match(bad.stderr, /motion/);
  }
  rmSync(motion);
  assert.equal(JSON.parse(lookup().stdout).components[0].motion, null);
  const registry = join(kit, "registry/project-workspace.json");
  writeFileSync(registry, readFileSync(join(kit, "registry/agent-workspace.json")));
  const broken = runResolver(project, "web", "--lookup", "project-workspace");
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /registry block for project-workspace/);
  assert.equal(lookup().status, 0);
});

test("web starter checks the pin, scopes new files and preserves edits", (t) => {
  const { project } = createInstalledFixture(t);
  const source = join(project, "src");
  mkdirSync(source);
  const local = "skills/yogurt-build-react-apps-and-ui/bin/start-web.mjs";
  const start = (path, entry = "bin/start-web.mjs") =>
    spawnSync(process.execPath, [join(PLUGIN_ROOT, entry), path], {
      cwd: project,
      encoding: "utf8",
      timeout: 15000,
    });
  for (const path of ["..", "node_modules", "missing"]) {
    assert.notEqual(start(path).status, 0);
  }
  const config = join(project, "yogurt.config.json");
  const valid = readFileSync(config);
  writeFileSync(config, JSON.stringify({ version: "unmatched" }));
  assert.notEqual(start("src").status, 0);
  const target = join(source, "yogurt");
  assert.ok(!existsSync(target));
  writeFileSync(config, valid);
  const result = start("src");
  assert.equal(result.status, 0, result.stderr);
  for (const file of ["Spread.jsx", "spread.css"]) {
    assert.deepEqual(
      readFileSync(join(target, file)),
      readFileSync(join(PLUGIN_ROOT, "references/examples", file)),
    );
  }
  mkdirSync(join(project, "other"));
  const alternate = start("other", local);
  assert.equal(alternate.status, 0, alternate.stderr);
  assert.equal(alternate.stdout, result.stdout.replace("src/yogurt", "other/yogurt"));
  assert.deepEqual(
    readFileSync(join(project, "other/yogurt/Spread.jsx")),
    readFileSync(join(target, "Spread.jsx")),
  );
  const edited = join(target, "Spread.jsx");
  writeFileSync(edited, "local composition");
  rmSync(join(target, "spread.css"));
  assert.notEqual(start("src").status, 0);
  assert.notEqual(start("src", local).status, 0);
  assert.equal(readFileSync(edited, "utf8"), "local composition");
  assert.ok(!existsSync(join(target, "spread.css")));
});
