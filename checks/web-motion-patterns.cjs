const assert = require("node:assert/strict");
const { join } = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright-core");

const gallery = (name) =>
  pathToFileURL(join(__dirname, "../apps/guide/generated", `${name}.html`)).href;
const output = process.env.YOGURT_CAPTURE_DIR;

async function run(browser) {
  const errors = [];
  for (const width of [320, 768, 1440]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      colorScheme: width < 500 ? "dark" : "light",
    });
    page.on("pageerror", (error) => errors.push(error.message));
    page.setDefaultTimeout(4500);
    for (const id of ["button", "select", "table", "project-workspace", "collection-browser"]) {
      await page.goto(`${gallery("components")}#${id}`);
      const specimen = page.locator(`.specimen[data-component="${id}"]`);
      await specimen.waitFor();
      await page.evaluate(() => document.fonts.ready);
      const measure = await specimen.evaluate((node) => {
        const rect = node.getBoundingClientRect();
        const example = node.querySelector(".specimen-inner").getBoundingClientRect();
        const intro = document.querySelector(".catalog-intro").getBoundingClientRect();
        const identity = document.querySelector(".catalog-identity").getBoundingClientRect();
        const shell = document.querySelector(".catalog-body");
        const inset = parseFloat(getComputedStyle(shell).paddingInlineStart);
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          readingEdge: Math.abs(rect.left - intro.left),
          guideEdge: Math.abs(identity.left - shell.getBoundingClientRect().left - inset),
          center: Math.abs(rect.left + rect.right - (example.left + example.right)) / 2,
          width: rect.width,
          contentWidth: example.width,
        };
      });
      assert(
        measure.overflow <= 1 &&
          measure.readingEdge < 1 &&
          measure.guideEdge < 1 &&
          measure.center < 1,
        JSON.stringify({ width, id, ...measure }),
      );
      if (["table", "project-workspace", "collection-browser"].includes(id))
        assert(
          measure.width - measure.contentWidth <= 49,
          JSON.stringify({ width, id, ...measure }),
        );
      if (output && id === "project-workspace")
        await page.screenshot({ path: join(output, `yogurt-alignment-${width}.png`) });
    }
    await page.goto(gallery("motion-patterns"));
    await page.getByRole("heading", { name: "Task list", level: 1 }).waitFor();
    if (output && width !== 768)
      await page.screenshot({ path: join(output, `yogurt-motion-patterns-${width}.png`) });
    const links = page.locator('[aria-label="Pattern index"] a');
    const ids = await links.evaluateAll((nodes) => nodes.map((node) => node.hash.slice(1)));
    assert.equal(ids.length, 58, "The retained Yogurt 2.0 motion patterns are indexed");
    assert.equal(ids.length, new Set(ids).size, "Gallery IDs are unique");
    for (const id of [
      "expressive",
      "rubber-dock",
      "pull-cord",
      "magnetic-press",
      "attention-ring",
      "cart-button",
      "slide-confirm",
      "detent-dial",
      "fan-cards",
      "profile-card",
    ])
      assert(!ids.includes(id), `Retired entry remains: ${id}`);
    const article = page.locator(".motion-pattern-article");
    const demo = async (id) => {
      await page.evaluate((id) => {
        window.location.hash = id;
      }, id);
      const example = page.locator(`.motion-pattern-article#${id}`);
      await example.waitFor();
      return example;
    };
    for (const id of ids) {
      const example = await demo(id);
      const check = await example.evaluate((node) => {
        const heading = document.querySelector(".motion-pattern-intro h1").getBoundingClientRect();
        const bounds = node.querySelector(".motion-pattern-stage").getBoundingClientRect();
        return {
          hasControl: !!node.querySelector("button, input, select, textarea, summary, [tabindex]"),
          overflow: document.documentElement.scrollWidth - innerWidth,
          readingEdge: Math.abs(bounds.left - heading.left),
        };
      });
      assert(
        check.hasControl && check.overflow <= 1 && check.readingEdge <= 1,
        JSON.stringify({ width, id, ...check }),
      );
    }
    assert.equal(await article.count(), 1, "Only the chosen pattern is mounted");
    const verification = await demo("otp");
    await verification.getByRole("textbox").fill("12345");
    const slots = await verification.locator(".yg-otp").evaluate((node) => {
      const cells = [...node.querySelectorAll(".yg-otp-slots > span")];
      return {
        widths: cells.map((cell) => cell.offsetWidth),
        right: cells.at(-1).getBoundingClientRect().right,
        outline: getComputedStyle(node.querySelector("[data-active]")).outlineStyle,
        pageWidth: document.documentElement.scrollWidth,
      };
    });
    assert(
      slots.widths.length === 6 &&
        slots.widths.every((size) => size >= 34) &&
        slots.right <= width &&
        slots.outline === "none" &&
        slots.pageWidth <= width + 1,
      JSON.stringify({ width, ...slots }),
    );
    const interval = await demo("range-slider");
    const low = interval.getByRole("slider", { name: "Minimum price" });
    const high = interval.getByRole("slider", { name: "Maximum price" });
    await high.press("End");
    await low.press("End");
    const boundary = await interval.locator(".yg-value-slider").evaluate(async (node) => {
      const tips = [...node.querySelectorAll("[data-tip]")];
      await Promise.allSettled(
        tips.flatMap((tip) => tip.getAnimations().map((animation) => animation.finished)),
      );
      const visible = tips.filter((tip) => Number(getComputedStyle(tip).opacity) > 0.95);
      const min = node.querySelector('[data-thumb="start"]').getBoundingClientRect();
      const max = node.querySelector('[data-thumb="end"]').getBoundingClientRect();
      const card = node.getBoundingClientRect();
      const boxes = visible.map((tip) => tip.getBoundingClientRect());
      return {
        gap: max.left - min.left,
        joined: node.hasAttribute("data-joined"),
        count: visible.length,
        left: Math.min(...boxes.map((box) => box.left)) - card.left,
        right: card.right - Math.max(...boxes.map((box) => box.right)),
        clearance: boxes.length === 2 ? boxes[1].left - boxes[0].right : null,
      };
    });
    assert(
      boundary.gap >= 31 &&
        boundary.count === (boundary.joined ? 1 : 2) &&
        boundary.left >= 0 &&
        boundary.right >= 0 &&
        (boundary.clearance === null || boundary.clearance >= 0),
      JSON.stringify({ width, ...boundary }),
    );
    await page.goto(`${gallery("motion-patterns")}#task-list`);
    const indexToggle = page.getByRole("button", { name: "Browse patterns" });
    if (await indexToggle.isVisible()) await indexToggle.click();
    const search = page.getByRole("searchbox", { name: "Find a pattern" });
    await search.fill("Expressive motion");
    await page.getByText("No matching patterns.").waitFor();
    await search.fill("Meter");
    assert.equal(await links.count(), 1);
    await search.press("Enter");
    await page.locator(".motion-pattern-article#meter").waitFor();
    await page.waitForFunction(
      () => document.activeElement === document.querySelector(".motion-pattern-intro h1"),
    );
    if (await indexToggle.isVisible())
      assert.equal(await indexToggle.getAttribute("aria-expanded"), "false");
    await page.goBack();
    await page.locator(".motion-pattern-article#task-list").waitFor();
    if (width !== 1440) {
      await page.close();
      continue;
    }
    await page.getByText("Example controls", { exact: true }).click();
    const primarySize = await page
      .locator("#task-list .yg-button")
      .first()
      .evaluate((node) => {
        const style = getComputedStyle(node);
        return {
          height: style.minBlockSize,
          face: node.clientHeight,
          clip: style.backgroundClip,
          corner: style.borderTopLeftRadius,
          inset: [style.borderInlineStartWidth, style.borderBlockStartWidth],
          font: style.fontSize,
          weight: style.fontWeight,
        };
      });
    // The transparent 8px block inset leaves a 6px circular corner at the paint edge.
    assert.deepEqual(primarySize, {
      height: "44px",
      face: 28,
      clip: "padding-box",
      corner: "6px 14px",
      inset: ["0px", "8px"],
      font: "13px",
      weight: "500",
    });

    const pillTabs = await demo("tab-pill");
    const overviewTab = pillTabs.getByRole("tab", { name: "Overview" });
    await overviewTab.press("ArrowRight");
    assert.equal(
      await pillTabs.getByRole("tab", { name: "Projects" }).getAttribute("aria-selected"),
      "true",
    );

    const bottomBar = await demo("bottom-bar");
    const savedTab = bottomBar.getByRole("tab", { name: "Saved" });
    await savedTab.click();
    assert.equal(await savedTab.getAttribute("aria-selected"), "true");
    assert.equal(
      await bottomBar.getByRole("tab", { name: "Home" }).getAttribute("aria-selected"),
      "false",
    );

    const segmented = await demo("segmented-control");
    await segmented.getByText("Year", { exact: true }).click();
    assert.match(await segmented.getByRole("status").textContent(), /this year/);

    const switches = await demo("toggle-switch");
    const wifi = switches.getByRole("switch", { name: /Wi-Fi/ });
    assert.deepEqual(
      await wifi.evaluate((node) => {
        const { width, height } = node.getBoundingClientRect();
        return [width, height];
      }),
      [38, 22],
    );
    await wifi.evaluate((node) =>
      Promise.allSettled(
        node.getAnimations({ subtree: true }).map((animation) => animation.finished),
      ),
    );
    const rightInset = await wifi.evaluate((node) =>
      Math.round(
        node.getBoundingClientRect().right -
          node.querySelector("span").getBoundingClientRect().right,
      ),
    );
    assert.equal(rightInset, 2, "The checked thumb keeps its inset inside the track");
    await wifi.press("Space");
    assert.equal(await wifi.getAttribute("aria-checked"), "false");
    assert.equal(await wifi.evaluate((node) => node === document.activeElement), true);
    await wifi.press("Space");
    assert.equal(await wifi.getAttribute("aria-checked"), "true");

    const command = await demo("command-palette");
    const open = command.getByRole("button", { name: "Open command palette" });
    await open.click();
    const commandField = page.getByRole("combobox", { name: "Find a command" });
    await commandField.fill("Source");
    await commandField.press("Enter");
    await command.getByText("Opened Source files").waitFor();
    assert(await open.evaluate((node) => node === document.activeElement));

    const storage = await demo("meter");
    const meter = storage.getByRole("meter");
    await storage.getByRole("button", { name: "Add files" }).click();
    assert.equal(await meter.getAttribute("aria-valuenow"), "76");
    const category = storage.getByRole("button", { name: /Source files/ });
    await category.press("Enter");
    assert.equal(await category.getAttribute("aria-expanded"), "true");
    await storage.getByRole("button", { name: "Free up space" }).click();
    await storage.getByRole("button", { name: "Space freed" }).waitFor();
    assert.equal(await meter.getAttribute("aria-valuenow"), "64");

    const mentionExample = await demo("mention-picker");
    const mention = mentionExample.locator("textarea");
    await mention.pressSequentially("Ask @ka");
    await mentionExample.getByRole("option", { name: "Kai" }).waitFor();
    await mention.press("Enter");
    assert.equal((await mention.inputValue()).trim(), "Ask @Kai");
    assert(await mention.evaluate((node) => node === document.activeElement));

    const files = await demo("file-drop");
    const input = files.locator('input[type="file"]');
    await input.setInputFiles({
      name: "brief.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("Draft"),
    });
    const preparation = files.getByRole("progressbar", { name: "Preparing selected files" });
    await preparation.waitFor();
    await page.waitForFunction(() => {
      const value = Number(
        document.querySelector(".yg-file-drop-progress")?.getAttribute("aria-valuenow"),
      );
      return value > 0 && value < 100;
    });
    await files.locator(".yg-file-drop-item-name", { hasText: "brief.txt" }).waitFor();
    await files.getByRole("status").filter({ hasText: "brief.txt" }).waitFor();
    await files.locator(".yg-file-drop[data-accepted]").waitFor();
    await input.setInputFiles({
      name: "not-allowed.csv",
      mimeType: "text/csv",
      buffer: Buffer.from("Draft"),
    });
    await files.getByText(/1 file was not added/).waitFor();

    const price = await demo("range-slider");
    const minimum = price.getByRole("slider", { name: "Minimum price" });
    const maximum = price.getByRole("slider", { name: "Maximum price" });
    await minimum.press("ArrowRight");
    assert.equal(await minimum.inputValue(), "200");
    await maximum.press("ArrowLeft");
    assert.equal(await maximum.inputValue(), "750");
    await minimum.press("End");
    assert.equal(await minimum.inputValue(), await minimum.getAttribute("max"));
    assert(Number(await minimum.inputValue()) < 750);
    assert(Number(await maximum.getAttribute("min")) >= Number(await minimum.inputValue()));
    assert.equal(await price.locator(".yg-value-slider[data-interval]").count(), 1);
    await minimum.press("Home");
    assert.equal(await minimum.inputValue(), "0");

    const otp = (await demo("otp")).getByRole("textbox");
    await otp.fill("12a34567");
    assert.equal(await otp.inputValue(), "123456");

    const confirm = await demo("hold-button");
    const hold = confirm.locator(".yg-hold-confirm");
    await hold.focus();
    await hold.press("Enter");
    assert.equal((await confirm.getByRole("status").textContent()).trim(), "");
    await hold.press("Escape");
    await hold.press("Enter");
    await hold.press("Enter");
    assert.equal((await confirm.getByRole("status").textContent()).trim(), "Approved 1 time.");

    const island = (await demo("activity-island")).getByRole("button");
    await island.click();
    assert.equal(await island.getAttribute("aria-expanded"), "true");
    await island.click();
    assert.equal(await island.getAttribute("aria-expanded"), "false");

    const tasks = await demo("task-list");
    await tasks.getByText("Example controls", { exact: true }).click();
    const summary = tasks.locator(".yg-task-list summary");
    await tasks.getByText("Verify the revision").waitFor();
    await summary.press("Enter");
    await tasks.getByText("Verify the revision").waitFor({ state: "hidden" });
    await summary.press("Enter");
    await tasks.getByText("Verify the revision").waitFor();
    await tasks.getByRole("button", { name: "Complete step" }).click();
    await tasks.getByText("2 of 3 done", { exact: true }).waitFor();
    assert.equal(await tasks.locator("[data-active]").count(), 1);
    await tasks.getByRole("button", { name: "Mark failed" }).click();
    await tasks.getByText("Failed", { exact: true }).waitFor();
    await tasks.getByRole("button", { name: "Retry step" }).click();
    await tasks.locator('[data-active][data-state="running"]').waitFor();
    if (output) await tasks.screenshot({ path: join(output, "yogurt-task-list-review.png") });

    const pageTurn = await demo("page-flip");
    const currentPage = pageTurn.locator(".extra-page-current");
    await currentPage.getByText("PAGE 1", { exact: true }).waitFor();
    const paper = await currentPage.boundingBox();
    await page.mouse.move(paper.x + paper.width * 0.9, paper.y + paper.height * 0.72);
    await page.mouse.down();
    await page.mouse.move(paper.x + paper.width * 0.75, paper.y + paper.height * 0.72, {
      steps: 4,
    });
    await page.mouse.up();
    await currentPage.getByText("PAGE 1", { exact: true }).waitFor();
    await currentPage.evaluate((node) =>
      Promise.all(node.getAnimations().map((animation) => animation.finished)),
    );
    await page.mouse.move(paper.x + paper.width * 0.9, paper.y + paper.height * 0.72);
    await page.mouse.down();
    await page.mouse.move(paper.x + paper.width * 0.42, paper.y + paper.height * 0.72, {
      steps: 8,
    });
    await page.mouse.up();
    await currentPage.getByText("PAGE 2", { exact: true }).waitFor();
    await pageTurn.getByRole("button", { name: "Back", exact: true }).press("Enter");
    await currentPage.getByText("PAGE 1", { exact: true }).waitFor();

    await page.emulateMedia({ reducedMotion: "reduce" });
    await demo("task-list");
    assert.equal(
      await tasks
        .locator("[data-active]")
        .evaluate((n) => getComputedStyle(n, "::after").animationName),
      "none",
    );

    await page.close();
    console.log(
      JSON.stringify({ interactivePatterns: ids.length, viewport: [320, 768, 1440], errors }),
    );
  }
  assert.deepEqual(errors, []);
}

async function checkColorRoles(browser, colorScheme) {
  const page = await browser.newPage({ colorScheme, reducedMotion: "reduce" });
  const show = async (id) => {
    await page.goto(`${gallery("motion-patterns")}#${id}`);
    return page.locator(`.motion-pattern-article#${id}`);
  };
  const neutral = async (locator, property = "backgroundColor") => {
    const value = await locator.evaluate((node, key) => getComputedStyle(node)[key], property);
    const channels = value.match(/[\d.]+/g)?.map(Number);
    assert(
      channels?.length === 3 && Math.max(...channels) - Math.min(...channels) <= 14,
      `${colorScheme} ${locator} ${property} must be opaque warm neutral, got ${value}`,
    );
    return value;
  };
  const expectRole = async (locator, role, property = "backgroundColor") => {
    const [actual, expected] = await locator.evaluate(
      (node, { role, property }) => {
        const sample = document.createElement("span");
        sample.style.color = `var(--yg-${role})`;
        (node.closest("svg")?.parentElement ?? node.parentElement).append(sample);
        const colors = [getComputedStyle(node)[property], getComputedStyle(sample).color];
        sample.remove();
        return colors;
      },
      { role, property },
    );
    assert.equal(actual, expected, `${colorScheme} ${locator} uses ${role}`);
  };

  try {
    await page.goto(`${gallery("components")}#button`);
    const button = page
      .locator('[data-component="button"] .specimen-inner .yg-button[data-emphasis="filled"]')
      .first();
    const buttonFill = await neutral(button);
    await button.hover();
    await button.evaluate((node) =>
      Promise.allSettled(node.getAnimations().map((animation) => animation.finished)),
    );
    assert.notEqual(
      await neutral(button),
      buttonFill,
      "The default button has a neutral hover response",
    );

    await page.goto(`${gallery("components")}#attention-inbox`);
    const unread = page
      .locator('[data-component="attention-inbox"] .yg-signal-dot[aria-label="Unread"]')
      .first();
    await unread.waitFor({ state: "visible" });
    await expectRole(unread, "brand");

    const bottom = await show("bottom-bar");
    const barFill = await neutral(bottom.getByRole("tablist"));
    const saved = bottom.getByRole("tab", { name: "Saved" });
    await saved.hover();
    assert.notEqual(await neutral(saved), barFill);
    await saved.click();
    assert.equal(await saved.getAttribute("aria-selected"), "true");
    await neutral(saved, "color");
    assert.notEqual(await neutral(bottom.locator(".yg-selection-marker[data-ready]")), barFill);

    const command = await show("command-palette");
    await command.getByRole("button", { name: "Open command palette" }).click();
    await neutral(command.locator(".yg-inline-command"));
    await neutral(command.locator(".yg-inline-command-marker"));

    const storage = await show("meter");
    const meter = storage.getByRole("meter");
    const blue = meter.locator('.yg-storage-bar [data-tone="0"]');
    const pink = meter.locator('.yg-storage-bar [data-tone="1"]');
    const exports = storage.getByRole("button", { name: /Exports/ });
    await expectRole(blue, "chart-1");
    await expectRole(pink, "chart-2");
    await expectRole(exports.locator(".yg-storage-dot"), "chart-2");
    await exports.press("Enter");
    assert.equal(await pink.getAttribute("data-selected"), "true");
    assert.equal(await blue.evaluate((node) => getComputedStyle(node).opacity), "0.35");
    await exports.press("Enter");
    assert.equal(await blue.evaluate((node) => getComputedStyle(node).opacity), "1");

    const files = await show("file-drop");
    const dropZone = files.locator(".yg-file-drop");
    const dropFill = await neutral(dropZone);
    const dragData = await page.evaluateHandle(() => {
      const dt = new DataTransfer();
      dt.items.add(new File(["Draft"], "brief.txt", { type: "text/plain" }));
      return dt;
    });
    await dropZone.dispatchEvent("dragenter", { dataTransfer: dragData });
    await files.locator(".yg-file-drop[data-dragging]").waitFor();
    assert.notEqual(await neutral(dropZone), dropFill, "Drag-over changes the neutral fill");
    await files.locator('input[type="file"]').setInputFiles({
      name: "brief.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("Draft"),
    });
    await files.locator(".yg-file-drop[data-accepted]").waitFor();
    await expectRole(dropZone.locator(".yg-file-drop-core"), "signal-positive-soft");

    const switches = await show("toggle-switch");
    const wifi = switches.getByRole("switch", { name: /Wi-Fi/ });
    await expectRole(wifi, "inverse");
    await expectRole(wifi.locator("span").first(), "on-inverse");
    await wifi.press("Space");
    await expectRole(wifi, "switch-off");
    const contrasts = await wifi.evaluate((el) => {
      const ctx = document.createElement("canvas").getContext("2d");
      const lightness = (color) => {
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 1, 1);
        const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data, (v) => {
          const c = v / 255;
          return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05;
      };
      const thumb = lightness(getComputedStyle(el.querySelector("span")).backgroundColor);
      const off = lightness(getComputedStyle(el).backgroundColor);
      const sample = document.createElement("span");
      sample.style.color = "var(--yg-off)";
      el.parentElement.append(sample);
      const full = lightness(getComputedStyle(sample).color);
      sample.remove();
      return [off, full].map((v) => Math.max(v / thumb, thumb / v));
    });
    assert(
      contrasts[0] >= 3 && contrasts[0] < contrasts[1],
      `Quiet off track must keep thumb contrast: ${contrasts}`,
    );
    await expectRole(wifi.locator("span").first(), "thumb");
    await wifi.press("Space");
    await expectRole(wifi, "inverse");

    await page.emulateMedia({ forcedColors: "active" });
    await show("mention-picker");
    const mentionArea = page.locator("#mention-picker textarea");
    await mentionArea.focus();
    assert.equal(
      await page
        .locator("#mention-picker .yg-mention-surface")
        .evaluate((node) => getComputedStyle(node).outlineStyle),
      "solid",
    );
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch({
    channel: process.env.YOGURT_BROWSER_CHANNEL || "chrome",
  });
  try {
    await run(browser);
    for (const colorScheme of ["light", "dark"]) await checkColorRoles(browser, colorScheme);
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
