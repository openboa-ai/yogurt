const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");

const { openExample, openPreview, motionDestinations } = require("./lib/guide.cjs");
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
  "command-palette": async (root, page) => {
    await click(root, "Open command palette");
    await page.waitForFunction(
      () => document.querySelector("#command-palette .yg-inline-command").offsetHeight > 148,
    );
    await page.getByRole("combobox").fill("Source files");
    await page.getByRole("combobox").press("Enter");
    await byText(root, "Opened Source files").waitFor();
  },
  "copy-button": async (root) => {
    await button(root, "Copy").click();
    await root.getByRole("status").getByText("Copied to clipboard.").waitFor();
    await button(root, "Copied").waitFor();
    await button(root, "Copy").waitFor();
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
  "activity-island": async (root) => {
    const item = root.getByRole("button");
    await item.click();
    await selected(item, "aria-expanded");
  },
  "file-drop": async (root) => {
    await root.locator('input[type="file"]').setInputFiles(file);
    await root.getByRole("progressbar", { name: "Preparing selected files" }).waitFor();
    await root.locator("[data-accepted]").waitFor({ timeout: 4000 });
    await byText(root, "Files selected").waitFor();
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
  "range-slider": (root) =>
    press(root.getByRole("slider", { name: "Minimum price" }), "ArrowRight", "200"),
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
  "task-list": async (root) => {
    await byText(root, "Example controls").click();
    await show(root, "Complete step", "2 of 3 done");
  },
  "toggle-switch": async (root) => {
    const item = root.getByRole("switch", { name: /Low power/ });
    await item.click();
    await selected(item, "aria-checked");
  },
  "workspace-view": async (root) => {
    await root.getByText("Files", { exact: true }).click();
    await root.getByText("8 shared files").waitFor();
  },
  "save-result": async (root) => {
    await click(root, "Save changes");
    await button(root, "Saved").waitFor();
  },
  "workspace-choice": async (root, page) => {
    await root.getByRole("combobox").click();
    await page.getByRole("option", { name: "Workshop" }).click();
    assert.match(await root.getByRole("combobox").innerText(), /Workshop/);
  },
  "text-formatting": async (root) => {
    await click(root, "Bold");
    await selected(button(root, "Bold"), "aria-pressed");
    await root.locator("strong").waitFor();
  },
};

// Thinking now belongs to the AgentAvatar specimen, outside the pattern index.
async function verifyThinking(page) {
  await openExample(page, "agent-avatar");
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
    const ids = [...motionDestinations.keys()];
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
            const root = await openPreview(page, id);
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
