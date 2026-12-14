import { expect, test } from "@playwright/test";
import harness from "../lib/browser-harness.cjs";

const { bundleFixture, mountFixture } = harness;

const fixtureCode = bundleFixture(
  `
  import React, { useState } from "react";
  import { createRoot } from "react-dom/client";
  import {
    Yogurt,
    Stack,
    Button,
    Card,
    Surface,
    TextField,
    Slider,
    Select,
    Switch,
    SegmentedControl,
    MetricValue,
    Receipt,
  } from "./packages/web/dist/index.js";
  import { ExecutionTimeline } from "./packages/web/dist/agent-kit.js";

  function App() {
    const [sel, setSel] = useState("a");
    const [seg, setSeg] = useState("grid");
    return (
      <div>
        {["light", "dark"].map((appearance) =>
          ["neutral", "paper", "mist"].map((material) => (
            <Yogurt
              key={appearance + "-" + material}
              appearance={appearance}
              material={material}
              data-matrix={appearance + "-" + material}
            >
              {["z-groove", "z-recessed", "z-ground", "z-raised", "z-thumb", "z-overlay"].map(
                (z) => (
                  <div
                    key={z}
                    data-z={z}
                    style={{ backgroundColor: "var(--yg-" + z + ")", height: 4 }}
                  />
                ),
              )}
              <div
                data-brand
                style={{
                  backgroundColor: "var(--yg-brand)",
                  color: "var(--yg-brand-ink)",
                  borderColor: "var(--yg-on-brand)",
                }}
              >
                Brand
              </div>
            </Yogurt>
          )),
        )}

        {["compact", "default", "comfortable"].map((density) => (
          <Yogurt key={density} appearance="light" density={density} data-density-probe={density}>
            <Button>Action</Button>
            <span className="yg-meta" data-meta>
              Meta 11px floor
            </span>
          </Yogurt>
        ))}

        <Yogurt appearance="light" contrast="standard" data-contrast-probe="standard">
          <Card title="Standard">Standard card</Card>
        </Yogurt>
        <Yogurt appearance="light" contrast="high" data-contrast-probe="high">
          <Card title="High">High contrast card</Card>
        </Yogurt>

        <Yogurt appearance="light" marketConvention="western" data-market="western">
          <span data-up style={{ color: "var(--yg-delta-up)" }}>
            +1%
          </span>
          <span data-down style={{ color: "var(--yg-delta-down)" }}>
            −1%
          </span>
        </Yogurt>
        <Yogurt appearance="light" marketConvention="kr" data-market="kr">
          <span data-up style={{ color: "var(--yg-delta-up)" }}>
            +1%
          </span>
          <span data-down style={{ color: "var(--yg-delta-down)" }}>
            −1%
          </span>
        </Yogurt>

        <Yogurt appearance="dark" data-core-probe>
          <div data-metrics>
            <MetricValue value={-142850.5} currency="USD" locale="en-US" />
            <MetricValue value={-2450000} currency="KRW" locale="ko-KR" />
            <MetricValue value={-1234.56} currency="EUR" locale="de-DE" />
            <MetricValue value={-0} locale="en-US" />
          </div>
          <Card title="Disabled & Planes">
            <TextField label="Locked" value="Locked" disabled />
            <Slider label="Locked slider" value={40} onValueChange={() => {}} disabled />
            <Button id="btn-active" emphasis="filled" tone="brand">
              Active
            </Button>
            <Button id="btn-dis-filled" emphasis="filled" tone="brand" disabled>
              Dis Filled
            </Button>
            <Button id="btn-dis-soft" emphasis="soft" disabled>
              Dis Soft
            </Button>
            <Button id="btn-dis-quiet" emphasis="quiet" disabled>
              Dis Quiet
            </Button>
            <Button className="tw-pad-override">Tailwind Utility Test</Button>
            <TextField label="Responsive field" layout="responsive" defaultValue="ws_1" />
          </Card>
          <div id="stack-probe">
            <Stack gap={8}>
              <Button id="stack-btn" emphasis="soft">
                Intrinsic
              </Button>
            </Stack>
          </div>
          <Surface id="surf-compact" density="compact">
            C
          </Surface>
          <Surface id="surf-regular" density="regular">
            R
          </Surface>
          <Surface id="surf-spacious" density="spacious">
            S
          </Surface>
          <Receipt record={{ id: "r1", state: "confirmed", description: "Ok" }} />
          <ExecutionTimeline label="Run" steps={[{ id: "1", title: "Step", state: "done" }]} />
          <Select
            id="mat-sel"
            label="Role"
            value={sel}
            onValueChange={setSel}
            options={[
              { id: "a", label: "Alpha" },
              { id: "b", label: "Beta" },
            ]}
          />
        </Yogurt>

        <div dir="rtl" data-rtl-probe>
          <Yogurt appearance="light">
            <Switch id="rtl-sw" label="RTL Switch" checked onCheckedChange={() => {}} />
            <SegmentedControl
              label="RTL Seg"
              value={seg}
              onValueChange={setSeg}
              options={[
                { id: "list", label: "List" },
                { id: "grid", label: "Grid" },
              ]}
            />
          </Yogurt>
        </div>
      </div>
    );
  }
  createRoot(document.getElementById("root")).render(<App />);
`,
  "foundation-axes-fixture.jsx",
);

const EXTRA_HEAD_CSS = `
  @layer theme, base, ui-sdk, components, utilities;
  @layer base { button { padding: 0; border: 0; } }
`;
const EXTRA_TAIL_CSS = "@layer utilities { .tw-pad-override { padding-top: 24px; } }";

test("3 materials x 2 appearances Z-axis monotonicity, distinct grounds, brand tokens & CJK typography", async ({
  page,
}) => {
  const mounted = await mountFixture(page, fixtureCode, {
    headCss: EXTRA_HEAD_CSS,
    tailCss: EXTRA_TAIL_CSS,
  });
  try {
    const matrix = await page.evaluate(() => {
      const luma = (rgb) => {
        const [, r, g, b] = rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/).map(Number);
        const lin = (channel) => {
          const c = channel / 255;
          return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        };
        return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
      };
      const out = {};
      for (const root of document.querySelectorAll("[data-matrix]")) {
        const cs = getComputedStyle(root);
        const b = getComputedStyle(root.querySelector("[data-brand]"));
        const z = Object.fromEntries(
          [...root.querySelectorAll("[data-z]")].map((el) => [
            el.dataset.z,
            {
              rgb: getComputedStyle(el).backgroundColor,
              l: luma(getComputedStyle(el).backgroundColor),
            },
          ]),
        );
        out[root.dataset.matrix] = {
          z,
          brand: b.backgroundColor,
          onBrand: b.borderTopColor,
          brandInk: b.color,
          wordBreak: cs.wordBreak,
          overflowWrap: cs.overflowWrap,
          fontFamily: cs.fontFamily,
          fontFeature: cs.fontFeatureSettings,
        };
      }
      return out;
    });

    for (const [key, d] of Object.entries(matrix)) {
      const [mode] = key.split("-");
      expect(d.wordBreak).toBe("keep-all");
      expect(d.overflowWrap).toBe("break-word");
      expect(d.fontFamily).toContain("Rethink Sans");
      expect(d.fontFamily).toContain("Pretendard Variable");
      expect(d.fontFeature).toBe("normal");
      expect(d.brand).toBe("rgb(226, 125, 49)");
      expect(d.onBrand).toBe("rgb(26, 26, 24)");
      expect(d.brandInk).toBe(mode === "light" ? "rgb(153, 74, 16)" : "rgb(226, 125, 49)");
      expect(d.z["z-groove"].l).toBeLessThan(d.z["z-recessed"].l);
      expect(d.z["z-recessed"].l).toBeLessThan(d.z["z-ground"].l);
      expect(d.z["z-ground"].l).toBeLessThan(d.z["z-raised"].l);
      expect(d.z["z-raised"].l).toBeLessThan(d.z["z-thumb"].l);
      if (mode === "dark") expect(d.z["z-thumb"].l).toBeLessThan(d.z["z-overlay"].l);
      else expect(d.z["z-thumb"].l).toBe(d.z["z-overlay"].l);
      expect(d.z["z-overlay"].rgb).not.toBe("rgba(0, 0, 0, 0)");
    }
    for (const mode of ["light", "dark"]) {
      const grounds = new Set([
        matrix[`${mode}-neutral`].z["z-ground"].rgb,
        matrix[`${mode}-paper`].z["z-ground"].rgb,
        matrix[`${mode}-mist`].z["z-ground"].rgb,
      ]);
      expect(grounds.size).toBe(3);
    }
    expect(mounted.pageErrors).toEqual([]);
  } finally {
    mounted.dispose();
  }
});

test("3-density axis + 11px floor, high contrast + prefers-contrast:more on paper/mist, and market polarity", async ({
  page,
}) => {
  const mounted = await mountFixture(page, fixtureCode, {
    headCss: EXTRA_HEAD_CSS,
    tailCss: EXTRA_TAIL_CSS,
  });
  try {
    const densities = await page.evaluate(() =>
      Object.fromEntries(
        [...document.querySelectorAll("[data-density-probe]")].map((r) => [
          r.dataset.densityProbe,
          {
            h: r.querySelector("button").getBoundingClientRect().height,
            metaPx: Number.parseFloat(getComputedStyle(r.querySelector("[data-meta]")).fontSize),
          },
        ]),
      ),
    );
    expect(densities.compact.h).toBeLessThan(densities.default.h);
    expect(densities.default.h).toBeLessThan(densities.comfortable.h);
    expect(densities.compact.metaPx).toBeGreaterThanOrEqual(11);

    const contrast = await page.evaluate(() => ({
      std: getComputedStyle(document.querySelector('[data-contrast-probe="standard"] .yg-card'))
        .borderTopWidth,
      hi: getComputedStyle(document.querySelector('[data-contrast-probe="high"] .yg-card'))
        .borderTopWidth,
    }));
    expect(contrast.std).not.toBe(contrast.hi);

    await page.emulateMedia({ contrast: "more" });
    for (const mat of ["light-paper", "light-mist"]) {
      const chrome = await page
        .locator(`[data-matrix="${mat}"]`)
        .evaluate((el) => getComputedStyle(el).getPropertyValue("--yg-border-chrome").trim());
      expect(chrome).toContain("0.42");
    }
    await page.emulateMedia({ contrast: "no-preference" });

    const mk = await page.evaluate(() => ({
      wUp: getComputedStyle(document.querySelector('[data-market="western"] [data-up]')).color,
      wDown: getComputedStyle(document.querySelector('[data-market="western"] [data-down]')).color,
      kUp: getComputedStyle(document.querySelector('[data-market="kr"] [data-up]')).color,
      kDown: getComputedStyle(document.querySelector('[data-market="kr"] [data-down]')).color,
    }));
    expect(mk.wUp).not.toBe(mk.kUp);
    expect(mk.wDown).not.toBe(mk.kDown);
    expect(mounted.pageErrors).toEqual([]);
  } finally {
    mounted.dispose();
  }
});

test("MetricValue U+2212/-0/tabular-nums, Tailwind @layer cascade, disabled hierarchy, shadowless planes, @container Field & RTL", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const mounted = await mountFixture(page, fixtureCode, {
    headCss: EXTRA_HEAD_CSS,
    tailCss: EXTRA_TAIL_CSS,
  });
  try {
    const texts = await page.locator("[data-metrics] .yg-metric-value").allTextContents();
    for (const txt of texts.slice(0, 3)) {
      expect(txt).toContain("\u2212");
      expect(txt).not.toContain("-");
    }
    expect(texts[3]).toBe("0");
    await expect(page.locator("[data-metrics] .yg-metric-value").first()).toHaveCSS(
      "font-variant-numeric",
      /tabular-nums/,
    );

    await expect(page.locator(".tw-pad-override")).toHaveCSS("padding-top", "24px");
    const activePadX = await page
      .locator("#btn-active")
      .evaluate((el) => Number.parseFloat(getComputedStyle(el).paddingLeft));
    expect(activePadX).toBeGreaterThan(0);

    const styles = await page.evaluate(() => {
      const disFilled = getComputedStyle(document.querySelector("#btn-dis-filled"));
      const disSoft = getComputedStyle(document.querySelector("#btn-dis-soft"));
      return {
        cardBg: getComputedStyle(document.querySelector("[data-core-probe] .yg-card"))
          .backgroundColor,
        disInputBg: getComputedStyle(document.querySelector("[data-core-probe] .yg-input"))
          .backgroundColor,
        sliderOp: getComputedStyle(
          document.querySelector("[data-core-probe] .yg-value-slider-body"),
        ).opacity,
        activeBg: getComputedStyle(document.querySelector("#btn-active")).backgroundColor,
        disFilledBg: disFilled.backgroundColor,
        disFilledOp: disFilled.opacity,
        disSoftBg: disSoft.backgroundColor,
        disSoftOp: disSoft.opacity,
        disQuietBg: getComputedStyle(document.querySelector("#btn-dis-quiet")).backgroundColor,
        surfPads: ["compact", "regular", "spacious"].map((d) =>
          Number.parseFloat(getComputedStyle(document.querySelector(`#surf-${d}`)).paddingTop),
        ),
        surfBorder: getComputedStyle(document.querySelector("#surf-compact")).borderTopWidth,
        planeShadows: [".yg-card", ".yg-surface", ".yg-receipt", ".yg-execution-timeline"].map(
          (sel) => getComputedStyle(document.querySelector(`[data-core-probe] ${sel}`)).boxShadow,
        ),
        stackRatio:
          document.querySelector("#stack-btn").getBoundingClientRect().width /
          document.querySelector("#stack-probe .yg-stack").getBoundingClientRect().width,
        respColsDesktop: getComputedStyle(
          document.querySelector(".yg-field[data-layout=responsive]"),
        ).gridTemplateColumns.split(" ").length,
      };
    });

    expect(styles.disInputBg).not.toBe(styles.cardBg);
    expect(styles.sliderOp).toBe("1");
    expect(styles.disFilledBg).not.toBe(styles.activeBg);
    expect(styles.disFilledBg).not.toBe(styles.disSoftBg);
    expect(styles.disSoftBg).not.toBe(styles.disQuietBg);
    expect(styles.disQuietBg).toBe("rgba(0, 0, 0, 0)");
    expect(styles.disFilledOp).toBe("1");
    expect(styles.disSoftOp).toBe("1");
    expect(styles.surfPads).toEqual([10, 12, 16]);
    expect(styles.surfBorder).toBe("0px");
    expect(styles.planeShadows).toEqual(["none", "none", "none", "none"]);
    expect(styles.stackRatio).toBeLessThan(0.65);
    expect(styles.respColsDesktop).toBe(2);

    const rtl = await page.locator("[data-rtl-probe]").evaluate((box) => {
      const sw = box.querySelector("#rtl-sw");
      const swR = sw.getBoundingClientRect();
      const thR = sw.querySelector("span").getBoundingClientRect();
      const on = box.querySelector('.yg-segment button[data-state="on"]').getBoundingClientRect();
      const mk = box.querySelector(".yg-segment .yg-selection-marker").getBoundingClientRect();
      return {
        leftDist: thR.left - swR.left,
        rightDist: swR.right - thR.right,
        segDiff: Math.abs(mk.x - on.x),
      };
    });
    expect(rtl.leftDist).toBeLessThan(rtl.rightDist);
    expect(rtl.segDiff).toBeLessThan(2);

    await page.setViewportSize({ width: 320, height: 900 });
    const respColsNarrow = await page
      .locator(".yg-field[data-layout=responsive]")
      .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length);
    expect(respColsNarrow).toBe(1);
    expect(mounted.pageErrors).toEqual([]);
  } finally {
    mounted.dispose();
  }
});
