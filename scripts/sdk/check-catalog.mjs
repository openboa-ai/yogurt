import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
export async function checkCatalog({ catalog, terms, root, json }) {
  // 2-Tier Component Catalog, Agent-Kit Export & Registry Parity
  assert.equal(new Set(terms.map((t) => t.id)).size, terms.length);
  assert.equal(new Set(catalog.map((e) => e.id)).size, catalog.length);
  const componentById = new Map(catalog.map((entry) => [entry.id, entry]));
  const componentIds = new Set(componentById.keys());
  const VALID_Z_ROLES = new Set([
    "z-groove",
    "z-recessed",
    "z-ground",
    "z-raised",
    "z-thumb",
    "z-overlay",
    "ambient",
  ]);
  for (const entry of catalog) {
    assert(
      entry.tier === "core" || entry.tier === "agent-kit",
      `component ${entry.id} missing valid tier`,
    );
    assert(
      entry.status === "stable" || entry.status === "deprecated",
      `component ${entry.id} must have status="stable" or "deprecated"`,
    );
    if (entry.status === "deprecated") {
      assert(
        Array.isArray(entry.replacedBy) &&
          entry.replacedBy.length > 0 &&
          new Set(entry.replacedBy).size === entry.replacedBy.length &&
          entry.replacedBy.every(
            (target) =>
              typeof target === "string" &&
              target !== entry.id &&
              componentById.get(target)?.status === "stable",
          ),
        `deprecated component ${entry.id} must declare unique non-empty replacedBy targeting stable catalog IDs`,
      );
    } else {
      assert.equal(
        entry.replacedBy,
        undefined,
        `stable component ${entry.id} must not declare replacedBy`,
      );
    }
    assert(
      VALID_Z_ROLES.has(entry.zRole),
      `component ${entry.id} has invalid zRole=${entry.zRole}`,
    );
    assert(!Object.hasOwn(entry, "densitySupport"), `${entry.id} must use shared spacing`);
    const sdk = await import(new URL(`packages/web/dist/entries/${entry.id}.js`, root).href);
    assert(Object.hasOwn(sdk, entry.name), `${entry.id} must export ${entry.name}`);
    assert(entry.guidance, `${entry.id} needs product guidance`);
    const { useWhen, combineWith, avoid, verify, check } = entry.guidance;
    assert(
      typeof check === "string" && check.trim() && check !== useWhen,
      `${entry.id} needs a task check`,
    );
    assert(typeof useWhen === "string" && useWhen.trim(), entry.id);
    assert(typeof avoid === "string" && avoid.trim(), entry.id);
    assert(
      Array.isArray(combineWith) &&
        combineWith.every((id) => componentIds.has(id) && id !== entry.id),
      entry.id,
    );
    assert(
      Array.isArray(verify) &&
        verify.length > 0 &&
        verify.every((state) => typeof state === "string" && state.trim()),
      entry.id,
    );
  }

  const exportedAgentKit = await import(new URL("packages/web/dist/agent-kit.js", root).href);
  for (const entry of catalog.filter((e) => e.tier === "agent-kit")) {
    assert.equal(
      typeof exportedAgentKit[entry.name],
      "function",
      `@openboa/yogurt/agent-kit missing ${entry.name}`,
    );
  }

  const blocks = json("catalog/blocks.json");
  const motion = json("catalog/motion.json");
  assert.deepEqual(
    motion.map(({ id }) => id),
    [...catalog, ...blocks].map(({ id }) => id),
  );
  const motionRoles = new Set([
    "Still",
    "Press",
    "Field",
    "Selection",
    "Layer",
    "Direct",
    "Outcome",
    "Presence",
    "Composition",
  ]);
  for (const entry of motion) {
    assert(entry.treatment.trim().length > 0, entry.id);
    assert(motionRoles.has(entry.role), entry.id);
    assert.deepEqual(Object.keys(entry).sort(), ["id", "role", "treatment"]);
  }
  for (const block of blocks) {
    assert(!componentIds.has(block.id), block.id);
    const recipe = await import(`@openboa/yogurt/recipes/${block.id}`);
    assert.equal(typeof recipe[block.name], "function", block.id);
    assert(existsSync(`packages/web/dist/recipes/${block.id}/web.d.ts`), block.id);
    for (const id of [...block.components]) assert(componentIds.has(id), id);
    const entry = json(`registry/${block.id}.json`);
    assert.equal(entry.type, "registry:block");
    assert.equal(
      entry.files[0].content,
      readFileSync(`packages/recipes/${block.id}/web.tsx`, "utf8"),
    );
  }
  for (const { id, name, exports = [] } of catalog) {
    assert(existsSync(`packages/web/dist/entries/${id}.js`));
    assert(existsSync(`packages/web/dist/entries/${id}.d.ts`));
    assert(json(`registry/${id}.json`).files[0].content.includes(`@openboa/yogurt/${id}`));
    const entry = await import(new URL(`packages/web/dist/entries/${id}.js`, root).href);
    assert.equal(typeof entry[name], "function", `${id} / ${name}`);
    for (const symbol of exports)
      assert.ok(
        typeof entry[symbol] === "function" || Array.isArray(entry[symbol]),
        `${id} / ${symbol} expected function or array, got ${typeof entry[symbol]}`,
      );
  }
  const oversizedDeclarations = [];
  let declarationCount = 0;
  for (const rel of readdirSync("packages/web/dist", { recursive: true })) {
    const file = String(rel);
    if (!file.endsWith(".d.ts")) continue;
    declarationCount += 1;
    const size = Buffer.byteLength(
      readFileSync(path.join("packages/web/dist", file), "utf8"),
      "utf8",
    );
    if (size > 4096) oversizedDeclarations.push(`${file} (${size} B)`);
  }
  assert.ok(declarationCount > 0, "Expected generated .d.ts files under packages/web/dist");
  assert.deepEqual(
    oversizedDeclarations,
    [],
    `Generated declarations exceed resolve-sdk 4096-byte budget: ${oversizedDeclarations.join(", ")}`,
  );
  const noticesTxt = readFileSync("packages/web/dist/THIRD-PARTY-NOTICES.txt", "utf8");
  assert(
    !noticesTxt.includes("@openai/apps-sdk-ui"),
    "Built bundle must not include @openai/apps-sdk-ui",
  );
  assert(
    !noticesTxt.includes("react-day-picker"),
    "Built bundle must not include react-day-picker",
  );
  assert(
    !readFileSync("packages/web/src/controls/feedback.tsx", "utf8").includes("@openai/apps-sdk-ui"),
    "Badge must not depend on @openai/apps-sdk-ui",
  );
  return blocks;
}
