# Yogurt plugin

Choose an immutable Git revision of this repository for the Codex marketplace. Install the Yogurt plugin from that revision. The repository's marketplace lives under `.agents/plugins`. Retain that revision and the SDK pin as a working pair before upgrading. The [compatibility list](compatibility.json) records the SDK versions and pattern catalog formats exercised with this plugin.

```sh
codex plugin marketplace add openboa-ai/yogurt --ref "<reviewed-plugin-commit>"
codex plugin add yogurt@openboa-yogurt
```

Use a commit that contains the marketplace and plugin. For a local candidate, point the marketplace at the candidate checkout.

Give the skill the root of the consuming project with its locked npm install and `yogurt.config.json`. The resolver checks both npm locks and Node’s actual import resolution. Use `web` for the React SDK in a browser or desktop WebView. Verify the packaged WebView separately.

Use `yogurt-ui` for a design decision, `yogurt-build` for implementation, `yogurt-review` for observed results and `yogurt-feedback` for triage or filing. Codex displays them under the `yogurt:` plugin namespace. Each entry resolves the project's own kit. Keep separately pinned consumers in separate project roots.

For an installed-resource diagnostic, run `node <plugin-root>/bin/resolve-sdk.mjs <project-root> web --inspect`. It reports the validated version and revision, available guidance paths, missing paths and compatibility status. Runtime behavior needs evidence from the rendered application.

Give `yogurt-build` a request in the user's terms, such as “Find a record and return from its detail with the same search.” The skill resolves the pin and opens its design entry, where the task map leads to the appropriate pattern or recipe. Once you know the IDs, look them up together from the consumer root.

```sh
node "<plugin-root>/bin/resolve-sdk.mjs" . web --lookup pattern.review-decision pattern.track-request
```

The result includes the pinned version, state checks, public imports and exact declaration files. Small declaration modules are included once. A null declaration body points to a file you can read when you need its props.

For autonomous work, start with the installed `DESIGN.md` and `docs/workspace-patterns.md`. Open on the work and let people edit the affected object. Selecting an agent reveals their contributions. Exclude chat, message composers and thread destinations, even from secondary panes. Resolve `execution-timeline` for attributed `WorkEvent` rows. Add `agent-mesh` when relationships explain the work. Find editable blocks such as `work-direction`, `agent-workspace` and `project-workspace` with `yogurt list`.

Run the resolver with `--agent-guide` in place of `--lookup` to print the pinned instruction index. Add that section to the project's own `AGENTS.md` to make rules, patterns and common bindings available during ordinary UI work. Run it again after changing the SDK pin. The command prints the section for review and does not edit repository files.

The instruction index includes autonomous work guidance when the installed catalog offers the `work-direction` block. It resolves component imports against the same project. Use the handoff procedure in `docs/using-yogurt.md` when present. With an earlier pin, follow the installed task map, check the public imports and test the existing host edits after upgrading. A version label alone cannot distinguish two SDK commits.

## Issue routing

The product may set the `product` and `sdk` keys under `issueRouting` in `yogurt.config.json`. Each value is an `owner/repository` on GitHub.com. An unbound workflow provides a draft.

To delegate filing, the operator of the reporting host creates `~/.config/openboa/yogurt/issue-delegations.json` in a directory private to their OS account. The file is private to the same account. Set up one authoritative reporting host per route. Each entry in the `delegations` array supplies the absolute canonical `project` root, `repository` name, numeric `repositoryId`, GitHub `actor` login and `operation` equal to `create_issue`. Keep this policy and its ledger outside consumer checkouts. Use an account whose credentials and host policy are protected by the host. The broker uses the authenticated GitHub CLI and verifies the actor and repository before writing.

The project config selects a route. The host policy grants authority. Use the same host ledger for workers that can create issues for that route. A lost result remains pending until the original issue can be reconciled. The reporting return value provides the draft, a confirmed issue link, or the pending status. [Issue inputs](skills/yogurt-feedback/references/issue-report.md)
