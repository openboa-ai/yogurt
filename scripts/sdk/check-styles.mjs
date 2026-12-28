import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { assertNoPurgedCss } from "./dead-css-guard.mjs";
export function checkStyles() {
  // Design Stylesheet Discipline: @layer, 0 gradients, 0 undefined --boa-*, whitelist radii, 11px floor, keep-all, PRM
  const styleFiles = readdirSync("design/styles").filter((f) => f.endsWith(".css"));
  const definedBoaVars = new Set();
  const styleContents = styleFiles.map((file) => {
    const css = readFileSync(`design/styles/${file}`, "utf8");
    for (const m of css.matchAll(/(--boa-[a-z0-9-]+)\s*:/gi)) definedBoaVars.add(m[1]);
    return [file, css];
  });
  // An unresolved custom property discards the whole background or motion declaration.
  const guideRoles = new Set(
    styleContents.flatMap(([, css]) =>
      Array.from(css.matchAll(/(--yg-[a-z0-9-]+)\s*:/gi), (match) => match[1]),
    ),
  );
  for (const file of readdirSync("apps/guide", { recursive: true }).filter((name) =>
    name.endsWith(".css"),
  )) {
    const css = readFileSync(path.join("apps/guide", file), "utf8");
    for (const [, role] of css.matchAll(
      /var\((--yg-(?:motion-[\w-]+|[\w-]+-surface|control-regular|size-[\w-]+))\)/g,
    )) {
      assert(guideRoles.has(role), `apps/guide/${file} references undefined ${role}`);
    }
  }
  const ALLOWED_RADII = new Set([
    "0",
    "0px",
    "2px",
    "3px",
    "4px",
    "6px",
    "8px",
    "999px",
    "50%",
    "100%",
    "inherit",
  ]);
  for (const [file, css] of styleContents) {
    assert(css.includes("@layer"), `design/styles/${file} must declare @layer`);
    assert(
      !/(?:linear|radial|conic)-gradient\s*\(/i.test(css),
      `design/styles/${file} must not use CSS gradients`,
    );
    assert(
      !/filter\s*:\s*(?:blur|grayscale)\(/i.test(css),
      `design/styles/${file} must not use forbidden blur() or grayscale() filters`,
    );
    assert(
      !/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{\s*\*\s*\{/.test(css),
      `design/styles/${file} must not declare an unscoped global * reduced-motion override`,
    );
    assert(
      !/border(?:-[a-z-]+)?\s*:[^;]*var\(--yg-(?:brand|danger|warning|success|action|accent)\)/.test(
        css,
      ),
      `design/styles/${file} must not use chromatic borders (0% colored borders)`,
    );
    for (const banned of [
      "yg-status-pulse",
      "yg-task-ruler",
      "yg-glyph-orbit-spin",
      "yg-relay-travel",
      "yg-mesh-photon-glide",
      "yg-streaming-pulse",
    ]) {
      assert(
        !css.includes(banned),
        `design/styles/${file} must not retain infinite ambient animation ${banned}`,
      );
    }
    assert(
      !/(?:gray-green|--boa-field|--boa-ink|#f2f2ed|--radix-popper)/i.test(css),
      `design/styles/${file} contains removed legacy token`,
    );
    for (const m of css.matchAll(/var\(\s*(--boa-[a-z0-9-]+)\b/gi)) {
      assert(definedBoaVars.has(m[1]), `design/styles/${file} references undefined token ${m[1]}`);
    }
    assert(
      !/overflow-wrap:\s*anywhere/i.test(css),
      `design/styles/${file} must use overflow-wrap: break-word, not anywhere`,
    );
    if (file.startsWith("ui") || file === "core.css" || file === "agent-kit.css") {
      assert(
        !/cv0[234]|ss01/i.test(css),
        `design/styles/${file} must not declare unsupported OpenType feature tags`,
      );
      assertNoPurgedCss(file, css);
      for (const m of css.matchAll(/([^{}]*(?::disabled|\[data-disabled\])[^{}]*)\{([^}]*)\}/gi)) {
        const body = m[2];
        assert(
          !/opacity:\s*0?\.[1-9]/i.test(body),
          `design/styles/${file} uses opacity haze on disabled control: ${m[1].trim()}`,
        );
      }
      for (const m of css.matchAll(/font-size:\s*([0-9.]+)px/gi)) {
        const px = Number(m[1]);
        assert(
          Number.isInteger(px) && px >= 11,
          `design/styles/${file} has sub-11px or fractional font-size: ${m[0]}`,
        );
      }
      for (const m of css.matchAll(/border-radius:\s*([^;}]+)(?:;|})/gi)) {
        const val = m[1].trim();
        if (
          !val ||
          val.includes("var(") ||
          val.includes("calc(") ||
          val.includes("min(") ||
          val.includes("max(")
        )
          continue;
        for (const token of val.split(/\s+/)) {
          if (token === "/") continue;
          assert(
            ALLOWED_RADII.has(token),
            `design/styles/${file} contains off-scale border-radius: ${val}`,
          );
        }
      }
      if (
        file !== "ui.css" &&
        file !== "ui-tokens.css" &&
        file !== "core.css" &&
        file !== "agent-kit.css"
      ) {
        if (/@keyframes|transition:/i.test(css)) {
          assert(
            css.includes("prefers-reduced-motion"),
            `design/styles/${file} animates without a prefers-reduced-motion guard`,
          );
        }
      }
    }
  }
  assert(
    !readFileSync("design/styles/ui-core.css", "utf8").includes('.yg-button[data-tone="accent"]'),
    "Button must not expose Terracotta accent filled tone",
  );
  const inlineStyleSheet = (file, seen = new Set()) => {
    const normalized = path.posix.normalize(file);
    assert(!seen.has(normalized), `Cyclic CSS @import detected at design/styles/${normalized}`);
    const nextSeen = new Set(seen);
    nextSeen.add(normalized);
    const dir = path.posix.dirname(normalized);
    return readFileSync(`design/styles/${normalized}`, "utf8").replace(
      /^@import\s+"\.\/([^"]+)";$/gm,
      (_, imported) =>
        inlineStyleSheet(dir === "." ? imported : path.posix.join(dir, imported), nextSeen),
    );
  };
  const coreBundleCss = inlineStyleSheet("core.css");
  assert(
    coreBundleCss.includes(".yg-viewport-shutter"),
    "Tier-2 core.css must include .yg-viewport-shutter for standalone runViewportShutter",
  );
  assert(
    coreBundleCss.includes("html[data-yg-viewport-wipe]::view-transition-new(root)"),
    "Tier-2 core.css must include viewport dot-wipe view-transition rules",
  );
  for (const agentKitSelector of [
    ".yg-composer",
    ".yg-command-bar",
    ".yg-mention-surface",
    ".yg-streaming-reply",
    ".yg-streaming-status",
    ".yg-tool-step",
    ".yg-run-control-state",
    ".yg-runtime-preview",
    ".yg-artifact-preview",
    ".yg-run-inspector-layout",
    ".yg-agent-row",
    ".yg-workspace-row-body",
    ".yg-fleet-run-item",
    ".yg-diff-file",
    ".yg-activity-island",
    ".yg-agent-mesh",
    ".yg-trajectory",
    ".yg-approval-folio",
  ]) {
    assert(
      !coreBundleCss.includes(agentKitSelector),
      `Tier-2 core.css must remain free of Tier-3 Agent-Kit selector ${agentKitSelector}`,
    );
  }
  for (const entry of readdirSync("packages/web/src", { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || (!entry.name.endsWith(".ts") && !entry.name.endsWith(".tsx"))) continue;
    const rel = `${entry.parentPath}/${entry.name}`;
    assert(
      !readFileSync(rel, "utf8").includes("feGaussianBlur"),
      `${rel} must not render forbidden SVG <feGaussianBlur>`,
    );
  }
}
