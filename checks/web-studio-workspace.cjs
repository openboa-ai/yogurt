const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { chromium } = require("playwright-core");

const rootDir = path.resolve(__dirname, "..");
const siteDir = path.join(rootDir, "site");
const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".png": "image/png",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

function startSiteServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
      let filePath = path.join(
        siteDir,
        urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, ""),
      );
      if (!filePath.startsWith(siteDir)) {
        res.writeHead(403);
        res.end();
        return;
      }
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory())
        filePath = path.join(filePath, "index.html");
      if (!fs.existsSync(filePath)) filePath = path.join(siteDir, "index.html");
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": mimeTypes[ext] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
    });
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () =>
      resolve({ server, origin: `http://127.0.0.1:${server.address().port}` }),
    );
  });
}

async function chooseSelect(page, combobox, optionName) {
  await combobox.click();
  await page.getByRole("option", { name: optionName, exact: true }).click();
}

const names = [
  "Tasks",
  "Workflows",
  "Schedule",
  "Files",
  "Usage",
  "Customers",
  "Extensions",
  "Model providers",
  "Settings",
  "Help",
];

async function assertNoChat(root) {
  const legacy = root.locator(
    '[data-view="conversations"], .studio-thread, .studio-conversation, .yg-conversation-panel, .yg-composer, .yg-transcript, .yg-message',
  );
  assert.equal(await legacy.count(), 0, "Studio must not mount a chat surface, even when hidden");
  const triggers =
    /^(Open .+ thread|New thread|New agent or channel|Conversation details|Conversations|Chats?|Channels|Messages|Send|Jump to latest)$/i;
  for (const role of ["button", "link", "menuitem", "radio", "tab"]) {
    assert.equal(await root.getByRole(role, { name: triggers }).count(), 0, role);
  }
  assert.equal(await root.getByRole("textbox", { name: /^Message / }).count(), 0);
}

async function checkTeamActivity(page, overview, go) {
  const log = overview.getByRole("log", { name: "Work log" });
  for (const [event, title, detail] of [
    [/Paused the brief/, "Morning brief · rev 4", /REG-04 has no verified collection timestamp/],
    [/Flagged the missing REG-04/, "Observation log", /Sol flagged REG-04 for Kai/],
    [
      /Drafted the weekly/,
      "Weekly release notes",
      /Three station readings agree. REG-04 remains unverified/,
    ],
  ]) {
    await log.getByRole("button", { name: event }).click();
    const evidence = page.getByRole("dialog", { name: title, exact: true });
    await evidence.getByText(detail).waitFor();
    await page.keyboard.press("Escape");
    await evidence.waitFor({ state: "hidden" });
    assert(await overview.isVisible());
  }
  const team = overview.getByRole("region", { name: "Company activity" });
  const sol = team.getByRole("button", { name: /^Sol,/ });
  const waves = team.locator('.yg-pulse-wave[data-edge="observation-review"]');
  assert.equal(await team.locator(".yg-pulse-node").count(), 100);
  assert.equal(await team.locator(".yg-pulse-wave").count(), 7);
  const pane = await overview.locator(".studio-overview").boundingBox();
  const row = await log.boundingBox();
  const brief = await overview.locator(".studio-brief").boundingBox();
  const field = await team.boundingBox();
  assert(
    row.y >= Math.max(brief.y + brief.height, field.y + field.height),
    "log belongs beneath both surfaces",
  );
  assert(row.width >= pane.width - 34, "company log spans the work area");
  await overview.getByRole("button", { name: "Pause", exact: true }).click();
  assert(
    await waves.evaluateAll((nodes) =>
      nodes.every((n) => getComputedStyle(n).animationPlayState === "paused"),
    ),
  );
  assert(
    await team
      .locator(".yg-living-culture")
      .evaluateAll((svgs) => svgs.every((svg) => !("idleBreath" in svg.dataset))),
    "Pausing CompanyActivity must pause Living Calm animation on brief and colleague avatars",
  );
  const replayTime = await log.locator("time").first().textContent();
  await sol.click();
  await team.getByText("Sol → Kai · Observation checks for the brief (active)").waitFor();
  assert.equal(await waves.count(), 1);
  await overview.getByRole("button", { name: "View Sol’s work" }).click();
  const work = page.getByRole("region", { name: "Agent work", exact: true });
  await work.getByRole("heading", { name: "Observation log", exact: true }).waitFor();
  await work.getByText("RUN-408", { exact: true }).waitFor();
  await assertNoChat(work);
  for (const [action, status, active, state] of [
    ["Pause", "Observation review paused", 0, "paused"],
    ["Resume", "Sharing observation checks with Kai", 1, "running"],
    ["Abort", "Observation review stopped", 0, "stopped"],
  ]) {
    await work.getByRole("button", { name: action, exact: true }).click();
    await work.getByText(`Review ${state}`, { exact: true }).waitFor();
    await go("Overview");
    assert.match(await sol.getAttribute("aria-label"), new RegExp(status));
    await log.getByText("Flagged the missing REG-04 timestamp for Kai").waitFor();
    assert.equal(await waves.count(), active);
    assert.equal(
      await team.locator(".yg-pulse-wave").count(),
      6 + active,
      "other transfers stay independent",
    );
    assert.equal(await sol.getAttribute("aria-pressed"), "true");
    assert.equal(await log.locator("time").first().textContent(), replayTime);
    await overview.getByRole("button", { name: "Play", exact: true }).waitFor();
    if (active || action === "Pause") await go("Agent work", "Sol");
  }
  await overview.getByRole("button", { name: "Play", exact: true }).click();
  const oldest = log.getByRole("button").last();
  await oldest.focus();
  const eventName = await oldest.getAttribute("aria-label");
  const firstTransfer = await team.locator(".yg-pulse-wave").first().getAttribute("data-edge");
  await oldest.press("Enter");
  const record = page.getByRole("dialog", { name: eventName.replace(/^Open /, ""), exact: true });
  await record.waitFor();
  await page.waitForFunction(
    (id) =>
      !Array.from(document.querySelectorAll(".yg-pulse-wave")).some(
        (edge) => edge.dataset.edge === id,
      ),
    firstTransfer,
  );
  await page.keyboard.press("Escape");
  await record.waitFor({ state: "hidden" });
  await oldest.and(page.locator(":focus")).waitFor();
  assert.equal(await oldest.getAttribute("aria-label"), eventName);
  // Exercise the exact unfreeze bug path: focus & pointer remain outside the log while opening and
  // closing a record dialog (no blur/pointerleave ever fires on the log after close).
  await overview.getByRole("button", { name: "Inspect brief" }).focus();
  await page.mouse.move(4, 4);
  const currentLast = log.getByRole("button").last();
  const frozenName = await currentLast.getAttribute("aria-label");
  await currentLast.dispatchEvent("click");
  const reopenedRecord = page.getByRole("dialog", {
    name: frozenName.replace(/^Open /, ""),
    exact: true,
  });
  await reopenedRecord.waitFor();
  await reopenedRecord.getByRole("button", { name: "Close" }).click();
  await reopenedRecord.waitFor({ state: "hidden" });
  await page.waitForFunction(
    (previousLabel) => {
      const buttons = document.querySelectorAll('.studio-company-log [role="log"] button');
      const last = buttons[buttons.length - 1];
      return Boolean(last && last.getAttribute("aria-label") !== previousLabel);
    },
    frozenName,
    { timeout: 6000 },
  );
  await page.keyboard.press("Control+k");
  const search = page.getByRole("dialog", { name: "Search workspace" });
  await search.getByRole("searchbox").fill("Amy");
  await search.getByRole("button", { name: /^Amy/ }).click();
  await team.getByRole("button", { name: /^Amy,/, pressed: true }).waitFor();
  await overview.getByRole("button", { name: "View Amy’s work" }).click();
  const colleague = page.getByRole("dialog", { name: "Amy’s work" });
  await colleague.getByText("Archivist · Archive").waitFor();
  await colleague
    .getByRole("log", { name: "Related observations" })
    .getByText(/Indexed the interviews/)
    .waitFor();
  await page.keyboard.press("Escape");
  await colleague.waitFor({ state: "hidden" });
}

async function exercise(browser, origin, width) {
  const page = await browser.newPage({
    viewport: { width, height: width >= 860 ? 780 : 900 },
    colorScheme: width < 860 ? "dark" : "light",
  });
  const errors = [];
  const remoteRequests = [];
  page.on("pageerror", (error) => errors.push(error.stack ?? error.message));
  page.on("request", (request) => {
    if (new URL(request.url()).origin !== origin && /^https?:/.test(request.url()))
      remoteRequests.push(request.url());
  });
  page.setDefaultTimeout(6000);
  try {
    await page.goto(`${origin}/examples`);
    const app = page.locator(".studio-demo");
    await page.getByRole("heading", { name: "Sourdough Studio" }).waitFor();
    const openNavIfCompact = async () => {
      if (width < 860) {
        const trigger = app.getByRole("button", { name: "Browse workspace" });
        await trigger.click();
        return page.getByRole("dialog", { name: "Studio navigation" });
      }
      return app;
    };
    const go = async (name, targetName = name === "Agent work" ? "Kai" : name) => {
      const container = await openNavIfCompact();
      const nav = container.getByRole("navigation", { name: "Studio sections" });
      assert.equal(await nav.locator(".yg-agent-row").count(), 0);
      if (name === "Agent work") {
        await container.getByRole("button", { name: "Search", exact: true }).click();
        const dialog = page.getByRole("dialog", { name: "Search workspace" });
        await dialog.getByRole("searchbox").fill(targetName);
        await dialog.getByRole("button", { name: new RegExp(`^${targetName}\\b`) }).click();
      } else {
        await nav.getByRole("button", { name: targetName, exact: true }).click();
      }
      await app.getByRole("region", { name, exact: true }).waitFor();
      assert(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        `${name} overflows`,
      );
      const region = app.getByRole("region", { name, exact: true });
      assert(
        await region.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        `${name} content overflows`,
      );
      assert(
        (await app.locator(".studio-toolbar").boundingBox()).height <= 64,
        `${name} header wraps`,
      );
      return region;
    };
    const overview = app.getByRole("region", { name: "Overview", exact: true });
    await overview.getByRole("heading", { name: "Morning brief", exact: true }).waitFor();
    assert.equal(
      await app.locator(".studio-view[hidden] .yg-causal-shutter-content > *").count(),
      0,
      "inactive Studio views must lazy-mount on first visit instead of eager-mounting all 12 views",
    );
    await assertNoChat(app);
    const log = overview.getByRole("log", { name: "Work log" });
    const readings = overview.getByRole("progressbar", { name: "Verified readings" });
    assert.equal(await readings.evaluate((el) => el.value / el.max), 3 / 4);
    for (const actor of ["Kai", "Sol", "Noa"]) {
      await log.getByText(actor, { exact: true }).waitFor();
    }
    if (width >= 860) {
      // A running canvas alone can be completely blank when its parent is a live region.
      await log.scrollIntoViewIfNeeded();
      await page.waitForFunction(() => {
        const title = document.querySelector(
          '.studio-company-log [role="log"] [data-sweeping] strong',
        );
        const canvas = title?.closest(".yg-causal-shutter")?.querySelector("canvas");
        return (
          canvas &&
          Array.from(CSS.highlights.get("yg-incoming") ?? []).some((range) =>
            title.contains(range.startContainer),
          ) &&
          canvas
            .getContext("2d")
            .getImageData(0, 0, canvas.width, canvas.height)
            .data.some((v, i) => i % 4 === 3 && v > 0)
        );
      });
    }
    const pending = await go("Tasks");
    if (width >= 860) {
      await page.waitForFunction(() => {
        const row = document.querySelector('.studio-demo .yg-sidebar-item[aria-current="page"]');
        const edge = getComputedStyle(row, "::before");
        const progress = Number(edge.getPropertyValue("--yg-pass"));
        return (
          progress > 0 &&
          progress < 1 &&
          edge.maskImage !== "none" &&
          edge.getPropertyValue("--yg-pitch") === edge.getPropertyValue("--yg-cell-control")
        );
      });
    }
    await pending.getByRole("heading", { name: "Prepare the research brief" }).waitFor();
    assert.equal(await pending.locator(".yg-pulse-wave").count(), 1);
    await pending.getByRole("radio", { name: /^Working/ }).click();
    await pending.getByRole("heading", { name: "Review the missing source" }).waitFor();
    await pending.getByRole("radio", { name: /^All/ }).click();
    await go("Overview");
    await checkTeamActivity(page, overview, go);
    const team = overview.getByRole("region", { name: "Company activity" });
    await team.getByRole("button", { name: /^Noa,/ }).click();
    await team.getByText(/Release notes await the brief/).waitFor();
    assert.equal(await team.locator('.yg-pulse-wave[data-edge="observation-review"]').count(), 0);
    await overview.getByRole("button", { name: "View Noa’s work" }).waitFor();
    const inspect = overview.getByRole("button", { name: "Inspect brief" });
    await inspect.click();
    const evidence = page.getByRole("dialog", { name: "Morning brief · rev 4" });
    await evidence.getByText(/REG-04 has no verified collection timestamp/).waitFor();
    await page.keyboard.press("Escape");
    await evidence.waitFor({ state: "hidden" });
    await overview.getByRole("button", { name: "Hold REG-04" }).click();
    await log.getByText("REG-04 held pending timestamp").waitFor();
    await overview.getByRole("button", { name: "Approve brief" }).click();
    await overview.getByText("3 / 4 verified").waitFor();
    for (const [title, id] of [
      [/REG-04 held pending timestamp/, "HOLD-409"],
      [/Approved the brief without REG-04/, "RCPT-409"],
    ]) {
      const decision = log.getByRole("article", { name: title });
      await decision.getByText("You", { exact: true }).waitFor();
      await decision.getByRole("button", { name: title }).click();
      const receipt = page.getByRole("dialog", { name: "Morning brief", exact: true });
      await receipt.getByText(`Request ${id}`, { exact: true }).waitFor();
      await receipt.getByText(/Morning brief · rev 4/).waitFor();
      await page.keyboard.press("Escape");
      await receipt.waitFor({ state: "hidden" });
    }
    const original = log.getByRole("article", { name: /Paused the brief/ });
    await original.getByText("Kai", { exact: true }).waitFor();
    await original.getByText("RUN-409").waitFor();
    await original.getByRole("button").click();
    await evidence.getByText(/REG-04 has no verified collection timestamp/).waitFor();
    assert.equal(await evidence.getByText(/Request RCPT-409/).count(), 0);
    await page.keyboard.press("Escape");
    await evidence.waitFor({ state: "hidden" });
    assert.equal(await team.getByText(/Release notes await the brief/).count(), 0);
    assert.equal(await readings.evaluate((el) => el.value / el.max), 3 / 4);
    await inspect.click();
    await evidence.getByText(/REG-04 has no verified collection timestamp/).waitFor();
    await page.keyboard.press("Escape");
    await evidence.waitFor({ state: "hidden" });
    for (const name of names) await go(name);
    await go("Overview");
    await overview.getByText("3 / 4 verified").waitFor();

    const work = await go("Agent work");
    await work.getByRole("heading", { name: "Morning brief", exact: true }).waitFor();
    await work.getByText("3 / 4 verified").waitFor();
    await assertNoChat(app);
    if (width < 860) {
      const trigger = app.getByRole("button", { name: "Browse workspace" });
      await trigger.click();
      const drawer = page.getByRole("dialog", { name: "Studio navigation" });
      await drawer.waitFor();
      await assertNoChat(drawer);
      await drawer.getByRole("button", { name: "Close studio navigation" }).click();
      assert(
        await trigger.evaluate((el) => document.activeElement === el),
        "closing studio navigation restores toolbar focus",
      );
    }
    const source = work.getByRole("button", { name: "Inspect brief", exact: true });
    const gate = await work.locator(".studio-gate-card").boundingBox();
    const trace = await work.getByRole("region", { name: "Source checks" }).boundingBox();
    assert(
      Math.abs(gate.x - trace.x) <= 1 && Math.abs(gate.width - trace.width) <= 1,
      "the review and its source checks share a reading column",
    );
    await source.press("Enter");
    const brief = page.getByRole("dialog", { name: "Morning brief.md", exact: true });
    await brief.getByText(/Three sources agree/).waitFor();
    await page.keyboard.press("Escape");
    await brief.waitFor({ state: "hidden" });
    await source.and(page.locator(":focus")).waitFor();
    const controls = /^(Pause|Resume|Abort)$/;
    const draft = work.getByRole("textbox", { name: "Release notes draft" });
    for (const [view, agent, topic] of [
      ["Trace", "Sol", "Observation log"],
      ["Diff", "Noa", "Weekly release notes"],
    ]) {
      assert.equal(await work.getByRole("button", { name: controls }).count(), 0);
      assert.equal(await draft.count(), 0);
      await work.getByRole("radio", { name: view, exact: true }).click();
      await work
        .getByText(
          view === "Trace"
            ? /REG-04 has no verified collection timestamp/
            : "diff · Morning brief.md",
        )
        .waitFor();
      await go("Agent work", agent);
      await work.getByRole("heading", { name: topic, exact: true }).waitFor();
      await assertNoChat(app);
      assert.equal(await work.getByRole("radio", { name: /^(Trace|Diff)$/ }).count(), 0);
      assert.equal(
        await work.locator(".studio-gate-card, .yg-execution-timeline, .yg-diff-viewer").count(),
        0,
      );
      if (agent === "Sol") {
        await work.getByText("Review stopped", { exact: true }).waitFor();
        assert.equal(await draft.count(), 0);
      } else {
        assert.equal(await work.getByRole("button", { name: controls }).count(), 0);
        await draft.fill("Keep the sensor exception in the release notes.");
      }
      await go("Agent work");
      await work.getByText("3 / 4 verified").waitFor();
    }
    await go("Agent work", "Noa");
    assert.equal(await draft.inputValue(), "Keep the sensor exception in the release notes.");

    const queue = await go("Tasks");
    await queue.getByRole("button", { name: "View Kai’s work" }).click();
    await work.getByRole("heading", { name: "Morning brief", exact: true }).waitFor();
    for (const view of ["Tasks", "Agent work"]) {
      await app.getByRole("button", { name: "Workspace menu" }).click();
      await page.getByRole("menuitem", { name: "Previous view" }).click();
      await app.getByRole("region", { name: view, exact: true }).waitFor();
    }
    assert.equal(await draft.inputValue(), "Keep the sensor exception in the release notes.");
    await app.getByRole("button", { name: "Back to overview", exact: true }).click();
    await log.getByRole("button", { name: /Drafted the weekly/ }).click();
    const preview = page.getByRole("dialog", { name: "Weekly release notes" });
    await preview.getByText("Three station readings agree. REG-04 remains unverified.").waitFor();
    assert.equal(
      await preview.getByText("Keep the sensor exception in the release notes.").count(),
      0,
    );
    await page.keyboard.press("Escape");
    await preview.waitFor({ state: "hidden" });
    await go("Agent work", "Noa");
    await work.getByText("Revision 4", { exact: true }).waitFor();
    await work.getByRole("button", { name: "Save change", exact: true }).click();
    await work.getByText("Revision 4.1", { exact: true }).waitFor();
    await draft.fill("Temporary unsaved draft");
    await work.getByRole("button", { name: "Discard", exact: true }).click();
    assert.equal(
      await draft.inputValue(),
      "Keep the sensor exception in the release notes.",
      "Discard must revert only unsaved changes without destroying saved revisions",
    );
    await draft.fill("Keep the sensor exception in the release notes (final).");
    await work.getByRole("button", { name: "Save change", exact: true }).click();
    await work.getByText("Revision 4.2", { exact: true }).waitFor();
    await work.getByRole("button", { name: "Restore Noa’s original", exact: true }).click();
    await work.getByText("Revision 4", { exact: true }).waitFor();
    assert.equal(
      await draft.inputValue(),
      "Three station readings agree. REG-04 remains unverified.",
    );
    await go("Overview");

    const agentMenu = await openNavIfCompact();
    await agentMenu.getByRole("button", { name: "New agent", exact: true }).click();
    const create = page.getByRole("dialog", { name: "New agent", exact: true });
    await create.getByRole("textbox", { name: "Name" }).fill("Stale draft");
    await page.keyboard.press("Escape");
    await create.waitFor({ state: "hidden" });
    const reopenMenu = await openNavIfCompact();
    await reopenMenu.getByRole("button", { name: "New agent", exact: true }).click();
    await create.waitFor();
    assert.equal(
      await create.getByRole("textbox", { name: "Name" }).inputValue(),
      "",
      "New agent dialog must reset its form on reopen",
    );
    await create.getByRole("textbox", { name: "Name" }).fill("Ari");
    await create.getByRole("button", { name: "Create agent" }).click();
    await work.getByRole("heading", { name: "No assignment", exact: true }).waitFor();
    await work.getByText("No work recorded yet.").waitFor();
    await assertNoChat(app);
    assert.equal(await work.getByRole("button", { name: controls }).count(), 0);
    await go("Overview");
    assert.equal(await log.getByText("Ari", { exact: true }).count(), 0);
    assert.equal(await team.locator(".yg-pulse-node").count(), 101);
    await team.getByRole("button", { name: /^Ari,/ }).click();
    await overview.getByRole("button", { name: "View Ari’s work" }).click();
    await work.getByText("No work recorded yet.").waitFor();
    await go("Overview");

    const tasks = await go("Tasks");
    const contributors = tasks.getByRole("region", { name: "Morning brief contributors" });
    assert.equal(await contributors.locator(".yg-pulse-node").count(), 3);
    assert.equal(await contributors.locator(".yg-pulse-wave").count(), 0);
    assert.equal(await tasks.getByRole("button", { name: "Mark complete" }).count(), 0);
    await tasks.getByRole("radio", { name: /^Done/ }).click();
    await tasks.getByText(/Approved for handoff with three verified readings/).waitFor();
    await tasks.getByRole("heading", { name: "Prepare the research brief" }).waitFor();
    assert.equal(
      await tasks.getByRole("heading", { name: "Review the missing source" }).count(),
      0,
    );
    await tasks.getByRole("radio", { name: /^All/ }).click();
    await tasks.getByRole("button", { name: "New task" }).click();
    const task = page.getByRole("dialog", { name: "New task" });
    await task.getByRole("textbox", { name: "Task", exact: true }).fill("Verify the sample");
    await chooseSelect(page, task.getByRole("combobox", { name: "Assign to" }), "Ari");
    await task.getByRole("button", { name: "Create task" }).click();
    await tasks.getByRole("heading", { name: "Verify the sample" }).waitFor();
    await tasks.getByText(/^Ari · Sample queue$/).waitFor();
    await tasks.getByRole("button", { name: "Mark complete" }).click();
    await tasks.getByText("Review recorded").waitFor();

    const workflows = await go("Workflows");
    await page.waitForFunction(() =>
      Array.from(CSS.highlights.get("yg-incoming") ?? []).some((range) =>
        range.startContainer.parentElement.closest('.studio-view[data-view="workflows"]'),
      ),
    );
    await workflows.getByRole("button", { name: "Prepare the morning brief" }).click();
    await workflows.getByRole("textbox", { name: "Step label" }).fill("Prepare the Tuesday brief");
    await workflows.getByRole("button", { name: "Move up" }).click();
    await workflows
      .locator(".studio-workflow-steps li")
      .first()
      .getByText("Prepare the Tuesday brief")
      .waitFor();
    await workflows.getByRole("button", { name: "Run sample" }).click();
    await workflows.getByRole("button", { name: "Hold", exact: true }).click();
    await workflows.getByText("Run held.").waitFor();
    await workflows.getByRole("button", { name: "Run sample" }).click();
    await workflows.getByRole("textbox", { name: "Step label" }).fill("Prepare the updated brief");
    assert.equal(await workflows.getByRole("button", { name: "Approve sample" }).count(), 0);
    await workflows.getByRole("button", { name: "Run sample" }).click();
    const reviewOutput = workflows.getByRole("button", { name: "Approve sample" });
    if (width >= 860) {
      assert.equal(
        await reviewOutput.evaluate((button) => {
          const panel = button.closest(".yg-causal-shutter-content");
          return getComputedStyle(panel).clipPath;
        }),
        "none",
        "The moving edge must preserve the hit area",
      );
    }
    await reviewOutput.click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Approve sample" }).click();
    await workflows.getByText("Sample run complete").waitFor();

    const schedule = await go("Schedule");
    await schedule.getByRole("button", { name: "Edit Morning source review" }).click();
    const edit = schedule.getByRole("form", { name: "Edit routine" });
    assert(
      await edit
        .getByRole("textbox", { name: "Routine name" })
        .evaluate(
          (input) =>
            document.activeElement === input &&
            !input.closest('[data-mode="dither"][data-sweeping]'),
        ),
    );
    await edit.getByRole("textbox", { name: "Routine name" }).fill("Midday source review");
    await edit.locator("input[type=time]").fill("11:30");
    await edit.getByRole("button", { name: "Save changes" }).click();
    await schedule.getByRole("heading", { name: "11:30 UTC" }).waitFor();
    const marker = schedule.locator(".studio-day-scale > span");
    const offset = await marker.evaluate((el) =>
      Number.parseFloat(el.style.getPropertyValue("--studio-start")),
    );
    assert(Math.abs(offset - (11.5 / 24) * 100) < 0.01, "Day marker follows the saved time");
    await page.keyboard.press("Control+k");
    const lookup = page.getByRole("dialog", { name: "Search workspace" });
    await lookup.getByRole("searchbox").fill("Midday source review");
    await lookup.getByText(/11:30 UTC/).waitFor();
    await lookup.getByRole("button", { name: /Midday source review/ }).click();
    await schedule.getByRole("switch", { name: /11:30 · Midday source review/ }).click();
    await schedule.getByRole("heading", { name: "No active routines" }).waitFor();
    assert.equal(await marker.getAttribute("data-enabled"), "false");
    await schedule.getByRole("button", { name: "Add routine" }).click();
    const routine = page.getByRole("dialog");
    await routine.getByRole("textbox", { name: "Routine name" }).fill("Afternoon check");
    await routine.getByRole("button", { name: "Save routine" }).click();
    await schedule.getByRole("switch", { name: /Afternoon check/ }).waitFor();

    const usage = await go("Usage");
    await chooseSelect(page, usage.getByRole("combobox", { name: "Metric" }), "Tokens");
    await usage.getByRole("heading", { name: "320K tokens" }).waitFor();
    if (width >= 860) {
      await page.waitForFunction(() => {
        const host = document.querySelector(
          '.studio-view[data-view="usage"] [data-mode="dither"][data-sweeping]',
        );
        const phase = Number(host?.style.getPropertyValue("--yg-shutter-progress"));
        return (
          phase > 0 &&
          phase < 1 &&
          host.querySelector(".yg-chart-plot") &&
          (getComputedStyle(host.firstElementChild).clipPath !== "none" ||
            getComputedStyle(host.firstElementChild).maskImage !== "none")
        );
      });
    }

    await chooseSelect(page, usage.getByRole("combobox", { name: "Period" }), "30 days");
    await usage.getByText("Oct 23–28", { exact: true }).first().waitFor();
    await usage.getByRole("radio", { name: "Range", exact: true }).click();
    const breakdown = usage.getByRole("list", { name: "Usage breakdown" });
    assert.deepEqual(await breakdown.locator(".yg-row-title").allTextContents(), [
      "Oct 23–28",
      "Oct 29–Nov 3",
      "Nov 4–9",
      "Nov 10–14",
      "Nov 15–21",
    ]);
    await breakdown.getByText("320K tokens", { exact: true }).waitFor();
    await chooseSelect(page, usage.getByRole("combobox", { name: "Period" }), "7 days");
    assert(await usage.getByRole("radio", { name: "Day", exact: true }).isChecked());
    assert.equal(await breakdown.getByRole("listitem").count(), 7);

    const files = await go("Files");
    await files.getByRole("button", { name: /Observation log/ }).click();
    const csv = page.getByRole("dialog", { name: "Observation log.csv" });
    await csv.getByText(/Station,Date,Time \(UTC\),Status/).waitFor();
    for (const row of [
      "REG-01,2026-11-24,07:50,Verified",
      "REG-02,2026-11-24,07:58,Verified",
      "REG-03,2026-11-24,08:04,Verified",
      "REG-04,2026-11-24,,Missing timestamp",
    ]) {
      await csv.getByText(row).waitFor();
    }
    await page.keyboard.press("Escape");

    await files.getByRole("button", { name: "Select files" }).click();
    await files.getByRole("checkbox", { name: "Select Observation log.csv" }).check();
    await files.getByRole("radio", { name: "Document", exact: true }).click();
    assert.equal(await files.getByRole("button", { name: "Remove from sample" }).count(), 0);
    await files.getByRole("radio", { name: "All files" }).click();
    await files.getByRole("button", { name: "Remove from sample" }).click();
    const searchHost = await openNavIfCompact();
    await searchHost.getByRole("button", { name: "Search", exact: true }).click();
    const fileSearch = page.getByRole("dialog", { name: "Search workspace" });
    await assertNoChat(fileSearch);
    await fileSearch
      .getByRole("searchbox", { name: "Search agents, files, views and routines" })
      .fill("Observation log");
    assert.equal(await fileSearch.getByRole("button", { name: /Observation log/ }).count(), 0);
    await page.keyboard.press("Escape");

    await fileSearch.waitFor({ state: "hidden" });
    await go("Agent work", "Sol");
    await work.getByText("The observation log is no longer in Files.").waitFor();
    assert.equal(await work.getByRole("button", { name: /Open Observation log/ }).count(), 0);

    const customers = await go("Customers");
    await customers.getByRole("button", { name: "New customer" }).click();
    const customer = page.getByRole("dialog");
    await customer.getByRole("textbox", { name: "Customer name" }).fill("Review Studio");
    await customer.getByRole("textbox", { name: "Email" }).fill("sample@example.test");
    await customer.getByRole("button", { name: "Save customer" }).click();
    await customers.getByRole("heading", { name: "Review Studio" }).waitFor();

    const extensions = await go("Extensions");
    await extensions.getByRole("radio", { name: "Skills" }).click();
    await extensions.getByRole("button", { name: "Create skill" }).click();
    const newExtension = page.getByRole("dialog", { name: "New extension" });
    await newExtension.getByRole("textbox", { name: "Name" }).fill("Check sources");
    await newExtension.getByRole("button", { name: "Add to sample" }).click();
    await newExtension.getByText("That name is already in this group.").waitFor();
    await page.keyboard.press("Escape");
    await newExtension.waitFor({ state: "hidden" });
    await extensions.getByRole("button", { name: "Create skill" }).click();
    await newExtension.waitFor();
    assert.equal(await newExtension.getByRole("textbox", { name: "Name" }).inputValue(), "");
    assert.equal(await newExtension.getByText("That name is already in this group.").count(), 0);
    await page.keyboard.press("Escape");
    await newExtension.waitFor({ state: "hidden" });
    await extensions.getByRole("button", { name: "Add", exact: true }).first().click();
    await page.getByRole("dialog").getByRole("button", { name: "Enable sample" }).click();
    await extensions.getByText("Enabled", { exact: true }).waitFor();

    const settings = await go("Settings");
    await settings.getByRole("button", { name: "Appearance" }).click();
    if (width >= 860) {
      // Reproduce delayed appearance commits even on fast machines.
      await page.evaluate(() => {
        Object.defineProperty(document, "startViewTransition", {
          configurable: true,
          value(update) {
            return {
              finished: new Promise((resolve) => {
                document.addEventListener(
                  "finish-preview",
                  () => {
                    update();
                    resolve();
                  },
                  { once: true },
                );
              }),
            };
          },
        });
      });
      await chooseSelect(page, settings.getByRole("combobox", { name: "Color scheme" }), "Dark");
      await settings.getByRole("button", { name: "Discard", exact: true }).click();
      await page.evaluate(() => {
        Reflect.deleteProperty(document, "startViewTransition");
        document.dispatchEvent(new Event("finish-preview"));
      });
      assert.equal(await app.getAttribute("data-appearance"), "light");
    }
    await chooseSelect(page, settings.getByRole("combobox", { name: "Color scheme" }), "Light");
    await settings.getByRole("button", { name: "Discard", exact: true }).click();
    await settings.getByRole("combobox", { name: "Color scheme" }).getByText("System").waitFor();
    await chooseSelect(page, settings.getByRole("combobox", { name: "Color scheme" }), "Dark");
    await settings.getByRole("button", { name: "Save preferences" }).click();
    await settings.getByText("Preferences saved.").waitFor();
    if (width < 860) {
      await settings.getByRole("button", { name: "Other preferences" }).click();
      await page.getByRole("menuitemcheckbox", { name: "Profile" }).click();
    } else {
      await settings.getByRole("button", { name: "Profile" }).click();
    }
    await settings.getByRole("textbox", { name: "Display name" }).fill("Sora Kim");
    await settings.getByRole("button", { name: "Save preferences" }).click();
    await settings.getByText("Preferences saved.").waitFor();
    const profileHost = await openNavIfCompact();
    await profileHost.getByText("Sora Kim", { exact: true }).waitFor();
    if (width < 860) {
      await page.keyboard.press("Escape");
      await profileHost.waitFor({ state: "hidden" });
    }
    await app.getByRole("button", { name: "Workspace menu" }).click();
    await page.getByRole("menuitem", { name: "Restart sample" }).click();
    const restartDialog = page.getByRole("dialog", { name: "Restart sample workspace?" });
    assert.equal(
      await restartDialog.getByRole("button", { name: "Restart sample" }).getAttribute("data-tone"),
      "danger",
      "Destructive workspace confirmation must use tone=danger",
    );
    await page.keyboard.press("Escape");
    await restartDialog.waitFor({ state: "hidden" });

    const finalSearchHost = await openNavIfCompact();
    await finalSearchHost.getByRole("button", { name: "Search", exact: true }).click();
    const search = page.getByRole("dialog", { name: "Search workspace" });
    await search.getByRole("searchbox").fill("Morning brief");
    await search.getByRole("button", { name: /Morning brief/ }).click();
    await page.getByRole("dialog", { name: "Morning brief.md" }).waitFor();
    await page.keyboard.press("Escape");
    await page.emulateMedia({ reducedMotion: "reduce" });
    const reduced = await go("Workflows");
    assert.equal(await reduced.locator(".yg-shutter-veil").count(), 0);
    assert.equal(await app.locator("[data-sweeping]").count(), 0);
    assert.equal(await page.evaluate(() => CSS.highlights.get("yg-incoming")?.size ?? 0), 0);

    assert.deepEqual(errors, []);
    assert.deepEqual(remoteRequests, []);
    console.log(`${width}px: 12 views and session-local workflows passed.`);
  } finally {
    await page.close();
  }
}

async function exerciseShortWindow(browser, origin) {
  const page = await browser.newPage({
    viewport: { width: 320, height: 568 },
    reducedMotion: "reduce",
  });
  try {
    await page.goto(`${origin}/examples`);
    await page.getByRole("button", { name: "View Kai’s work", exact: true }).click();
    const work = page.getByRole("region", { name: "Agent work", exact: true });
    const trace = work.getByRole("region", { name: "Source checks", exact: true });
    await trace.getByText(/REG-04 has no verified collection timestamp/).waitFor();
    assert((await trace.boundingBox()).height >= 96, "the source checks need room to read");
    const inspect = work.getByRole("button", { name: "Inspect brief", exact: true });
    await inspect.scrollIntoViewIfNeeded();
    assert(
      await inspect.evaluate((node) => node.getBoundingClientRect().bottom <= innerHeight),
      "inspect must be reachable",
    );
    await inspect.click();
    await page
      .getByRole("dialog", { name: "Morning brief.md" })
      .getByText(/Three sources agree/)
      .waitFor();
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  } finally {
    await page.close();
  }
}

(async () => {
  const hosted = process.env.YOGURT_GUIDE_URL
    ? { server: null, origin: process.env.YOGURT_GUIDE_URL }
    : await startSiteServer();
  const browser = await chromium.launch({
    channel: process.env.YOGURT_BROWSER_CHANNEL || "chrome",
  });
  try {
    await Promise.all([
      exercise(browser, hosted.origin, 1440),
      exercise(browser, hosted.origin, 390),
      exerciseShortWindow(browser, hosted.origin),
    ]);
  } finally {
    await browser.close();
    hosted.server?.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
