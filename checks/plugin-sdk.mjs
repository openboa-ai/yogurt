import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const [candidateConsumer, previousConsumer, archivePath] = process.argv
  .slice(2)
  .map((path) => resolve(path));
if (!candidateConsumer || !previousConsumer || !archivePath) {
  throw Error(
    "Usage: node checks/plugin-sdk.mjs <candidate-npm-project> <previous-npm-project> <candidate-archive>",
  );
}
const source = fileURLToPath(new URL("../plugins/yogurt", import.meta.url));
const root = mkdtempSync(join(tmpdir(), "yogurt-plugin-"));
const plugin = join(root, "plugin");
const resolver = join(plugin, "bin/resolve-sdk.mjs");

function result(project, target, ...options) {
  const run = spawnSync(process.execPath, [resolver, project, target, ...options], {
    cwd: project,
    encoding: "utf8",
  });
  if (run.error) throw run.error;
  return run;
}

function inspect(project, target) {
  const run = result(project, target, "--inspect");
  assert.equal(run.status, 0, run.stderr);
  return JSON.parse(run.stdout);
}

function config(project, data) {
  writeFileSync(join(project, "yogurt.config.json"), JSON.stringify(data));
}

try {
  cpSync(source, plugin, { recursive: true });
  const manifest = JSON.parse(readFileSync(join(plugin, ".codex-plugin/plugin.json"), "utf8"));
  for (const name of [
    "yogurt-ui",
    "yogurt-build-react-apps-and-ui",
    "yogurt-review",
    "yogurt-feedback",
  ]) {
    assert(existsSync(join(plugin, manifest.skills, name, "SKILL.md")), name);
  }

  const web = join(root, "web");
  cpSync(candidateConsumer, web, { recursive: true });
  const candidateVersion = JSON.parse(
    readFileSync(join(web, "node_modules/@openboa/yogurt/package.json"), "utf8"),
  ).version;
  config(web, { version: candidateVersion });
  const installed = result(web, "web");
  assert.equal(installed.status, 0, installed.stderr);
  const observed = JSON.parse(installed.stdout);
  assert.equal(observed.version, candidateVersion);
  assert.equal(observed.formatVersion, 1);
  assert(observed.design.endsWith("/web/node_modules/@openboa/yogurt/DESIGN.md"));
  const ready = inspect(web, "web");
  assert.equal(ready.status, "compatible");
  assert.equal(ready.resources["DESIGN.md"], observed.design);
  assert.deepEqual(ready.missing, []);
  const webGuide = result(web, "web", "--agent-guide");
  assert.equal(webGuide.status, 0, webGuide.stderr);
  assert.match(webGuide.stdout, /node_modules\/@openboa\/yogurt\/DESIGN\.md/);
  assert.match(webGuide.stdout, /\bStatus\x60 \| \x60@openboa\/yogurt\/status\x60/);
  assert.match(
    webGuide.stdout,
    /yogurt-ui.*yogurt-build-react-apps-and-ui.*yogurt-review.*yogurt-feedback/,
  );
  assert.doesNotMatch(webGuide.stdout, /@openboa\/yogurt\/feedback/);
  for (const file of ["workspace-patterns", "screen-composition", "motion"]) {
    assert(webGuide.stdout.includes(`node_modules/@openboa/yogurt/docs/${file}.md`));
  }
  assert.match(webGuide.stdout, /work-direction/);
  assert.match(webGuide.stdout, /AgentMesh.*@openboa\/yogurt\/agent-mesh/);
  assert.match(webGuide.stdout, /WorkEvent.*@openboa\/yogurt\/execution-timeline/);
  assert(!webGuide.stdout.includes("@openboa/yogurt/work-direction"));
  assert(!webGuide.stdout.includes(web));
  assert(!existsSync(join(web, "AGENTS.md")));
  console.log(`Pinned Web instruction index is ${Buffer.byteLength(webGuide.stdout)} bytes.`);
  // Older pins can carry the same version number without the work-direction block.
  const blocks = join(observed.kit, "catalog/blocks.json");
  const catalogText = readFileSync(blocks, "utf8");
  writeFileSync(
    blocks,
    JSON.stringify(JSON.parse(catalogText).filter((block) => block.id !== "work-direction")),
  );
  const legacyGuide = result(web, "web", "--agent-guide");
  assert.equal(legacyGuide.status, 0, legacyGuide.stderr);
  assert.doesNotMatch(legacyGuide.stdout, /work-direction|variant="pulse"/);
  writeFileSync(blocks, catalogText);
  const focused = result(
    web,
    "web",
    "--lookup",
    "pattern.review-decision",
    "pattern.track-request",
    "confirm-dialog",
  );
  assert.equal(focused.status, 0, focused.stderr);
  const review = JSON.parse(focused.stdout);
  assert.equal(review.revision, observed.revision);
  assert.deepEqual(
    review.patterns.map((item) => item.id),
    ["pattern.review-decision", "pattern.track-request"],
  );
  const dialog = review.components.find((item) => item.id === "confirm-dialog");
  const receipt = review.components.find((item) => item.id === "receipt");
  assert.equal(dialog.entry, "@openboa/yogurt/confirm-dialog");
  assert.deepEqual(dialog.names, ["ConfirmDialog"]);
  assert.equal(
    dialog.importStatement,
    'import { ConfirmDialog } from "@openboa/yogurt/confirm-dialog";',
  );
  assert.equal(receipt.types, dialog.types);
  assert.equal(receipt.importStatement, 'import { Receipt } from "@openboa/yogurt/receipt";');
  const status = review.components.find((item) => item.id === "status");
  const resultEntry = review.components.find((item) => item.id === "empty-result");
  assert.equal(status.importStatement, 'import { Status } from "@openboa/yogurt/status";');
  assert.equal(
    resultEntry.importStatement,
    'import { EmptyResult } from "@openboa/yogurt/empty-result";',
  );
  const verifyImports = `for (const item of JSON.parse(process.argv[1])) { const actual = await import(item.entry); for (const name of item.names) if (!(name in actual)) throw Error(item.entry + " does not export " + name); }`;
  const imported = spawnSync(
    process.execPath,
    ["--input-type=module", "-e", verifyImports, JSON.stringify(review.components)],
    { cwd: web, encoding: "utf8" },
  );
  assert.equal(imported.status, 0, imported.stderr);
  assert.match(review.declarations[dialog.types], /export declare function Receipt/);
  assert.equal(review.components.filter((item) => item.id === "confirm-dialog").length, 1);
  assert(
    Object.values(review.declarations).reduce(
      (total, body) => total + Buffer.byteLength(body ?? ""),
      0,
    ) <= 4096,
  );
  console.log(
    `Combined decision and receipt lookup emits ${Buffer.byteLength(focused.stdout)} bytes.`,
  );
  const activity = result(web, "web", "--lookup", "agent-mesh", "execution-timeline");
  assert.equal(activity.status, 0, activity.stderr);
  const runtime = spawnSync(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      verifyImports,
      JSON.stringify(JSON.parse(activity.stdout).components),
    ],
    { cwd: web, encoding: "utf8" },
  );
  assert.equal(runtime.status, 0, runtime.stderr);
  const unknown = result(web, "web", "--lookup", "not-an-installed-component");
  assert.equal(unknown.status, 1);
  assert.match(unknown.stderr, /Unknown installed pattern or component/);
  assert.match(unknown.stderr, /DESIGN\.md.*--list/);
  assert.doesNotMatch(unknown.stderr, /Check the consumer’s compatible/);
  const composition = readFileSync(join(observed.kit, "docs/screen-composition.md"), "utf8");
  assert.match(composition, /### Collections and detail/);
  assert.match(composition, /### Settings/);
  assert.match(composition, /### Autonomous workspace/);
  const find = result(web, "web", "--lookup", "pattern.find-records", "top", "list-row");
  assert.equal(find.status, 0, find.stderr);
  assert.match(find.stdout, /@openboa\/yogurt\/top/);
  const sdkManifest = JSON.parse(readFileSync(join(observed.kit, "package.json"), "utf8"));
  const missingTypes = join(observed.kit, sdkManifest.exports["./*"].types.replace("*", "receipt"));
  renameSync(missingTypes, `${missingTypes}.disabled`);
  const missing = result(web, "web", "--lookup", "receipt");
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /missing the types entry for @openboa\/yogurt\/receipt/);
  renameSync(`${missingTypes}.disabled`, missingTypes);

  const previous = join(root, "previous");
  cpSync(previousConsumer, previous, { recursive: true });
  config(previous, { version: "0.1.0-local.15" });
  const incompatible = result(previous, "web");
  assert.equal(incompatible.status, 1);
  assert.match(incompatible.stderr, /SDK 0\.1\.0-local\.15.*Supported pairs/);
  assert.match(incompatible.stderr, /--inspect/);
  const incomplete = inspect(previous, "web");
  assert.equal(incomplete.version, "0.1.0-local.15");
  assert.equal(incomplete.status, "missing-resources");
  assert(
    incomplete.resources["DESIGN.md"].endsWith("/previous/node_modules/@openboa/yogurt/DESIGN.md"),
  );
  assert(incomplete.missing.includes("catalog/patterns.json"));
  assert(incomplete.missing.includes("scripts/describe-pattern.mjs"));
  assert.equal(result(previous, "web", "--lookup", "button").status, 1);
  const npmLock = join(web, "node_modules/.package-lock.json");
  renameSync(npmLock, `${npmLock}.disabled`);
  assert.equal(result(web, "web").status, 1);
  assert.equal(result(web, "web", "--inspect").status, 1);
  renameSync(`${npmLock}.disabled`, npmLock);
  assert.equal(result(web, "web").status, 0);
  const catalog = join(web, "node_modules/@openboa/yogurt/catalog/patterns.json");
  writeFileSync(catalog, "{ malformed");
  assert.equal(inspect(web, "web").status, "invalid-catalog");
  writeFileSync(catalog, '{"formatVersion":999}');
  assert.equal(inspect(web, "web").status, "incompatible");

  assert.equal(result(web, "native").status, 1);
  console.log(
    "Isolated plugin resolved its pinned React SDK and rejected invalid or edited inputs.",
  );
} finally {
  rmSync(root, { recursive: true });
}
