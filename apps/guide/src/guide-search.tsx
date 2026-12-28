import {
  Dialog,
  EmptyResult,
  List,
  ListRow,
  ScrollArea,
  SearchField,
  Stack,
} from "@openboa/yogurt";
import blocks from "@openboa/yogurt/blocks";
import catalogComponents from "@openboa/yogurt/components";
import { useMemo, useState } from "react";

const globalSearchItems = [
  ...catalogComponents.map((item) => ({
    id: `c:${item.id}`,
    title: item.name,
    detail: `Component · ${item.family}`,
    href: `/components/${item.id}`,
  })),
  ...blocks.map((item) => ({
    id: `p:${item.id}`,
    title: item.name,
    detail: `Pattern · ${item.description}`,
    href: `/patterns/${item.id}`,
  })),
  {
    id: "g:tokens",
    title: "Tokens",
    detail: "Guide · Color, type, spacing and surfaces",
    href: "/tokens",
  },
  {
    id: "g:examples",
    title: "Sourdough Studio",
    detail: "Example · Inspect autonomous work and resolve a missing source",
    href: "/examples",
  },
];

export function GuideSearch({
  navigateTo,
  onClose,
}: {
  navigateTo: (href: string) => void;
  onClose: () => void;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const searchResults = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    if (!term) return globalSearchItems.slice(0, 14);
    return globalSearchItems
      .filter((item) => `${item.title} ${item.detail}`.toLowerCase().includes(term))
      .slice(0, 20);
  }, [searchQuery]);

  return (
    <Dialog
      title="Search Yogurt"
      initialFocus={() => document.getElementById("guide-search")}
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Stack gap={12}>
        <SearchField
          id="guide-search"
          label="Search components, patterns and guides"
          placeholder="Search components, patterns, tokens…"
          hiddenLabel
          value={searchQuery}
          onValueChange={setSearchQuery}
        />
        {searchResults.length ? (
          <ScrollArea label="Guide search results" className="guide-search-results">
            <List label="Matching guide pages" divided>
              {searchResults.map((item) => (
                <ListRow
                  key={item.id}
                  title={item.title}
                  description={item.detail}
                  onActivate={() => navigateTo(item.href)}
                />
              ))}
            </List>
          </ScrollArea>
        ) : (
          <EmptyResult query={searchQuery} onClear={() => setSearchQuery("")} />
        )}
      </Stack>
    </Dialog>
  );
}
