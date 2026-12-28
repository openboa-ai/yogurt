import * as Y from "@openboa/yogurt";
import { useState } from "react";
import samples from "../../../catalog/specimens/components.json";

export function EditViewCard() {
  const [name, setName] = useState(samples.card.title);
  const [draft, setDraft] = useState(name);
  const [pinned, setPinned] = useState(false);
  const changed = draft !== name;
  const empty = !draft.trim();
  const canSave = !empty && draft.trim() !== name;
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!canSave) return;
        setName(draft.trim());
        setDraft(draft.trim());
      }}
    >
      <Y.Card
        title={name}
        description={samples.card.body}
        headerAction={
          <Y.Button emphasis="soft" onClick={() => setPinned(!pinned)}>
            {pinned ? samples.card.unpin : samples.card.pin}
          </Y.Button>
        }
        action={
          <Y.ButtonGroup label="Edit saved view">
            <Y.Button emphasis="quiet" disabled={!changed} onClick={() => setDraft(name)}>
              Discard
            </Y.Button>
            <Y.Button type="submit" disabled={!canSave}>
              Save name
            </Y.Button>
          </Y.ButtonGroup>
        }
      >
        <Y.TextField
          label="View name"
          value={draft}
          error={empty ? "Enter a name for this view." : undefined}
          onChange={(event) => setDraft(event.target.value)}
        />
      </Y.Card>
    </form>
  );
}
