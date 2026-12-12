import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { brandCss } from "./brand.mjs";
import { dtcgTokens } from "./dtcg.mjs";
import { logoSvgArtifacts, serviceOpticalSvgArtifacts, syncCompanyOpenerSvg } from "./logos.mjs";
import { nativeSurfaceArtifacts } from "./native.mjs";
import { tailwindThemeCss } from "./tailwind.mjs";
import { uiTokens } from "./ui.mjs";

const repository = fileURLToPath(new URL("../../", import.meta.url));

export function generateTokens({ root = repository, check = false, target = "all" } = {}) {
  const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), "utf8"));
  const sources = readJson("catalog/brand.json").sources;
  const brand = readJson(sources.primitives);
  const outputs = new Map();
  if (target !== "ui") outputs.set("design/styles/tokens.css", brandCss(brand));
  if (target !== "brand") {
    const ui = readJson(sources.roles);
    outputs.set("design/styles/ui-tokens.css", uiTokens(brand, ui));
    const cells = Object.entries(ui.motionCell).map(([role, px]) => `  ${role}: ${px},`);
    outputs.set(
      "packages/web/src/foundation/motion-cells.ts",
      `// Generated from design/tokens/ui.json. CSS pixels between cell centers.\nexport const motionCell = {\n${cells.join("\n")}\n} as const;\nexport const SWEEP_DURATION_MS = ${ui.motion.sweep};\n`,
    );
    if (target === "all") {
      outputs.set("design/styles/tailwind-theme.css", tailwindThemeCss(brand, ui));
      outputs.set("design/tokens/tokens.dtcg.json", dtcgTokens(brand, ui));
      const native = nativeSurfaceArtifacts(brand, ui);
      outputs.set("design/tokens/native/macos-surfaces.json", native.json);
      outputs.set("design/tokens/native/YogurtSurfaceTokens.h", native.header);
      if (existsSync(resolve(root, "design/assets/logo"))) {
        for (const [logoPath, svg] of Object.entries(logoSvgArtifacts(brand))) {
          outputs.set(logoPath, svg);
        }
      }
      if (existsSync(resolve(root, "design/assets/projects"))) {
        for (const [projPath, svg] of Object.entries(serviceOpticalSvgArtifacts(brand))) {
          outputs.set(projPath, svg);
        }
      }
      const openerPath = "design/assets/applications/company-opener.svg";
      if (existsSync(resolve(root, openerPath))) {
        outputs.set(
          openerPath,
          syncCompanyOpenerSvg(readFileSync(resolve(root, openerPath), "utf8"), brand),
        );
      }
    }
  }
  const changed = [];
  for (const [path, source] of outputs) {
    const file = resolve(root, path);
    if (existsSync(file) && readFileSync(file, "utf8") === source) continue;
    if (check) changed.push(path);
    else {
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, source);
    }
  }
  if (changed.length) {
    throw Error(
      `Regenerate shared design tokens with npm run tokens. Stale output: ${changed.join(", ")}`,
    );
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  generateTokens({ check: process.argv.includes("--check") });
}
