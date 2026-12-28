import { Button, RecordFacts, Select, Surface, Text } from "@openboa/yogurt";
import { CollectionBrowser } from "@openboa/yogurt/recipes/collection-browser";
import { useEffect, useRef, useState } from "react";
import { observation } from "./observation";

const records = [
  {
    id: "release",
    title: "Release review",
    detail: "Handoff · Updated Nov 20",
    owner: "Kai",
    revision: "7",
  },
  {
    id: "intake",
    title: "Project intake",
    detail: "Planning · Updated Nov 18",
    owner: "Sol",
    revision: "3",
  },
  {
    id: "archive",
    title: "October notes",
    detail: "Archive · Updated Oct 31",
    owner: "Morgan",
    revision: "2",
    archived: true,
  },
];

export function RecordsWorkflow() {
  const [id, setId] = useState(records[0]?.id ?? "release");
  const [order, setOrder] = useState("updated");
  const [showDetail, setShowDetail] = useState(false);
  const detail = useRef<HTMLElement>(null);
  const list = useRef<HTMLElement>(null);
  const record = records.find((item) => item.id === id) ?? records[0];
  const visibleRecords =
    order === "title" ? [...records].sort((a, b) => a.title.localeCompare(b.title)) : records;
  useEffect(() => {
    if (showDetail && id) detail.current?.focus();
  }, [showDetail, id]);

  if (!record) return null;

  return (
    <div className="workflow-records" data-show-detail={showDetail}>
      <section ref={list} tabIndex={-1} className="workflow-record-list" aria-label="Record list">
        <Surface gap={20}>
          <Select
            label="Sort records"
            value={order}
            onValueChange={setOrder}
            options={[
              { id: "updated", label: "Last updated" },
              { id: "title", label: "Title" },
            ]}
          />
          <CollectionBrowser
            title="Workspace records"
            records={visibleRecords}
            onOpen={(key) => {
              setId(key);
              setShowDetail(true);
            }}
            selectedId={id}
          />
        </Surface>
      </section>
      <section
        ref={detail}
        tabIndex={-1}
        className="workflow-record-detail"
        aria-label="Record details"
      >
        <Button
          className="workflow-back"
          emphasis="quiet"
          onClick={() => {
            setShowDetail(false);
            requestAnimationFrame(() => list.current?.querySelector("input")?.focus());
          }}
        >
          Back to records
        </Button>
        <Text variant="meta">Selected record</Text>
        <RecordFacts
          title={record.title}
          {...observation}
          facts={[
            { id: "owner", label: "Owner", value: record.owner },
            { id: "revision", label: "Revision", value: record.revision },
            { id: "update", label: "Last update", value: record.detail },
          ]}
        />
      </section>
    </div>
  );
}
