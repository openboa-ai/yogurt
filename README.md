<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="design/assets/projects/yogurt.svg">
  <img src="design/assets/projects/yogurt-sweep.svg" width="112" height="112" alt="Yogurt cup">
</picture>

# yogurt

ships with live cultures

Yogurt is the design system people and AI agents use to build OpenBoa interfaces. It brings React components, design tokens, artwork and interaction rules together for browsers and desktop WebViews.

The cup above is a [project mark](https://github.com/openboa-ai/yogurt/blob/main/design/assets/README.md). [Explore the design system](https://yogurt.openboa.ai/) or [install the SDK](#install-the-sdk).

## Getting started

- **Design a screen** with the [consumer guide](DESIGN.md), [component gallery](https://yogurt.openboa.ai/components) and [product playbook](https://yogurt.openboa.ai/playbook).
- **Find where a shared fix belongs** in the [design system rules and source map](docs/design-system-rules.md#why-yogurt-exists).
- **Build a product** with the [SDK and Codex skills](#use-yogurt-in-your-app).
- **Make something on brand** with the [identity guide](https://yogurt.openboa.ai/), [design tokens](https://yogurt.openboa.ai/system) and [artwork and emoji](https://github.com/openboa-ai/yogurt/blob/main/design/assets/README.md).

## Use Yogurt in your app

Pin the SDK and its matching Codex plugin in your app’s README. Include the source, versions and setup commands for each supported target. [Copy a README example](docs/using-yogurt.md#document-yogurt-in-your-project-readme)

### Install the SDK

For Vite and Next.js, install a tagged GitHub Release tarball (no registry auth token required for `npm` or `pnpm`) and keep the dependency lock in the app repository. [Install and verify](docs/using-yogurt.md#install-the-sdk)

```sh
npm install "https://github.com/openboa-ai/yogurt/releases/download/v<version>/openboa-yogurt-<version>.tgz"
npx --no-install yogurt list
```

### Install the Codex skills

Use the marketplace commit reviewed with the app's SDK pin. The plugin installs the Yogurt skills for design, implementation, review and feedback. [Plugin setup](docs/using-yogurt.md#set-up-an-agent)

```sh
codex plugin marketplace add openboa-ai/yogurt --ref "<reviewed-plugin-commit>"
codex plugin add yogurt@openboa-yogurt
```

Ask `yogurt-build-react-apps-and-ui` to implement a screen by describing the task and target. Follow the [first-screen guide](docs/using-yogurt.md#first-screen) to configure and verify the app.

## Repository structure

| Area | Responsibility |
| --- | --- |
| [Design sources](https://github.com/openboa-ai/yogurt/blob/main/design/README.md) | Artwork, fonts, tokens and product language |
| [Catalog](https://github.com/openboa-ai/yogurt/blob/main/catalog/README.md) | Shared component and pattern IDs, contracts and target bindings |
| [Packages](https://github.com/openboa-ai/yogurt/blob/main/packages/README.md) | React and editable composition recipes |
| [Web guide](https://github.com/openboa-ai/yogurt/blob/main/apps/guide/README.md) | Component previews, patterns and interactive workflows |
| [Plugins](https://github.com/openboa-ai/yogurt/blob/main/plugins/README.md) | Installable agent workflows |
| [Examples](https://github.com/openboa-ai/yogurt/tree/main/apps/guide/src/examples) | Complete screens and integration cases |
| [Checks](https://github.com/openboa-ai/yogurt/blob/main/checks/README.md) | Runtime verification and [agent evaluations](https://github.com/openboa-ai/yogurt/blob/main/checks/evals/README.md) |
| [Maintainer scripts](https://github.com/openboa-ai/yogurt/blob/main/scripts/README.md) | Build, export and installed lookup entry points |

The [repository map](https://github.com/openboa-ai/yogurt/blob/main/docs/repository.md#keep-one-owner-for-each-source) explains where to make a change and what each source generates. The [design records](https://github.com/openboa-ai/yogurt/blob/main/docs/README.md) connect intents, decisions and verification.

## Development

Run these commands from the repository root.

```sh
npm ci
npm run build
npm run guide:dev
```

The guide uses React and Vite. To build and preview the hosted site locally:

```sh
npm run guide:build
npm run guide:preview
npm run check:ui
```

Use the [verification guide](https://github.com/openboa-ai/yogurt/blob/main/checks/README.md) to test an installed SDK in an independent project. For local development and production previews, follow the [guide commands](https://github.com/openboa-ai/yogurt/blob/main/apps/guide/README.md).

## Contributing

Start with [TASTE.md](https://github.com/openboa-ai/yogurt/blob/main/TASTE.md), [WHITEPAPER.md](https://github.com/openboa-ai/yogurt/blob/main/WHITEPAPER.md), and [PRINCIPLES.md](https://github.com/openboa-ai/yogurt/blob/main/PRINCIPLES.md) for OpenBoa's governing stack. Follow [CONTRIBUTING.md](https://github.com/openboa-ai/yogurt/blob/main/CONTRIBUTING.md) for the change and PR process, [AGENTS.md](https://github.com/openboa-ai/yogurt/blob/main/AGENTS.md) for repository and TypeScript contract instructions, and [SECURITY.md](https://github.com/openboa-ai/yogurt/blob/main/SECURITY.md) for security reporting.
