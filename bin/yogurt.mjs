#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { checkProject } from "./check-project.mjs";
import { installFiles } from "./install/files.mjs";

const kit = fileURLToPath(new URL("../", import.meta.url)),
  args = process.argv.slice(2),
  catalog = JSON.parse(readFileSync(join(kit, "catalog/components.json")));
const blocks = JSON.parse(readFileSync(join(kit, "catalog/blocks.json")));
const SAFE_ID = /^[a-z0-9-]+$/;
const usage =
  "yogurt check [--dir project] | yogurt list | yogurt add <component-or-block> --target web [--dir project]";

function parseCommand(rest, options) {
  let parsed;
  try {
    parsed = parseArgs({
      args: rest,
      options,
      strict: true,
      allowPositionals: true,
      allowNegative: false,
    });
  } catch (err) {
    throw Error(`${err.message} ${usage}`);
  }
  const single = {};
  for (const [name, list] of Object.entries(parsed.values)) {
    if (Array.isArray(list)) {
      if (list.length > 1) throw Error(`Duplicate option --${name}. ${usage}`);
      const val = list[0];
      if (val === "") throw Error(`Missing value for --${name}. ${usage}`);
      single[name] = val;
    } else {
      single[name] = list;
    }
  }
  return { values: single, positionals: parsed.positionals };
}

function run() {
  const [command, ...rest] = args;
  if (command === "check") {
    const { values, positionals } = parseCommand(rest, {
      dir: { type: "string", multiple: true },
    });
    if (positionals.length > 0) throw Error(usage);
    console.log(checkProject(resolve(values.dir ?? "."), kit));
    return;
  }
  if (command === "list") {
    const { positionals } = parseCommand(rest, {});
    if (positionals.length > 0) throw Error(usage);
    for (const item of [...catalog, ...blocks])
      console.log(`${item.id}  ${item.description ?? item.guidance?.useWhen ?? ""}`);
    return;
  }
  if (command !== "add") throw Error(usage);
  const { values, positionals } = parseCommand(rest, {
    dir: { type: "string", multiple: true },
    target: { type: "string", multiple: true },
  });
  if (positionals.length !== 1) throw Error(usage);
  const [id] = positionals;
  if (id === "conversation-panel") {
    throw Error(
      "This recipe has been retired. Use yogurt add work-direction --target web and bind the edit to the object's revision.",
    );
  }
  const block = blocks.find((e) => e.id === id);
  const item = block ?? catalog.find((e) => e.id === id);
  if (!item || !SAFE_ID.test(item.id)) throw Error(usage);
  const target = values.target ?? "web",
    project = resolve(values.dir ?? ".");
  if (target !== "web") throw Error(usage);
  const entry = JSON.parse(readFileSync(join(kit, "registry", `${item.id}.json`)));
  if (
    !Array.isArray(entry.files) ||
    entry.files.length !== 1 ||
    typeof entry.files[0]?.content !== "string"
  ) {
    throw Error(`Registry entry ${item.id} must declare a single installable file.`);
  }
  const dir = block ? "blocks" : "ui";
  const files = new Map([
    [`src/components/${dir}/${item.id}.tsx`, Buffer.from(entry.files[0].content)],
  ]);
  const added = installFiles(project, files);
  console.log(`${(added ? "Added " : "Already installed ") + item.name} (${target}).`);
}
try {
  run();
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
}
