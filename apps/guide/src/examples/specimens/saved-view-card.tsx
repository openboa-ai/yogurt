import * as Y from "@openboa/yogurt";
import { useEffect, useState } from "react";
import samples from "../../../../../catalog/specimens/components.json";

export function EditViewCard() {
  const [name, setName] = useState(samples.card.title);
  const [draft, setDraft] = useState(name);
  const [pinned, setPinned] = useState(false);
  const [saving, setSaving] = useState<string | null>(null);
  useEffect(() => {
    if (saving === null) return;
    const timer = setTimeout(() => {
      setName(saving);
      setSaving(null);
    }, 480);
    return () => clearTimeout(timer);
  }, [saving]);
  const changed = draft !== name;
  const empty = !draft.trim();
  const canSave = !empty && draft.trim() !== name;
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!canSave || saving !== null) return;
        setSaving(draft.trim());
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
            <Y.Button
              emphasis="quiet"
              disabled={!changed || saving !== null}
              onClick={() => setDraft(name)}
            >
              Discard
            </Y.Button>
            <Y.Button type="submit" pending={saving !== null} disabled={!canSave}>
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
