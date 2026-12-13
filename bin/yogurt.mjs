#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { checkProject } from "./check-project.mjs";
import { installFiles } from "./install/files.mjs";

const kit = fileURLToPath(new URL("../", import.meta.url)),
  args = process.argv.slice(2),
  catalog = JSON.parse(readFileSync(join(kit, "catalog/components.json")));
const blocks = JSON.parse(readFileSync(join(kit, "catalog/blocks.json")));
const usage =
  "yogurt check [--dir project] | yogurt list | yogurt add <component-or-block> --target web [--dir project]";
function run() {
  if (args[0] === "check") {
    const at = args.indexOf("--dir");
    console.log(checkProject(resolve(at < 0 ? "." : args[at + 1]), kit));
    return;
  }
  if (args[0] === "list") {
    for (const item of [...catalog, ...blocks])
      console.log(`${item.id}  ${item.description ?? item.guidance?.useWhen ?? ""}`);
    return;
  }
  if (args[0] === "add" && args[1] === "conversation-panel") {
    throw Error(
      "This recipe has been retired. Use yogurt add work-direction --target web and bind the edit to the object's revision.",
    );
  }
  const block = blocks.find((e) => e.id === args[1]);
  const item = block ?? catalog.find((e) => e.id === args[1]);
  if (args[0] !== "add" || !item) throw Error(usage);
  const flag = (name) => {
    const i = args.indexOf(name);
    return i < 0 ? undefined : args[i + 1];
  };
  const target = flag("--target") ?? "web",
    project = resolve(flag("--dir") ?? ".");
  if (target !== "web") throw Error(usage);
  const entry = JSON.parse(readFileSync(join(kit, "registry", `${item.id}.json`)));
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
