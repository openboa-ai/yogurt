import { expect, test } from "@playwright/test";
import harness from "../lib/browser-harness.cjs";

const { bundleFixture, contrastRatio, mountFixture, startSiteServer } = harness;

const workbenchFixture = bundleFixture(
  `
  import React, { useState } from "react";
  import { createRoot } from "react-dom/client";
  import { Yogurt, Stack, Button, Text } from "./packages/web/dist/index.js";
  import {
    MarkdownView,
    DiffViewer,
    HoldButton,
    CommandBar,
    AgentRelay,
  } from "./packages/web/dist/agent-kit.js";
  import { ArtifactLibrary } from "./packages/recipes/artifact-library/web.tsx";

  function App() {
    const [holdCount, setHoldCount] = useState(0);
    const [rejectNext, setRejectNext] = useState(false);
    const [cmd, setCmd] = useState("");
    const [mode, setMode] = useState("ask");
    const [submitted, setSubmitted] = useState("");
    const [artId, setArtId] = useState("a1");
    const [pinned, setPinned] = useState(false);

    window.__wb = {
      setReject: setRejectNext,
      resolveHold: () => {
        const resolver = window.__resolveHold;
        window.__resolveHold = null;
        resolver?.();
      },
    };

    return (
      <Yogurt appearance="dark">
        <Stack gap={16}>
          <MarkdownView
            content={
              "# \\n## One\\n\\n##### Deep\\n\\n[safe](https://openboa.ai) [rel](/docs/tokens) [hash](#sec) [xss](javascript:alert(1)) [obf](java\\tscript:alert(2))"
            }
          />
          <DiffViewer
            diff={[
              "--- a/a.ts",
              "+++ b/a.ts",
              "@@ -1,1 +1,1 @@",
              "-old",
              "+new",
              "--- a/b.ts",
              "+++ b/b.ts",
              "@@ -1,1 +1,1 @@",
              "-x",
              "+y",
              "diff --git a/logo.png b/logo.png",
              "Binary files a/logo.png and b/logo.png differ",
              "",
            ].join("\\n")}
          />
          <div data-hold>
            <HoldButton
              label="Hold commit"
              durationMs={350}
              onConfirm={() =>
                new Promise((resolve, reject) => {
                  window.__resolveHold = () => {
                    if (rejectNext) reject(new Error("Denied"));
                    else {
                      setHoldCount((c) => c + 1);
                      resolve();
                    }
                  };
                })
              }
            />
            <output data-hold-count>{holdCount}</output>
          </div>
          <AgentRelay
            steps={[
              { id: "s1", name: "Sol", caption: "Verify" },
              { id: "s2", name: "Kai", caption: "Draft", edgeActive: true },
              { id: "s3", name: "Noa", caption: "Ship", edgeActive: false },
            ]}
          />
          <CommandBar
            value={cmd}
            onChange={setCmd}
            modes={[
              { id: "ask", label: "Ask" },
              { id: "plan", label: "Plan" },
            ]}
            activeMode={mode}
            onModeChange={setMode}
            shortcutLabel="⌘K"
            onSubmit={() => {
              setSubmitted(cmd);
              setCmd("");
            }}
          />
          <output data-cmd>{submitted}</output>
          <ArtifactLibrary
            artifacts={[
              {
                id: "a1",
                name: "Spec",
                kind: "page",
                detail: "Today",
                pinned,
                preview: <Text as="p">{pinned ? "Updated today" : "Updated"}</Text>,
              },
              {
                id: "a2",
                name: "Report",
                kind: "page",
                preview: <Button>Inspect report</Button>,
              },
            ]}
            selectedId={artId}
            onOpen={setArtId}
            onPinChange={(_id, next) => setPinned(next)}
          />
        </Stack>
      </Yogurt>
    );
  }
  createRoot(document.getElementById("root")).render(<App />);
`,
  "agent-workbench-fixture.jsx",
);

test("MarkdownView XSS sanitization, DiffViewer binary + Split hunk, async HoldButton lifecycle, AgentRelay & ArtifactLibrary shutter integrity", async ({
  page,
}) => {
  const mounted = await mountFixture(page, workbenchFixture);
  try {
    await expect(page.locator(".yg-markdown a", { hasText: "safe" })).toHaveAttribute(
      "href",
      "https://openboa.ai",
    );
    await expect(page.locator(".yg-markdown a", { hasText: "rel" })).toHaveAttribute(
      "href",
      "/docs/tokens",
    );
    await expect(page.locator(".yg-markdown a", { hasText: "hash" })).toHaveAttribute(
      "href",
      "#sec",
    );
    await expect(page.locator(".yg-markdown h5")).toHaveText("Deep");
    expect(await page.locator('.yg-markdown a[href*="script:"]').count()).toBe(0);

    expect(await page.locator(".yg-diff-file").count()).toBe(3);
    await expect(page.locator(".yg-diff-empty-notice")).toHaveText("Binary file changed.");
    expect(await page.locator(".yg-diff-file").first().locator(".yg-diff-line").count()).toBe(3);
    await page.getByRole("radio", { name: "Split" }).click();
    await expect(page.locator(".yg-diff-split-table").first()).toBeVisible();
    expect(await page.locator(".yg-diff-file").first().locator(".yg-diff-split-hunk").count()).toBe(
      1,
    );

    const hold = page.locator("[data-hold] button");
    await hold.scrollIntoViewIfNeeded();
    const box = await hold.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(80);
    await page.mouse.up();
    await expect(page.locator("[data-hold-count]")).toHaveText("0");

    await page.mouse.down();
    await expect(hold).toHaveAttribute("data-phase", "pending");
    await page.mouse.up();
    await expect(page.locator("[data-hold-count]")).toHaveText("0");
    await page.evaluate(() => window.__wb.resolveHold());
    await expect(page.locator("[data-hold-count]")).toHaveText("1");
    await expect(hold).toHaveAttribute("data-phase", "done");
    await expect(hold).toHaveAttribute("data-phase", "idle", { timeout: 3000 });

    await page.evaluate(() => window.__wb.setReject(true));
    await page.mouse.down();
    await expect(hold).toHaveAttribute("data-phase", "pending");
    await page.mouse.up();
    await page.evaluate(() => window.__wb.resolveHold());
    await expect(hold).toHaveAttribute("data-phase", "error");

    expect(await page.locator(".yg-relay-filament").count()).toBeGreaterThanOrEqual(2);

    const preview = page.locator(".yg-artifact-preview");
    const sameRecordResult = await preview.evaluate(async (node) => {
      let sweeps = 0;
      const observer = new MutationObserver(() => {
        if (node.querySelector(".yg-shutter-veil")) sweeps += 1;
      });
      observer.observe(node, { childList: true, subtree: true });
      node.closest(".yg-artifact-library").querySelector('button[aria-label="Pin Spec"]').click();
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      observer.disconnect();
      return { sweeps, text: node.querySelector("p")?.textContent ?? "" };
    });
    expect(sameRecordResult.text).toBe("Updated today");
    expect(sameRecordResult.sweeps).toBe(0);

    await page.getByRole("button", { name: "Open Report, Page", exact: true }).click();
    const insideShutter = await preview
      .getByRole("button", { name: "Inspect report" })
      .evaluate((btn) => Boolean(btn.closest(".yg-causal-shutter")));
    expect(insideShutter).toBe(false);

    const switchResult = await preview.evaluate(async (node) => {
      let sawVeil = false;
      const observer = new MutationObserver(() => {
        if (node.querySelector(".yg-shutter-veil")) sawVeil = true;
      });
      observer.observe(node, { childList: true, subtree: true });
      node
        .closest(".yg-artifact-library")
        .querySelector('button[aria-label="Open Spec, Page"]')
        ?.click();
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      observer.disconnect();
      return sawVeil;
    });
    expect(switchResult).toBe(true);
    expect(mounted.pageErrors).toEqual([]);
  } finally {
    mounted.dispose();
  }
});

test("CommandBar 320px coarse touch reflow (>=28px controls inside bounds) & Enter submission", async ({
  browser,
}) => {
  const ctx = await browser.newContext({
    viewport: { width: 320, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await ctx.newPage();
  const mounted = await mountFixture(page, workbenchFixture);
  try {
    const bar = page.locator(".yg-command-bar").first();
    const input = bar.getByRole("textbox");
    await input.fill("Review file 42");
    expect(await input.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    const touchCheck = await bar.evaluate((form) => {
      const b = form.getBoundingClientRect();
      const controls = [
        ...form.querySelectorAll(":scope > button, :scope > input, button.yg-command-bar-mode"),
      ];
      return {
        count: controls.length,
        allTouchSafe: controls.every((control) => {
          const r = control.getBoundingClientRect();
          return r.width >= 28 && r.height >= 28 && r.left >= b.left && r.right <= b.right;
        }),
      };
    });
    expect(touchCheck.count).toBeGreaterThanOrEqual(4);
    expect(touchCheck.allTouchSafe).toBe(true);
    await input.press("Enter");
    await expect(input).toHaveValue("");
    await expect(page.locator("[data-cmd]")).toHaveText("Review file 42");
    expect(mounted.pageErrors).toEqual([]);
  } finally {
    mounted.dispose();
    await ctx.close();
  }
});

test.describe("Hosted guide invariants", () => {
  let hosted;

  test.beforeAll(async () => {
    hosted = await startSiteServer();
  });

  test.afterAll(async () => {
    await hosted?.close();
  });

  test("Host appearance propagates across routes, /tokens 16/11 matrix non-clipping, root 16px/13px anchor", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${hosted.origin}/components/button`);
    const header = page.locator(".guide-masthead");
    await expect(page.locator("[data-material]")).toHaveCount(0);
    await expect(page.getByText(/^(Neutral|Mist|Paper|Compare surfaces)$/)).toHaveCount(0);
    await header.getByRole("button", { name: "Use dark appearance" }).click();
    await expect(page.locator(".catalog")).toHaveAttribute("data-appearance", "dark");
    await expect(page.locator(".specimen").first()).toHaveAttribute("data-appearance", "dark");
    await header.getByRole("link", { name: "Examples" }).click();
    await expect(page.locator(".studio-demo")).toHaveAttribute("data-appearance", "dark");
    await expect(page.locator(".guide-shell")).toHaveCSS("background-color", "rgb(18, 18, 18)");
    await header.getByRole("button", { name: "Use light appearance" }).click();
    await expect(page.locator(".guide-shell")).toHaveCSS("background-color", "rgb(252, 252, 252)");

    const rootFs = await page.evaluate(() => ({
      html: Number.parseFloat(getComputedStyle(document.documentElement).fontSize),
      body: Number.parseFloat(getComputedStyle(document.body).fontSize),
    }));
    expect(rootFs.html).toBe(16);
    expect(rootFs.body).toBe(13);

    await page.goto(`${hosted.origin}/tokens`);
    await page.getByRole("heading", { name: "Tokens", level: 1, exact: true }).waitFor();
    const ramp = await page.evaluate(() => {
      const matrices = [...document.querySelectorAll(".guide-color-matrix")];
      const container = matrices[0].getBoundingClientRect();
      const step950 = document.querySelector('[aria-label^="neutral 950"]');
      const stepBox = step950.getBoundingClientRect();
      const headerGroups = [
        ...document.querySelectorAll(".guide-color-header .guide-color-steps"),
      ].map((group) => [...group.children].map((el) => el.textContent.trim()));
      const rail = document.querySelector(".guide-editorial-rail");
      const railBox = rail ? rail.getBoundingClientRect() : null;
      const layout = document.querySelector(".guide-editorial-layout");
      return {
        matrixCount: matrices.length,
        containerRight: container.right,
        stepRight: stepBox.right,
        stepWidth: stepBox.width,
        headerGroups,
        viewportRight: innerWidth,
        railLeft: railBox ? railBox.left : null,
        colGap: layout ? Number.parseFloat(getComputedStyle(layout).columnGap) || 0 : 0,
        hasSemanticTable: Boolean(document.querySelector("#semantic-roles table")),
      };
    });
    expect(ramp.matrixCount).toBe(2);
    expect(ramp.headerGroups[0]).toEqual([
      "0",
      "50",
      "75",
      "100",
      "150",
      "200",
      "300",
      "400",
      "500",
      "600",
      "700",
      "750",
      "800",
      "850",
      "900",
      "950",
    ]);
    expect(ramp.headerGroups[1]).toEqual([
      "50",
      "100",
      "200",
      "300",
      "400",
      "500",
      "600",
      "700",
      "800",
      "900",
      "950",
    ]);
    expect(ramp.stepWidth).toBeGreaterThan(0);
    expect(ramp.stepRight).toBeLessThanOrEqual(ramp.containerRight + 1);
    expect(ramp.stepRight).toBeLessThanOrEqual(ramp.viewportRight + 1);
    expect(ramp.colGap).toBeGreaterThanOrEqual(24);
    expect(ramp.stepRight + 16).toBeLessThanOrEqual(ramp.railLeft);
    expect(ramp.hasSemanticTable).toBe(true);
  });

  test("Each palette shows the shade once when shared headings give way to individual labels", async ({
    page,
  }) => {
    await page.goto(`${hosted.origin}/tokens`);
    const matrices = page.locator(".guide-color-matrix");
    await expect(matrices).toHaveCount(2);
    for (const width of [320, 640, 700, 768, 1024, 1120, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const issues = await matrices.evaluateAll((groups) =>
        groups.flatMap((group) => {
          const header = group.querySelector(".guide-color-header");
          const shared = header && header.getClientRects().length > 0;
          return [...group.querySelectorAll('[role="radio"]')].flatMap((radio) => {
            const shade = radio.getAttribute("aria-label")?.match(/\s(\d+),/)?.[1];
            const own = radio.parentElement?.innerText.trim() === shade;
            return !shade ||
              shared === own ||
              (shared && !header.innerText.split(/\s+/).includes(shade))
              ? [radio.getAttribute("aria-label")]
              : [];
          });
        }),
      );
      expect(issues, `Visible shade labels at ${width}px`).toEqual([]);
    }
  });

  test("Dark mode /patterns/traffic-mix SVG donut contrast >= 3.0:1 and 390px /components single gutter", async ({
    browser,
  }) => {
    const darkCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      colorScheme: "dark",
    });
    const darkPage = await darkCtx.newPage();
    try {
      await darkPage.goto(`${hosted.origin}/patterns/traffic-mix`);
      await darkPage.locator(".template-donut svg circle").first().waitFor();
      const donut = await darkPage.evaluate(() => ({
        cardBg: getComputedStyle(document.querySelector(".template-stage .yg-card"))
          .backgroundColor,
        strokes: [...document.querySelectorAll(".template-donut svg circle")].map(
          (c) => getComputedStyle(c).stroke,
        ),
      }));
      expect(donut.strokes.length).toBeGreaterThanOrEqual(3);
      for (const stroke of donut.strokes) {
        expect(contrastRatio(stroke, donut.cardBg)).toBeGreaterThanOrEqual(3.0);
      }
    } finally {
      await darkCtx.close();
    }

    const mobCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      colorScheme: "light",
    });
    const mobPage = await mobCtx.newPage();
    try {
      await mobPage.goto(`${hosted.origin}/components/button`);
      await mobPage.locator(".specimen").first().waitFor();
      const mob = await mobPage.evaluate(() => ({
        mainPadL: getComputedStyle(document.querySelector(".catalog-body > main")).paddingLeft,
        mainPadR: getComputedStyle(document.querySelector(".catalog-body > main")).paddingRight,
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      }));
      expect(mob.mainPadL).toBe("0px");
      expect(mob.mainPadR).toBe("0px");
      expect(mob.overflow).toBe(false);
    } finally {
      await mobCtx.close();
    }
  });

  test("Static Sourdough Research team .yg-pulse-wave renders painted ink traveling along path", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${hosted.origin}/examples/sourdough`);
    const field = page.getByRole("region", { name: "Research team" }).locator(".yg-pulse-field");
    await field.locator(".yg-pulse-wave").first().waitFor({ state: "attached" });
    await page.evaluate(() => document.fonts.ready);

    const marks = [0.2, 0.5, 0.8];
    const samples = [];
    for (const phase of marks) {
      const centers = await field.evaluate(
        (el, { p, m }) => {
          const wave = el.querySelector(".yg-pulse-wave");
          for (const a of wave.parentElement.getAnimations({ subtree: true })) {
            const t = a.effect.getTiming();
            a.pause();
            a.currentTime = t.delay + t.duration * (1 + p);
          }
          return m.map((f) => {
            const pt = wave.getPointAtLength(wave.getTotalLength() * f);
            return [pt.x, pt.y];
          });
        },
        { p: phase, m: marks },
      );
      const png = (await field.screenshot()).toString("base64");
      samples.push(
        await page.evaluate(
          async ({ b64, pts }) => {
            const img = new Image();
            img.src = `data:image/png;base64,${b64}`;
            await img.decode();
            const c = Object.assign(document.createElement("canvas"), {
              width: img.width,
              height: img.height,
            });
            const ctx = c.getContext("2d");
            ctx.drawImage(img, 0, 0);
            return pts.map(([x, y]) => {
              const d = ctx.getImageData(x - 12, y - 12, 24, 24).data;
              let ink = 0;
              for (let i = 0; i < d.length; i += 4) if (d[i] < 135) ink++;
              return ink;
            });
          },
          { b64: png, pts: centers },
        ),
      );
    }
    for (const i of marks.keys()) {
      const other = samples.filter((_, j) => j !== i).map((row) => row[i]);
      expect(samples[i][i]).toBeGreaterThan(Math.max(...other) + 24);
    }
  });
});
