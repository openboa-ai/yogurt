# Web adapter

Each component has a typed `@openboa/yogurt/<id>` entry. Load `@openboa/yogurt/styles.css` once and wrap the application in `Yogurt`. The local shadcn items and Yogurt CLI install editable entries. [Installation](../../docs/using-yogurt.md) · [Catalog](https://yogurt.openboa.ai/components)

## Composing a screen

Keep page placement in the host and use the typed component API for presentation. For example, a linked summary can use one surface for spacing, a heading with the correct document level and a progress indicator that inherits the appearance.

```tsx
import { Heading, Link, Progress, Surface } from "@openboa/yogurt";

export function ReviewSummary() {
  return (
    <Surface gap={12}>
      <Link href="/reviews" presentation="block">
        <Heading level={2} variant="card">Review queue</Heading>
      </Link>
      <Progress label="Verified" value={3} max={4} presentation="dots" segments={4} />
    </Surface>
  );
}
```

Use `Navbar placement="page"` for a section bar at the page edge. Put a `Link presentation="skip"` before it for keyboard navigation. Use `Text as="kbd"` for shortcuts.

Use `SearchField hiddenLabel` or `RadioGroup hiddenLabel` when the page already supplies a visible label. Always pass an accessible `label`. Use `FleetStrip placement="toolbar"` for a trigger beside other actions. A pulse `AgentMesh` accepts `paused` to stop link animation without clearing selection.

## Source layout

| Path | Owns |
| --- | --- |
| `src/foundation/` | The Yogurt root, layout and type primitives, and generated English vocabulary |
| `src/controls/` | Individual actions, forms, navigation, overlays, feedback and data displays |
| `src/patterns/` | Task-level compositions such as workspace, review, collection and work inspection |
| `src/identity/` | Project marks, agent avatars, motion playback and generated artwork data |
| `src/entries/` and `src/index.ts` | Generated source entry points derived from the component catalog |
| `dist/` | Generated imports and TypeScript declarations packaged by the root SDK manifest |

Run `npm run build` from the repository root after changing a source module. It regenerates the SDK entries, declarations and editable registry.
