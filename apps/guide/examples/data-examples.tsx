import * as Y from "@openboa/yogurt";
import { useDeferredValue, useState } from "react";
import {
  facts,
  observation,
  points,
  projects,
  records,
  SampleReadingsTable,
  SampleStatus,
  SavedViewsList,
} from "./example-data";
import { MatrixRow, SpecimenMatrix } from "./specimen-matrix";

function DataTableExample() {
  const [note, setNote] = useState("");
  return (
    <Y.Stack>
      <SpecimenMatrix>
        <MatrixRow label="Sortable" stack>
          <SampleReadingsTable />
        </MatrixRow>
        <MatrixRow label="Structured" stack>
          <Y.DataTable
            caption="Project access overview"
            columns={[
              { id: "member", label: "Member", kind: "identity" },
              { id: "role", label: "Role", kind: "role" },
              {
                id: "edits",
                label: "Edits",
                kind: "numeric",
                numeric: true,
                sortValue: (row) => (typeof row.cells.edits === "number" ? row.cells.edits : null),
              },
              { id: "actions", label: "Actions", kind: "actions", align: "end" },
            ]}
            rows={[
              {
                id: "maya",
                cells: {
                  member: (
                    <Y.Inline>
                      <Y.Avatar label="Maya Chen" size={28} />
                      <Y.Text>Maya Chen</Y.Text>
                    </Y.Inline>
                  ),
                  role: <Y.Badge tone="neutral">Owner</Y.Badge>,
                  edits: 14,
                  actions: <Y.Text variant="meta">—</Y.Text>,
                },
              },
              {
                id: "jules",
                cells: {
                  member: (
                    <Y.Inline>
                      <Y.Avatar label="Jules Reed" size={28} />
                      <Y.Text>Jules Reed</Y.Text>
                    </Y.Inline>
                  ),
                  role: (
                    <Y.Badge tone="neutral" variant="outline">
                      Can edit
                    </Y.Badge>
                  ),
                  edits: 9,
                  actions: (
                    <Y.ActionMenu
                      label="Actions for Jules Reed"
                      triggerVariant="more"
                      items={[
                        { id: "copy", label: "Copy member ID" },
                        {
                          id: "remove",
                          label: "Remove access",
                          tone: "danger",
                          separatorBefore: true,
                        },
                      ]}
                      onSelect={(actionId) => setNote(`Selected ${actionId} for Jules Reed.`)}
                    />
                  ),
                },
              },
            ]}
          />
        </MatrixRow>
      </SpecimenMatrix>
      <SampleStatus note={note} />
    </Y.Stack>
  );
}

function SkeletonExample({ variation }: { variation: boolean }) {
  const [show, setShow] = useState(false);
  const ready = useDeferredValue(show);
  const visible = records
    .slice(0, variation ? 3 : 2)
    .sort((a, b) => b.title.length - a.title.length);
  return (
    <Y.Stack>
      <div className="specimen-loading" aria-busy={!ready}>
        <Y.CausalShutter className="specimen-records" triggerKey={Number(ready)}>
          <Y.Stack gap={2}>
            {visible.map((record) => (
              <Y.Text key={record.id}>{record.title}</Y.Text>
            ))}
          </Y.Stack>
        </Y.CausalShutter>
        {!ready && <Y.Skeleton lines={visible.length} />}
      </div>
      <Y.Switch label="Show records" checked={show} onCheckedChange={setShow} />
    </Y.Stack>
  );
}

export function ListExample({ id, variation }: { id: string; variation: boolean }) {
  const [selected, setSelected] = useState<string[]>(["sourdough"]);
  const [confirmed, setConfirmed] = useState(false);
  const [note, setNote] = useState("");
  const list = (
    <SavedViewsList
      query=""
      variation={variation}
      active
      onOpen={(title) => setNote(`Opened ${title}.`)}
    />
  );

  if (id === "selection-list") {
    return (
      <Y.Stack>
        <Y.SelectionList
          label="Included projects"
          options={projects}
          selected={selected}
          onValueChange={setSelected}
        />
        <Y.Text variant="help">{selected.length} selected</Y.Text>
      </Y.Stack>
    );
  }
  if (id === "empty-result") {
    return confirmed ? (
      list
    ) : (
      <Y.EmptyResult query={variation ? "Winter" : undefined} onClear={() => setConfirmed(true)} />
    );
  }
  if (id === "skeleton") return <SkeletonExample variation={variation} />;
  return (
    <Y.Stack>
      {list}
      <SampleStatus note={note} />
    </Y.Stack>
  );
}

export function DataDecisionExample({ id }: { id: string }) {
  const [open, setOpen] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [note, setNote] = useState("");

  switch (id) {
    case "record-facts":
      return <Y.RecordFacts title="Weekly review" facts={facts} {...observation} />;
    case "data-table":
    case "table":
      return <DataTableExample />;
    case "chart":
      return (
        <Y.Chart
          title="Reviews this week"
          series="Completed reviews"
          unit="records"
          points={points}
          {...observation}
        />
      );
    case "confirm-dialog":
      return (
        <Y.Stack>
          <Y.Button emphasis="soft" disabled={confirmed} onClick={() => setOpen(true)}>
            Archive view
          </Y.Button>
          <Y.ConfirmDialog
            open={open}
            onOpenChange={setOpen}
            decision={{
              id: "weekly",
              revision: "3",
              title: "Archive Weekly review?",
              consequence: "The view moves to your archive. Its records stay available.",
              confirmLabel: "Archive view",
              available: !confirmed,
            }}
            onConfirm={() => {
              setConfirmed(true);
              setNote("View archived.");
            }}
          />
          <SampleStatus note={note} />
        </Y.Stack>
      );
    case "receipt":
      return (
        <Y.Receipt
          record={{
            id: "review-42",
            state: confirmed ? "confirmed" : "unknown",
            description: confirmed ? "The view was saved." : "The acknowledgement has not arrived.",
          }}
          onLookup={() => setConfirmed(true)}
        />
      );
    default:
      return null;
  }
}
