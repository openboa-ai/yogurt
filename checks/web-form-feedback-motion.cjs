const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { buildSync } = require("esbuild");
const { pathToFileURL } = require("node:url");
const { join } = require("node:path");

const fixture = buildSync({
  stdin: {
    resolveDir: process.cwd(),
    sourcefile: "form-feedback-motion.jsx",
    loader: "jsx",
    contents: `
    import React, { useState } from 'react';
    import { createRoot } from 'react-dom/client';
    import { SearchField } from './packages/web/dist/entries/search-field.js';
    import { TextField } from './packages/web/dist/entries/text-field.js';
    import { Checkbox } from './packages/web/dist/entries/checkbox.js';
    import { RadioGroup } from './packages/web/dist/entries/radio-group.js';
    function App() {
      const [query,setQuery] = useState('');
      const [error,setError] = useState(false);
      const [checked,setChecked] = useState(false);
      const [radio,setRadio] = useState('a');
      return <div style={{width:'min(280px,100%)'}}>
        <SearchField label="Search records" value={query} onValueChange={setQuery} />
        <TextField label="Title" error={error ? 'A title is required.' : undefined} />
        <button type="button" onClick={() => setError(!error)}>Toggle error</button>
        <Checkbox label="Include records" checked={checked} onCheckedChange={setChecked} />
        <button type="button" onClick={() => setChecked(checked ? false : 'indeterminate')}>Toggle mixed</button>
        <RadioGroup label="Order" value={radio} onValueChange={setRadio} options={[{id:'a',label:'First'},{id:'b',label:'Second'}]} />
      </div>;
    }
    const node=document.createElement('div'); node.id='form-feedback-fixture';
    document.querySelector('.specimen[data-component="search-field"] .specimen-inner').append(node);
    createRoot(node, { identifierPrefix: 'ffm-' }).render(<App />);
  `,
  },
  bundle: true,
  write: false,
  platform: "browser",
  format: "iife",
  loader: { ".css": "empty", ".module.css": "empty" },
}).outputFiles[0].text;

async function checkChoiceSweep(control, state, reducedMotion) {
  const probe = await control.evaluate((el) => {
    const mask = () => getComputedStyle(el, "::after");
    const fill = el
      .getAnimations({ subtree: true })
      .find((a) => a.transitionProperty?.includes("mask-position"));
    const samples = [];
    if (fill) {
      fill.pause();
      for (const fraction of [0, 0.25, 1]) {
        fill.currentTime = fill.effect.getTiming().duration * fraction;
        samples.push(mask().maskPosition.replace(/\s+0(?:px|%)?$/, ""));
      }
      fill.finish();
    }
    return {
      state: el.getAttribute("aria-checked"),
      image: mask().maskImage,
      size: mask().maskSize,
      samples,
    };
  });
  assert.equal(probe.state, state);
  if (reducedMotion === "reduce") {
    assert.equal(probe.image, "none");
    assert.deepEqual(probe.samples, []);
    return;
  }
  assert.match(decodeURIComponent(probe.image), /viewBox=['"]0 0 40 4['"]/);
  assert.equal(probe.size, "auto 8px");
  if (state === "false") probe.samples.reverse();
  const [off, moving, on] = probe.samples;
  assert.match(off, /^(?:-48px|calc\(0% - 48px\))$/);
  assert.match(on, /^calc\(100% \+ 48px\)$/);
  const progress = Number.parseFloat(moving.match(/[\d.]+%/)?.[0]);
  assert(progress > 0 && progress < 100, moving);
}

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    for (const width of [320, 1440])
      for (const reducedMotion of ["no-preference", "reduce"]) {
        const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion });
        await page.goto(
          pathToFileURL(join(process.cwd(), "apps/guide/generated/components.html")).href +
            "#search-field",
        );
        await page.locator('.specimen[data-component="search-field"]').waitFor();
        await page.addScriptTag({ content: fixture });
        const host = page.locator("#form-feedback-fixture");
        const search = host.getByRole("searchbox", { name: "Search records", exact: true });
        await search.fill("notes");
        const clear = host.getByRole("button", { name: "Clear search records", exact: true });
        await clear.waitFor();
        assert.equal(await clear.isVisible(), true);
        await clear.click();
        assert.equal(await search.inputValue(), "");

        await host.getByRole("button", { name: "Toggle error", exact: true }).click();
        const error = host.getByText("A title is required.", { exact: true });
        await error.waitFor();
        const title = host.getByRole("textbox", { name: "Title", exact: true });
        assert.equal(await title.getAttribute("aria-invalid"), "true");
        assert(
          (await title.getAttribute("aria-describedby")).includes(await error.getAttribute("id")),
        );
        assert.equal(await error.isVisible(), true);

        await host.getByRole("button", { name: "Toggle mixed", exact: true }).click();
        const checkbox = host.getByRole("checkbox", { name: "Include records", exact: true });
        await checkChoiceSweep(checkbox, "mixed", reducedMotion);
        const mixed = host.locator(".yg-checkbox-mixed");
        assert.equal(await mixed.evaluate((node) => getComputedStyle(node).opacity), "1");
        await host.getByRole("button", { name: "Toggle mixed", exact: true }).click();
        await checkChoiceSweep(checkbox, "false", reducedMotion);
        await checkbox.press("Space");
        await checkChoiceSweep(checkbox, "true", reducedMotion);
        await checkbox.press("Space");
        await checkChoiceSweep(checkbox, "false", reducedMotion);

        const first = host.getByRole("radio", { name: "First", exact: true });
        const second = host.getByRole("radio", { name: "Second", exact: true });
        await second.click();
        await Promise.all([
          checkChoiceSweep(second, "true", reducedMotion),
          checkChoiceSweep(first, "false", reducedMotion),
        ]);
        const dot = second.locator(":scope > span");
        await dot.waitFor();
        assert.equal(await dot.isVisible(), true);
        await page.close();
      }
    console.log("Radio, indeterminate checkbox, search clear and error feedback verified.");
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
