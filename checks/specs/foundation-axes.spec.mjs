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
    Grid,
    Inline,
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
        {["light", "dark", "auto"].map((appearance) => (
            <Yogurt key={appearance} appearance={appearance} data-matrix={appearance}>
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
              <Button emphasis="soft">Preview</Button>
              <Button>Save draft</Button>
              <Button emphasis="quiet">Cancel</Button>
              <Button tone="brand">Publish</Button>
              <TextField label="Title" defaultValue="Notes" />
              <Card><TextField label="Draft name" /></Card>
              <Card variant="subtle">Supporting details</Card>
              <Surface variant="canvas" elevation="ground" data-local-group>
                <Surface variant="canvas" data-page>
                  <TextField label="Nested page" />
                </Surface>
              </Surface>
            </Yogurt>
        ))}

        {["compact", "default", "comfortable"].map((density) => (
          <Yogurt key={density} appearance="light" density={density} data-density-probe={density}>
            <Button>Action</Button>
            <Button size="compact">Tool</Button>
            <Card>Local group</Card>
            <Stack gap={24} data-gap-probe>
              <Stack><TextField label="Title" /></Stack>
              <Inline><span>Apply</span><span>Undo</span></Inline>
              <Grid><Stack /><Stack gap={10} /></Grid>
            </Stack>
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

test("Canvas by appearance, Z-axis monotonicity, brand tokens & CJK typography", async ({
  page,
}) => {
  const mounted = await mountFixture(page, fixtureCode, {
    headCss: EXTRA_HEAD_CSS,
    tailCss: EXTRA_TAIL_CSS,
  });
  try {
    await page.emulateMedia({ colorScheme: "light" });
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
          canvas: cs.backgroundColor,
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
      const mode = key === "auto" ? "light" : key;
      expect(d.canvas).toBe(mode === "light" ? "rgb(252, 252, 252)" : "rgb(18, 18, 18)");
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
    expect(Object.keys(matrix)).toEqual(["light", "dark", "auto"]);
    await expect(page.locator("[data-material]")).toHaveCount(0);
    await page.emulateMedia({ colorScheme: "dark", contrast: "more" });
    for (const mode of ["auto", "dark", "light"]) {
      const root = page.locator(`[data-matrix="${mode}"]`);
      const expected = mode === "light" ? "rgb(252, 252, 252)" : "rgb(18, 18, 18)";
      await expect(root).toHaveCSS("background-color", expected);
      for (const value of ["neutral", "mist", "paper"]) {
        await root.evaluate((el, legacy) => el.setAttribute("data-material", legacy), value);
        await expect(root).toHaveCSS("background-color", expected);
      }
    }
    expect(mounted.pageErrors).toEqual([]);
  } finally {
    mounted.dispose();
  }
});

test("Neutral fills stay close to each canvas and retain distinct hover, press and edit states", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const mounted = await mountFixture(page, fixtureCode);
  try {
    for (const mode of ["light", "dark"]) {
      const root = page.locator(`[data-matrix="${mode}"]`);
      const pageColor = await root.evaluate((el) => getComputedStyle(el).backgroundColor);
      const paint = async (button) =>
        button.evaluate(async (el, base) => {
          await Promise.all(el.getAnimations().map((a) => a.finished));
          const ctx = document.createElement("canvas").getContext("2d");
          const sample = (color) => {
            ctx.fillStyle = color;
            ctx.fillRect(0, 0, 1, 1);
            return Array.from(ctx.getImageData(0, 0, 1, 1).data).slice(0, 3);
          };
          const luminance = (rgb) => {
            const [r, g, b] = rgb.map((v) =>
              v <= 10 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4,
            );
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
          };
          const style = getComputedStyle(el);
          const canvas = sample(base);
          const fill = sample(style.backgroundColor);
          const fg = luminance(sample(style.color));
          const bg = luminance(fill);
          return {
            distance: Math.max(...fill.map((c, i) => Math.abs(c - canvas[i]))),
            contrast: (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05),
          };
        }, pageColor);
      for (const name of ["Preview", "Save draft", "Cancel"]) {
        const button = root.getByRole("button", { name });
        await page.mouse.move(0, 0);
        const rest = await paint(button);
        await button.hover();
        const hover = await paint(button);
        await page.mouse.down();
        const press = await paint(button);
        await page.mouse.up();
        for (const state of [rest, hover, press])
          expect(state.contrast).toBeGreaterThanOrEqual(4.5);
        if (name === "Save draft") {
          expect(rest.distance).toBeLessThan(mode === "light" ? 200 : 215);
          expect(rest.distance).toBeGreaterThan(hover.distance);
          expect(hover.distance).toBeGreaterThan(press.distance);
        } else {
          if (name === "Cancel") expect(rest.distance).toBe(0);
          else {
            expect(rest.distance).toBeGreaterThanOrEqual(mode === "light" ? 6 : 8);
            expect(rest.distance).toBeLessThanOrEqual(mode === "light" ? 7 : 11);
          }
          expect(rest.distance).toBeLessThan(hover.distance);
          expect(hover.distance).toBeLessThan(press.distance);
          expect(press.distance).toBeLessThanOrEqual(mode === "light" ? 19 : 24);
        }
      }
      await expect(root.getByRole("button", { name: "Publish" })).toHaveCSS(
        "background-color",
        "rgb(226, 125, 49)",
      );
      const group = root.locator("[data-local-group]");
      const nestedPage = group.locator("[data-page]");
      await expect(group).toHaveCSS(
        "background-color",
        await root
          .locator('[data-z="z-ground"]')
          .evaluate((el) => getComputedStyle(el).backgroundColor),
      );
      await expect(nestedPage).toHaveCSS("background-color", pageColor);
      await nestedPage.getByLabel("Nested page").focus();
      await expect(nestedPage.locator(".yg-input")).toHaveCSS(
        "background-color",
        mode === "light" ? "rgb(242, 242, 242)" : "rgb(31, 31, 31)",
      );
      const field = root.locator(".yg-input").filter({ has: page.getByLabel("Title") });
      const card = root.locator('.yg-card[data-variant="raised"]');
      const nested = card.locator(".yg-input");
      const recessed = mode === "light" ? "rgb(238, 238, 237)" : "rgb(13, 13, 13)";
      await expect(card).toHaveCSS(
        "background-color",
        mode === "light" ? "rgb(242, 242, 242)" : "rgb(26, 26, 24)",
      );
      await expect(card).toHaveCSS("border-top-width", "0px");
      await expect(card).toHaveCSS("outline-style", "none");
      await expect(card).toHaveCSS("box-shadow", "none");
      await expect(root.locator('.yg-card[data-variant="subtle"]')).toHaveCSS(
        "background-color",
        mode === "light" ? "rgb(247, 247, 245)" : "rgb(26, 26, 24)",
      );
      await expect(field).toHaveCSS("background-color", recessed);
      await expect(nested).toHaveCSS("background-color", recessed);
      await root.getByLabel("Title").focus();
      await expect(field).toHaveCSS(
        "background-color",
        mode === "light" ? "rgb(242, 242, 242)" : "rgb(31, 31, 31)",
      );
      await card.getByLabel("Draft name").focus();
      await expect(nested).toHaveCSS(
        "background-color",
        mode === "light" ? "rgb(252, 252, 252)" : "rgb(31, 31, 31)",
      );
      await root.getByLabel("Title").focus();
      await expect(nested).toHaveCSS("background-color", recessed);
    }
    expect(mounted.pageErrors).toEqual([]);
  } finally {
    mounted.dispose();
  }
});

test("3-density axis + 11px floor, high contrast + prefers-contrast:more in both appearances, and market polarity", async ({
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
            controls: [...r.querySelectorAll("button")].map(
              (node) => node.getBoundingClientRect().height,
            ),
            widths: [...r.querySelectorAll("button")].map(
              (node) => node.getBoundingClientRect().width,
            ),
            inset: Number.parseFloat(getComputedStyle(r.querySelector(".yg-card")).paddingTop),
            labelClearance: (() => {
              const input = r.querySelector(".yg-field .yg-input");
              const label = r.querySelector(".yg-field .yg-label");
              return (
                input.getBoundingClientRect().top +
                input.clientTop -
                label.getBoundingClientRect().bottom
              );
            })(),
            gaps: [
              "[data-gap-probe]",
              "[data-gap-probe] > .yg-stack",
              "[data-gap-probe] > .yg-inline",
              "[data-gap-probe] > .yg-grid",
              ".yg-grid > .yg-stack:first-child",
              ".yg-grid > .yg-stack:last-child",
              ".yg-field",
            ].map((selector) =>
              Number.parseFloat(getComputedStyle(r.querySelector(selector)).rowGap),
            ),
            metaPx: Number.parseFloat(getComputedStyle(r.querySelector("[data-meta]")).fontSize),
          },
        ]),
      ),
    );
    for (const key of ["compact", "default", "comfortable"]) {
      expect(densities[key].controls).toEqual([44, 32]);
      expect(densities[key].labelClearance).toBeCloseTo(8, 1);
      expect(densities[key].widths).toEqual(densities.default.widths);
    }
    // Explicit spacing on a parent must not reach its nested layouts or field labels.
    expect(densities.compact.gaps).toEqual([24, 4, 4, 6, 4, 10, 0]);
    expect(densities.default.gaps).toEqual([24, 6, 6, 8, 6, 10, 0]);
    expect(densities.comfortable.gaps).toEqual([24, 8, 8, 12, 8, 10, 0]);
    expect(densities.compact.inset).toBeLessThan(densities.default.inset);
    expect(densities.default.inset).toBeLessThan(densities.comfortable.inset);
    expect(densities.compact.metaPx).toBeGreaterThanOrEqual(11);

    const contrast = await page.evaluate(() => ({
      std: getComputedStyle(document.querySelector('[data-contrast-probe="standard"] .yg-card'))
        .borderTopWidth,
      hi: getComputedStyle(document.querySelector('[data-contrast-probe="high"] .yg-card'))
        .borderTopWidth,
    }));
    expect(contrast.std).not.toBe(contrast.hi);

    await page.emulateMedia({ contrast: "more" });
    for (const mode of ["light", "dark"]) {
      const chrome = await page
        .locator(`[data-matrix="${mode}"]`)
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
    expect(styles.surfPads).toEqual([6, 8, 12]);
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
