import * as Y from "@openboa/yogurt";
import samples from "../../../../../catalog/specimens/components.json";

type ProjectOption = Y.Option & { id: Y.Project };

const projectIds: readonly Y.Project[] = ["openboa", "yogurt", "sourdough", "meatball", "coffee"];

function isProject(id: string): id is Y.Project {
  return projectIds.some((project) => project === id);
}

export const projects: ProjectOption[] = samples["segmented-control"].options.flatMap((option) =>
  isProject(option.id) ? [{ ...option, id: option.id }] : [],
);

export const observation = {
  source: "Local sample",
  asOf: "2026-11-20T09:00:00Z",
  timeLabel: "Nov 20, 09:00 UTC",
};

export const points = samples.readings.points;

export const records = samples.records;

export const titles = Array.from({ length: 8 }, (_, i) => `Review ${i + 1}`);

export const facts = [
  { id: "views", label: "Saved views", value: 12 },
  { id: "coverage", label: "Coverage", value: 5, unit: "days" },
];

export const mark = (project: Y.Project = "sourdough") => (
  <Y.ProjectMark project={project} size={32} />
);

export const menuFeedback: Record<string, string> = {
  rename: "Renaming view.",
  duplicate: "View duplicated.",
  archive: "View archived.",
};

export function SampleStatus({ note }: { note: string }) {
  return (
    <span className="sample-response" role="status">
      {note}
    </span>
  );
}

export function SavedViewsList({
  query,
  variation,
  active,
  onOpen,
}: {
  query: string;
  variation: boolean;
  active: boolean;
  onOpen: (title: string) => void;
}) {
  return (
    <Y.List label="Saved views">
      {records
        .filter((r) => r.title.toLowerCase().includes(query.toLowerCase()))
        .map((r) => (
          <Y.ListRow
            key={r.id}
            title={r.title}
            leading={variation ? mark() : undefined}
            description={variation ? "Sourdough" : undefined}
            trailing={active ? r.day : undefined}
            onActivate={() => onOpen(r.title)}
          />
        ))}
    </Y.List>
  );
}

export function SampleReadingsTable() {
  return (
    <Y.DataTable
      caption={samples.readings.label}
      columns={[
        { id: "label", label: samples.readings.day },
        {
          id: "value",
          label: samples.readings.reviews,
          numeric: true,
          sortValue: (row) => (typeof row.cells.value === "number" ? row.cells.value : null),
        },
      ]}
      rows={points.map((p) => ({
        id: p.id,
        cells: { label: p.label, value: p.value },
      }))}
    />
  );
}
