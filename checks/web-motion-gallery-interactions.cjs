const { chromium } = require("playwright-core");
const { join } = require("node:path");
const { pathToFileURL } = require("node:url");
const assert = require("node:assert/strict");

const guide = pathToFileURL(join(__dirname, "../apps/guide/generated/motion-patterns.html")).href;
const button = (root, name) => root.getByRole("button", { name, exact: typeof name === "string" });
const byText = (root, text) => root.getByText(text, { exact: typeof text === "string" });
const click = async (root, name) => button(root, name).click();
const show = async (root, name, expected) => {
  await click(root, name);
  await byText(root, expected).waitFor();
};
const press = async (loc, input, expected) => {
  const before = (await loc.getAttribute("aria-valuenow")) ?? (await loc.inputValue());
  await loc.press(input);
  const after = (await loc.getAttribute("aria-valuenow")) ?? (await loc.inputValue());
  assert.notEqual(before, after);
  if (expected) assert.equal(after, expected);
};
const selected = async (node, attr) => assert.equal(await node.getAttribute(attr), "true");
const select = async (root, role, name, attr) => {
  const item = root.getByRole(role, { name, exact: true });
  await item.click();
  await selected(item, attr);
};
const file = { name: "brief.txt", mimeType: "text/plain", buffer: Buffer.from("Draft") };

const actions = {
  "agent-steps": async (root) => {
    await click(root, "Next step");
    await byText(root, /Draft the update/).waitFor();
  },
  "bottom-bar": (root) => select(root, "tab", "Saved", "aria-selected"),
  "swipe-deck": async (root, page) => {
    await click(root, "Next");
    await root.locator('[data-depth="0"]').getByText("Handoff").waitFor();
    await root.locator("[data-flight]").waitFor();
    await root.locator("[data-flight]").waitFor({ state: "detached" });
    const card = root.locator('[data-depth="0"]');
    const rect = await card.boundingBox();
    await page.mouse.move(rect.x + rect.width / 2, rect.y + 60);
    await page.mouse.down();
    await page.mouse.move(rect.x + rect.width / 2 + 125, rect.y + 76, { steps: 9 });
    await page.mouse.up();
    await root.locator('[data-depth="0"]').getByText("Launch").waitFor();
  },
  "word-choice": (root) => show(root, "Next status", "in review"),
  "checklist-card": async (root) => {
    await root.getByRole("checkbox").check();
    assert(await root.getByRole("checkbox").isChecked());
  },
  "command-palette": async (root, page) => {
    await click(root, "Open command palette");
    await page.waitForFunction(
      () => document.querySelector("#command-palette .yg-inline-command").offsetHeight > 148,
    );
    await page.getByRole("combobox").fill("Source files");
    await page.getByRole("combobox").press("Enter");
    await byText(root, "Opened Source files").waitFor();
  },
  "connection-state": (root) => show(root, "Simulate connect", "Connected"),
  "copy-button": async (root) => {
    await button(root, "Copy").click();
    await root.getByRole("status").getByText("Copied to clipboard.").waitFor();
    await button(root, "Copied").waitFor();
    await button(root, "Copy").waitFor();
  },
  "date-choice": async (root, page) => {
    const trigger = root.getByRole("button", { name: "2026-11-20" });
    await trigger.click();
    await page.locator(".yg-calendar-day", { hasText: /^21$/ }).first().click();
    await byText(root, "Selected: 2026-11-21").waitFor();
    assert.equal(
      await root.getByRole("button", { name: "2026-11-21" }).getAttribute("aria-expanded"),
      "false",
    );
    await root.getByRole("button", { name: "Clear" }).click();
    await byText(root, "No date selected").waitFor();
  },
  "disclosure-toolbar": async (root) => {
    await byText(root, "Text formatting").click();
    await select(root, "button", "Bold", "aria-pressed");
  },
  "dynamic-menu": async (root) => {
    await click(root, "View actions");
    const menu = root.getByRole("menu");
    assert.equal(await root.locator(".yg-action-menu-expanding").getAttribute("data-open"), "true");
    await menu.waitFor({ state: "visible" });
    await menu.getByRole("menuitem", { name: "Notes" }).click();
    await byText(root, "Opened Notes").waitFor();
    await menu.waitFor({ state: "hidden" });
  },
  "dynamic-text": async (root) => {
    await root.getByRole("textbox").fill("Yogurt");
    assert.equal(await root.locator(".utility-greeting .motion-extra-sr").textContent(), "Yogurt");
  },
  "activity-island": async (root) => {
    const item = root.getByRole("button");
    await item.click();
    await selected(item, "aria-expanded");
  },
  exposure: (root) => press(root.getByRole("slider"), "ArrowRight", "0.1"),
  "file-drop": async (root) => {
    await root.locator('input[type="file"]').setInputFiles(file);
    await root.getByRole("progressbar", { name: "Preparing selected files" }).waitFor();
    await root.locator("[data-accepted]").waitFor({ timeout: 4000 });
    await byText(root, "Files selected").waitFor();
  },
  "folded-note": (root) => show(root, "Open note", "The next review is ready for a second reader."),
  "formatting-toolbar": async (root, page) => {
    const marker = root.locator(".motion-format-marker");
    const before = await marker.evaluate((node) => node.offsetLeft);
    await select(root, "button", "Underline", "aria-pressed");
    await page.waitForFunction(
      (x) => document.querySelector(".motion-format-marker").offsetLeft > x + 15,
      before,
    );
  },
  "hold-button": async (root, page) => {
    await root.locator(".yg-hold-confirm").hover();
    await page.mouse.down();
    try {
      await byText(root, "Keep holding").waitFor();
      await page.waitForFunction(() => {
        const value = Number(
          document
            .querySelector(".yg-hold-confirm")
            .style.getPropertyValue("--yg-confirm-progress"),
        );
        return value > 0.15 && value < 0.9;
      });
    } finally {
      await page.mouse.up();
    }
    assert.equal(await byText(root, "Approved 1 time.").count(), 0);
    await page.waitForFunction(() => {
      const animation = document
        .querySelector(".yg-hold-confirm .yg-confirm-fill")
        .getAnimations()[0];
      return !animation || animation.playState === "finished";
    });
    await page.mouse.down();
    try {
      await byText(root, "Approved 1 time.").waitFor();
      await root.locator(".yg-hold-check").waitFor();
    } finally {
      await page.mouse.up();
    }
  },
  "invite-people": async (root) => {
    await root.getByRole("textbox", { name: "Email address" }).fill("kai@example.com");
    await show(root, "Add person", "1 person added");
  },
  "marker-text": async (root) => {
    await button(root, /Replay/).click();
    const count = await root
      .locator(".extra-ink")
      .evaluateAll((list) => list.flatMap((el) => el.getAnimations({ subtree: true })).length);
    assert(count > 0);
  },
  "masked-example": (root) => show(root, "Show number", "4242 4242 4242 1234"),
  "mention-picker": async (root, page) => {
    const field = root.locator("textarea");
    await field.fill("Ask @");
    await field.press("End");
    await root.getByRole("option", { name: "Sol" }).waitFor();
    await field.press("ArrowDown");
    await selected(root.getByRole("option", { name: "Sol" }), "aria-selected");
    await page.waitForFunction(
      () =>
        parseFloat(
          document
            .querySelector("#mention-picker .yg-mention-marker")
            .style.getPropertyValue("--yg-mention-top"),
        ) > 20,
    );
    await field.press("Enter");
    assert.equal((await field.inputValue()).trim(), "Ask @Sol");
    for (const person of ["Morgan", "Kai", "Sol"]) {
      await field.fill(`Ask @${person[0].toLowerCase()}`);
      await root.getByRole("option", { name: person, exact: true }).click();
      await page.waitForFunction(
        (name) =>
          document.querySelector("#mention-picker textarea").value.trim() === `Ask @${name}`,
        person,
      );
    }
  },
  "music-player": (root) => show(root, "Play", "Playing preview"),
  "note-pagination": (root) => show(root, "Next", "Note 2 of 3"),
  "notification-bell": (root) => show(root, "Notifications", "Notifications on"),
  notifications: async (root, page) => {
    const message = (id) => `Update ${id} received.`;
    const stack = root.getByRole("region", { name: "Recent notifications" });
    const toasts = root.locator(".yg-toast");
    const checkStack = async (ids) => {
      for (const id of ids) await byText(stack, message(id)).waitFor();
      await toasts.evaluateAll((nodes) =>
        Promise.allSettled(nodes.flatMap((node) => node.getAnimations().map((a) => a.finished))),
      );
      assert.deepEqual(await stack.locator(".yg-toast-title").allTextContents(), ids.map(message));
      const boxes = await toasts.evaluateAll((nodes) =>
        nodes.map((node) => node.getBoundingClientRect().toJSON()),
      );
      assert.equal(boxes.length, ids.length);
      for (const [index, box] of boxes.entries()) {
        assert.ok(box.height > 0 && box.width > 0);
        assert.ok(box.top >= (boxes[index - 1]?.bottom ?? 0));
        assert.ok(box.bottom <= page.viewportSize().height);
      }
    };
    for (const id of [1, 2, 3, 4]) await show(root, "Add notification", message(id));
    // The viewport queues the oldest notification while three newer ones are visible.
    await byText(root, message(1)).waitFor({ state: "detached" });
    await page.keyboard.press("F6");
    const top = stack.locator(".yg-toast[data-front][data-expanded]:focus");
    await byText(top, message(4)).waitFor();
    await checkStack([4, 3, 2]);
    const bounds = await top.boundingBox();
    await page.mouse.move(bounds.x + 8, bounds.y + bounds.height / 2);
    await page.mouse.down();
    await page.mouse.move(bounds.x + 145, bounds.y + bounds.height / 2, { steps: 8 });
    await page.mouse.up();
    await byText(root, message(4)).waitFor({ state: "detached" });
    await checkStack([3, 2, 1]);
    const colors = await byText(stack, message(1)).evaluate((node) => ({
      foreground: getComputedStyle(node).color,
      background: getComputedStyle(node.closest(".yg-toast")).backgroundColor,
    }));
    assert.notEqual(colors.foreground, colors.background);
    for (const id of [1, 2, 3]) {
      const entry = toasts.filter({ hasText: message(id) });
      // Without an exit animation the ending state can last less than a frame.
      const exit = await entry.evaluateHandle((node) => {
        let started = false;
        const observer = new MutationObserver(() => {
          started = true;
        });
        observer.observe(node, { attributeFilter: ["data-ending-style"] });
        return () => {
          observer.disconnect();
          return started;
        };
      });
      await click(entry, "Dismiss notification");
      await entry.waitFor({ state: "detached" });
      assert.ok(await exit.evaluate((read) => read()), `Missing exit for notification ${id}`);
      await exit.dispose();
    }
    await stack.waitFor({ state: "hidden" });
    assert.equal(await toasts.count(), 0);
  },
  "number-stepper": async (root) => {
    await click(root, "Add guest");
    await root.locator("output").getByText("4").waitFor();
  },
  otp: async (root, page) => {
    const input = root.getByRole("textbox", { name: "Verification code" });
    await input.fill("12345");
    const otp = root.locator(".yg-otp");
    const measure = () =>
      otp.evaluate((node) => {
        const slots = node.querySelector(".yg-otp-slots");
        return {
          width: node.getBoundingClientRect().width,
          slot: slots.firstElementChild.getBoundingClientRect().width,
          gap: parseFloat(getComputedStyle(slots).columnGap),
          ring: getComputedStyle(slots.querySelector("[data-active]")).outlineStyle,
        };
      });
    const editing = await measure();
    assert(
      editing.width >= 230 && editing.slot >= 30 && editing.gap === 8 && editing.ring === "none",
      JSON.stringify(editing),
    );
    await input.press("6");
    await root.getByRole("status").getByText("Verified").waitFor();
    assert.equal(await otp.getAttribute("data-verified"), "true");
    await page.waitForFunction(() => {
      const node = document.querySelector("#otp .yg-otp");
      return (
        Array.from(node.querySelectorAll(".yg-otp-ink")).every(
          (digit) => Number(getComputedStyle(digit).opacity) < 0.02,
        ) && Number(getComputedStyle(node.querySelector(".yg-otp-confirmation")).opacity) > 0.95
      );
    });
    const confirmed = await measure();
    assert(
      confirmed.gap <= 0.2 &&
        Math.abs(confirmed.slot - editing.slot) < 0.5 &&
        Math.abs(confirmed.width - editing.width) < 0.5,
      JSON.stringify(confirmed),
    );
    await input.press("Backspace");
    await root.getByRole("status").waitFor({ state: "detached" });
    assert.equal(await input.inputValue(), "12345");
  },
  "page-flip": async (root) => {
    await click(root, "Turn page");
    await root.locator(".extra-page-current").getByText("PAGE 2").waitFor();
    await root.locator(".extra-page-turning").waitFor();
  },
  "pagination-dots": (root) => show(root, "Step 2: Find a direction", "Find a direction"),
  "preview-scale": async (root) => {
    await press(root.getByRole("slider"), "ArrowRight", "110");
    await byText(root, "110%").waitFor();
  },
  "quantity-stepper": async (root) => {
    await click(root, "Add one copy");
    await root.locator("output").getByText("2").waitFor();
  },
  "range-slider": (root) =>
    press(root.getByRole("slider", { name: "Minimum price" }), "ArrowRight", "200"),
  rating: async (root) => {
    const item = root.getByRole("radio", { name: "4 of 5" });
    await item.click();
    await selected(item, "aria-checked");
  },
  "read-along": async (root, page) => {
    const marker = root.locator(".extra-reading-marker");
    const start = await marker.evaluate((el) => el.style.getPropertyValue("--reading-left"));
    await click(root, "Next word");
    await byText(root, "Word 2 of 11").waitFor();
    await page.waitForFunction(
      (start) =>
        document
          .querySelector(".extra-reading-marker")
          ?.style.getPropertyValue("--reading-left") !== start,
      start,
    );
  },
  "refresh-activity": async (root) => {
    await click(root, "Refresh activity");
    await byText(root, "Updating…").waitFor();
    await byText(root, "Refreshed 1 time in this preview").waitFor();
  },
  scrubber: (root) => press(root.getByRole("slider"), "ArrowRight", "37"),
  "segmented-control": async (root) => {
    await byText(root, "Year").click();
    await root.getByRole("status").getByText("year").waitFor();
  },
  "sidebar-collapse": (root) => show(root, "Collapse", "Expand"),
  "smooth-tabs": (root) => select(root, "tab", "Notes", "aria-selected"),
  "spring-input": async (root) => {
    const input = root.getByRole("textbox");
    await input.fill("Review workspace");
    assert.equal(await input.inputValue(), "Review workspace");
    await input.press("Enter");
    await root.getByRole("status").getByText("Workspace named").waitFor();
    await click(root, "Rename workspace");
    assert.equal(await input.inputValue(), "");
    assert.equal(await input.getAttribute("aria-invalid"), null);
    await input.fill("New workspace");
    await show(root, "Use name", "Workspace named");
  },
  "star-rating": async (root) => {
    const item = root.getByRole("radio", { name: "5 of 5" });
    await item.focus();
    await item.press("Space");
    await selected(item, "aria-checked");
  },
  "metric-card": (root) => show(root, "Review a record", "25"),
  "step-progress": async (root) => {
    await click(root, "Next step");
    assert.equal(await root.getByRole("progressbar").getAttribute("value"), "2");
    await byText(root, /Draft the update/).waitFor();
  },
  meter: async (root) => {
    await click(root, "Add files");
    await button(root, /Source files/).click();
    await click(root, "Free up space");
    const confirm = button(root, "Space freed");
    await confirm.waitFor();
    const box = await confirm.boundingBox();
    assert(box.height <= 56, `The storage action expanded to ${box.height}px`);
    assert.equal(await root.getByRole("meter").getAttribute("aria-valuenow"), "64");
  },
  "spring-dropdown": async (root, page) => {
    const trigger = root.getByRole("combobox", { name: "Work status" });
    await trigger.click();
    await page.getByRole("listbox").getByRole("option", { name: "In review" }).click();
    await trigger.getByText("In review", { exact: true }).waitFor();
  },
  "streaming-reply": async (root) => {
    await click(root, "Stream a reply");
    await root.locator(".yg-streaming-reply[aria-busy='true']").waitFor();
    await byText(root, /next revision/).waitFor();
  },
  "tab-pill": async (root) => {
    await select(root, "tab", "Projects", "aria-selected");
    const rows = await root
      .getByRole("tab")
      .evaluateAll(
        (tabs) => new Set(tabs.map((tab) => Math.round(tab.getBoundingClientRect().top))).size,
      );
    assert.equal(rows, 1);
  },
  "tag-input": async (root) => {
    await root.getByRole("textbox", { name: "Tags" }).fill("Ready");
    await click(root, "Add tag");
    await root.locator(".motion-tag-chip").filter({ hasText: "Ready" }).waitFor();
  },
  "task-list": async (root) => {
    await byText(root, "Example controls").click();
    await show(root, "Complete step", "2 of 3 done");
  },
  "toggle-switch": async (root) => {
    const item = root.getByRole("switch", { name: /Low power/ });
    await item.click();
    await selected(item, "aria-checked");
  },
  "tool-approval": (root) => show(root, "Allow once", "Allowed in preview"),
  "boarding-pass": (root) => show(root, "Simulate gate change", "Gate moved to B31"),
  "parallax-ticket": async (root) => {
    await click(root, "Show ticket details");
    await selected(button(root, "Show ticket front"), "aria-pressed");
  },
  "undo-action": (root) => show(root, "Remove", "You can undo this change"),
  "unlock-state": async (root) => {
    await click(root, "Simulate unlock");
    await byText(root, "Checking preview").waitFor();
    await byText(root, "Preview unlocked").waitFor({ timeout: 3800 });
  },
  "volume-control": async (root) => {
    await click(root, "Mute");
    assert.equal(await root.getByRole("status").textContent(), "Muted");
    assert.equal(await root.getByRole("slider", { name: "Preview volume" }).inputValue(), "0");
  },
  "wheel-picker": async (root, page) => {
    const wheel = root.getByRole("listbox");
    await wheel.press("ArrowDown");
    await selected(root.getByRole("option", { name: "Midday" }), "aria-selected");
    const bounds = await wheel.boundingBox();
    await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    await page.mouse.down();
    await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2 - 45, {
      steps: 8,
    });
    const rotation = await wheel.evaluate((node) =>
      parseFloat(node.style.getPropertyValue("--wheel-turn")),
    );
    assert(rotation > 40 && rotation < 55);
    await page.mouse.up();
    await wheel.press("Home");
    await selected(root.getByRole("option", { name: "Morning" }), "aria-selected");
  },
};

// Thinking now belongs to the AgentAvatar specimen, outside the pattern index.
async function verifyThinking(page) {
  await page.goto(new URL("components.html#agent-avatar", guide).href);
  const root = page.locator('.specimen[data-component="agent-avatar"]');
  const choose = async (label) => {
    await root.getByRole("combobox", { name: "Agent state" }).click();
    await page.getByRole("option", { name: label, exact: true }).click();
    assert.equal(await root.getByRole("status").textContent(), label);
  };
  await choose("Thinking");
  const selector = '.specimen[data-component="agent-avatar"] .yg-lc-obj[data-prop="bulb"]';
  const bulb = page.locator(selector);
  await bulb.waitFor();
  const initialY = await bulb.evaluate((node) => node.getCTM().f);
  await page.waitForFunction(
    ({ selector, initialY }) => {
      const node = document.querySelector(selector);
      return (
        node &&
        Number(getComputedStyle(node).opacity) > 0 &&
        Math.abs(node.getCTM().f - initialY) > 0.4
      );
    },
    { selector, initialY },
    { timeout: 4000 },
  );
  await choose("Ready");
  await bulb.waitFor({ state: "hidden" });
}

(async () => {
  const browser = await chromium.launch({
    channel: process.env.YOGURT_BROWSER_CHANNEL || "chrome",
  });
  const results = [];
  try {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      permissions: ["clipboard-read", "clipboard-write"],
    });
    const index = await context.newPage();
    const errors = [];
    index.on("pageerror", (error) => errors.push(error.message));
    await index.goto(guide);
    const entries = index.locator('[aria-label="Pattern index"] a');
    await entries.first().waitFor({ state: "attached" });
    const ids = await entries.evaluateAll((links) => links.map((link) => link.hash.slice(1)));
    assert.deepEqual(Object.keys(actions).sort(), ids.slice().sort());
    await verifyThinking(index);
    assert.deepEqual(errors, []);
    await index.close();
    const queue = ids.slice();
    await Promise.all(
      Array.from({ length: 4 }, async () => {
        const page = await context.newPage();
        page.setDefaultTimeout(4000);
        let crash;
        page.on("pageerror", (error) => {
          crash = error.message;
        });
        while (queue.length) {
          const id = queue.shift();
          crash = undefined;
          try {
            await page.goto(`${guide}#${id}`);
            const root = page.locator(`#${id}`);
            await root.waitFor();
            await actions[id](root, page);
            if (crash) throw Error(crash);
            results.push({ id, pass: true });
          } catch (error) {
            results.push({
              id,
              pass: false,
              error: String(error).split("\n").slice(0, 4).join(" "),
            });
          }
        }
        await page.close();
      }),
    );
  } finally {
    await browser.close();
  }
  const failed = results.filter((item) => !item.pass);
  console.log(
    JSON.stringify(
      { total: results.length, passed: results.length - failed.length, failed },
      null,
      2,
    ),
  );
  assert.equal(failed.length, 0);
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
