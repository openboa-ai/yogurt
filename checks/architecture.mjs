import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SDK_SRC = path.join(ROOT, "packages", "web", "src");
const STANDARDS_DOC = "docs/engineering/standards.md";
const GUIDE_ROUTER_FILE = "apps/guide/routing.ts";

const GENERATED_SDK_FILES = new Set([
  "packages/web/src/index.ts",
  "packages/web/src/foundation/words.ts",
  "packages/web/src/identity/art-data.ts",
  "packages/web/src/identity/agent-motion-data.ts",
]);

const ALLOWED_SDK_LAYER_IMPORTS = {
  foundation: new Set(["foundation"]),
  controls: new Set(["foundation", "controls"]),
  identity: new Set(["foundation", "identity"]),
  patterns: new Set(["foundation", "controls", "identity", "patterns"]),
};

const TOP_LEVEL_SIDE_EFFECT_ROOTS = new Set(["document", "customElements"]);
const TOP_LEVEL_WINDOW_MUTATIONS = new Set(["addEventListener", "removeEventListener"]);
const GLOBAL_HOST_IDENTIFIERS = new Set(["window", "globalThis", "self"]);
const AD_HOC_HISTORY_METHODS = new Set(["pushState", "replaceState"]);
const AD_HOC_ROUTING_EVENTS = new Set(["popstate", "hashchange"]);
const AD_HOC_ROUTING_HANDLERS = new Set(["onpopstate", "onhashchange"]);
const DOM_SYNC_LAYOUT_EFFECT_ALLOWLIST = new Set([
  "packages/web/src/foundation/ink-arrival.tsx",
  "packages/recipes/agent-workspace/web.tsx",
]);
const ESCAPE_COMMENT_RE =
  /@ts-(?:ignore|expect-error|nocheck)\b|\b(?:biome-ignore|eslint-disable(?:-next-line|-line)?)\b/;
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
            "Keep imports unidirectional along foundation -> controls|identity -> patterns -> entries.",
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

function unwrapStyleExpression(expr) {
  let current = expr;
  while (
    ts.isParenthesizedExpression(current) ||
    ts.isAsExpression(current) ||
    ts.isSatisfiesExpression(current) ||
    ts.isTypeAssertionExpression(current) ||
    ts.isNonNullExpression(current)
  ) {
    current = current.expression;
  }
  return current;
}

function isCustomCssPropertyName(name) {
  return (
    (ts.isStringLiteral(name) || ts.isNoSubstitutionTemplateLiteral(name)) &&
    name.text.startsWith("--")
  );
}

function collectDisallowedStyleProps(expr, disallowed) {
  const unwrapped = unwrapStyleExpression(expr);
  if (ts.isConditionalExpression(unwrapped)) {
    collectDisallowedStyleProps(unwrapped.whenTrue, disallowed);
    collectDisallowedStyleProps(unwrapped.whenFalse, disallowed);
    return;
  }
  if (ts.isBinaryExpression(unwrapped)) {
    const op = unwrapped.operatorToken.kind;
    if (op === ts.SyntaxKind.AmpersandAmpersandToken) {
      collectDisallowedStyleProps(unwrapped.right, disallowed);
      return;
    }
    if (op === ts.SyntaxKind.BarBarToken || op === ts.SyntaxKind.QuestionQuestionToken) {
      collectDisallowedStyleProps(unwrapped.left, disallowed);
      collectDisallowedStyleProps(unwrapped.right, disallowed);
      return;
    }
  }
  if (!ts.isObjectLiteralExpression(unwrapped)) return;
  if (unwrapped.properties.length === 0) {
    disallowed.add("{}");
    return;
  }
  for (const prop of unwrapped.properties) {
    if (!ts.isPropertyAssignment(prop) || !isCustomCssPropertyName(prop.name)) {
      const label =
        ts.isPropertyAssignment(prop) &&
        (ts.isIdentifier(prop.name) || ts.isStringLiteral(prop.name))
          ? prop.name.text
          : "spread/computed";
      disallowed.add(label);
    }
  }
}

function findDisallowedInlineStyleProps(node) {
  if (!ts.isIdentifier(node.name) || node.name.text !== "style") return null;
  if (!node.initializer || !ts.isJsxExpression(node.initializer) || !node.initializer.expression) {
    return null;
  }
  const disallowed = new Set();
  collectDisallowedStyleProps(node.initializer.expression, disallowed);
  return disallowed.size > 0 ? [...disallowed] : null;
}

function isConstTypeNode(typeNode) {
  return (
    ts.isTypeReferenceNode(typeNode) &&
    ts.isIdentifier(typeNode.typeName) &&
    typeNode.typeName.text === "const"
  );
}

function isRecordStringUnknown(node) {
  const firstArg = node.typeArguments?.[0];
  const secondArg = node.typeArguments?.[1];
  return (
    ts.isIdentifier(node.typeName) &&
    node.typeName.text === "Record" &&
    node.typeArguments?.length === 2 &&
    firstArg?.kind === ts.SyntaxKind.StringKeyword &&
    secondArg?.kind === ts.SyntaxKind.UnknownKeyword
  );
}

function isGlobalHostExpr(expr) {
  return ts.isIdentifier(expr) && GLOBAL_HOST_IDENTIFIERS.has(expr.text);
}

function isNamedGlobalProperty(expr, propName) {
  if (ts.isIdentifier(expr) && expr.text === propName) return true;
  return (
    ts.isPropertyAccessExpression(expr) &&
    expr.name.text === propName &&
    isGlobalHostExpr(expr.expression)
  );
}

function isDirectFetchCall(node) {
  const callee = node.expression;
  return (
    (ts.isIdentifier(callee) && callee.text === "fetch") ||
    (ts.isPropertyAccessExpression(callee) &&
      callee.name.text === "fetch" &&
      isGlobalHostExpr(callee.expression))
  );
}

function getAdHocRoutingDetail(node) {
  if (ts.isCallExpression(node)) {
    const callee = node.expression;
    if (
      ts.isPropertyAccessExpression(callee) &&
      AD_HOC_HISTORY_METHODS.has(callee.name.text) &&
      isNamedGlobalProperty(callee.expression, "history")
    ) {
      return `history.${callee.name.text}()`;
    }
    const isAddListener =
      (ts.isIdentifier(callee) && callee.text === "addEventListener") ||
      (ts.isPropertyAccessExpression(callee) &&
        callee.name.text === "addEventListener" &&
        isGlobalHostExpr(callee.expression));
    if (isAddListener && node.arguments.length > 0) {
      const firstArg = node.arguments[0];
      if (
        firstArg &&
        (ts.isStringLiteral(firstArg) || ts.isNoSubstitutionTemplateLiteral(firstArg)) &&
        AD_HOC_ROUTING_EVENTS.has(firstArg.text)
      ) {
        return `addEventListener("${firstArg.text}")`;
      }
    }
  } else if (ts.isPropertyAccessExpression(node)) {
    if (node.name.text === "hash" && isNamedGlobalProperty(node.expression, "location")) {
      return "location.hash";
    }
    if (AD_HOC_ROUTING_HANDLERS.has(node.name.text) && isGlobalHostExpr(node.expression)) {
      return node.name.text;
    }
  }
  return null;
}

function getForbiddenEffectName(name, allowLayoutEffect) {
  if (name === "useEffect") return "useEffect";
  if (name === "useLayoutEffect" && !allowLayoutEffect) return "useLayoutEffect";
  return null;
}

function getForbiddenEffectCall(node, allowLayoutEffect) {
  let name = null;
  if (ts.isIdentifier(node.expression)) {
    name = node.expression.text;
  } else if (ts.isPropertyAccessExpression(node.expression)) {
    name = node.expression.name.text;
  } else if (
    ts.isElementAccessExpression(node.expression) &&
    node.expression.argumentExpression &&
    (ts.isStringLiteral(node.expression.argumentExpression) ||
      ts.isNoSubstitutionTemplateLiteral(node.expression.argumentExpression))
  ) {
    name = node.expression.argumentExpression.text;
  }
  return getForbiddenEffectName(name, allowLayoutEffect);
}

export function auditSourceText(relFile, content, options = {}) {
  const {
    checkConsumerImports = false,
    checkAssertions = true,
    checkRecordUnknown = true,
    checkPureImports = false,
    checkInlineStyles = true,
    checkDirectFetch = true,
    checkAdHocRouting = true,
    forbidUseEffect = false,
    allowLayoutEffect = false,
  } = options;
  const problems = [];
  const sf = parseTsSource(relFile, content);
  const composition =
    /^(?:packages\/recipes|apps\/guide\/(?:examples\/(?:templates|studio)|vite)|plugins\/yogurt\/references\/examples)\//.test(
      relFile,
    );
  const pattern = relFile.startsWith("packages/web/src/patterns/");

  const lines = content.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    if (ESCAPE_COMMENT_RE.test(lines[i])) {
      problems.push(
        formatDiag(
          `${relFile}:${i + 1}`,
          2,
          "Suppression directive (@ts-ignore/@ts-expect-error/@ts-nocheck/biome-ignore/eslint-disable) is forbidden.",
          "Fix the underlying type or lint contract instead of suppressing automated checks.",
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
      if (composition && normalized.startsWith("@ui-sdk/")) {
        problems.push(
          formatDiag(
            `${relFile}:${lineOfNode(sf, node)}`,
            1,
            "A composition imports headless behavior directly.",
            "Use the public Yogurt component. Extend its shared implementation if a behavior is missing.",
          ),
        );
      }
      if (PRIVATE_SDK_IMPORT_RE.test(resolvedPath) || PRIVATE_SDK_IMPORT_RE.test(normalized)) {
        problems.push(
          formatDiag(
            `${relFile}:${lineOfNode(sf, node)}`,
            1,
            `Private SDK internal import "${value}" bypasses public @openboa/yogurt entries.`,
            'Import from "@openboa/yogurt", "@openboa/yogurt/agent-kit", or a documented subpath export.',
          ),
        );
      }
    }
  }

  const visit = (node, insideFunction) => {
    if (
      (pattern || composition) &&
      (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node))
    ) {
      const tag = node.tagName.getText(sf);
      if (["button", "input", "select", "textarea"].includes(tag)) {
        problems.push(
          formatDiag(
            `${relFile}:${lineOfNode(sf, node)}`,
            1,
            `Raw <${tag}> bypasses the control layer.`,
            "Use the matching control. Put any new interaction in the shared control layer.",
          ),
        );
      }
    }
    if (checkInlineStyles && ts.isJsxAttribute(node) && ts.isIdentifier(node.name)) {
      const disallowedProps = findDisallowedInlineStyleProps(node);
      if (disallowedProps) {
        problems.push(
          formatDiag(
            `${relFile}:${lineOfNode(sf, node)}`,
            1,
            `Disallowed JSX inline style properties (${disallowedProps.join(", ")}) bypass layered CSS.`,
            "Move visual and layout properties into layered stylesheets and pass dynamic values strictly as `--*` CSS custom properties via cssVars().",
          ),
        );
      }
    }

    if (checkAssertions) {
      if (ts.isAsExpression(node) && !isConstTypeNode(node.type)) {
        problems.push(
          formatDiag(
            `${relFile}:${lineOfNode(sf, node)}`,
            2,
            `Unsafe type assertion "as ${node.type.getText(sf)}" is forbidden.`,
            "Use cssVars() for CSS custom properties, instanceof/type guards for DOM or union narrowing, or exact parameter types.",
          ),
        );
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

    if (checkRecordUnknown && ts.isTypeReferenceNode(node) && isRecordStringUnknown(node)) {
      problems.push(
        formatDiag(
          `${relFile}:${lineOfNode(sf, node)}`,
          2,
          "Untyped Record<string, unknown> is forbidden.",
          "Use an explicit domain interface, discriminated union, or typed entries helper instead of Record<string, unknown>.",
        ),
      );
    }

    if (checkDirectFetch && ts.isCallExpression(node) && isDirectFetchCall(node)) {
      problems.push(
        formatDiag(
          `${relFile}:${lineOfNode(sf, node)}`,
          3,
          "Direct fetch() call is forbidden inside UI SDK, recipe, and guide modules.",
          "Keep presentation modules transport-free; let consuming hosts perform network I/O and pass observed state via props.",
        ),
      );
    }

    if (checkAdHocRouting && relFile !== GUIDE_ROUTER_FILE) {
      const routingDetail = getAdHocRoutingDetail(node);
      if (routingDetail) {
        problems.push(
          formatDiag(
            `${relFile}:${lineOfNode(sf, node)}`,
            3,
            `Ad-hoc browser routing (${routingDetail}) is forbidden outside ${GUIDE_ROUTER_FILE}.`,
            `Centralize history, hash, and navigation listeners in ${GUIDE_ROUTER_FILE} (and keep SDK/recipe components routing-free).`,
          ),
        );
      }
    }

    if (
      forbidUseEffect &&
      ts.isImportDeclaration(node) &&
      ts.isStringLiteral(node.moduleSpecifier) &&
      node.moduleSpecifier.text === "react" &&
      node.importClause?.namedBindings &&
      ts.isNamedImports(node.importClause.namedBindings)
    ) {
      for (const spec of node.importClause.namedBindings.elements) {
        const importedName = (spec.propertyName ?? spec.name).text;
        const effectName = getForbiddenEffectName(importedName, allowLayoutEffect);
        if (effectName) {
          problems.push(
            formatDiag(
              `${relFile}:${lineOfNode(sf, spec)}`,
              3,
              `Importing ${effectName}() is forbidden in pure foundation, recipe, and presentation guide modules.`,
              "Derive state during render or delegate DOM/browser synchronization to dedicated SDK primitives or router hooks.",
            ),
          );
        }
      }
    }

    if (forbidUseEffect && ts.isCallExpression(node)) {
      const effectName = getForbiddenEffectCall(node, allowLayoutEffect);
      if (effectName) {
        problems.push(
          formatDiag(
            `${relFile}:${lineOfNode(sf, node)}`,
            3,
            `${effectName}() is forbidden in pure foundation, recipe, and presentation guide modules.`,
            "Derive state during render or delegate DOM/browser synchronization to dedicated SDK primitives or router hooks.",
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

test("SDK and recipes enforce zero escape hatches, pure imports, cast/Record hygiene, CSS-var-only styles, and transport/routing/effect boundaries", () => {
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
        checkRecordUnknown: true,
        checkPureImports: true,
        checkInlineStyles: true,
        checkDirectFetch: true,
        checkAdHocRouting: true,
        forbidUseEffect: rel.startsWith("packages/web/src/foundation/"),
        allowLayoutEffect: DOM_SYNC_LAYOUT_EFFECT_ALLOWLIST.has(rel),
      }),
    );
  }
  for (const full of recipeFiles) {
    const rel = toPosix(path.relative(ROOT, full));
    problems.push(
      ...auditSourceText(rel, readFileSync(full, "utf8"), {
        checkConsumerImports: true,
        checkAssertions: true,
        checkRecordUnknown: true,
        checkInlineStyles: true,
        checkDirectFetch: true,
        checkAdHocRouting: true,
        forbidUseEffect: true,
        allowLayoutEffect: DOM_SYNC_LAYOUT_EFFECT_ALLOWLIST.has(rel),
      }),
    );
  }
  assert.deepEqual(problems, [], problems.join("\n"));
});

test("Guide and plugin reference examples enforce public entries, zero casts, zero Record<string, unknown>, CSS-var-only styles, centralized routing, and pure views", () => {
  const guideFiles = [
    ...walkCodeFiles(
      path.join(ROOT, "apps", "guide"),
      new Set([".ts", ".tsx"]),
      new Set(["generated", "tooling", "node_modules"]),
    ),
    ...walkCodeFiles(
      path.join(ROOT, "plugins", "yogurt", "references", "examples"),
      new Set([".ts", ".tsx"]),
      new Set(["node_modules"]),
    ),
  ];
  const problems = [];
  for (const full of guideFiles) {
    const rel = toPosix(path.relative(ROOT, full));
    problems.push(
      ...auditSourceText(rel, readFileSync(full, "utf8"), {
        checkConsumerImports: true,
        checkAssertions: true,
        checkRecordUnknown: true,
        checkInlineStyles: true,
        checkDirectFetch: true,
        checkAdHocRouting: true,
        forbidUseEffect:
          rel.startsWith("apps/guide/vite/guides/") ||
          rel.startsWith("plugins/yogurt/references/examples/"),
      }),
    );
  }
  assert.deepEqual(problems, [], problems.join("\n"));
});

test("architecture guard fails closed with HOW TO FIX diagnostics on synthetic violations and accepts valid CSS custom properties", () => {
  const badSource = [
    "// @ts-ignore",
    "// biome-ignore lint/security/noDangerouslySetInnerHtml: bypass",
    'import { useEffect as runEffect, useLayoutEffect as runLayout } from "react";',
    'import { Button } from "../../../packages/web/src/controls/actions.js";',
    "document.querySelector('body');",
    "export function Bad(x: unknown, bag: Record<string, unknown>, cond: boolean) {",
    "  const el = x as HTMLElement;",
    "  runEffect(() => { history.pushState(null, '', '/x'); void fetch('/api'); }, []);",
    "  runLayout(() => { void el.id; }, []);",
    "  React['useEffect'](() => {}, []);",
    "  useLayoutEffect(() => {}, []);",
    "  const h = location.hash;",
    "  return (",
    "    <div style={cond ? { inlineSize: h } : ({ padding: 4 })!}>",
    "      <span style={cond && { gridTemplateColumns: '1fr' }}>{String(bag)}</span>",
    "    </div>",
    "  );",
    "}",
  ].join("\n");

  const findings = auditSourceText("packages/recipes/demo/web.tsx", badSource, {
    checkConsumerImports: true,
    checkAssertions: true,
    checkRecordUnknown: true,
    checkPureImports: true,
    checkInlineStyles: true,
    checkDirectFetch: true,
    checkAdHocRouting: true,
    forbidUseEffect: true,
  });

  assert.equal(
    findings.length,
    15,
    `expected 15 synthetic findings, got ${findings.length}:\n${findings.join("\n")}`,
  );
  assert.ok(
    findings.some((diag) => diag.includes("inlineSize") && diag.includes("padding")),
    "conditional and non-null-asserted inline styles must both be flagged",
  );
  assert.ok(
    findings.some((diag) => diag.includes("Importing useEffect()")),
    "aliased useEffect import must be flagged",
  );
  assert.ok(
    findings.some((diag) => diag.includes("Importing useLayoutEffect()")),
    "aliased useLayoutEffect import must be flagged",
  );
  assert.ok(
    findings.some((diag) => diag.includes("biome-ignore")),
    "biome-ignore suppression must be flagged",
  );
  for (const diag of findings) {
    assert.match(diag, /\[Principle #[1-8]\]/);
    assert.match(diag, /-> HOW TO FIX:/);
    assert.match(diag, /docs\/engineering\/standards\.md/);
  }

  const layoutOnlyFindings = auditSourceText(
    "packages/web/src/foundation/ink-arrival.tsx",
    [
      'import { useEffect as runEffect, useLayoutEffect as runLayout } from "react";',
      "export function Sync() { runLayout(() => {}, []); runEffect(() => {}, []); return null; }",
    ].join("\n"),
    { forbidUseEffect: true, allowLayoutEffect: true },
  );
  assert.equal(layoutOnlyFindings.length, 1);
  assert.match(layoutOnlyFindings[0], /Importing useEffect\(\) is forbidden/);

  const goodSource = [
    'import { cssVars } from "@openboa/yogurt";',
    "export function Good({ width, active }: { width: number; active: boolean }) {",
    '  return <div style={active ? cssVars({ "--yg-width": String(width) }) : undefined} />;',
    "}",
  ].join("\n");
  assert.deepEqual(
    auditSourceText("packages/recipes/demo/web.tsx", goodSource, {
      checkConsumerImports: true,
      checkAssertions: true,
      checkRecordUnknown: true,
      checkPureImports: true,
      checkInlineStyles: true,
      checkDirectFetch: true,
      checkAdHocRouting: true,
      forbidUseEffect: true,
    }),
    [],
  );
});

test("compositions use the public control and patterns share its behavior", () => {
  const recipe = "packages/recipes/example/web.tsx";
  const options = { checkConsumerImports: true };
  const direct = 'import { Select } from "@ui-sdk/react/select";';
  const shared = 'import { Select } from "@openboa/yogurt";';
  for (const source of [
    direct,
    "<select />",
    "<button>Save</button>",
    "<input />",
    "<textarea />",
  ]) {
    assert.equal(auditSourceText(recipe, source, options).length, 1, source);
  }
  assert.deepEqual(auditSourceText(recipe, `${shared}<Select />`, options), []);
  assert.equal(auditSourceText("packages/web/src/patterns/demo.tsx", "<button />").length, 1);
});
