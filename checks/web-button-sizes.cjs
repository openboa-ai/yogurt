const { chromium } = require("playwright-core");
const { pathToFileURL } = require("node:url");
const { join } = require("node:path");
const assert = require("node:assert/strict");
const { bundleFixture, mountFixture } = require("./lib/browser-harness.cjs");

const taskRows = bundleFixture(`
  import { createRoot } from "react-dom/client";
  import { useState } from "react";
  import { Yogurt, Button, Stack, TextField, InputGroup, SearchField, Select, Combobox } from "@openboa/yogurt";

  const options = [{ id: "a", label: "Kai" }];
  function Rows() {
    const [query, setQuery] = useState("Kai");
    return <section data-fields>
      {[
        <TextField label="Name" hiddenLabel defaultValue="지수" />,
        <SearchField label="Find" hiddenLabel value={query} onValueChange={setQuery} />,
        <InputGroup label="Account" leading="@" />,
        <Select label="Role" hiddenLabel options={options} />,
        <Combobox label="Owner" hiddenLabel options={options} />
      ].map(field => <div data-row key={field.props.label}>
        {field}<Button>저장</Button>
      </div>)}
    </section>;
  }
  createRoot(document.getElementById("root")).render(
    <Yogurt><Stack className="pair"><Button>Save</Button><Button>Cancel</Button></Stack><Rows/></Yogurt>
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
    const gap = await page.locator(".pair").evaluate((stack) => {
      const [a, b] = stack.querySelectorAll("button");
      const first = a.getBoundingClientRect();
      const next = b.getBoundingClientRect();
      const x = first.left + first.width / 2;
      return [
        next.top - first.bottom,
        first.height - a.clientHeight,
        next.height - b.clientHeight,
        document.elementFromPoint(x, (first.bottom + next.top) / 2)?.closest("button") == null,
      ];
    });
    assert.deepEqual(
      gap,
      [6, 0, 0, true],
      "parent gap stays visible and cannot activate either action",
    );
    {
      const section = page.locator("section[data-fields]");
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
        assert.deepEqual(field, button, `controls at ${scale}%`);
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
      const group = section.getByRole("group", { name: "Button emphasis" });
      assert.equal(await group.getByRole("button").count(), 3);
      for (const [label, feedback] of [
        ["Keep as draft", "Draft kept."],
        ["Discard", "Changes discarded."],
      ]) {
        const height = 28;
        const button = group.getByRole("button", { name: label, exact: true });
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
        const faceHeight = 28;
        assert.equal(target, height, label);
        assert.equal(face, faceHeight, label);
        assert.equal(clip, "border-box");
        assert(top && bottom, `${label} must be operable at both visible edges`);
        await button.click();
        await section.getByRole("status").filter({ hasText: feedback }).waitFor();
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
      {
        const name = "Add a view";
        const height = 28;
        const glyphWidth = 16;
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
        const side = 28;
        assert.deepEqual(
          await button.evaluate((node) => [node.clientHeight, node.clientWidth]),
          [side, side],
          name,
        );
      }
      await iconSpecimen.getByRole("button", { name: "Add a view" }).press("Enter");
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
