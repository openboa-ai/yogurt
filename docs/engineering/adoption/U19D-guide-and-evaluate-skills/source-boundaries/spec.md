# Separate guide source from SDK and maintainer tooling

Follow the accepted [repository transition](../repository-transition.md) on merged base `78000ef`. A contributor should be able to find the editable source and verification command for each major area from the repository README.

## Ownership

- The guide owns one browser entry, its routes, example data and the build tooling under `apps/guide/`. Legacy links resolve through the same application.
- The SDK owns public exports, Native copy paths, registry items, the installed catalog, and `bin/yogurt.mjs`. Keep those package paths and catalog IDs stable. The installed pattern lookup stays at its existing entry point.
- The agent plugin owns its workflows and pins the SDK through the adopting project. Evaluations and release evidence have separate entry points. Product examples and studies exercise these contracts from outside the renderer.
- Put entry READMEs at major source boundaries. Put detailed dependency and generated-file ownership in the [repository map](../../../../repository.md).

## Acceptance

- Follow the [guide commands](../../../../../apps/guide/README.md) and build the served site from a clean installation.
- Open direct routes over HTTP. Verify token inspection, playbook navigation, emoji search, component previews and the three task examples.
- Compare packed SDKs from the base and candidate. The root README may change. Existing runtime files, IDs, and plugin paths stay byte-identical. Run the installed guidance check on the candidate.

## Web implementation and maintainer tooling

Group Web source by responsibility under `packages/web/src/`. Foundation owns the layout and language primitives. Controls own individual interactions and data displays. Patterns own compositions for a product task. Identity owns the marks, avatars and motion data. The generated root and individual entries remain the public import layer. Resolve catalog module names against the source layout during the build. Keep the catalog's module IDs and SDK export map stable.

Group repository build tooling by its outputs. SDK tooling builds the public distribution, brand tooling exports shared artwork and CSS, and agent tooling generates identity and motion data. Keep existing documented commands at their entry points. Keep generated artifacts, renderer sources, guide examples and evaluation fixtures independently discoverable.

Keep examples in `apps/guide/src/examples/` and build tooling in `apps/guide/tooling/`. See the [guide runtime contract](../../../guidance/vite-guide/spec.md).

Regenerate Web JavaScript and declarations from the new source hierarchy. Remove stale declarations after a successful build and preserve public export names, types and installed paths. JavaScript chunks and internal declaration paths may be regenerated. Check the exports for all catalog components, compare generated registries and assets, and run the Web and installed-guidance checks. The earlier guide-only phase retains its byte-for-byte package check.

## Hosted guide

Serve the existing guide entry pages as a static site from the `openboa` Vercel team. The guide build copies its public pages, assets, runtime scripts and guide documents into `site/`. Vercel serves that directory using the repository's Other framework configuration. Link the `openboa-ai/yogurt` repository and assign `yogurt.openboa.ai` to the new Yogurt project. Use the team's normal authentication and domain checks.

Run the static build on the reviewed revision. Check navigation and assets at the generated root and verify the deployed homepage, component catalog and interactive routes on the intended hostname before recording live delivery.

## Source tree follow-up

Track this follow-up in [issue #1](https://github.com/openboa-ai/yogurt/issues/1).

- Keep the application under `apps/guide/src/`. Stage the site and its compatibility routes in `site/`.
- Preserve package identity, release pins, public subpaths, CLI and registry. Keep test fixtures out of the distribution.
- Move the agent evaluation runner, fixtures and graders under `checks/evals/`. Preserve its case IDs, model-call budget, replay behavior and permission model. Keep the release overview in `docs/releases/`.
- Check site navigation, interaction behavior, the packed SDK, installed guidance and evaluator unit tests. Preserve deployment and merge requirements.

## Design and package ownership follow-up

Track this follow-up in [issue #3](https://github.com/openboa-ai/yogurt/issues/3).

- Keep artwork, tokens, terms and shared styles under `design/`. The Web adapter owns generated JavaScript and declarations in `packages/web/dist/`. The composition recipes live in `packages/recipes/`, and the guide owns its page layouts and executable examples.
- Translate the new source paths to the existing hosted URLs during the static build. Preserve the published SDK package name, version, export names, component IDs, binary command, catalog, registry and Native install paths. Resolve relocated package internals through the exports map or their owning tool. Packages installed from Git pins and tarballs must work without a package lifecycle script.
- Verify the installed Web and Native entry points, recipe generation, catalog and plugin lookup, font loading and all hosted routes. Compare the prior and reorganized package inventories with their respective internal paths. Serve the same approved designs and data.

Web lookup resolves each installed declaration through the SDK export map. Accept generated named re-exports from nested renderer directories and keep resolving the target file within the locked SDK root. The installed plugin test exercises nested lookup, missing declarations and both target bindings.
