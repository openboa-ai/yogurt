"use client";
import {
  Badge,
  Button,
  Card,
  EmptyResult,
  FilterBar,
  List,
  ListHeader,
  ListRow,
  Stack,
  Toggle,
} from "@openboa/yogurt";
import { useState } from "react";

export interface BrowserRecord {
  id: string;
  title: string;
  detail: string;
  archived?: boolean;
}

export function CollectionBrowser({
  title,
  records,
  onOpen,
  selectedId,
  itemLabel = { singular: "view", plural: "views" },
}: {
  title: string;
  records: BrowserRecord[];
  onOpen: (id: string) => void;
  selectedId?: string;
  itemLabel?: { singular: string; plural: string };
}) {
  const [query, setQuery] = useState("");
  const [archives, setArchives] = useState(false);
  const trimmedQuery = query.trim();
  const normalizedQuery = trimmedQuery.toLowerCase();
  const matchesQuery = (r: BrowserRecord) =>
    `${r.id} ${r.title} ${r.detail}`.toLowerCase().includes(normalizedQuery);
  const shown = records.filter((r) => (archives || !r.archived) && matchesQuery(r));
  const hiddenArchivedCount = archives
    ? 0
    : records.filter((r) => r.archived && matchesQuery(r)).length;
  const countLabel = shown.length === 1 ? itemLabel.singular : itemLabel.plural;
  const archivedLabel = hiddenArchivedCount === 1 ? itemLabel.singular : itemLabel.plural;

  return (
    <Card className="yg-collection-browser" density="regular">
      <Stack gap={10}>
        <ListHeader title={title} action={<Badge>{`${shown.length} ${countLabel}`}</Badge>} />
        <FilterBar
          label={`Find a ${itemLabel.singular}`}
          placeholder={`Find a ${itemLabel.singular}`}
          hiddenLabel
          size="compact"
          query={query}
          onQueryChange={setQuery}
        >
          <Toggle pressed={archives} onPressedChange={setArchives}>
            Include archived
          </Toggle>
        </FilterBar>
        {shown.length ? (
          <List label={title} divided>
            {shown.map((r) => (
              <ListRow
                key={r.id}
                title={r.title}
                description={r.detail}
                current={r.id === selectedId}
                onActivate={() => onOpen(r.id)}
              />
            ))}
          </List>
        ) : hiddenArchivedCount > 0 ? (
          <EmptyResult
            title={
              trimmedQuery
                ? `No active ${itemLabel.plural} match “${trimmedQuery}”`
                : `No active ${itemLabel.plural}`
            }
            description={`${hiddenArchivedCount} archived ${archivedLabel} hidden by filter.`}
            action={
              <Button emphasis="soft" onClick={() => setArchives(true)}>
                Show archived
              </Button>
            }
          />
        ) : (
          <EmptyResult
            query={trimmedQuery || undefined}
            empty={`No ${itemLabel.plural} yet`}
            onClear={() => setQuery("")}
          />
        )}
      </Stack>
    </Card>
  );
}
