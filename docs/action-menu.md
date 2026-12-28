# Action menu

Use a menu for related secondary commands on the current item. A select fits a persistent choice such as a filter. Give a primary or consequential action its own visible entry. The playbook uses a menu to navigate to the selected pattern’s component choices and review checks. [Try the menu](https://yogurt.openboa.ai/playbook#usage)

## Use the React control

Import `ActionMenu` from `@openboa/yogurt/action-menu` (or `@openboa/yogurt`) with `@openboa/yogurt/styles.css`. Provide a named trigger and declarative `items`; the caller owns any resulting action.

```tsx
import { ActionMenu } from "@openboa/yogurt/action-menu";

<ActionMenu
  label="Record options"
  items={[{ id: "details", label: "Show details" }]}
  onSelect={(id) => {
    if (id === "details") openDetails();
  }}
/>;
```

## States, keys and evidence

The pressed trigger changes contrast. Opening focuses the first enabled item, or the last when opened with Arrow Up. Up, Down, Home and End move focus. Typing a prefix finds an item. Escape returns focus to the trigger. Tab exits the menu in document order. An outside click dismisses it. Choosing an item restores trigger focus before dispatch so the caller can direct focus to a new destination.

The menu uses a 140 ms entrance with a four-pixel travel and immediate dismissal. With reduced motion it opens immediately. The menu has a visible focus indicator and supports a 44 px item on coarse pointers. [React implementation](../packages/web/src/controls/layers.tsx) · [Core styles](../design/styles/ui-core.css) · [WAI-ARIA menu button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/)

[Watch the recorded web interaction](engineering/controls/U09A-operate-an-action-menu/menu-rehearsal.webm) · [Compare the motion frames](engineering/controls/U09A-operate-an-action-menu/menu-frames.png)
