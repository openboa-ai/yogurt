const { chromium } = require("playwright-core");
const { pathToFileURL } = require("node:url");
const { join } = require("node:path");
const assert = require("node:assert/strict");
const { bundleFixture, mountFixture } = require("./lib/browser-harness.cjs");

const taskRows = bundleFixture(`
  import { createRoot } from "react-dom/client";
  import { useState } from "react";
  import { Yogurt, Button, TextField, InputGroup, SearchField, Select, Combobox } from "@openboa/yogurt";

  const options = [{ id: "a", label: "Kai" }];
  function Rows({ size }) {
    const [query, setQuery] = useState("Kai");
    return <section data-size={size}>
      {[
        <TextField label="Name" hiddenLabel size={size} defaultValue="지수" />,
        <SearchField label="Find" hiddenLabel size={size} value={query} onValueChange={setQuery} />,
        <InputGroup label="Account" leading="@" size={size} />,
        <Select label="Role" hiddenLabel controlSize={size} options={options} />,
        <Combobox label="Owner" hiddenLabel size={size} options={options} />
      ].map(field => <div data-row key={field.props.label}>
        {field}<Button size={size}>저장</Button>
      </div>)}
    </section>;
  }
  createRoot(document.getElementById("root")).render(
    <Yogurt><Rows size="regular"/><Rows size="compact"/></Yogurt>
  );
`);

async function checkTaskRows(page) {
  await mountFixture(page, taskRows, {
    tailCss:
      "[data-row]{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:end;gap:4px}",
  });
  for (const scale of [100, 200]) {
    await page.evaluate((percent) => {
      document.documentElement.style.fontSize = `${percent}%`;
    }, scale);
    for (const size of ["regular", "compact"]) {
      const section = page.locator(`section[data-size="${size}"]`);
      const rows = await section.locator("[data-row]").evaluateAll((nodes) =>
        nodes.map((row) => {
          const geometry = (node) => [
            node.getBoundingClientRect().top + node.clientTop,
            node.clientHeight,
            node.offsetHeight,
            getComputedStyle(node).backgroundClip,
            getComputedStyle(node).borderTopLeftRadius,
          ];
          const field = row.querySelector(".yg-input, .yg-select-trigger, .yg-standalone");
          return {
            field: geometry(field),
            button: geometry(row.lastElementChild),
            editor: field.querySelector("input")?.offsetHeight,
          };
        }),
      );
      assert.equal(rows.length, 5);
      for (const { field, button, editor } of rows) {
        assert.deepEqual(field, button, `${size} at ${scale}%`);
        if (editor) assert.equal(editor, button[2]);
      }
      const clear = section.getByRole("button", { name: "Clear find" });
      if (scale === 100) {
        await clear.click();
        assert.equal(await section.getByRole("searchbox").inputValue(), "");
      }
    }
  }
}

(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    for (const [width, hasTouch] of [
      [320, false],
      [1440, false],
      [320, true],
      [1440, true],
    ]) {
      const page = await b.newPage({
        viewport: { width, height: 950 },
        hasTouch,
        colorScheme: width === 320 ? "dark" : "light",
      });
      await page.goto(
        `${pathToFileURL(join(process.cwd(), "apps/guide/generated/components.html")).href}#button`,
      );
      const section = page.locator(".variation .specimen");
      await section.waitFor();
      const sizes = { Regular: 44, Compact: 32 };
      assert.equal(
        await section.getByRole("group", { name: "Button sizes" }).getByRole("button").count(),
        2,
      );
      for (const [label, height] of Object.entries(sizes)) {
        const button = section.getByRole("button", { name: label, exact: true });
        await button.waitFor();
        await button.scrollIntoViewIfNeeded();
        const [target, face, clip, top, bottom] = await button.evaluate((node) => {
          const rect = node.getBoundingClientRect();
          const hits = (y) => node.contains(document.elementFromPoint(rect.x + rect.width / 2, y));
          return [
            rect.height,
            node.clientHeight,
            getComputedStyle(node).backgroundClip,
            hits(rect.top + 1),
            hits(rect.bottom - 1),
          ];
        });
        const faceHeight = label === "Regular" ? 28 : 20;
        assert.equal(target, height, label);
        assert.equal(face, faceHeight, label);
        assert.equal(clip, "padding-box");
        assert(top && bottom, `${label} must accept a press above and below its face`);
        await button.click();
        await section
          .getByRole("status")
          .filter({ hasText: `${label} action selected.` })
          .waitFor();
      }
      const pill = section.getByRole("button", { name: "Keep draft" });
      assert(
        (await pill.evaluate((node) => parseInt(getComputedStyle(node).borderRadius, 10))) > 50,
      );
      await page.goto(
        pathToFileURL(join(process.cwd(), "apps/guide/generated/components.html")).href +
          "#icon-button",
      );
      const iconSpecimen = page.locator(".variation .specimen");
      for (const [name, height, glyphWidth] of [
        ["Add a view (compact)", 32, 14],
        ["Add a view (regular)", 44, 16],
      ]) {
        const button = iconSpecimen.getByRole("button", { name, exact: true });
        const geometry = await button.evaluate((node) => {
          const button = node.getBoundingClientRect();
          const icon = node.querySelector("svg").getBoundingClientRect();
          return [
            button.width,
            button.height,
            icon.width,
            Math.abs(button.x + button.width / 2 - icon.x - icon.width / 2),
            Math.abs(button.y + button.height / 2 - icon.y - icon.height / 2),
          ];
        });
        const target = height;
        assert.deepEqual(geometry, [target, target, glyphWidth, 0, 0], name);
        const side = height === 44 ? 28 : 20;
        assert.deepEqual(
          await button.evaluate((node) => [node.clientHeight, node.clientWidth]),
          [side, side],
          name,
        );
      }
      await iconSpecimen.getByRole("button", { name: "Add a view (compact)" }).press("Enter");
      await iconSpecimen.getByRole("status").filter({ hasText: "2 views" }).waitFor();
      await checkTaskRows(page);
      await page.close();
    }
    console.log(
      "Action and field alignment, text scaling and interaction verified across pointers at 320 and 1440 px.",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
