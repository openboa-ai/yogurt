# Publish a working example in the guide

Start with one result the reader can observe. A file picker can show an accepted file, explain why a second file failed and keep the first selection.

1. **Choose the owner.** For a single component, use its existing [catalog ID](../../catalog/components.json). For a combination of controls, start from a [pattern](../../catalog/blocks.json). For a task with several steps, use [the workflow examples](../../apps/guide/src/examples/workflows/workflows.tsx).
2. **Use the installed API.** Import the control and its types from `@openboa/yogurt` or a public subpath. If every consumer needs new behavior, implement it in the SDK first. Keep example data, simulated failures and reset state in the guide.
3. **Make it discoverable.** For a component preview, register one owner in [component previews](../../apps/guide/src/components/component-previews.ts) and provide the matching [renderer](../../apps/guide/src/components/previews/motion-previews.tsx). Open `/components/file-drop?preview=file-drop` as a working example. Link a multistep example from [Examples](../../apps/guide/src/examples/examples.tsx) and declare its path in [the guide routes](../../apps/guide/guide-routes.mjs).
4. **Exercise the result.** Run `npm run guide:build`. Test the real route with [the browser helpers](../../checks/lib/guide.cjs). Check the keyboard path, cancellation or retry, a narrow viewport and reduced motion. A simulated example must never imply that an external write happened.
5. **Retire duplicates.** Remove any previous renderer and its styles. Preserve useful incoming links. Run `npm run verify:all` to catch unreachable files, missing links and behavior regressions.

If a case has no teaching value and only exists to force a browser condition, keep the smallest reproducible input with its test. Remove cases that neither teach a supported task nor protect a regression.
