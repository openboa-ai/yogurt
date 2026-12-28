import { SearchField, SidebarContent, SidebarItem, SidebarSubmenu, Text } from "@openboa/yogurt";
import { sectionHref } from "../routing";
import type { CatalogEntry } from "./catalog-index";

export function CatalogSidebar({
  navigationRef,
  menuTriggerRef,
  navigationId,
  menu,
  search,
  families,
  matches,
  expanded,
  id,
  onSearchChange,
  onCloseMenu,
  onExpandChange,
}: {
  navigationRef: React.RefObject<HTMLElement | null>;
  menuTriggerRef: React.RefObject<HTMLButtonElement | null>;
  navigationId: string;
  menu: boolean;
  search: string;
  families: readonly string[];
  matches: readonly CatalogEntry[];
  expanded: readonly string[];
  id: string;
  onSearchChange: (value: string) => void;
  onCloseMenu: () => void;
  onExpandChange: (family: string, open: boolean) => void;
}) {
  const renderItem = (item: CatalogEntry) => (
    <SidebarItem
      key={item.id}
      label={item.name}
      active={item.id === id}
      href={sectionHref("components", item.id)}
      onSelect={onCloseMenu}
    />
  );
  const searching = search.trim().length > 0;
  return (
    <aside
      ref={navigationRef}
      id={navigationId}
      data-open={menu}
      aria-label="Components"
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        if (searching) {
          event.preventDefault();
          onSearchChange("");
          navigationRef.current?.querySelector("input")?.focus();
          return;
        }
        if (!menu) return;
        onCloseMenu();
        menuTriggerRef.current?.focus({ preventScroll: true });
      }}
    >
      <div className="catalog-search">
        <SearchField
          label="Find a component"
          hiddenLabel
          placeholder="Name or task"
          value={search}
          onValueChange={onSearchChange}
        />
      </div>
      <SidebarContent label="Component index">
        {searching
          ? matches.map(renderItem)
          : families.map((family) => {
              const rows = matches.filter((item) => item.family === family);
              if (!rows.length) return null;
              return (
                <SidebarSubmenu
                  key={family}
                  label={family}
                  containsCurrent={rows.some((item) => item.id === id)}
                  open={expanded.includes(family)}
                  onOpenChange={(open) => onExpandChange(family, open)}
                >
                  {rows.map(renderItem)}
                </SidebarSubmenu>
              );
            })}
        {!matches.length && (
          <Text role="status" variant="help">
            No matching components.
          </Text>
        )}
      </SidebarContent>
    </aside>
  );
}
