# Workspace patterns

Open [autonomous work](../DESIGN.md#autonomous-work) on the outcome or the object being changed. A returning person should see what changed, who did it and what remains uncertain. Selecting an agent opens their work. Selecting an event opens its evidence without losing the reader’s place. Exclude chat screens, thread navigation and message inputs from all panes.

## Compose the work surface

| Need | Start with | Check in the product |
| --- | --- | --- |
| Understand one agent’s work | Show their name, stable avatar and latest result. Use [AgentWorkspace](../registry/agent-workspace.json) when switching between agents matters. | Switch away and return. Selection, evidence and unsaved edits belong to the same agent and object. |
| Follow work in parallel | Use [AgentMesh](../registry/agent-mesh.json) with `variant="pulse"` when relationships explain the work. Give each participant a stable ID. Set `active` only on edges reporting an actual transfer. | Inspect one, three and a hundred participants at the same width. Larger teams use smaller artwork with distinct hit targets. Check that the visible pulse travels from sender to receiver through the middle of the link. With reduced motion, read direction and state without movement. Show two simultaneous transfers, then end one. Keep both identities legible and the other transfer intact. Independent activity needs no edge. |
| Inspect a change | Put [WorkEvent](../registry/execution-timeline.json) rows in one full-width log below the work and its evidence. Use `variant="log"` with the actor, observed time and change. Use a trace `reference` if a timestamp is unavailable. Open the corresponding source or result by event ID. | Read the same account with motion reduced. If data becomes stale, disclose its age and recovery path. Never infer inactivity from a missing update. |
| Change direction | Use [WorkDirection](../registry/work-direction.json) to edit the artifact in place. Show the user's edit separately from inferred changes and explain which items stayed unchanged. | Keep an exception to one proposed change through the next edit. Show a draft until the host confirms the revision. |
| Intervene once | Use [DecisionReview](../registry/decision-review.json) for a specific action requiring human judgment. Show scope, consequence and the reviewed revision. | Leave without confirming. Only the dependent action should wait. On return, match the [receipt](../registry/receipt.json) to the record and revision before showing success. |

## Choose an editable block

| Task | Block and host responsibilities |
| --- | --- |
| Open the work before choosing an agent | Pass `overview` to `AgentWorkspace` with no `currentId`. Use `onSelectAgent` to select an ID, `renderWork(agent)` for detail and `onShowOverview` to clear the selection. Keep the agent picker on demand while work is visible. Add `renderRuntime` only for available inspection or control. |
| Keep work in project scope | Pass `renderWork(project)` to [ProjectWorkspace](../registry/project-workspace.json). Keep selected sources and instructions with their project. |
| Edit one object | Give `WorkDirection` an `observed` value and a `draft`, each with `objectId`, `revision` and `value`. Explain the impact through `scope` and `unchanged`. A stale draft blocks submission. Recheck the object and revision in `onSave` before committing. |
| Navigate or configure | Choose a [sidebar](sidebar.md) by what the user switches between. Keep identity in [AgentProfile](../registry/agent-profile.json), preferences in [ProjectSettings](../registry/project-settings.json) and membership in [ProjectAccess](../registry/project-access.json). |
| Find evidence or handle an exception | Open [ArtifactLibrary](../registry/artifact-library.json) for outputs. Link [OperationsLibrary](../registry/operations-library.json) to [RunInspector](../registry/run-inspector.json) for one execution. Reserve [AttentionInbox](../registry/attention-inbox.json) for items requiring attention. |

## Host responsibilities

The host supplies observed state, identity, ordering, access, effect callbacks and receipts. Reuse the same IDs across the overview, log and detail. The host decides what an edit implies and what it can change. Keep company and project marks distinct from an individual's portrait. Use [HonestRealityTray](../registry/honest-reality-tray.json) when lost observations prevent inspection. Label simulated work in examples and keep it out of production data.

[Install the patterns](using-yogurt.md#editable-blocks) · [Target evidence](engineering/controls/component-library/verification.md)
