import * as Y from "@openboa/yogurt";
import { useState } from "react";

export function Help() {
  const [draft, setDraft] = useState("");
  const [previewing, setPreviewing] = useState(false);
  return (
    <div className="studio-split-pane">
      <Y.Stack gap={12}>
        <Y.Heading level={3} className="studio-heading">
          Working in Studio
        </Y.Heading>
        <Y.Accordion
          label="Workspace guide"
          items={[
            {
              id: "evidence",
              title: "Trace a result to its source",
              content:
                "In Overview, open a log entry to see the evidence it refers to. Inspect brief shows which readings Kai could verify.",
            },
            {
              id: "review",
              title: "Review a workflow result",
              content:
                "Choose Morning brief in Workflows, then Run sample. Inspect the proposed action before approving it.",
            },
            {
              id: "files",
              title: "Find an observation file",
              content:
                "Open Files and filter by owner or file type. Select a result to preview its contents.",
            },
            {
              id: "appearance",
              title: "Restore a color scheme",
              content:
                "In Settings, open Appearance to preview a color scheme. Discard restores the saved scheme and cancels other unsaved preferences.",
            },
          ]}
        />
        <Y.Stack>
          <Y.Heading level={4}>Keyboard shortcuts</Y.Heading>
          <Y.List label="Keyboard shortcuts">
            <Y.ListRow
              title="Search workspace"
              trailing={<kbd className="studio-kbd">⌘ K / Ctrl K</kbd>}
            />
            <Y.ListRow title="Close a dialog" trailing={<kbd className="studio-kbd">Esc</kbd>} />
          </Y.List>
        </Y.Stack>
      </Y.Stack>
      <form
        className="studio-panel"
        onSubmit={(event) => {
          event.preventDefault();
          if (draft.trim()) setPreviewing(true);
        }}
      >
        <Y.Stack gap={8}>
          <Y.Heading level={3}>Feedback preview</Y.Heading>
          <Y.Text variant="help">Private to this sample session.</Y.Text>
          <Y.CausalShutter mode="dither" triggerKey={Number(previewing)}>
            {previewing ? (
              <Y.Stack gap={8}>
                <Y.Text className="studio-feedback-copy" as="p">
                  {draft.trim()}
                </Y.Text>
                <Y.Text variant="help" role="status">
                  Preview only. Nothing was sent.
                </Y.Text>
                <Y.Inline>
                  <Y.Button type="button" emphasis="soft" onClick={() => setPreviewing(false)}>
                    Edit feedback
                  </Y.Button>
                </Y.Inline>
              </Y.Stack>
            ) : (
              <Y.Stack gap={8}>
                <Y.Textarea
                  label="Feedback"
                  hiddenLabel
                  placeholder="What would you change?"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  required
                />
                <Y.Inline>
                  <Y.Button type="submit" disabled={!draft.trim()}>
                    Preview feedback
                  </Y.Button>
                </Y.Inline>
              </Y.Stack>
            )}
          </Y.CausalShutter>
        </Y.Stack>
      </form>
    </div>
  );
}
