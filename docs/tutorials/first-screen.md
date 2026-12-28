# Build a review screen

In a React project with [Yogurt installed](../using-yogurt.md#install-the-sdk), make a decision that changes a local draft. A reviewer will see which revision they are acting on, what remains unresolved and whether the draft changed. No message leaves this screen.

## Render a decision

Load `@openboa/yogurt/styles.css` once at the [application entry](../using-yogurt.md#web). Render `Review` from a client component.

```tsx
"use client";

import { useState } from "react";
import { Button, Heading, Stack, Text, Yogurt } from "@openboa/yogurt";

export function Review() {
  const [returned, setReturned] = useState(false);
  return (
    <Yogurt appearance="auto">
      <Stack gap={12}>
        <Heading level={1}>Release brief · Revision 7</Heading>
        <Text>The release notes still need an owner.</Text>
        <div role="status">
          <Text>{returned ? "Marked for revision." : "Ready for review."}</Text>
        </div>
        <Button onClick={() => setReturned(!returned)}>
          {returned ? "Undo" : "Mark for revision"}
        </Button>
      </Stack>
    </Yogurt>
  );
}
```

## Check the result

Tab to **Mark for revision** and press Enter. The status changes, the revision stays in view and the same button now offers **Undo**. Press Space to restore the original state. Repeat at a narrow width and in dark mode.

## Make the boundary explicit

This example holds local state only. In [the decision example](https://yogurt.openboa.ai/examples/decision), inspect the evidence and exercise the cancellation and failure paths. Before connecting a real service, decide who can submit, how the service confirms a revision and which actions remain reversible. [Review the full journey](../journeys/J2/README.md).
