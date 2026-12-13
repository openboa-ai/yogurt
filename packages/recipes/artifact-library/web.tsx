"use client";

import {
  Button,
  Card,
  CausalShutter,
  EmptyResult,
  FormRow,
  Heading,
  ProvenanceBadge,
  type ResourceKind,
  ResourceRow,
  SearchField,
  Select,
  Stack,
  Text,
} from "@openboa/yogurt";
import { isValidElement, type ReactNode, useLayoutEffect, useRef, useState } from "react";

export interface LibraryArtifact {
  id: string;
  name: string;
  kind: ResourceKind;
  detail?: string;
  pinned?: boolean;
  source?: string;
  asOf?: string;
  preview?: ReactNode;
}

const categories = [
  { id: "all", label: "All types" },
  { id: "page", label: "Pages" },
  { id: "file", label: "Files" },
  { id: "media", label: "Media" },
  { id: "output", label: "Saved results" },
  { id: "link", label: "Links" },
  { id: "app", label: "Apps" },
  { id: "pinned", label: "Pinned" },
];

function ArtifactPreview({ artifact }: { artifact: LibraryArtifact }) {
  const preview = artifact.preview ?? (
    <Text variant="help">{artifact.detail ?? "Preview unavailable."}</Text>
  );
  const text =
    isValidElement<{ children?: ReactNode }>(preview) && preview.type === Text
      ? preview.props.children
      : preview;
  const copy = typeof text === "string" || typeof text === "number" ? String(text) : null;
  // Streaming changes update the comparison, never the sweep trigger.
  const { id } = artifact;
  const previous = useRef({ id, copy });
  const [arrival, setArrival] = useState(0);
  useLayoutEffect(() => {
    const last = previous.current;
    previous.current = { id, copy };
    if (last.id !== id && copy !== null && last.copy !== copy) {
      setArrival((key) => key + 1);
    }
  }, [id, copy]);

  return (
    <div>
      <CausalShutter triggerKey={arrival}>{copy === null ? null : preview}</CausalShutter>
      {copy === null && preview}
    </div>
  );
}

export function ArtifactLibrary({
  artifacts,
  selectedId,
  onOpen,
  onPinChange,
  onAdd,
  title = "Library",
}: {
  artifacts: readonly LibraryArtifact[];
  selectedId?: string;
  onOpen: (id: string) => void;
  onPinChange?: (id: string, pinned: boolean) => void;
  onAdd?: () => void;
  title?: string;
}) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const term = query.trim().toLowerCase();
  const visible = artifacts.filter(
    (item) =>
      (type === "all" ||
        type === item.kind ||
        (type === "media" && item.kind === "image") ||
        (type === "pinned" && item.pinned)) &&
      `${item.name} ${item.detail ?? ""}`.toLowerCase().includes(term),
  );
  const selected = visible.find((item) => item.id === selectedId);
  function reset() {
    setQuery("");
    setType("all");
  }
  return (
    <Card
      title={title}
      density="regular"
      className="yg-artifact-library"
      headerAction={
        onAdd && (
          <Button size="compact" emphasis="filled" tone="brand" onClick={onAdd}>
            Add source
          </Button>
        )
      }
    >
      <Stack gap={12}>
        <FormRow className="yg-artifact-filter" align="center">
          <SearchField
            label="Search library"
            placeholder="Search library"
            hiddenLabel
            size="compact"
            value={query}
            onValueChange={setQuery}
          />
          <Select
            label="Type"
            hiddenLabel
            size="compact"
            value={type}
            options={categories}
            onValueChange={setType}
          />
        </FormRow>
        {visible.length === 0 ? (
          term ? (
            <EmptyResult query={query} onClear={reset} />
          ) : !artifacts.length ? (
            <EmptyResult empty="No artifacts yet" />
          ) : (
            <Stack gap={8}>
              <Text variant="help" role="status">
                No matching artifacts.
              </Text>
              <div>
                <Button emphasis="soft" size="compact" onClick={reset}>
                  Show all types
                </Button>
              </div>
            </Stack>
          )
        ) : (
          <div className="yg-artifact-layout" data-preview={!!selected || undefined}>
            <ul className="yg-artifact-list" aria-label={title}>
              {visible.map((item) => (
                <ResourceRow
                  key={item.id}
                  resource={{ ...item, title: item.name }}
                  selected={selected?.id === item.id}
                  onOpen={onOpen}
                  onPinChange={onPinChange}
                />
              ))}
            </ul>
            {selected && (
              <section className="yg-artifact-preview" aria-label={`${selected.name} preview`}>
                <Stack gap={10}>
                  <CausalShutter triggerKey={selected.id}>
                    <header className="yg-artifact-preview-head">
                      <Heading level={3}>{selected.name}</Heading>
                      {selected.source && (
                        <ProvenanceBadge source={selected.source} asOf={selected.asOf} />
                      )}
                    </header>
                  </CausalShutter>
                  <ArtifactPreview artifact={selected} />
                </Stack>
              </section>
            )}
          </div>
        )}
      </Stack>
    </Card>
  );
}
