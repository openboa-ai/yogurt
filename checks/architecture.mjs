import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SDK_SRC = path.join(ROOT, "packages", "web", "src");
const STANDARDS_DOC = "docs/engineering/standards.md";

const GENERATED_SDK_FILES = new Set([
  "packages/web/src/index.ts",
  "packages/web/src/foundation/words.ts",
  "packages/web/src/identity/art-data.ts",
  "packages/web/src/identity/agent-family-data.ts",
  "packages/web/src/identity/agent-motion-data.ts",
  "packages/web/src/identity/avatar-pose-data.ts",
]);

const ALLOWED_SDK_LAYER_IMPORTS = {
  foundation: new Set(["foundation"]),
  controls: new Set(["foundation", "controls"]),
  identity: new Set(["foundation", "identity"]),
  patterns: new Set(["foundation", "controls", "identity", "patterns"]),
};

const TOP_LEVEL_SIDE_EFFECT_ROOTS = new Set(["document", "customElements"]);
const TOP_LEVEL_WINDOW_MUTATIONS = new Set(["addEventListener", "removeEventListener"]);
const ESCAPE_COMMENT_RE = /@ts-(?:ignore|expect-error|nocheck)\b/;
const PRIVATE_SDK_IMPORT_RE =
  /(?:^|\/)packages\/web\/(?:src\/(?:foundation|controls|identity|patterns)\/|dist\/)/;

function toPosix(filePath) {
  return filePath.replaceAll("\\", "/");
}

export function formatDiag(location, principle, problem, fix) {
  return `${location}: [Principle #${principle}] ${problem} -> HOW TO FIX: ${fix} See ${STANDARDS_DOC}.`;
}

function isGeneratedSdkFile(relPosix) {
  return GENERATED_SDK_FILES.has(relPosix) || relPosix.startsWith("packages/web/src/entries/");
}

function parseTsSource(relFile, content) {
  const kind = relFile.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  return ts.createSourceFile(relFile, content, ts.ScriptTarget.Latest, true, kind);
}

function lineOfNode(sf, node) {
  return sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
}

function walkCodeFiles(baseDir, extensions, excludeDirs = new Set()) {
  const results = [];
  if (!existsSync(baseDir)) return results;
  const visit = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (excludeDirs.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        visit(full);
      } else if (entry.isFile() && extensions.has(path.extname(entry.name))) {
        results.push(full);
      }
    }
  };
  visit(baseDir);
  return results.sort();
}

function resolveSdkModule(fromFile, specifier) {
  if (!specifier.startsWith(".")) return null;
  const base = path.resolve(path.dirname(fromFile), specifier);
  const stem = base.endsWith(".js") ? base.slice(0, -3) : base;
  for (const candidate of [`${stem}.ts`, `${stem}.tsx`, base]) {
    if (existsSync(candidate)) {
      const rel = toPosix(path.relative(SDK_SRC, candidate));
      if (!rel.startsWith("..")) return rel;
    }
  }
  return null;
}

function sdkLayerOf(sdkRelPosix) {
  const first = sdkRelPosix.split("/")[0];
  return Object.hasOwn(ALLOWED_SDK_LAYER_IMPORTS, first) ? first : null;
}

function collectModuleSpecifiers(sf) {
  const specs = [];
  const visit = (node) => {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      specs.push({ node: node.moduleSpecifier, value: node.moduleSpecifier.text });
    } else if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword &&
      node.arguments.length === 1 &&
      ts.isStringLiteral(node.arguments[0])
    ) {
      specs.push({ node: node.arguments[0], value: node.arguments[0].text });
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return specs;
}

export function auditSdkLayers(files) {
  const problems = [];
  const graph = new Map();

  for (const fullPath of files) {
    const sdkRel = toPosix(path.relative(SDK_SRC, fullPath));
    const repoRel = toPosix(path.relative(ROOT, fullPath));
    const srcLayer = sdkLayerOf(sdkRel);
    const sf = parseTsSource(repoRel, readFileSync(fullPath, "utf8"));
    const edges = new Set();
    graph.set(sdkRel, edges);

    for (const { node, value } of collectModuleSpecifiers(sf)) {
      const resolved = resolveSdkModule(fullPath, value);
      if (!resolved) continue;
      edges.add(resolved);
      if (!srcLayer) continue;
      const dstLayer = sdkLayerOf(resolved);
      const allowed = ALLOWED_SDK_LAYER_IMPORTS[srcLayer];
      if (!dstLayer || !allowed.has(dstLayer)) {
        const targetDesc = dstLayer ?? resolved;
        problems.push(
          formatDiag(
            `${repoRel}:${lineOfNode(sf, node)}`,
            3,
            `Forbidden SDK layer import "${srcLayer}" -> "${targetDesc}" (${value}).`,
            `Keep imports unidirectional along foundation -> controls|identity -> patterns -> entries.`,
          ),
        );
      }
    }
  }

  const visited = new Set();
  const active = new Set();
  const dfs = (node, trail) => {
    visited.add(node);
    active.add(node);
    for (const next of graph.get(node) ?? []) {
      if (active.has(next)) {
        const cycle = [...trail.slice(trail.indexOf(next)), next].join(" -> ");
        problems.push(
          formatDiag(
            `packages/web/src/${node}`,
            3,
            `Circular SDK import cycle detected: ${cycle}.`,
            "Extract shared pure types or helpers downward into packages/web/src/foundation/.",
          ),
        );
      } else if (!visited.has(next)) {
        dfs(next, [...trail, next]);
      }
    }
    active.delete(node);
  };

  for (const node of [...graph.keys()].sort()) {
    if (!visited.has(node)) dfs(node, [node]);
  }

  return problems;
}

function isStaticLiteralExpression(expr) {
  if (
    ts.isStringLiteral(expr) ||
    ts.isNoSubstitutionTemplateLiteral(expr) ||
    ts.isNumericLiteral(expr)
  ) {
    return true;
  }
  if (ts.isPrefixUnaryExpression(expr) && ts.isNumericLiteral(expr.operand)) {
    return true;
  }
  return false;
}

function stylePropName(prop) {
  if (ts.isIdentifier(prop.name)) return prop.name.text;
  if (ts.isStringLiteral(prop.name)) return prop.name.text;
  return null;
}

export function auditSourceText(relFile, content, options = {}) {
  const {
    checkConsumerImports = false,
    checkAssertions = false,
    checkPureImports = false,
    checkStaticStyles = false,
  } = options;
  const problems = [];
  const sf = parseTsSource(relFile, content);

  const lines = content.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    if (ESCAPE_COMMENT_RE.test(lines[i])) {
      problems.push(
        formatDiag(
          `${relFile}:${i + 1}`,
          2,
          "TypeScript suppression directive (@ts-ignore/@ts-expect-error/@ts-nocheck) is forbidden.",
          "Fix the underlying type contract instead of suppressing compiler checks.",
        ),
      );
    }
  }

  if (checkConsumerImports) {
    for (const { node, value } of collectModuleSpecifiers(sf)) {
      const normalized = value.replaceAll("\\", "/");
      const resolvedPath = value.startsWith(".")
        ? toPosix(path.relative(ROOT, path.resolve(ROOT, path.dirname(relFile), value)))
        : normalized;
      if (PRIVATE_SDK_IMPORT_RE.test(resolvedPath) || PRIVATE_SDK_IMPORT_RE.test(normalized)) {
        problems.push(
          formatDiag(
            `${relFile}:${lineOfNode(sf, node)}`,
            1,
            `Private SDK internal import "${value}" bypasses public @openboa/yogurt entries.`,
            `Import from "@openboa/yogurt", "@openboa/yogurt/agent-kit", or a documented subpath export.`,
          ),
        );
      }
    }
  }

  const visit = (node, insideFunction) => {
    if (ts.isEnumDeclaration(node)) {
      problems.push(
        formatDiag(
          `${relFile}:${lineOfNode(sf, node)}`,
          2,
          `TypeScript enum "${node.name.text}" is forbidden.`,
          "Replace enum with a string literal union or an `as const` lookup object.",
        ),
      );
    }

    if (ts.isExportAssignment(node)) {
      problems.push(
        formatDiag(
          `${relFile}:${lineOfNode(sf, node)}`,
          6,
          "Default export is forbidden in authored TS/TSX modules.",
          "Use named exports consistently across SDK, recipe, and guide modules.",
        ),
      );
    } else if (
      (ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node)) &&
      node.modifiers?.some((mod) => mod.kind === ts.SyntaxKind.DefaultKeyword)
    ) {
      problems.push(
        formatDiag(
          `${relFile}:${lineOfNode(sf, node)}`,
          6,
          "Default export declaration is forbidden in authored TS/TSX modules.",
          "Export the symbol by name and wrap lazy route loaders if needed.",
        ),
      );
    }

    if (ts.isJsxAttribute(node) && ts.isIdentifier(node.name)) {
      if (node.name.text === "dangerouslySetInnerHTML") {
        problems.push(
          formatDiag(
            `${relFile}:${lineOfNode(sf, node)}`,
            4,
            "dangerouslySetInnerHTML is forbidden.",
            "Render structured React elements instead of injecting raw HTML.",
          ),
        );
      }

      if (
        checkStaticStyles &&
        node.name.text === "style" &&
        node.initializer &&
        ts.isJsxExpression(node.initializer) &&
        node.initializer.expression &&
        ts.isObjectLiteralExpression(node.initializer.expression)
      ) {
        for (const prop of node.initializer.expression.properties) {
          if (!ts.isPropertyAssignment(prop)) continue;
          const key = stylePropName(prop);
          if (!key || key.startsWith("--")) continue;
          if (isStaticLiteralExpression(prop.initializer)) {
            problems.push(
              formatDiag(
                `${relFile}:${lineOfNode(sf, prop)}`,
                1,
                `Static inline style property "${key}" belongs in layered CSS, not JSX style={{ ... }}.`,
                "Move static presentation rules into design/styles/*.css and keep style={{}} for dynamic CSS variables or runtime geometry.",
              ),
            );
          }
        }
      }
    }

    if (checkAssertions) {
      if (ts.isAsExpression(node)) {
        const isConst =
          ts.isTypeReferenceNode(node.type) &&
          ts.isIdentifier(node.type.typeName) &&
          node.type.typeName.text === "const";
        if (!isConst) {
          problems.push(
            formatDiag(
              `${relFile}:${lineOfNode(sf, node)}`,
              2,
              `Unsafe type assertion "as ${node.type.getText(sf)}" is forbidden in SDK/recipe modules.`,
              "Use cssVars() for CSS custom properties, instanceof/type guards for DOM or union narrowing, or exact parameter types.",
            ),
          );
        }
      } else if (ts.isTypeAssertionExpression(node)) {
        problems.push(
          formatDiag(
            `${relFile}:${lineOfNode(sf, node)}`,
            2,
            `Angle-bracket type assertion "<${node.type.getText(sf)}>" is forbidden.`,
            "Use runtime narrowing or typed helpers instead of unchecked assertions.",
          ),
        );
      }
    }

    if (
      checkPureImports &&
      !insideFunction &&
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      ts.isIdentifier(node.expression.expression)
    ) {
      const rootName = node.expression.expression.text;
      const memberName = node.expression.name.text;
      if (
        TOP_LEVEL_SIDE_EFFECT_ROOTS.has(rootName) ||
        (rootName === "window" && TOP_LEVEL_WINDOW_MUTATIONS.has(memberName))
      ) {
        problems.push(
          formatDiag(
            `${relFile}:${lineOfNode(sf, node)}`,
            3,
            `Module top-level DOM side effect "${rootName}.${memberName}(...)" violates pure imports.`,
            "Move DOM access inside React effects, event handlers, or lazy browser-guarded helpers.",
          ),
        );
      }
    }

    const nextInsideFunction =
      insideFunction || ts.isFunctionLike(node) || ts.isClassStaticBlockDeclaration(node);
    ts.forEachChild(node, (child) => visit(child, nextInsideFunction));
  };

  visit(sf, false);
  return problems;
}

test("SDK packages/web/src follows the strict 4-layer acyclic DAG", () => {
  const sdkFiles = walkCodeFiles(SDK_SRC, new Set([".ts", ".tsx"]));
  const problems = auditSdkLayers(sdkFiles);
  assert.deepEqual(problems, [], problems.join("\n"));
});

test("SDK and recipes enforce zero escape hatches, pure imports, cast hygiene, and no static inline styles", () => {
  const sdkFiles = walkCodeFiles(SDK_SRC, new Set([".ts", ".tsx"])).filter(
    (full) => !isGeneratedSdkFile(toPosix(path.relative(ROOT, full))),
  );
  const recipeFiles = walkCodeFiles(
    path.join(ROOT, "packages", "recipes"),
    new Set([".ts", ".tsx"]),
  );

  const problems = [];
  for (const full of sdkFiles) {
    const rel = toPosix(path.relative(ROOT, full));
    problems.push(
      ...auditSourceText(rel, readFileSync(full, "utf8"), {
        checkAssertions: true,
        checkPureImports: true,
        checkStaticStyles: true,
      }),
    );
  }
  for (const full of recipeFiles) {
    const rel = toPosix(path.relative(ROOT, full));
    problems.push(
      ...auditSourceText(rel, readFileSync(full, "utf8"), {
        checkConsumerImports: true,
        checkAssertions: true,
        checkStaticStyles: true,
      }),
    );
  }
  assert.deepEqual(problems, [], problems.join("\n"));
});

test("Guide TS/TSX consumes public @openboa/yogurt entries with zero escape hatches", () => {
  const guideFiles = walkCodeFiles(
    path.join(ROOT, "apps", "guide"),
    new Set([".ts", ".tsx"]),
    new Set(["generated", "runtime", "tooling", "node_modules"]),
  );
  const problems = [];
  for (const full of guideFiles) {
    const rel = toPosix(path.relative(ROOT, full));
    problems.push(
      ...auditSourceText(rel, readFileSync(full, "utf8"), {
        checkConsumerImports: true,
      }),
    );
  }
  assert.deepEqual(problems, [], problems.join("\n"));
});

test("architecture guard fails closed with HOW TO FIX diagnostics on synthetic violations", () => {
  const badSource = [
    "// @ts-ignore",
    'import { Button } from "../../../packages/web/src/controls/actions.js";',
    "enum BadMode { A = 'a' }",
    "document.querySelector('body');",
    "export default function Bad(x: unknown) {",
    "  const el = x as HTMLElement;",
    '  return <div style={{ position: "absolute" }} dangerouslySetInnerHTML={{ __html: el.id }} />;',
    "}",
  ].join("\n");

  const findings = auditSourceText("packages/recipes/demo/web.tsx", badSource, {
    checkConsumerImports: true,
    checkAssertions: true,
    checkPureImports: true,
    checkStaticStyles: true,
  });

  assert.ok(findings.length >= 6, `expected >= 6 synthetic findings, got ${findings.length}`);
  for (const diag of findings) {
    assert.match(diag, /\[Principle #[1-8]\]/);
    assert.match(diag, /-> HOW TO FIX:/);
    assert.match(diag, /docs\/engineering\/standards\.md/);
  }
});
