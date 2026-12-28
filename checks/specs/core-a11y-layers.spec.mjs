import { expect, test } from "@playwright/test";
import harness from "../lib/browser-harness.cjs";

const { bundleFixture, mountFixture } = harness;

const layersFixture = bundleFixture(
  `
  import React, { useState } from "react";
  import { createRoot } from "react-dom/client";
  import {
    Yogurt,
    Stack,
    Button,
    IconButton,
    TextField,
    Select,
    Switch,
    Checkbox,
    RadioGroup,
    Tabs,
    SegmentedControl,
    ActionMenu,
    Slider,
    Toggle,
    InputOTP,
    Dialog,
    ConfirmDialog,
    ToastViewport,
    createToaster,
    TokenInput,
    Tree,
    SelectionList,
    List,
    ListRow,
    DataTable,
    SidebarLayout,
    SidebarContent,
    SidebarItem,
  } from "./packages/web/dist/index.js";
  import { ActivityIsland } from "./packages/web/dist/agent-kit.js";

  function App() {
    const [dlgOpen, setDlgOpen] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [toaster] = useState(() => createToaster());
    const [tokens, setTokens] = useState([]);
    const [treeVal, setTreeVal] = useState("");
    const [role, setRole] = useState("editor");
    const [selList, setSelList] = useState(["read"]);
    const [tab, setTab] = useState("a");
    const [seg, setSeg] = useState("grid");

    window.__layers = {
      openDialog: () => setDlgOpen(true),
      showToast: (m) => toaster(m),
      openConfirm: () => setConfirmOpen(true),
    };

    return (
      <Yogurt appearance="light" data-a11y-root>
        <Stack gap={12}>
          <Button id="f-btn" emphasis="filled" tone="brand">
            Commit
          </Button>
          <IconButton id="f-icon" icon="plus" label="Add" />
          <TextField id="f-text" label="Email" defaultValue="a@b.c" />
          <Select
            id="f-select"
            label="Role"
            value={role}
            onValueChange={setRole}
            options={[
              { id: "owner", label: "Owner" },
              { id: "editor", label: "Editor" },
              { id: "viewer", label: "Viewer" },
            ]}
          />
          <Switch id="f-switch" label="Auto" checked onCheckedChange={() => {}} />
          <Checkbox id="f-check" label="Agree" checked onCheckedChange={() => {}} />
          <RadioGroup
            label="Mode"
            value="a"
            onValueChange={() => {}}
            options={[
              { id: "a", label: "A" },
              { id: "b", label: "B" },
            ]}
          />
          <Tabs
            label="Views"
            value={tab}
            onValueChange={setTab}
            items={[
              { id: "a", label: "One", panel: "1" },
              { id: "b", label: "Two", panel: "2" },
            ]}
          />
          <SegmentedControl
            label="Layout"
            value={seg}
            onValueChange={setSeg}
            options={[
              { id: "list", label: "List" },
              { id: "grid", label: "Grid" },
            ]}
          />
          <ActionMenu
            label="Row menu"
            triggerVariant="more"
            onSelect={() => {}}
            items={[
              { id: "copy", label: "Copy ID", checked: true },
              { id: "rm", label: "Remove", tone: "danger", separatorBefore: true },
            ]}
          />
          <Slider label="Level" value={50} onValueChange={() => {}} />
          <Toggle pressed={false} onPressedChange={() => {}}>
            Pinned
          </Toggle>
          <div id="f-otp">
            <InputOTP label="Code" length={6} value="482" onValueChange={() => {}} />
          </div>
          <TokenInput label="Tags" values={tokens} onValuesChange={setTokens} />
          <output data-tokens>{tokens.join("|")}</output>
          <Tree
            label="Files"
            value={treeVal}
            onValueChange={setTreeVal}
            defaultExpanded={["docs"]}
            items={[{ id: "docs", label: "docs", children: [{ id: "spec", label: "spec.md" }] }]}
          />
          <output data-tree>{treeVal}</output>
          <SelectionList
            label="Scopes"
            selectAllLabel="All"
            selected={selList}
            onValueChange={setSelList}
            options={[
              { id: "read", label: "Read" },
              { id: "write", label: "Write" },
            ]}
          />
          <DataTable
            caption="Metrics"
            columns={[
              { id: "name", label: "Name", kind: "identity" },
              { id: "count", label: "Count", kind: "numeric", align: "end" },
            ]}
            rows={[{ id: "r1", cells: { name: "Alpha", count: "42" } }]}
          />
          <List label="Rows">
            <ListRow
              title="Devon"
              onActivate={() => {}}
              actions={<Button>Edit</Button>}
            />
          </List>
          <SidebarLayout
            label="Nav"
            drawerAt={200}
            navigation={
              <SidebarContent label="Items">
                <SidebarItem
                  label="Home"
                  href="#home"
                  active
                  action={<IconButton icon="more" label="More" />}
                />
              </SidebarContent>
            }
          >
            <div />
          </SidebarLayout>
          <ActivityIsland label="Live agent" summary="1 active" tone="brand" pulse>
            <p>Running</p>
          </ActivityIsland>
          <ToastViewport toaster={toaster} />
          <Dialog open={dlgOpen} onOpenChange={setDlgOpen} title="Modal">
            <p>Top Layer modal</p>
          </Dialog>
          <ConfirmDialog
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
            decision={{
              id: "d1",
              revision: "1",
              title: "Delete archive?",
              consequence: "Irreversible.",
              confirmLabel: "Delete",
              available: true,
            }}
            onConfirm={() => {}}
          />
        </Stack>
      </Yogurt>
    );
  }
  createRoot(document.getElementById("root")).render(<App />);
`,
  "core-a11y-layers-fixture.jsx",
);

test("Zero-mount fly-in on SegmentedControl and Tabs", async ({ page }) => {
  const mounted = await mountFixture(page, layersFixture);
  try {
    for (const containerSel of [".yg-segment", '.yg-tabs [role="tablist"]']) {
      const state = await page.locator(containerSel).evaluate((root) => {
        const marker = root.querySelector(".yg-selection-marker");
        const active = root.querySelector('[data-state="on"], [aria-selected="true"]');
        const m = marker.getBoundingClientRect();
        const a = active.getBoundingClientRect();
        return {
          dir:
            marker.getAttribute("data-activation-direction") ??
            root.getAttribute("data-activation-direction"),
          anims: marker.getAnimations().length,
          dx: Math.abs(m.left - a.left),
          dw: Math.abs(m.width - a.width),
        };
      });
      expect(state.dir === null || state.dir === "none").toBe(true);
      expect(state.anims).toBe(0);
      expect(state.dx).toBeLessThanOrEqual(2);
      expect(state.dw).toBeLessThanOrEqual(2);
    }
    expect(mounted.pageErrors).toEqual([]);
  } finally {
    mounted.dispose();
  }
});

test("Focus-visible ring preserves radius without double-outline, inset field/OTP focus contrast, and forced-colors fallback", async ({
  page,
}) => {
  const mounted = await mountFixture(page, layersFixture);
  try {
    const ringTargets = [
      "#f-btn",
      "#f-icon",
      "#f-select",
      "#f-switch",
      "#f-check",
      '.yg-radio [role="radio"]',
      '.yg-tabs [role="tab"][aria-selected="true"]',
      '.yg-segment button[data-state="on"]',
      'button[aria-label="Row menu"]',
      ".yg-toggle",
    ];
    for (const sel of ringTargets) {
      await page
        .locator(sel)
        .first()
        .evaluate((node) => {
          const p = document.createElement("button");
          p.id = "__probe__";
          p.style.cssText = "position:fixed;opacity:0;width:1px;height:1px";
          const c = node.closest(".yg-segment, [role='tablist'], .yg-radio") ?? node;
          c.parentElement.insertBefore(p, c);
          p.focus();
        });
      await page.keyboard.press("Tab");
      const cue = await page
        .locator(sel)
        .first()
        .evaluate((node) => {
          document.getElementById("__probe__")?.remove();
          const el = document.activeElement;
          const cs = getComputedStyle(el);
          return {
            focused:
              el === node ||
              node.contains(el) ||
              Boolean(node.closest(".yg-segment, [role='tablist'], .yg-radio")?.contains(el)),
            outlineStyle: cs.outlineStyle,
            boxShadow: cs.boxShadow,
          };
        });
      expect(cue.focused, sel).toBe(true);
      expect(cue.outlineStyle, `${sel} no double outline`).toBe("none");
      expect(cue.boxShadow, `${sel} unified box-shadow ring`).not.toBe("none");
    }

    for (const [sel, minContrast, isOtp] of [
      ["#f-text", 3, false],
      ["#f-otp input", 4.5, true],
    ]) {
      await page.locator(sel).evaluate((node) => {
        const p = document.createElement("button");
        p.id = "__probe__";
        node.closest(".yg-field, .yg-otp").before(p);
        p.focus();
      });
      await page.keyboard.press("Tab");
      const res = await page.locator(sel).evaluate(async (node, otp) => {
        document.getElementById("__probe__")?.remove();
        const target = otp
          ? node.closest(".yg-otp").querySelector("[data-active]")
          : node.closest(".yg-input");
        await Promise.all(target.getAnimations({ subtree: true }).map((a) => a.finished));
        const ind = getComputedStyle(target, otp ? "::after" : "::before");
        const surf = otp ? getComputedStyle(target, "::before") : getComputedStyle(target);
        const lum = (col) => {
          const ctx = document.createElement("canvas").getContext("2d");
          ctx.fillStyle = col;
          ctx.fillRect(0, 0, 1, 1);
          const data = ctx.getImageData(0, 0, 1, 1).data;
          if (data[3] === 0) throw new Error(`Transparent color not allowed: ${col}`);
          const [r, g, b] = [data[0], data[1], data[2]].map((val) => {
            const c = val / 255;
            return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const a = lum(ind.backgroundColor);
        const b = lum(surf.backgroundColor);
        return {
          opacity: ind.opacity,
          w: Number.parseFloat(ind.width),
          contrast: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
        };
      }, isOtp);
      expect(res.opacity).toBe("1");
      expect(res.w).toBeGreaterThanOrEqual(4);
      expect(res.contrast).toBeGreaterThanOrEqual(minContrast);
    }

    await page.emulateMedia({ forcedColors: "active" });
    await page.locator("#f-btn").focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(page.locator("#f-btn")).toHaveCSS("outline-style", "solid");
    expect(mounted.pageErrors).toEqual([]);
  } finally {
    mounted.dispose();
  }
});

test("Top Layer ToastViewport above modal Dialog, ActivityIsland popover, and ConfirmDialog safe Cancel focus", async ({
  page,
}) => {
  const mounted = await mountFixture(page, layersFixture);
  try {
    await page.evaluate(() => window.__layers.openDialog());
    await expect(page.locator("dialog[open]")).toBeVisible();
    await page.evaluate(() => window.__layers.showToast("Saved above modal"));
    const viewport = page.locator(".yg-toast-viewport");
    const toast = viewport.locator(".yg-sdk-toast").first();
    await expect(toast).toBeVisible();
    expect(await viewport.getAttribute("popover")).toBe("manual");
    expect(await viewport.evaluate((el) => el.matches(":popover-open"))).toBe(true);
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog[open]")).toBeHidden();
    const toastBox = await toast.boundingBox();
    const hitToast = await page.evaluate(
      ({ x, y }) => Boolean(document.elementFromPoint(x, y)?.closest(".yg-toast-viewport")),
      { x: toastBox.x + toastBox.width / 2, y: toastBox.y + toastBox.height / 2 },
    );
    expect(hitToast).toBe(true);

    const trigger = page.locator(".yg-activity-island-trigger");
    expect((await trigger.boundingBox()).width).toBeLessThan(360);
    expect(await trigger.locator('[role="status"]').count()).toBe(0);
    await trigger.click();
    expect(
      await page.locator(".yg-activity-island-panel").evaluate((el) => el.matches(":popover-open")),
    ).toBe(true);
    await page.keyboard.press("Escape");

    await page.evaluate(() => window.__layers.openConfirm());
    const alertDlg = page.getByRole("alertdialog");
    await expect(alertDlg).toBeVisible();
    expect(await page.evaluate(() => document.activeElement?.textContent?.trim())).toBe("Cancel");
    await page.mouse.click(5, 5);
    await expect(alertDlg).toBeVisible();
    await alertDlg.getByRole("button", { name: "Cancel" }).click();
    await expect(alertDlg).toBeHidden();
    expect(mounted.pageErrors).toEqual([]);
  } finally {
    mounted.dispose();
  }
});

test("TokenInput dedup/no-replay, Tree select, SelectionList mixed, DataTable kinds, Select typeahead, ActionMenu ARIA & non-nested focus stops", async ({
  page,
}) => {
  const mounted = await mountFixture(page, layersFixture);
  try {
    const editor = page.locator(".yg-token-editor");
    await editor.fill("alpha, alpha, beta,");
    await expect(page.locator("[data-tokens]")).toHaveText("alpha|beta");
    expect(await page.locator(".yg-token-chip").count()).toBe(2);
    const passes = await editor.evaluate((el) => {
      const sweeps = () =>
        el.getAnimations({ subtree: true }).filter((a) => a.transitionProperty === "--yg-pass");
      for (const anim of sweeps()) anim.finish();
      el.blur();
      el.getBoundingClientRect();
      el.focus();
      return sweeps().length;
    });
    expect(passes).toBe(0);

    // Editing before or between existing tags must preserve the typed character order.
    await editor.press("Home");
    await editor.pressSequentially("release-notes");
    await editor.press("Enter");
    await expect(page.locator("[data-tokens]")).toHaveText("alpha|beta|release-notes");
    await editor.press("Home");
    await editor.press("ArrowRight");
    await editor.pressSequentially("design,design,review");
    await editor.press("Tab");
    await expect(page.locator("[data-tokens]")).toHaveText(
      "alpha|beta|release-notes|design|review",
    );

    const bounds = await editor.boundingBox();
    await editor.click({ position: { x: bounds.width - 8, y: bounds.height / 2 } });
    await page.keyboard.type("quick");
    await editor.press("Enter");
    await expect(page.locator("[data-tokens]")).toHaveText(
      "alpha|beta|release-notes|design|review|quick",
    );

    await page.locator(".yg-tree-row", { hasText: "spec.md" }).click();
    await expect(page.locator("[data-tree]")).toHaveText("spec");

    await expect(page.locator('.yg-selection-list-all [role="checkbox"]')).toHaveAttribute(
      "aria-checked",
      "mixed",
    );

    const numericCell = page.locator('td[data-kind="numeric"]');
    await expect(numericCell).toHaveAttribute("data-align", "end");

    expect(await page.locator("select").count()).toBe(0);
    const sel = page.locator("#f-select");
    await sel.focus();
    await page.keyboard.press("v");
    await expect(sel).toContainText("Viewer");

    await page.getByRole("button", { name: "Row menu" }).click();
    const menu = page.locator(".yg-popup-menu[data-open]");
    await expect(menu).toBeVisible();
    expect(await menu.locator('[role="menuitemcheckbox"][aria-checked]').count()).toBe(1);
    expect(await menu.locator('[role="menuitem"][aria-checked]').count()).toBe(0);
    await page.keyboard.press("Escape");

    const hasNested = await page.evaluate(() =>
      [
        ...document.querySelectorAll(
          ".yg-list button, .yg-sidebar-item button, .yg-sidebar-item a",
        ),
      ].some((el) => Boolean(el.parentElement.closest("button, a"))),
    );
    expect(hasNested).toBe(false);
    expect(mounted.pageErrors).toEqual([]);
  } finally {
    mounted.dispose();
  }
});

test("Single-line controls keep one height and list rows stay roomy under pointer: coarse", async ({
  browser,
}) => {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await ctx.newPage();
  const mounted = await mountFixture(page, layersFixture);
  try {
    for (const sel of [".yg-input", "#f-btn", ".yg-list .yg-row"]) {
      const box = await page.locator(sel).first().boundingBox();
      if (sel.includes(".yg-row")) expect(box.height).toBeGreaterThanOrEqual(44);
      else expect(box.height, sel).toBe(28);
    }
    expect(mounted.pageErrors).toEqual([]);
  } finally {
    mounted.dispose();
    await ctx.close();
  }
});
