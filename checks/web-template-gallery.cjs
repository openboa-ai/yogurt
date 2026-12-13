const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { chromium } = require("playwright-core");
const components = require("../catalog/components.json");
const componentPaths = new Set(components.map((item) => `/components/${item.id}`));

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

async function checkGallery(browser, origin, width) {
  const page = await browser.newPage({
    viewport: { width, height: 900 },
    colorScheme: width >= 1000 ? "light" : "dark",
  });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  try {
    await page.goto(`${origin}/patterns`);
    await page.getByRole("heading", { name: "Patterns", exact: true }).waitFor();
    const expected = require("../catalog/blocks.json")
      .map((block) => block.id)
      .sort();
    const cards = await page.locator("[data-pattern]").evaluateAll((items) =>
      items.map((item) => ({
        id: item.dataset.pattern,
        path: item.querySelector("a")?.pathname,
      })),
    );
    assert.deepEqual(cards.map((card) => card.id).sort(), expected);
    assert(cards.every((card) => card.path === `/patterns/${card.id}`));
    assert(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      "patterns overflow horizontally",
    );
    const columns = await page
      .locator(".template-gallery-board")
      .first()
      .evaluate(
        (board) =>
          new Set([...board.children].map((card) => Math.round(card.getBoundingClientRect().x)))
            .size,
      );
    assert(width >= 1000 ? columns > 1 : columns === 1);

    await page.getByRole("link", { name: "Open Project Settings" }).click();
    await page.getByRole("heading", { name: "ProjectSettings", level: 1 }).waitFor();
    await page.getByRole("heading", { name: "When to use it", exact: true }).waitFor();
    await page.getByText(/Use this when changes need an explicit save/).waitFor();
    await page.getByRole("switch", { name: "Send a digest" }).click();
    await page.getByRole("button", { name: "Save changes" }).click();
    await page.getByText("Settings saved", { exact: true }).waitFor();

    const stage = page.locator(".template-stage");
    await page.goto(`${origin}/patterns/work-direction`);
    const rule = stage.getByRole("textbox", { name: "Inclusion rule" });
    const save = stage.getByRole("button", { name: "Save change" });
    await rule.fill("Use verified readings only.");
    await stage.getByRole("button", { name: "Simulate a newer revision" }).click();
    assert(await save.isDisabled());
    assert.equal(await rule.inputValue(), "Use verified readings only.");
    await stage.getByText(/The original changed/).waitFor();
    await stage.getByRole("button", { name: "Discard" }).click();
    assert.equal(await rule.inputValue(), "Include readings with a verified timestamp.");

    await page.getByRole("button", { name: "Reset preview" }).click();
    const edit = "Exclude REG-04 until Sol verifies its collection time.";
    await rule.fill(edit);
    await stage.getByRole("button", { name: "Simulate a newer revision" }).click();
    await stage.getByText("Current rule · Revision 5", { exact: true }).waitFor();
    await stage.getByText("Include readings with a verified timestamp.", { exact: true }).waitFor();
    await stage.getByRole("button", { name: "Keep my edit as a draft" }).click();
    assert.equal(await rule.inputValue(), edit);
    await stage.getByText("Revision 5", { exact: true }).waitFor();
    assert(await save.isEnabled(), "Keeping an edit must still require a separate save");
    await save.click();
    await stage.getByText("Saved revision 6 in this preview.", { exact: true }).waitFor();
    assert(await save.isDisabled());
    await rule.fill("Temporary change");
    await stage.getByRole("button", { name: "Discard" }).click();
    assert.equal(await rule.inputValue(), edit, "Discard restores the saved edit from revision 6");

    await page.goto(`${origin}/patterns/decision-review`);
    const dialog = page.getByRole("alertdialog");
    for (const [action, location] of [
      ["Archive review", "Archived views"],
      ["Restore review", "Active views"],
    ]) {
      await stage.getByRole("button", { name: action, exact: true }).click();
      await dialog.getByText(/Both follow-ups stay open/).waitFor();
      await dialog.getByRole("button", { name: action, exact: true }).click();
      await dialog.waitFor({ state: "hidden" });
      await stage.getByText(location, { exact: true }).waitFor();
      await stage.getByText("2 stay open in Tasks", { exact: true }).waitFor();
    }
    assert.equal(await stage.getByText("Review archived", { exact: true }).count(), 0);

    await page.goto(`${origin}/patterns/invite`);
    await stage.getByRole("textbox", { name: "Work email" }).fill("alex@example.test");
    await chooseSelect(page, stage.getByRole("combobox", { name: "Access" }), "Viewer");
    await stage.getByRole("button", { name: "Send invitation" }).click();
    await stage.getByText("Invitation prepared.").waitFor();
    await page.getByRole("button", { name: "Reset preview" }).click();
    assert.equal(await stage.getByRole("textbox", { name: "Work email" }).inputValue(), "");

    const documented = await page
      .locator(".template-component-links a")
      .evaluateAll((links) => links.map((link) => link.pathname));
    assert(
      documented.length > 0 && documented.every((path) => componentPaths.has(path)),
      "missing component page",
    );

    await page.goto(`${origin}/patterns/faq`);
    await stage.getByRole("button", { name: "Who can see my drafts?" }).focus();
    await page.keyboard.press("Enter");
    await stage.getByText("Drafts stay private until you share them with the workspace.").waitFor();

    await page.goto(`${origin}/patterns/access`);
    await stage.getByRole("textbox", { name: "Verification code" }).fill("123456");
    await stage.getByText("Sample access verified.").waitFor();

    await page.goto(`${origin}/patterns/compose`);
    await chooseSelect(page, stage.getByRole("combobox", { name: "Density" }), "Compact");
    await stage.locator('.yg-card[data-density="compact"]').waitFor();
    await chooseSelect(page, stage.getByRole("combobox", { name: "Surface" }), "Paper");
    assert.equal(
      await stage.locator(".template-composition-canvas").getAttribute("data-material"),
      "paper",
    );
    await chooseSelect(page, stage.getByRole("combobox", { name: "Task" }), "Settings");
    await stage.getByRole("switch", { name: "Review reminders" }).click();
    await stage.getByRole("button", { name: "Save preferences" }).click();
    await stage.getByText("Preferences saved", { exact: true }).waitFor();
    const snippet = stage.locator(".yg-code code");
    const settingsCode = await snippet.innerText();
    assert.match(settingsCode, /density="compact"/);
    assert.match(settingsCode, /onCheckedChange=\{props.onEnabledChange\}/);
    await chooseSelect(page, stage.getByRole("combobox", { name: "Task" }), "Register");
    const registerCode = await snippet.innerText();
    assert.match(registerCode, /<RecordFacts/);
    assert.match(registerCode, /props.onCommit\(props.release.version\)/);
    await page.getByRole("button", { name: "Reset preview" }).click();
    await stage.locator('.yg-card[data-density="regular"]').waitFor();

    await page.goto(`${origin}/patterns/type`);
    await chooseSelect(page, stage.getByRole("combobox", { name: "Content" }), "Work log");
    await stage.getByRole("heading", { name: "Release activity", exact: true }).waitFor();
    await stage.getByText("Verified 18 of 20 observations", { exact: true }).waitFor();

    await page.goto(`${origin}/patterns/chart`);
    await stage.getByRole("radio", { name: "Missing readings", exact: true }).click();
    await stage.getByText("The source has no reading for Tue.").waitFor();

    await page.goto(`${origin}/patterns/nested-panes`);
    if (width < 630) await stage.getByRole("button", { name: "Toggle projects" }).click();
    await stage.getByRole("button", { name: "Operations", exact: true }).click();
    if (width < 810) await stage.getByRole("button", { name: "Toggle documents" }).click();
    await stage.getByRole("button", { name: "Archive", exact: true }).click();
    await stage.getByRole("heading", { name: "Archive", exact: true }).waitFor();

    for (const [route, action] of [
      ["signin-email", "Email me a sign-in link"],
      ["signup-email", "Email me a sign-up link"],
    ]) {
      await page.goto(`${origin}/patterns/${route}`);
      const email = stage.getByRole("textbox", { name: "Work email" });
      await email.fill("alex@example.test");
      await stage.getByRole("button", { name: action, exact: true }).click();
      await stage.getByText("No email was sent.", { exact: true }).waitFor();
      await stage.getByRole("button", { name: "Start again" }).click();
      assert.equal(await email.inputValue(), "");
    }

    await page.goto(`${origin}/patterns/signup-split`);
    await stage.getByRole("button", { name: "Create account" }).click();
    await stage.getByText("Enter a valid email address.").waitFor();
    await stage.getByRole("textbox", { name: "Name", exact: true }).fill("Alex");
    await stage.getByRole("textbox", { name: "Work email" }).fill("alex@example.test");
    await stage.getByLabel("Password").fill("sample-value");
    await stage.getByRole("button", { name: "Create account" }).click();
    await stage.getByText("Preview complete").waitFor();
    assert.equal(await stage.getByLabel("Password").count(), 0);

    await page.goto(`${origin}/patterns/release-dashboard`);
    await stage.getByRole("searchbox", { name: "Find a release" }).fill("2.4");
    await stage.getByRole("cell", { name: "Workspace 2.4" }).waitFor();
    assert.equal(await stage.getByRole("cell", { name: "Workspace 2.3" }).count(), 0);

    await page.goto(`${origin}/patterns/files`);
    await page.getByRole("heading", { name: "File tree", exact: true }).waitFor();

    await page.goto(`${origin}/patterns/dialog`);
    const picker = stage.getByRole("button", { name: "Find a destination" });
    await picker.click();
    await stage.getByRole("dialog").waitFor();
    await page.keyboard.press("Escape");
    assert.equal(await picker.evaluate((element) => element === document.activeElement), true);

    await page.goto(`${origin}/examples/sourdough`);
    await stage.getByRole("heading", { name: "18 of 20 observations have a source" }).waitFor();
    assert.equal(await stage.getByRole("textbox", { name: "Message Kai" }).count(), 0);
    const workspace = stage.getByRole("region", { name: "Agent workspace" });
    assert.equal(await workspace.getByRole("navigation", { name: "Agent roster" }).count(), 0);
    const log = workspace.getByRole("log", { name: "Recent work" });
    assert.equal(await log.getByRole("article").count(), 3);
    const observations = await log.getByRole("article").allTextContents();
    const research = stage.getByRole("region", { name: "Research team" });
    const transfer = research.locator('.yg-pulse-wave[data-edge="check"]');
    assert.equal(await transfer.count(), 1);
    const [network, brief, logBox] = await Promise.all([
      research.boundingBox(),
      workspace.locator(".yg-work-brief").boundingBox(),
      log.boundingBox(),
    ]);
    assert.equal(network.x, logBox.x);
    assert(Math.abs(brief.x + brief.width - logBox.x - logBox.width) < 1);
    assert(logBox.y >= Math.max(network.y + network.height, brief.y + brief.height));
    if (width === 1440) {
      assert(network.x + network.width < brief.x);
      assert(network.width > brief.width);
    } else {
      assert(network.y >= brief.y + brief.height);
    }
    await stage.getByRole("button", { name: "Edit review question" }).click();
    await stage
      .getByRole("textbox", { name: "Review question" })
      .fill("Which station lost its timestamp?");
    await stage.getByRole("button", { name: "Save change" }).click();
    for (const [actor, title, evidence] of [
      ["Kai", "Two observations need review.", /Two readings in the morning brief lack sources/],
      ["Vale", "Comparing source records.", /Two missing sources are being checked/],
    ]) {
      const event = log.getByRole("button", { name: `Open ${title}`, exact: true });
      await event.press("Enter");
      const original = page.getByRole("dialog", {
        name: `${actor} · Research brief 2.4`,
        exact: true,
      });
      await original.getByText(title, { exact: true }).waitFor();
      await original.getByText("Which readings are missing a source?", { exact: true }).waitFor();
      await original.getByText(evidence).waitFor();
      await original.getByText(/Research register · 2026-11-21T12:00:00Z/).waitFor();
      assert.equal(
        await original.getByText(/Which station lost its timestamp|Research brief 2\.5/).count(),
        0,
      );
      assert.equal(await page.getByRole("button", { name: "Mark reviewed" }).count(), 0);
      await page.keyboard.press("Escape");
      await original.waitFor({ state: "hidden" });
      await stage.getByText(/Research brief 2\.5 · Private/).waitFor();
      assert.equal(await log.getByRole("article").count(), 3);
    }
    await research.getByRole("button", { name: /^Kai,/ }).press("Enter");
    await stage.getByText(/Current · Research brief 2\.5/).waitFor();
    assert.equal(await page.evaluate(() => document.activeElement?.textContent), "Kai");
    await stage.getByText(/Which station lost its timestamp/).waitFor();
    await stage.getByText(/Two readings in the morning brief lack sources/).waitFor();
    assert.equal(await workspace.getByRole("navigation", { name: "Agent roster" }).count(), 0);
    await stage.getByRole("button", { name: "Computer", exact: true }).click();
    await stage.getByText("18 of 20 observations", { exact: true }).waitFor();
    await stage.getByRole("button", { name: "Close computer", exact: true }).click();
    await stage.getByRole("button", { name: "Mark reviewed" }).click();
    await stage.getByText("Review recorded", { exact: true }).waitFor();
    await stage.getByText(/two missing sources stay flagged/).waitFor();
    assert.equal(await stage.locator(".yg-composer, .yg-transcript, .yg-message").count(), 0);
    assert.equal(await stage.getByRole("button", { name: /conversation|thread|chat/i }).count(), 0);
    const back = stage.getByRole("button", { name: "Back to work overview" });
    await back.click();
    await stage.getByText(/Research brief 2\.5 · Private/).waitFor();
    assert.equal(await transfer.count(), 1);
    assert.equal(await log.getByRole("article").count(), 4);
    assert.deepEqual((await log.getByRole("article").allTextContents()).slice(0, 3), observations);
    const receipt = log.getByRole("button", { name: "Open Reviewed research brief 2.5." });
    await receipt.waitFor();
    await research.getByRole("button", { name: /^Vale,/ }).click();
    await stage.getByText(/Which station lost its timestamp/).waitFor();
    await stage.getByText(/Two missing sources are being checked/).waitFor();
    await back.click();
    await research.getByRole("button", { name: /^Sol,/ }).click();
    assert.equal(await stage.getByText(/Which station lost its timestamp/).count(), 0);
    await back.click();
    await stage.getByRole("button", { name: "Edit review question" }).click();
    await stage
      .getByRole("textbox", { name: "Review question" })
      .fill("Which readings need another source?");
    await stage.getByRole("button", { name: "Save change" }).click();
    await stage.getByText(/Research brief 2\.6 · Private/).waitFor();
    assert.deepEqual((await log.getByRole("article").allTextContents()).slice(0, 3), observations);
    await receipt.press("Enter");
    const history = page.getByRole("dialog", { name: "Review · Research brief 2.5" });
    await history.getByText("Which station lost its timestamp?", { exact: true }).waitFor();
    await history.getByText(/Research register · 2026-11-21T12:00:00Z/).waitFor();
    await history.getByText(/Two sources were missing/).waitFor();
    assert.equal(await history.getByText(/Which readings need another source/).count(), 0);
    await page.keyboard.press("Escape");
    await history.waitFor({ state: "hidden" });
    await stage.getByText(/Research brief 2\.6 · Private/).waitFor();
    await research.getByRole("button", { name: /^Kai,/ }).click();
    await stage.getByRole("button", { name: "Mark reviewed" }).waitFor();
    assert.equal(await stage.getByText("Review recorded", { exact: true }).count(), 0);
    assert.deepEqual(errors, []);
    console.log(`${width}px: recommended patterns and workspace interactions passed.`);
  } finally {
    await page.close();
  }
}

(async () => {
  const hosted = process.env.YOGURT_GUIDE_URL
    ? { server: null, origin: process.env.YOGURT_GUIDE_URL }
    : await startSiteServer();
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    await Promise.all([
      checkGallery(browser, hosted.origin, 1440),
      checkGallery(browser, hosted.origin, 390),
    ]);
  } finally {
    await browser.close();
    hosted.server?.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
