const { chromium } = require("playwright-core");
const { checkReflow } = require("./lib/component-reflow.cjs");
const assert = require("node:assert/strict"),
  path = require("node:path");
const { openExample } = require("./lib/guide.cjs");
const catalog = [...require("../catalog/components.json"), ...require("../catalog/blocks.json")];
(async () => {
  const browser = await chromium.launch({
      channel: process.env.YOGURT_BROWSER_CHANNEL || "chrome",
    }),
    failures = [],
    ink = [];
  let renders = 0;
  try {
    for (const [scheme, width] of [
      ["light", 1120],
      ["dark", 390],
      ["light", 320],
      ["dark", 1120],
    ]) {
      const ctx = await browser.newContext({
        colorScheme: scheme,
        reducedMotion: "reduce",
        viewport: { width, height: 850 },
        hasTouch: width < 500,
        deviceScaleFactor: 1,
      });
      const page = await ctx.newPage();
      page.setDefaultTimeout(3500);
      page.on("pageerror", (e) => failures.push(String(e)));
      for (const entry of catalog) {
        const stage = await openExample(page, entry.id);
        const example = stage.locator(
          "tier" in entry
            ? ".specimen-inner"
            : ":scope > .yg-causal-shutter > .yg-causal-shutter-content",
        );
        try {
          await example.waitFor({ state: "visible" });
          assert.ok((await example.locator("*").count()) > 0);
          if ("tier" in entry) {
            assert(
              (await page.locator(".catalog-guidance").textContent()).includes(
                entry.guidance.check,
              ),
            );
            const controls = await example
              .locator(".yg-button")
              .evaluateAll((nodes) =>
                nodes
                  .filter((node) => node.getClientRects().length > 0)
                  .map((node) => [node.dataset.controlSize, node.offsetWidth, node.offsetHeight]),
              );
            for (const [size, w, h] of controls) {
              const target = 28;
              assert(
                size == null && w >= target && h >= target,
                `${entry.id} button measured ${w}×${h}`,
              );
            }
            const group = {
              card: [".yg-card", "z-raised"],
              "metric-card": [".yg-metric-card", "z-raised"],
              "execution-timeline": [".yg-execution-timeline", "z-raised"],
              "approval-folio": [".yg-approval-folio", "z-raised"],
              receipt: [".yg-receipt", "group-surface"],
              "task-list": [".yg-task-list", "group-surface"],
            }[entry.id];
            if (group) {
              const [selector, tokenName] = group;
              const { fills, expectedBg } = await example
                .locator(selector)
                .evaluateAll((nodes, role) => {
                  const host = nodes[0]?.closest(".yg-root") ?? document.body;
                  const probe = document.createElement("div");
                  probe.style.backgroundColor = `var(--yg-${role})`;
                  host.append(probe);
                  const bg = getComputedStyle(probe).backgroundColor;
                  probe.remove();
                  return {
                    expectedBg: bg,
                    fills: nodes.map((node) => {
                      const c = getComputedStyle(node);
                      return [c.backgroundColor, c.borderTopWidth, c.boxShadow];
                    }),
                  };
                }, tokenName);
              assert(fills.length > 0);
              for (const paint of fills) assert.deepEqual(paint, [expectedBg, "0px", "none"]);
            }
          }
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - innerWidth,
          );
          if (overflow > 1) failures.push([scheme, width, entry.id, "overflow", overflow]);
          const misalignment = await example.evaluate((inner) => {
            const content = inner.getBoundingClientRect();
            const stage = inner.closest(".specimen,[data-pattern-stage]").getBoundingClientRect();
            const heading = document
              .querySelector(".catalog-intro, .pattern-detail-header")
              .getBoundingClientRect();
            const midpoint =
              Math.abs(content.left + content.right - (stage.left + stage.right)) / 2;
            return Math.max(midpoint, Math.abs(stage.left - heading.left));
          });
          if (misalignment > 1)
            failures.push([scheme, width, entry.id, "misalignment", misalignment]);
          if (width === 320 && ["table", "calendar"].includes(entry.id)) {
            for (const frame of await example.locator(".yg-table-scroll, .yg-calendar").all()) {
              assert(
                await frame.evaluate((node) => node.scrollWidth <= node.clientWidth + 1),
                `${entry.id} should fit all columns`,
              );
            }
          }
          if (width === 320 && ["agent-mesh", "trajectory-graph"].includes(entry.id)) {
            const nodes = example.locator(".yg-mesh-node, .yg-trajectory-node");
            const isMesh = entry.id === "agent-mesh";
            assert.equal(await nodes.count(), isMesh ? 3 : 2);
            assert(await example.locator(".yg-stacked-links").isVisible());
            const bounds = await nodes.evaluateAll((list) =>
              list.map((node) => {
                const { left, right, top, bottom } = node.getBoundingClientRect();
                return { left, right, top, bottom };
              }),
            );
            for (const [index, rect] of bounds.entries()) {
              assert(rect.left >= 0 && rect.right <= 320 && rect.bottom - rect.top >= 44);
              if (index) assert(rect.top >= bounds[index - 1].bottom);
            }
            if (isMesh) {
              await nodes.last().press("Enter");
              assert.equal(await nodes.last().getAttribute("data-selected"), "true");
              await nodes.last().press("Escape");
              assert.equal(await nodes.last().getAttribute("data-selected"), "false");
            } else {
              await nodes.first().press("ArrowDown");
              assert(await nodes.last().evaluate((node) => node === document.activeElement));
            }
          }
          renders++;
        } catch (e) {
          failures.push([scheme, width, entry.id, String(e).slice(0, 160)]);
          break;
        }
      }
      if (scheme === "light" && width === 1120) {
        await page.emulateMedia({ reducedMotion: "no-preference" });
        const show = (id) => openExample(page, id);
        let root = await show("button");
        const mainAction = root.getByRole("button");
        await mainAction.focus();
        await mainAction.evaluate((node) => {
          node.click();
          node.click();
        });
        assert.equal(await mainAction.getAttribute("aria-busy"), "true");
        await root.getByRole("button", { name: "Undo edit" }).waitFor();
        assert.equal(await root.locator("del").count(), 0);
        assert(await mainAction.evaluate((node) => document.activeElement === node));
        await mainAction.press("Enter");
        await root.getByText("Original subject restored").waitFor();
        assert.equal(await root.locator("del").count(), 1);
        for (const [id, style] of [
          ["button", "core"],
          ["approval-folio", "styles"],
        ]) {
          await show(id);
          await page.getByRole("button", { name: "Use in a project" }).click();
          const code = await page.locator(".install-code").textContent();
          assert(
            code.includes(`@openboa/yogurt/${style}.css`) && code.includes(`@openboa/yogurt/${id}`),
          );
        }
        root = await show("card");
        const title = root.getByRole("textbox", { name: "View name" });
        const original = await title.inputValue();
        await title.fill(" ");
        assert(await root.getByRole("button", { name: "Save name" }).isDisabled());
        await root.getByRole("button", { name: "Discard" }).click();
        assert.equal(await title.inputValue(), original);
        await title.fill("Monday review");
        await title.press("Enter");
        await root.getByRole("heading", { name: "Monday review" }).waitFor();
        root = await show("table");
        const table = root.getByRole("table", { name: "Weekly readings" });
        const header = table.getByRole("columnheader", { name: "Reviews" });
        const sort = header.getByRole("button");
        const initialWidth = (await sort.boundingBox()).width;
        await sort.click();
        const readings = table.locator("tbody tr td:last-child");
        assert.deepEqual(await readings.allTextContents(), ["4", "6", "8", "10", "No reading"]);
        assert.equal(await header.getAttribute("aria-sort"), "ascending");
        assert.equal((await sort.boundingBox()).width, initialWidth);
        await sort.press("Enter");
        assert.deepEqual(await readings.allTextContents(), ["10", "8", "6", "4", "No reading"]);
        assert.equal(await header.getAttribute("aria-sort"), "descending");
        assert.equal((await sort.boundingBox()).width, initialWidth);
        root = await show("accordion");
        await root.getByRole("button", { name: "Who can open this view?" }).click();
        assert.ok(await root.getByText("People with access to Sourdough.").isVisible());
        await root.getByRole("button", { name: "Where are archived reviews?" }).click();
        await root.getByText("People with access to Sourdough.").waitFor({ state: "detached" });
        root = await show("slider");
        const slider = root.getByRole("slider", { name: "Preview volume" });
        await slider.focus();
        await page.keyboard.press("ArrowRight");
        assert.equal(await slider.inputValue(), "31");
        root = await show("input-otp");
        const otp = root.getByRole("textbox", { name: "Verification code" });
        await otp.fill("12a345678");
        assert.equal(await otp.inputValue(), "123456");
        root = await show("calendar");
        await root.getByRole("button", { name: /next month/i }).click();
        await root.getByText("December 2026").waitFor();
        root = await show("context-menu");
        const context = root.locator(".yg-context-target");
        await context.press("Shift+F10");
        await root.getByRole("menuitem", { name: "Pin review" }).waitFor();
        await page.keyboard.press("Escape");
        await root.locator(".yg-context-target:focus").waitFor();
        await root.getByText("Weekly review").click({ button: "right" });
        await root.getByRole("menuitem", { name: "Pin review" }).click();
        await root.getByText("Review pinned", { exact: true }).waitFor();
        root = await show("command");
        await root.getByRole("button", { name: "Run workspace command" }).press("Enter");
        await root.locator('input[aria-label="Find a command"]:focus').waitFor();
        await page.keyboard.type("brief");
        await root.getByText("Search records", { exact: true }).waitFor({ state: "hidden" });
        await page.keyboard.press("Escape");
        await root.getByText("Search records", { exact: true }).waitFor();
        await page.keyboard.press("Escape");
        await root.locator('button[aria-haspopup="dialog"]:focus').waitFor();
        root = await show("toggle");
        const toggle = root.getByRole("button", { name: "Meatball" });
        const pass = () =>
          toggle.evaluate((node) => {
            const mask = getComputedStyle(node, "::before");
            return [mask.maskPosition, mask.maskImage !== "none"];
          });
        const [rest, masked] = await pass();
        assert(masked);
        const midpoint = await toggle.evaluate(async (node) => {
          node.click();
          await Promise.resolve();
          const mask = getComputedStyle(node, "::before");
          const ranks = mask.maskSize.split(",").length;
          const sweep = node
            .getAnimations({ subtree: true })
            .find((a) => a.transitionProperty === "--yg-pass");
          sweep.currentTime = sweep.effect.getTiming().duration / 2;
          return {
            ranks,
            coverage: Number(mask.getPropertyValue("--yg-pass")),
            position: mask.maskPosition,
          };
        });
        assert.equal(midpoint.ranks, 5);
        assert(midpoint.coverage > 0 && midpoint.coverage < 1);
        assert.notEqual(midpoint.position, rest);
        assert.equal(await toggle.getAttribute("aria-pressed"), "true");
        await toggle.evaluate((node) =>
          Promise.allSettled(node.getAnimations({ subtree: true }).map((a) => a.finished)),
        );
        assert.notEqual((await pass())[0], rest);
        await page.emulateMedia({ reducedMotion: "reduce" });
        assert.equal((await pass())[1], false);
        await page.emulateMedia({ reducedMotion: "no-preference" });
        root = await show("project-settings");
        const frequency = root.getByRole("combobox", { name: "Frequency" });
        await frequency.click();
        await page.getByRole("option", { name: "Daily", exact: true }).click();
        assert.ok(await root.getByRole("button", { name: "Save changes" }).isEnabled());
        await root.getByRole("button", { name: "Discard" }).click();
        assert.match(await frequency.innerText(), /Weekly/);
        await frequency.click();
        await page.getByRole("option", { name: "Daily", exact: true }).click();
        await root.getByRole("button", { name: "Save changes" }).click();
        await root.getByText("Settings saved", { exact: true }).waitFor();
        root = await show("collection-browser");
        await root.getByRole("searchbox", { name: "Find a view" }).fill("missing");
        await root.getByRole("button", { name: /clear/i }).last().click();
        await root.getByRole("button", { name: "Include archived" }).click();
        await root.getByRole("button", { name: /October notes/ }).click();
        await root.getByText("October notes opened", { exact: true }).waitFor();
        root = await show("decision-review");
        await root.getByRole("button", { name: "Archive review" }).click();
        await page.getByRole("alertdialog").getByRole("button", { name: "Cancel" }).click();
        assert.equal(await root.getByRole("status").count(), 0);
        await root.getByRole("button", { name: "Archive review" }).click();
        await page.getByRole("alertdialog").getByRole("button", { name: "Archive review" }).click();
        await root.getByText("Review archived", { exact: true }).waitFor();
        root = await show("work-direction");
        assert.equal(await root.locator(".yg-composer,.yg-transcript").count(), 0);
        const rule = root.getByRole("textbox", { name: "Inclusion rule" });
        await rule.fill("Use verified readings only.");
        await root.getByRole("button", { name: "Save change" }).click();
        await root.getByText("Saved revision 5 in this preview.", { exact: true }).waitFor();
        assert.equal(await rule.inputValue(), "Use verified readings only.");
        assert.equal(await root.getByRole("textbox", { name: "Message" }).count(), 0);
        assert(await root.getByRole("button", { name: "Save change" }).isDisabled());
        root = await show("calendar");
        if (process.env.YOGURT_CAPTURE_DIR)
          await root.screenshot({
            path: path.join(process.env.YOGURT_CAPTURE_DIR, "calendar.png"),
          });
        ink.push("Component and block interactions");
        const lookup = page.getByRole("searchbox", { name: "Find a component" });
        for (const [query, name] of [
          ["IconButton", "IconButton"],
          ["icón–button", "IconButton"],
          ["icon b", "IconButton"],
          ["Accordion", "Accordion"],
          ["lost connection", "Receipt"],
          ["clipboard access", "CopyButton"],
          ["blocked next step", "TaskList"],
        ]) {
          await lookup.fill(query);
          await page.locator("aside").getByRole("link", { name, exact: true }).waitFor();
        }
        await lookup.fill("Unused component alias");
        await page.getByText("No matching components.", { exact: true }).waitFor();
        await lookup.press("Escape");
        assert.equal(await lookup.inputValue(), "");
        assert(await lookup.evaluate((node) => node === document.activeElement));
      }
      await ctx.close();
    }
    console.log(
      JSON.stringify({ browser: browser.version(), renders, failures, checks: ink }, null, 2),
    );
    assert.deepEqual(failures, []);
    await checkReflow(browser, catalog);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
