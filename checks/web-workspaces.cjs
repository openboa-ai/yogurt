const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const { resolve, join } = require("node:path");
const { pathToFileURL } = require("node:url");

const gallery = pathToFileURL(resolve(__dirname, "../apps/guide/generated/components.html")).href;

// Render the previous copied recipe in a separate document before loading the current gallery.
async function checkCopiedWorkspace(page, width) {
  await page.setContent(`
    <section class="yg-agent-workspace" data-has-agent="true" data-roster-open="false">
      <div class="yg-agent-workspace-grid">
        <nav class="yg-agent-roster">Agents</nav>
        <section class="yg-agent-detail">
          <div class="yg-agent-detail-grid" data-inspector="true">
            <header class="yg-agent-detail-header">
              <button class="yg-agent-roster-toggle">Browse agents</button>
            </header>
            <aside class="yg-agent-inspector">Inspector</aside>
            <div class="yg-agent-conversation">Work</div>
          </div>
        </section>
      </div>
    </section>
  `);
  await page.addStyleTag({ path: resolve(__dirname, "../design/styles/ui-agent-workspace.css") });
  const workspace = page.locator(".yg-agent-workspace");
  const roster = workspace.locator("nav");
  const detail = workspace.locator(".yg-agent-detail");
  const toggle = workspace.locator("button");
  assert(await detail.isVisible());
  if (width < 500) {
    assert((await roster.isHidden()) && (await toggle.isVisible()));
    await workspace.evaluate((el) => {
      el.dataset.rosterOpen = "true";
    });
    assert((await roster.isVisible()) && (await detail.isHidden()));
    await workspace.evaluate((el) => {
      el.dataset.rosterOpen = "false";
    });
    assert((await roster.isHidden()) && (await detail.isVisible()));
    await workspace.evaluate((el) => {
      el.dataset.hasAgent = "false";
    });
    assert(await roster.isVisible(), "An unselected workspace must expose its roster");
  } else {
    assert((await roster.isVisible()) && (await toggle.isHidden()));
    const rail = await roster.boundingBox();
    const work = await workspace.locator(".yg-agent-conversation").boundingBox();
    const inspector = await workspace.locator("aside").boundingBox();
    assert(work.x >= rail.x + rail.width && work.width > 0, "Work follows the roster");
    assert(inspector.x >= work.x + work.width && inspector.y === work.y, "Inspector beside work");
  }
}

async function checkWorkspaces(browser, width, theme) {
  const page = await browser.newPage({
    viewport: { width, height: 940 },
    colorScheme: theme,
    hasTouch: width < 500,
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  page.setDefaultTimeout(4000);
  const capture = process.env.YOGURT_CAPTURE_DIR;
  async function show(id) {
    await page.goto(`${gallery}#${id}`);
    const sample = page.locator(`.specimen[data-component="${id}"]`);
    await sample.waitFor();
    return sample;
  }
  async function button(root, name) {
    const control = root.getByRole("button", { name, exact: true });
    await control.click();
  }
  async function assertWorkOnly(root) {
    const workspace = root.locator(".yg-agent-workspace, .yg-project-workspace");
    assert.equal(await workspace.count(), 1);
    assert.equal(
      await workspace.locator(".yg-composer, .yg-thread-row, .yg-transcript").count(),
      0,
    );
    assert.doesNotMatch(await workspace.textContent(), /\b(chats?|messages?|conversation|send)\b/i);
    assert.equal(
      await workspace.getByRole("textbox", { name: /message|chat/i, includeHidden: true }).count(),
      0,
    );
  }
  async function saveCapture(root, name) {
    if (capture) await root.screenshot({ path: join(capture, `${name}-${theme}.png`) });
  }

  try {
    await checkCopiedWorkspace(page, width);
    let root = await show("agent-avatar");
    const face = root.locator("svg.yg-agent-avatar");
    const silhouette = await face.evaluate((node) => ({
      background: getComputedStyle(node).backgroundColor,
      radius: getComputedStyle(node).borderRadius,
      shadow: getComputedStyle(node).boxShadow,
      paths: node.querySelectorAll(".yg-lc-body > path").length,
    }));
    assert.deepEqual(silhouette, {
      background: "rgba(0, 0, 0, 0)",
      radius: "0px",
      shadow: "none",
      paths: 1,
    });

    root = await show("agent-workspace");
    await saveCapture(root, "agent-workspace");
    const picker = page.getByRole("dialog", { name: "Browse agents", exact: true });
    const roster = picker.getByRole("searchbox", { name: "Find an agent" });
    const trigger = root.getByRole("button", { name: "Browse agents" });
    const browse = async () => {
      await trigger.click();
      await roster.waitFor();
    };
    const overview = root.getByRole("log", { name: "Recent work" });
    assert.equal(await overview.getByRole("article").count(), 2);
    const release = root.getByRole("region", { name: "Release review" });
    assert.equal(await release.locator(".yg-pulse-node").count(), 2);
    assert.equal(await release.locator('[data-edge="november-exceptions"]').count(), 1);
    const network = await release.boundingBox();
    const feed = await overview.boundingBox();
    assert(feed.y >= network.y + network.height && feed.width >= network.width - 1);
    await release.getByRole("button", { name: /^Sol,/ }).click();
    await root.getByText(/The comparison is incomplete/).waitFor();
    await button(root, "Back to work overview");
    await assertWorkOnly(root);
    assert.equal(await root.getByRole("navigation", { name: "Agent roster" }).count(), 0);
    await browse();
    await roster.press("Escape");
    await picker.waitFor({ state: "hidden" });
    await trigger.and(page.locator(":focus")).waitFor();
    await overview
      .getByRole("button", { name: "Open Two release notes need your review." })
      .press("Enter");
    await root.getByText(/The draft has not been published/).waitFor();
    await assertWorkOnly(root);
    await button(root, "Edit release note");
    const note = root.getByRole("textbox", { name: "Release note" });
    const change = "Keep the release on hold through the second review.";
    await note.and(page.locator(":focus")).waitFor();
    const save = root.getByRole("button", { name: "Save change", exact: true });
    assert(await save.isDisabled());
    await note.fill("   ");
    assert(await save.isDisabled());
    await note.fill(change);
    await browse();
    await roster.fill("nobody");
    await picker.getByText("No matching agents.", { exact: true }).waitFor();
    await button(picker, "Show all agents");
    await button(picker, "Sol");
    await root.getByText(/The comparison is incomplete/).waitFor();
    await assertWorkOnly(root);
    await button(root, "Edit comparison rule");
    const rule = root.getByRole("textbox", { name: "Comparison rule" });
    assert.equal(await rule.inputValue(), "Leave missing readings out of the November comparison.");
    await rule.fill("Ignore this change.");
    await button(root, "Discard");
    await root
      .getByText("Leave missing readings out of the November comparison.", { exact: true })
      .waitFor();
    await browse();
    await button(picker, "Kai");
    assert.equal(await note.inputValue(), change);
    await save.click();
    const saved = root.getByText("Draft saved in this preview.", { exact: true });
    await saved.waitFor();
    await root.getByText(change, { exact: true }).waitFor();
    assert.equal(await root.getByText(/Checking the draft|Preview check/).count(), 0);
    assert.equal(await root.getByRole("button", { name: "Stop check" }).count(), 0);
    await browse();
    await button(picker, "Sol");
    assert.equal(await saved.count(), 0);
    await root
      .getByText("Leave missing readings out of the November comparison.", { exact: true })
      .waitFor();
    await browse();
    await button(picker, "Kai");
    await saved.waitFor();
    await button(root, "Edit release note");
    assert.equal(await note.inputValue(), change);
    assert.equal(await saved.count(), 0);
    await note.fill("A new draft awaiting review.");
    assert.equal(await root.getByText(/Checking the draft|Preview check finished/).count(), 0);
    await button(root, "Discard");
    await root.getByText(change, { exact: true }).waitFor();
    await button(root, "Computer");
    await button(root, "Watch screen");
    await root
      .getByRole("region", { name: "Kai workspace preview" })
      .getByText(change, { exact: true })
      .waitFor();
    await assertWorkOnly(root);
    await button(root, "Request control");
    await root.getByText("You are in control", { exact: true }).waitFor();
    await button(root, "Return control");
    await root.getByRole("button", { name: "Watch screen", exact: true }).waitFor();
    await button(root, "Back to work overview");
    await root
      .getByRole("heading", { name: "Work overview" })
      .and(page.locator(":focus"))
      .waitFor();
    await overview.waitFor();

    root = await show("project-workspace");
    await saveCapture(root, "project-workspace");
    const workTab = root.getByRole("tab", { name: "Work", exact: true });
    assert.equal(await workTab.getAttribute("aria-selected"), "true");
    await root.getByRole("article", { name: "Two release notes need review" }).waitFor();
    await assertWorkOnly(root);
    await root.getByText("Source · Production handoff.pdf", { exact: true }).waitFor();
    await button(root, "Edit release note");
    const projectNote = root.getByRole("textbox", { name: "Release note" });
    await projectNote.fill(change);
    await root.getByRole("tab", { name: /Sources/ }).click();
    await root.getByText("Production handoff.pdf", { exact: true }).waitFor();
    await button(root, "Open Production handoff.pdf, File");
    await button(root, "Pin Production handoff.pdf");
    await root.getByText("Resource pinned", { exact: true }).waitFor();
    await assertWorkOnly(root);
    if (!(await root.getByRole("button", { name: "Meatball", exact: true }).isVisible())) {
      await button(root, "Projects");
    }
    await button(root, "Meatball");
    await root.getByRole("article", { name: "Onboarding notes shared" }).waitFor();
    await assertWorkOnly(root);
    await button(root, "Edit onboarding note");
    assert.equal(
      await root.getByRole("textbox", { name: "Onboarding note" }).inputValue(),
      "Review the setup guide before the first handoff.",
    );
    await button(root, "Discard");
    await root.getByRole("tab", { name: /Sources/ }).click();
    await root.getByText("Meatball onboarding", { exact: true }).waitFor();
    assert.equal(await root.getByText("Production handoff.pdf", { exact: true }).count(), 0);
    if (!(await root.getByRole("button", { name: "Yogurt", exact: true }).isVisible())) {
      await button(root, "Projects");
    }
    await button(root, "Yogurt");
    await root.getByText("No work reported", { exact: true }).waitFor();
    await assertWorkOnly(root);
    if (!(await root.getByRole("button", { name: "Sourdough", exact: true }).isVisible())) {
      await button(root, "Projects");
    }
    await button(root, "Sourdough");
    assert.equal(await projectNote.inputValue(), change);
    await button(root, "Save change");
    await root.getByText(change, { exact: true }).waitFor();
    await button(root, "Edit release note");
    await projectNote.fill("Unrelated edit");
    await button(root, "Discard");
    await root.getByText(change, { exact: true }).waitFor();
    await root.getByRole("tab", { name: "Instructions" }).click();
    await root.getByText(/Bring forward the decision/).waitFor();
    await assertWorkOnly(root);

    root = await show("composer");
    await button(root, "Remove Launch brief.pdf");
    await button(root, "Attach");
    await root.getByText("Research notes.md", { exact: true }).waitFor();
    await root.getByRole("textbox", { name: "Message Kai" }).fill("A source for review");
    await button(root, "Send");
    await root.getByText("Draft sent: A source for review", { exact: true }).waitFor();

    root = await show("attention-inbox");
    await saveCapture(root, "attention-inbox");
    await button(root, "Review Release note drafted");
    await button(root, "Cancel");
    assert.equal(
      await root.getByText("Draft approved in this preview.", { exact: true }).count(),
      0,
    );
    await button(root, "Review Release note drafted");
    await button(root, "Approve draft");
    await root.getByText("Draft approved in this preview.", { exact: true }).first().waitFor();

    root = await show("operations-library");
    await button(root, "Edit Workspace digest");
    await root.getByRole("combobox", { name: "Run schedule" }).click();
    await page.getByRole("option", { name: "Monday at 10:00", exact: true }).click();
    await button(root, "Save schedule");
    await root.getByText("Monday at 10:00", { exact: true }).waitFor();

    root = await show("artifact-library");
    await button(root, "Open November review, Page");
    await root.getByRole("region", { name: "November review preview" }).waitFor();
    const preview = root.locator(".yg-artifact-preview");
    await preview.scrollIntoViewIfNeeded();
    const arrivals = await root
      .getByRole("button", { name: /^Open Launch brief/ })
      .evaluate(async (node) => {
        node.click();
        await Promise.resolve();
        return document.querySelectorAll(".yg-artifact-preview .yg-shutter-veil").length;
      });
    assert.equal(arrivals, 2, "Both title and preview text resolve on replacement");
    await preview.getByText(/Executive summary/).waitFor();
    await button(root, "Open November review, Page");
    await root.getByRole("combobox", { name: "Type" }).click();
    await page.getByRole("option", { name: "Files", exact: true }).click();
    assert.equal(await root.getByRole("region", { name: "November review preview" }).count(), 0);

    root = await show("project-access");
    await root.getByRole("button", { name: "Actions for Jules Reed", exact: true }).click();
    await page.getByRole("menuitem", { name: "Remove", exact: true }).click();
    await button(root, "Cancel");
    await root.getByText("Jules Reed", { exact: true }).first().waitFor();
    await root.getByRole("button", { name: "Actions for Jules Reed", exact: true }).click();
    await page.getByRole("menuitem", { name: "Remove", exact: true }).click();
    await button(root, "Remove access");
    await root.getByText("Access removed.", { exact: true }).waitFor();
    assert.equal(await root.getByText("Jules Reed", { exact: true }).count(), 0);

    root = await show("agent-profile");
    const name = root.getByRole("textbox", { name: "Name", exact: true });
    await name.fill("Kai · Release lead");
    await button(root, "Discard");
    assert.equal(await name.inputValue(), "Kai");
    await name.fill("Kai · Release lead");
    await root.getByRole("combobox", { name: "Living culture" }).click();
    await page.getByRole("option", { name: "Pear · Ochre", exact: true }).click();
    await button(root, "Save profile");
    await root.getByText("Profile saved", { exact: true }).waitFor();

    root = await show("run-inspector");
    await button(root, "Retry run");
    await root.getByText("Retry queued in this preview.", { exact: true }).waitFor();
    await button(root, "Cancel run");
    await root.getByText("Run cancelled in this preview.", { exact: true }).waitFor();
    await root.getByRole("button", { name: /run 2/ }).click();
    await root.getByText(/4 reviewed · 2 open/).waitFor();
    assert.deepEqual(errors, []);
    return { width, theme, avatar: silhouette, interactionGroups: 9 };
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch({
    channel: process.env.YOGURT_BROWSER_CHANNEL || "chrome",
  });
  try {
    for (const [width, theme] of [
      [1280, "light"],
      [390, "dark"],
    ]) {
      console.log(JSON.stringify(await checkWorkspaces(browser, width, theme)));
    }
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
