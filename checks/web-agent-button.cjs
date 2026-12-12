const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");

const urls = process.argv.slice(2);
if (!urls.length) throw Error("Provide one or more running consumer URLs.");

(async () => {
  const browser = await chromium.launch({
    channel: process.env.YOGURT_BROWSER_CHANNEL || "chrome",
  });
  try {
    for (const url of urls) {
      const page = await browser.newPage();
      const errors = [];
      page.on("pageerror", (error) => errors.push(String(error)));
      await page.goto(url);
      const button = (name) => page.getByRole("button", { name, exact: true });
      await button("Agent action").waitFor();
      const noPolicy = await page.evaluate(() => {
        try {
          window.yogurtFixtureCreateAgent({});
          return false;
        } catch (error) {
          return error instanceof TypeError;
        }
      });
      assert.equal(noPolicy, true, "a host policy is required");
      await page.waitForFunction(() =>
        window.yogurtFixtureAgent?.snapshot().some((item) => item.label === "Agent action"),
      );
      const snapshot = await page.evaluate(() => window.yogurtFixtureAgent.snapshot());
      assert.equal(snapshot.find((item) => item.label === "Private token")?.value, "[redacted]");
      assert.equal(
        snapshot.some((item) => item.label === "Hidden text"),
        false,
      );
      assert(
        snapshot.find((item) => item.label === "Agent action")?.actions.includes("press"),
        "installed button must be visible to the consumer bridge",
      );
      const allowed = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({ steps: [{ ref: "Agent action", action: "press" }] }),
      );
      assert.equal(allowed.ok, true);
      assert.equal(await page.getByTestId("calls").textContent(), "1");
      assert(
        snapshot.find((item) => item.label === "Copied action")?.actions.includes("press"),
        "copied registry wrapper must share the installed runtime",
      );
      const copied = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({ steps: [{ ref: "Copied action", action: "press" }] }),
      );
      assert.equal(copied.ok, true);
      assert.equal(await page.getByTestId("copied-calls").textContent(), "1");
      assert(
        snapshot.find((item) => item.label === "Agent checkbox")?.actions.includes("setChecked"),
      );
      const checked = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Agent checkbox", action: "setChecked", args: [true] }],
        }),
      );
      assert.equal(checked.ok, true);
      assert.equal(
        await page.getByRole("checkbox", { name: "Agent checkbox" }).getAttribute("aria-checked"),
        "true",
      );
      assert.equal(await page.getByTestId("checkbox-changes").textContent(), "1");
      const refusedCheckbox = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Denied checkbox", action: "setChecked", args: [false] }],
        }),
      );
      assert.equal(refusedCheckbox.ok, false);
      assert.equal(
        await page.getByRole("checkbox", { name: "Denied checkbox" }).getAttribute("aria-checked"),
        "true",
      );
      assert.equal(
        await page.getByRole("checkbox", { name: "Mixed checkbox" }).getAttribute("aria-checked"),
        "mixed",
      );
      assert.equal(
        await page.getByRole("checkbox", { name: "Disabled checkbox" }).isDisabled(),
        true,
      );
      assert(
        snapshot.find((item) => item.label === "Agent switch")?.actions.includes("setChecked"),
      );
      const switched = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Agent switch", action: "setChecked", args: [true] }],
        }),
      );
      assert.equal(switched.ok, true);
      assert.equal(
        await page.getByRole("switch", { name: "Agent switch" }).getAttribute("aria-checked"),
        "true",
      );
      assert.equal(await page.getByTestId("switch-changes").textContent(), "1");
      const refusedSwitch = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Denied switch", action: "setChecked", args: [false] }],
        }),
      );
      assert.equal(refusedSwitch.ok, false);
      assert.equal(
        await page.getByRole("switch", { name: "Denied switch" }).getAttribute("aria-checked"),
        "true",
      );
      assert.equal(await page.getByRole("switch", { name: "Disabled switch" }).isDisabled(), true);
      assert(snapshot.find((item) => item.label === "Agent title")?.actions.includes("setValue"));
      const changedTitle = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Agent title", action: "setValue", args: ["Atlas"] }],
        }),
      );
      assert.equal(changedTitle.ok, true);
      assert.equal(await page.getByRole("textbox", { name: "Agent title" }).inputValue(), "Atlas");
      assert.equal(await page.getByTestId("title-changes").textContent(), "1");
      const deniedText = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Denied text", action: "setValue", args: ["Altered"] }],
        }),
      );
      assert.equal(deniedText.ok, false);
      assert.equal(
        await page.getByRole("textbox", { name: "Denied text" }).inputValue(),
        "Private",
      );
      assert.equal(await page.getByRole("textbox", { name: "Disabled text" }).isDisabled(), true);
      const changedSearch = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Agent search", action: "setValue", args: ["Found"] }],
        }),
      );
      assert.equal(changedSearch.ok, true);
      assert.equal(
        await page.getByRole("searchbox", { name: "Agent search" }).inputValue(),
        "Found",
      );
      assert.equal(await page.getByTestId("search-changes").textContent(), "1");
      await button("Clear agent search").click();
      assert.equal(await page.getByRole("searchbox", { name: "Agent search" }).inputValue(), "");
      assert.equal(await page.getByTestId("search-changes").textContent(), "2");
      assert.equal(
        await page
          .getByRole("searchbox", { name: "Agent search" })
          .evaluate((element) => document.activeElement === element),
        true,
      );
      const notes = page.getByRole("textbox", { name: "Agent notes" });
      assert.equal(await notes.getAttribute("rows"), "3");
      assert(snapshot.find((item) => item.label === "Agent notes")?.actions.includes("setValue"));
      const changedNotes = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Agent notes", action: "setValue", args: ["Updated note"] }],
        }),
      );
      assert.equal(changedNotes.ok, true);
      assert.equal(await notes.inputValue(), "Updated note");
      assert.equal(await page.getByTestId("note-changes").textContent(), "1");
      const deniedNotes = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Denied notes", action: "setValue", args: ["Altered"] }],
        }),
      );
      assert.equal(deniedNotes.ok, false);
      assert.equal(
        await page.getByRole("textbox", { name: "Denied notes" }).inputValue(),
        "Private note",
      );
      assert.equal(await page.getByRole("textbox", { name: "Disabled notes" }).isDisabled(), true);
      await notes.evaluate((element) =>
        element.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })),
      );
      assert.equal(await page.getByTestId("note-submits").textContent(), "1");
      assert(snapshot.find((item) => item.label === "Agent segment")?.actions.includes("setValue"));
      const segment = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Agent segment", action: "setValue", args: ["two"] }],
        }),
      );
      assert.equal(segment.ok, true);
      assert.equal(await page.getByTestId("segment-value").textContent(), "two");
      assert.equal(await page.getByTestId("segment-changes").textContent(), "1");
      const refusedSegment = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Denied segment", action: "setValue", args: ["two"] }],
        }),
      );
      assert.equal(refusedSegment.ok, false);
      assert.equal(await page.getByTestId("denied-segment-value").textContent(), "one");
      const segmentGroup = page.getByRole("radiogroup", { name: "Agent segment" });
      assert.equal(
        await segmentGroup.getByRole("radio", { name: "Unavailable" }).isDisabled(),
        true,
      );
      await segmentGroup.getByRole("radio", { name: "Two" }).focus();
      await page.keyboard.press("ArrowLeft");
      assert.equal(await page.getByTestId("segment-value").textContent(), "one");
      await page.keyboard.press("ArrowLeft");
      assert.equal(await page.getByTestId("segment-value").textContent(), "one");
      assert.equal(await page.getByTestId("segment-changes").textContent(), "2");
      assert(
        snapshot.find((item) => item.label === "Agent tabs")?.actions.includes("setValue"),
        "installed tabs must be visible to the consumer bridge",
      );
      const changedTab = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Agent tabs", action: "setValue", args: ["two"] }],
        }),
      );
      assert.equal(changedTab.ok, true);
      assert.equal(await page.getByTestId("tab-value").textContent(), "two");
      assert.equal(await page.getByTestId("tab-changes").textContent(), "1");
      const refusedTab = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Denied tabs", action: "setValue", args: ["two"] }],
        }),
      );
      assert.equal(refusedTab.ok, false);
      assert.equal(await page.getByTestId("denied-tab-value").textContent(), "one");
      const tabGroup = page.getByRole("tablist", { name: "Agent tabs" });
      assert.equal(await tabGroup.getByRole("tab", { name: "Unavailable" }).isDisabled(), true);
      const selectedTab = tabGroup.getByRole("tab", { name: "Two" });
      const panelId = await selectedTab.getAttribute("aria-controls");
      assert(panelId);
      assert.equal(
        await page.locator(`[id="${panelId}"]`).getAttribute("aria-labelledby"),
        await selectedTab.getAttribute("id"),
      );
      await selectedTab.focus();
      await page.keyboard.press("ArrowRight");
      assert.equal(await page.getByTestId("tab-value").textContent(), "one");
      await page.keyboard.press("End");
      assert.equal(await page.getByTestId("tab-value").textContent(), "two");
      await page.keyboard.press("Home");
      assert.equal(await page.getByTestId("tab-value").textContent(), "one");
      assert.equal(await page.getByTestId("tab-changes").textContent(), "4");
      await tabGroup.getByRole("tab", { name: "One" }).click();
      assert.equal(await page.getByTestId("tab-changes").textContent(), "5");
      const firstPanelId = await tabGroup
        .getByRole("tab", { name: "One" })
        .getAttribute("aria-controls");
      const firstPanel = page.locator(`[id="${firstPanelId}"]`);
      await firstPanel.getByRole("textbox", { name: "Panel one" }).fill("Retained");
      await tabGroup.getByRole("tab", { name: "Two" }).click();
      await tabGroup.getByRole("tab", { name: "One" }).click();
      assert.equal(
        await firstPanel.getByRole("textbox", { name: "Panel one" }).inputValue(),
        "Retained",
      );
      const unavailable = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Agent tabs", action: "setValue", args: ["disabled"] }],
        }),
      );
      assert.equal(unavailable.ok, false);
      assert.equal(await page.getByTestId("tab-value").textContent(), "one");
      assert.equal(
        await page
          .getByRole("tablist", { name: "Fallback tabs" })
          .getByRole("tab", { name: "One" })
          .getAttribute("aria-selected"),
        "true",
      );
      assert.equal(
        await page
          .getByRole("tablist", { name: "Disabled tabs" })
          .getByRole("tab", { selected: true })
          .count(),
        0,
      );
      assert(snapshot.find((item) => item.label === "Agent radio")?.actions.includes("setValue"));
      assert(snapshot.find((item) => item.label === "Agent rating")?.actions.includes("setValue"));
      const changedRating = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Agent rating", action: "setValue", args: ["4"] }],
        }),
      );
      assert.equal(changedRating.ok, true);
      assert.equal(await page.getByTestId("rating-value").textContent(), "4");
      assert.equal(await page.getByTestId("rating-changes").textContent(), "1");
      const deniedRating = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Denied rating", action: "setValue", args: ["5"] }],
        }),
      );
      assert.equal(deniedRating.ok, false);
      assert.equal(await page.getByTestId("denied-rating-value").textContent(), "2");
      const invalidRating = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Agent rating", action: "setValue", args: ["6"] }],
        }),
      );
      assert(invalidRating.ok === false || invalidRating.steps?.[0]?.result === false);
      assert.equal(await page.getByTestId("rating-value").textContent(), "4");
      assert.equal(await page.getByTestId("rating-changes").textContent(), "1");
      const changedRadio = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Agent radio", action: "setValue", args: ["two"] }],
        }),
      );
      assert.equal(changedRadio.ok, true);
      assert.equal(await page.getByTestId("radio-value").textContent(), "two");
      assert.equal(await page.getByTestId("radio-changes").textContent(), "1");
      const refusedRadio = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Denied radio", action: "setValue", args: ["two"] }],
        }),
      );
      assert.equal(refusedRadio.ok, false);
      assert.equal(await page.getByTestId("denied-radio-value").textContent(), "one");
      const radioGroup = page.getByRole("radiogroup", { name: "Agent radio" });
      assert.equal(await radioGroup.getByRole("radio", { name: "Unavailable" }).isDisabled(), true);
      await radioGroup.getByRole("radio", { name: "Two" }).press("ArrowRight");
      assert.equal(await page.getByTestId("radio-value").textContent(), "one");
      assert.equal(await page.getByTestId("radio-changes").textContent(), "2");
      await radioGroup.getByText("Two", { exact: true }).click();
      assert.equal(await page.getByTestId("radio-value").textContent(), "two");
      assert.equal(await page.getByTestId("radio-changes").textContent(), "3");
      const disabledRadioGroup = page.getByRole("radiogroup", { name: "Disabled radio" });
      assert.equal(await disabledRadioGroup.getByRole("radio", { name: "Two" }).isDisabled(), true);
      assert(
        snapshot.find((item) => item.label === "Agent toggle")?.actions.includes("setPressed"),
      );
      const changedToggle = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Agent toggle", action: "setPressed", args: [true] }],
        }),
      );
      assert.equal(changedToggle.ok, true);
      assert.equal(await button("Agent toggle").getAttribute("aria-pressed"), "true");
      assert.equal(await page.getByTestId("toggle-changes").textContent(), "1");
      assert.equal(await button("Disabled toggle").isDisabled(), true);
      assert(snapshot.find((item) => item.label === "Agent filters")?.actions.includes("setValue"));
      const changedFilters = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Agent filters", action: "setValue", args: [["two"]] }],
        }),
      );
      assert.equal(changedFilters.ok, true);
      assert.equal(await page.getByTestId("filter-value").textContent(), "two");
      const unknownFilter = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Agent filters", action: "setValue", args: [["missing"]] }],
        }),
      );
      assert.equal(unknownFilter.ok, false);
      assert.equal(await page.getByTestId("filter-value").textContent(), "two");
      assert.equal(await page.getByTestId("filter-changes").textContent(), "1");
      const disabledFilter = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Agent filters", action: "setValue", args: [["disabled"]] }],
        }),
      );
      assert.equal(disabledFilter.ok, false);
      assert.equal(await page.getByTestId("filter-value").textContent(), "two");
      const refusedFilters = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Denied filters", action: "setValue", args: [["two"]] }],
        }),
      );
      assert.equal(refusedFilters.ok, false);
      assert.equal(await page.getByTestId("denied-filter-value").textContent(), "");
      const filterGroup = page.getByRole("toolbar", { name: "Agent filters" });
      assert.equal(
        await filterGroup.getByRole("button", { name: "Unavailable" }).isDisabled(),
        true,
      );
      await filterGroup.getByRole("button", { name: "Two" }).press("ArrowRight");
      assert.equal(
        await filterGroup
          .getByRole("button", { name: "One" })
          .evaluate((element) => document.activeElement === element),
        true,
      );
      await page.keyboard.press("Space");
      assert.equal(await page.getByTestId("filter-value").textContent(), "two,one");
      const singleGroup = page.getByRole("radiogroup", { name: "Single filter" });
      await singleGroup.getByRole("radio", { name: "One" }).click();
      assert.equal(await page.getByTestId("single-value").textContent(), "one");
      await singleGroup.getByRole("radio", { name: "One" }).click();
      assert.equal(await page.getByTestId("single-value").textContent(), "");
      const popoverTrigger = button("Agent popover");
      await popoverTrigger.focus();
      await page.keyboard.press("Enter");
      const popover = page.getByRole("region", { name: "Agent popover" });
      await popover.waitFor();
      assert.equal(await popoverTrigger.getAttribute("aria-expanded"), "true");
      await page.keyboard.press("Escape");
      await popover.waitFor({ state: "hidden" });
      assert.equal(
        await popoverTrigger.evaluate((element) => document.activeElement === element),
        true,
      );
      await popoverTrigger.click();
      await popover.waitFor();
      await popoverTrigger.click();
      await popover.waitFor({ state: "hidden" });
      await popoverTrigger.click();
      await popover.waitFor();
      const popoverSnapshot = await page.evaluate(() => window.yogurtFixtureAgent.snapshot());
      assert(
        popoverSnapshot.find(
          (item) => item.label === "Agent popover" && item.actions.includes("setOpen"),
        ),
      );
      const closedPopover = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Agent popover", action: "setOpen", args: [false] }],
        }),
      );
      assert.equal(closedPopover.ok, true);
      await popover.waitFor({ state: "hidden" });
      await button("Denied popover").click();
      const deniedPopover = page.getByRole("region", { name: "Denied popover" });
      await deniedPopover.waitFor();
      const refusedPopover = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Denied popover", action: "setOpen", args: [false] }],
        }),
      );
      assert.equal(refusedPopover.ok, false);
      assert.equal(await deniedPopover.isVisible(), true);
      await page.mouse.click(2, 2);
      await deniedPopover.waitFor({ state: "hidden" });
      const accordion = page.locator('.yg-accordion[aria-label="Agent accordion"]');
      const firstSection = accordion.getByRole("button", { name: "One" });
      const secondSection = accordion.getByRole("button", { name: "Two" });
      assert.equal(await accordion.getByRole("button", { name: "Unavailable" }).isDisabled(), true);
      assert(
        snapshot.find((item) => item.label === "Agent accordion")?.actions.includes("setValue"),
      );
      const changedAccordion = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Agent accordion", action: "setValue", args: [["one"]] }],
        }),
      );
      assert.equal(changedAccordion.ok, true);
      assert.equal(await firstSection.getAttribute("aria-expanded"), "true");
      const panelIdAccordion = await firstSection.getAttribute("aria-controls");
      assert(panelIdAccordion);
      assert.equal(
        await page.locator(`[id="${panelIdAccordion}"]`).getAttribute("aria-labelledby"),
        await firstSection.getAttribute("id"),
      );
      await accordion.getByRole("textbox", { name: "Section one" }).fill("Changed");
      await firstSection.press("ArrowDown");
      assert.equal(
        await secondSection.evaluate((element) => document.activeElement === element),
        true,
      );
      await page.keyboard.press("Enter");
      assert.equal(await secondSection.getAttribute("aria-expanded"), "true");
      assert.equal(await firstSection.getAttribute("aria-expanded"), "false");
      await page.locator(`[id="${panelIdAccordion}"] input`).waitFor({ state: "detached" });
      await firstSection.click();
      assert.equal(
        await accordion.getByRole("textbox", { name: "Section one" }).inputValue(),
        "Original",
      );
      const invalidAccordion = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Agent accordion", action: "setValue", args: [["disabled"]] }],
        }),
      );
      assert.equal(invalidAccordion.ok, false);
      assert.equal(await firstSection.getAttribute("aria-expanded"), "true");
      const refusedAccordion = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Denied accordion", action: "setValue", args: [["one"]] }],
        }),
      );
      assert.equal(refusedAccordion.ok, false);
      const multipleAccordion = page.locator('.yg-accordion[aria-label="Multiple accordion"]');
      await multipleAccordion.getByRole("button", { name: "One" }).click();
      await multipleAccordion.getByRole("button", { name: "Two" }).click();
      assert.equal(
        await multipleAccordion.getByRole("button", { name: "One" }).getAttribute("aria-expanded"),
        "true",
      );
      assert.equal(
        await multipleAccordion.getByRole("button", { name: "Two" }).getAttribute("aria-expanded"),
        "true",
      );
      const menuTrigger = button("Agent menu");
      await menuTrigger.focus();
      await page.keyboard.press("ArrowDown");
      const actionMenu = page.getByRole("menu", { name: "Agent menu" });
      await actionMenu.waitFor();
      const firstAction = actionMenu.getByRole("menuitem", { name: "Menu first" });
      const secondAction = actionMenu.getByRole("menuitem", { name: "Menu second" });
      const disabledAction = actionMenu.getByRole("menuitem", { name: "Menu unavailable" });
      assert.equal(
        await firstAction.evaluate((element) => document.activeElement === element),
        true,
      );
      await page.keyboard.press("ArrowUp");
      assert.equal(
        await disabledAction.evaluate((element) => document.activeElement === element),
        true,
      );
      assert.equal(await disabledAction.getAttribute("aria-disabled"), "true");
      await page.keyboard.press("Enter");
      assert.equal(await actionMenu.isVisible(), true);
      await page.keyboard.press("ArrowUp");
      assert.equal(
        await secondAction.evaluate((element) => document.activeElement === element),
        true,
      );
      await page.keyboard.press("Home");
      assert.equal(
        await firstAction.evaluate((element) => document.activeElement === element),
        true,
      );
      await page.keyboard.press("m");
      assert.equal(
        await secondAction.evaluate((element) => document.activeElement === element),
        true,
      );
      await disabledAction.evaluate((element) => element.click());
      assert.equal(await page.getByTestId("menu-calls").textContent(), "0");
      await page.keyboard.press("Escape");
      await actionMenu.waitFor({ state: "hidden" });
      assert.equal(
        await menuTrigger.evaluate((element) => document.activeElement === element),
        true,
      );
      await menuTrigger.click();
      await actionMenu.waitFor();
      const menuSnapshot = await page.evaluate(() => window.yogurtFixtureAgent.snapshot());
      assert(
        menuSnapshot.find(
          (item) => item.label === "Agent menu" && item.actions.includes("setOpen"),
        ),
      );
      assert(
        menuSnapshot.find((item) => item.label === "Menu second" && item.actions.includes("press")),
      );
      const chosenAction = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({ steps: [{ ref: "Menu second", action: "press" }] }),
      );
      assert.equal(chosenAction.ok, true);
      await actionMenu.waitFor({ state: "hidden" });
      assert.equal(await page.getByTestId("menu-selection").textContent(), "two");
      assert.equal(await page.getByTestId("menu-calls").textContent(), "1");
      await button("Denied menu").click();
      const deniedMenu = page.getByRole("menu", { name: "Denied menu" });
      await deniedMenu.waitFor();
      const refusedMenu = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Denied menu", action: "setOpen", args: [false] }],
        }),
      );
      assert.equal(refusedMenu.ok, false);
      assert.equal(await deniedMenu.isVisible(), true);
      const refusedAction = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({ steps: [{ ref: "Denied menu option", action: "press" }] }),
      );
      assert.equal(refusedAction.ok, false);
      assert.equal(await page.getByTestId("menu-calls").textContent(), "1");
      await page.mouse.click(2, 2);
      await deniedMenu.waitFor({ state: "hidden" });
      const tooltipTrigger = button("Tooltip trigger");
      await tooltipTrigger.focus();
      const tooltip = page.getByRole("tooltip", { name: "Agent hint" });
      await tooltip.waitFor();
      assert.equal(
        await tooltipTrigger.getAttribute("aria-describedby"),
        await tooltip.getAttribute("id"),
      );
      assert.equal(
        await tooltipTrigger.evaluate((element) => document.activeElement === element),
        true,
      );
      await page.keyboard.press("Escape");
      await tooltip.waitFor({ state: "hidden" });
      assert.equal(
        await tooltipTrigger.evaluate((element) => document.activeElement === element),
        true,
      );
      await page.mouse.move(2, 2);
      await tooltipTrigger.hover();
      await tooltip.waitFor();
      const tooltipSnapshot = await page.evaluate(() => window.yogurtFixtureAgent.snapshot());
      assert(
        tooltipSnapshot.find(
          (item) => item.label === "Agent hint" && item.actions.includes("setOpen"),
        ),
      );
      const closedTooltip = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Agent hint", action: "setOpen", args: [false] }],
        }),
      );
      assert.equal(closedTooltip.ok, true);
      await tooltip.waitFor({ state: "hidden" });
      await button("Denied tooltip trigger").focus();
      const deniedTooltip = page.getByRole("tooltip", { name: "Denied hint" });
      await deniedTooltip.waitFor();
      const refusedTooltip = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Denied hint", action: "setOpen", args: [false] }],
        }),
      );
      assert.equal(refusedTooltip.ok, false);
      assert.equal(await deniedTooltip.isVisible(), true);
      await tooltipTrigger.focus();
      await deniedTooltip.waitFor({ state: "hidden" });
      const codeInput = page.getByRole("textbox", { name: "Agent code" });
      await codeInput.focus();
      await codeInput.evaluate((input) => {
        const data = new DataTransfer();
        data.setData("text/plain", "72a9-16b4");
        const event = new ClipboardEvent("paste", {
          bubbles: true,
          cancelable: true,
          clipboardData: data,
        });
        if (input.dispatchEvent(event))
          document.execCommand("insertText", false, data.getData("text/plain"));
      });
      assert.equal(await codeInput.inputValue(), "729164");
      await codeInput.evaluate((input) => {
        input.setSelectionRange(2, 4);
      });
      await codeInput.press("Backspace");
      assert.equal(await codeInput.inputValue(), "7264");
      const codeSnapshot = await page.evaluate(() => window.yogurtFixtureAgent.snapshot());
      assert.equal(codeSnapshot.find((item) => item.label === "Agent code")?.value, "[redacted]");
      assert(
        !JSON.stringify(codeSnapshot).includes("7264"),
        "secret code must not appear in snapshots",
      );
      const changedCode = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Agent code", action: "setValue", args: ["830271"] }],
        }),
      );
      assert.equal(changedCode.ok, true);
      assert.equal(await codeInput.inputValue(), "830271");
      assert(
        !JSON.stringify(await page.evaluate(() => window.yogurtFixtureAgent.snapshot())).includes(
          "830271",
        ),
      );
      const refusedCode = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Denied code", action: "setValue", args: ["830271"] }],
        }),
      );
      assert.equal(refusedCode.ok, false);
      assert.equal(await page.getByRole("textbox", { name: "Denied code" }).inputValue(), "31");
      assert.equal(await page.getByRole("textbox", { name: "Disabled code" }).isDisabled(), true);
      const quantitySnapshot = await page.evaluate(() => window.yogurtFixtureAgent.snapshot());
      assert(
        quantitySnapshot
          .find((item) => item.label === "Increase Agent quantity")
          ?.actions.includes("press"),
      );
      for (const expected of ["3", "5", "7"]) {
        const increase = await page.evaluate(() =>
          window.yogurtFixtureAgent.act({
            steps: [{ ref: "Increase Agent quantity", action: "press" }],
          }),
        );
        assert.equal(increase.ok, true);
        assert.equal(await page.getByTestId("quantity-value").textContent(), expected);
      }
      const atLimit = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Increase Agent quantity", action: "press" }],
        }),
      );
      assert.equal(atLimit.ok, false);
      assert.equal(await page.getByTestId("quantity-calls").textContent(), "3");
      await button("Decrease Agent quantity").click();
      assert.equal(await page.getByTestId("quantity-value").textContent(), "5");
      assert.equal(await page.getByTestId("quantity-calls").textContent(), "4");
      assert.equal(await button("Increase Disabled quantity").isDisabled(), true);
      const progress = page.getByRole("progressbar", { name: "Agent progress" });
      assert.equal(await progress.count(), 1);
      assert.equal(await progress.getAttribute("value"), "2");
      assert.equal(await progress.getAttribute("max"), "4");
      assert.equal(await progress.getAttribute("aria-valuenow"), "2");
      const unknownProgress = page.getByRole("progressbar", { name: "Unknown progress" });
      assert.equal(await unknownProgress.getAttribute("value"), null);
      assert.equal(await unknownProgress.getAttribute("aria-valuenow"), null);
      const unknownTrack = unknownProgress.locator("xpath=following-sibling::*[1]/span");
      assert.equal(
        await unknownTrack.evaluate((element) => getComputedStyle(element).animationName),
        "yg-progress-sweep",
      );
      await page.emulateMedia({ reducedMotion: "reduce" });
      assert.equal(
        await unknownTrack.evaluate((element) => getComputedStyle(element).animationName),
        "none",
      );
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.emulateMedia({ forcedColors: "active" });
      assert.equal(
        await unknownProgress.evaluate((element) => getComputedStyle(element).position),
        "static",
      );
      assert.equal(
        await unknownTrack.evaluate((element) => getComputedStyle(element.parentElement).display),
        "none",
      );
      await page.emulateMedia({ forcedColors: "none" });
      assert.equal(
        await page.getByRole("progressbar", { name: "Completed progress" }).getAttribute("value"),
        "100",
      );
      assert.equal(
        await page
          .getByRole("progressbar", { name: "Default progress maximum" })
          .getAttribute("max"),
        "100",
      );
      const progressSnapshot = await page.evaluate(() => window.yogurtFixtureAgent.snapshot());
      assert(progressSnapshot.some((item) => item.label === "Agent progress"));
      const teamField = page.getByRole("textbox", { name: "Agent team" });
      const recordField = page.getByRole("textbox", { name: "Agent record" });
      assert.equal(await recordField.getAttribute("inputmode"), "numeric");
      const changedTeam = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Agent team", action: "setValue", args: ["XYZ"] }],
        }),
      );
      assert.equal(changedTeam.ok, true);
      assert.equal(await teamField.inputValue(), "XYZ");
      assert.equal(await recordField.inputValue(), "12");
      assert.equal(await page.getByTestId("split-last").textContent(), "team");
      assert.equal(await page.getByTestId("split-calls").textContent(), "1");
      const refusedRecord = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Agent record", action: "setValue", args: ["9999"] }],
        }),
      );
      assert.equal(refusedRecord.ok, false);
      assert.equal(await recordField.inputValue(), "12");
      const overlength = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Agent team", action: "setValue", args: ["TOOLONG"] }],
        }),
      );
      assert.equal(
        overlength.steps[0].result,
        false,
        "the control must refuse an overlength update",
      );
      assert.equal(
        await teamField.inputValue(),
        "XYZ",
        "a rejected update must preserve the prior value",
      );
      assert.equal(await page.getByTestId("split-calls").textContent(), "1");
      await teamField.fill("ABCDE");
      assert.equal(await teamField.inputValue(), "ABC");
      const pathField = page.getByRole("textbox", { name: "Agent path" });
      const limitedTitle = page.getByRole("textbox", { name: "Agent limited title" });
      const rejectedTitle = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Agent limited title", action: "setValue", args: ["toolong"] }],
        }),
      );
      assert.equal(rejectedTitle.steps[0].result, false);
      assert.equal(await limitedTitle.inputValue(), "one");
      assert.equal(await page.getByTestId("limited-title-changes").textContent(), "0");
      const changedLimitedTitle = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Agent limited title", action: "setValue", args: ["two"] }],
        }),
      );
      assert.equal(changedLimitedTitle.ok, true);
      assert.equal(await limitedTitle.inputValue(), "two");
      assert.equal(await page.getByTestId("limited-title-changes").textContent(), "1");
      const limitedNotes = page.getByRole("textbox", { name: "Agent limited notes" });
      const rejectedNotes = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Agent limited notes", action: "setValue", args: ["toolong"] }],
        }),
      );
      assert.equal(rejectedNotes.steps[0].result, false);
      assert.equal(await limitedNotes.inputValue(), "one");
      assert.equal(await page.getByTestId("limited-notes-changes").textContent(), "0");
      const changedLimitedNotes = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Agent limited notes", action: "setValue", args: ["two"] }],
        }),
      );
      assert.equal(changedLimitedNotes.ok, true);
      assert.equal(await limitedNotes.inputValue(), "two");
      assert.equal(await page.getByTestId("limited-notes-changes").textContent(), "1");
      const legacyTitle = page.getByRole("textbox", { name: "Legacy title" });
      await legacyTitle.focus();
      await legacyTitle.evaluate((element) =>
        element.setSelectionRange(element.value.length, element.value.length),
      );
      await legacyTitle.press("Backspace");
      assert.equal(await legacyTitle.inputValue(), "legac");
      assert.match(await pathField.getAttribute("aria-describedby"), /help/);
      const groupSnapshot = await page.evaluate(() => window.yogurtFixtureAgent.snapshot());
      assert(
        groupSnapshot.find((item) => item.label === "Agent path")?.actions.includes("setValue"),
      );
      assert.equal(
        groupSnapshot.find((item) => item.label === "Secret group")?.value,
        "[redacted]",
      );
      const changedPath = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Agent path", action: "setValue", args: ["xyz"] }],
        }),
      );
      assert.equal(changedPath.ok, true);
      assert.equal(await pathField.inputValue(), "xyz");
      assert.equal(await page.getByTestId("path-changes").textContent(), "1");
      const rejectedPath = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Agent path", action: "setValue", args: ["toolong"] }],
        }),
      );
      assert.equal(rejectedPath.steps[0].result, false);
      assert.equal(await pathField.inputValue(), "xyz");
      assert.equal(await page.getByTestId("path-changes").textContent(), "1");
      const deniedGroup = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Denied group", action: "setValue", args: ["other"] }],
        }),
      );
      assert.equal(deniedGroup.ok, false);
      assert.equal(
        await page.getByRole("textbox", { name: "Denied group" }).inputValue(),
        "private",
      );
      await button("Path action").click();
      assert.equal(await page.getByTestId("path-action").textContent(), "1");
      await page.getByRole("spinbutton", { name: "Numeric group" }).fill("19");
      assert.equal(
        await page.getByRole("spinbutton", { name: "Numeric group" }).inputValue(),
        "19",
      );
      const selectGroup = page.getByRole("textbox", { name: "Selection group" });
      await selectGroup.focus();
      await selectGroup.press("End");
      await selectGroup.press("Shift+ArrowLeft");
      await page.waitForFunction(
        () => Number(document.querySelector('[data-testid="selection-calls"]')?.textContent) > 0,
      );
      const selectedInput = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Selection group", action: "setValue", args: ["changed"] }],
        }),
      );
      assert.equal(selectedInput.ok, true);
      assert.equal(await selectGroup.inputValue(), "changed");
      const dialogTrigger = button("Open fixture dialog");
      await dialogTrigger.click();
      const dialog = page.getByRole("dialog", { name: "Fixture dialog" });
      await dialog.waitFor();
      assert.equal(await dialog.evaluate((element) => element.matches(":modal")), true);
      assert.equal((await dialog.getAttribute("aria-describedby")) !== null, true);
      await dialog.getByRole("textbox", { name: "Draft" }).fill("Retained draft");
      await page.keyboard.press("Escape");
      await dialog.waitFor({ state: "hidden" });
      assert.equal(await page.getByTestId("modal-changes").textContent(), "1");
      assert.equal(
        await dialogTrigger.evaluate((element) => document.activeElement === element),
        true,
      );
      await dialogTrigger.click();
      await dialog.waitFor();
      assert.equal(
        await dialog.getByRole("textbox", { name: "Draft" }).inputValue(),
        "Retained draft",
      );
      await dialog.getByRole("button", { name: "Open nested dialog" }).click();
      const nestedDialog = page.getByRole("dialog", { name: "Nested dialog" });
      await nestedDialog.waitFor();
      assert.equal(await nestedDialog.evaluate((element) => element.matches(":modal")), true);
      const refusedDialog = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Nested dialog", action: "setOpen", args: [false] }],
        }),
      );
      assert.equal(refusedDialog.ok, false);
      assert.equal(await nestedDialog.isVisible(), true);
      await page.keyboard.press("Escape");
      await nestedDialog.waitFor({ state: "hidden" });
      assert.equal(await page.getByTestId("nested-changes").textContent(), "1");
      assert.equal(await dialog.isVisible(), true);
      assert.equal(
        await dialog
          .getByRole("button", { name: "Open nested dialog" })
          .evaluate((element) => document.activeElement === element),
        true,
      );
      await dialog.getByRole("button", { name: "Done" }).focus();
      await page.keyboard.press("Tab");
      assert.equal(
        await dialog.evaluate((element) => element.contains(document.activeElement)),
        true,
      );
      const dialogSnapshot = await page.evaluate(() => window.yogurtFixtureAgent.snapshot());
      assert(
        dialogSnapshot.find((item) => item.label === "Fixture dialog")?.actions.includes("setOpen"),
      );
      const closedDialog = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({
          steps: [{ ref: "Fixture dialog", action: "setOpen", args: [false] }],
        }),
      );
      assert.equal(closedDialog.ok, true);
      await dialog.waitFor({ state: "hidden" });
      assert.equal(await page.getByTestId("modal-changes").textContent(), "2");
      await dialogTrigger.click();
      await dialog.waitFor();
      await page.mouse.click(2, 2);
      await dialog.waitFor({ state: "hidden" });
      assert.equal(await page.getByTestId("modal-changes").textContent(), "3");
      const form = page.getByRole("form", { name: "Fixture form" });
      assert.equal(
        await form.evaluate((element) => new FormData(element).get("group")),
        "original group",
      );
      assert.equal(await form.evaluate((element) => new FormData(element).get("code")), "12");
      assert.equal(
        await form
          .getByRole("textbox", { name: "Form code" })
          .evaluate((element) => element.validity.valid),
        true,
      );
      assert.equal(await form.evaluate((element) => new FormData(element).get("choice")), "two");
      assert.equal(
        await form.getByRole("group", { name: "Form rating" }).evaluate((element) => {
          const input = element.querySelector('input[type="radio"]:checked');
          return input ? new FormData(element.closest("form")).get(input.name) : null;
        }),
        "4",
      );
      await form.getByRole("button", { name: "Form toggle" }).click();
      assert.equal(await page.getByTestId("submits").textContent(), "0");
      assert.equal(
        await form.getByRole("button", { name: "Form toggle" }).getAttribute("aria-pressed"),
        "true",
      );
      assert.equal(await form.evaluate((element) => new FormData(element).get("notes")), "include");
      await form.getByRole("checkbox", { name: "Form checkbox" }).uncheck();
      assert.equal(await form.evaluate((element) => new FormData(element).get("notes")), null);
      await form.evaluate((element) => element.reset());
      await page.waitForFunction(
        () =>
          document.querySelector('[name="notes"]')?.checked === true &&
          [...document.querySelectorAll('[role="checkbox"]')].some(
            (node) =>
              node.getAttribute("aria-checked") === "true" &&
              node.labels?.[0]?.textContent === "Form checkbox",
          ),
      );
      assert.equal(
        await form.getByRole("checkbox", { name: "Form checkbox" }).getAttribute("aria-checked"),
        "true",
      );
      assert.equal(await form.evaluate((element) => new FormData(element).get("enabled")), "yes");
      await form.getByRole("switch", { name: "Form switch" }).press("Space");
      assert.equal(await form.evaluate((element) => new FormData(element).get("enabled")), null);
      await form.evaluate((element) => element.reset());
      await page.waitForFunction(
        () =>
          document.querySelector('[name="enabled"]')?.checked === true &&
          [...document.querySelectorAll('[role="switch"]')].some(
            (node) =>
              node.getAttribute("aria-checked") === "true" &&
              node.labels?.[0]?.textContent === "Form switch",
          ),
      );
      assert.equal(
        await form.evaluate((element) => new FormData(element).get("title")),
        "Original",
      );
      await form.getByRole("textbox", { name: "Form text" }).fill("Changed");
      assert.equal(await form.evaluate((element) => new FormData(element).get("title")), "Changed");
      await form.evaluate((element) => element.reset());
      await page.waitForFunction(
        () => document.querySelector('[name="title"]')?.value === "Original",
      );
      assert.equal(
        await form.evaluate((element) => new FormData(element).get("description")),
        "Original note",
      );
      await form.getByRole("textbox", { name: "Form notes" }).fill("Changed note");
      assert.equal(
        await form.evaluate((element) => new FormData(element).get("description")),
        "Changed note",
      );
      await form.evaluate((element) => element.reset());
      await page.waitForFunction(
        () => document.querySelector('[name="description"]')?.value === "Original note",
      );
      const denied = await page.evaluate(() =>
        window.yogurtFixtureAgent.act({ steps: [{ ref: "Denied action", action: "press" }] }),
      );
      assert.equal(denied.ok, false);
      assert.equal(await page.getByTestId("calls").textContent(), "1");
      await button("Focus action").click();
      assert.equal(
        await button("Agent action").evaluate((element) => document.activeElement === element),
        true,
      );
      await page.keyboard.press("Space");
      assert.equal(await page.getByTestId("calls").textContent(), "2");
      await button("Unavailable action").evaluate((element) => element.click());
      await button("Pending action").evaluate((element) => element.click());
      assert.equal(await button("Pending action").getAttribute("aria-busy"), "true");
      assert.equal(await button("Disabled action").isDisabled(), true);
      assert.equal(await page.getByTestId("calls").textContent(), "2");
      await button("Ordinary action").click();
      assert.equal(await page.getByTestId("calls").textContent(), "3");
      assert.equal(await page.getByTestId("submits").textContent(), "0");
      await button("Submit form").focus();
      await page.keyboard.press("Enter");
      assert.equal(await page.getByTestId("submits").textContent(), "1");
      assert.deepEqual(errors, []);
      console.log(`Installed controls and agent bridge passed: ${url}`);
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
