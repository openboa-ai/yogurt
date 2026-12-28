import {
  Button,
  IconButton,
  Link,
  ProjectMark,
  SearchField,
  SidebarContent,
  SidebarItem,
  SidebarSubmenu,
  Text,
} from "@openboa/yogurt";
import type { CatalogEntry } from "./catalog-index";
import { guideHref, sectionHref } from "./routing";

export function CatalogStandaloneHeader({
  id,
  menu,
  dark,
  navigationId,
  onGo,
  onToggleMenu,
  onToggleDark,
}: {
  id: string;
  menu: boolean;
  dark: boolean;
  navigationId: string;
  onGo: (next: string) => void;
  onToggleMenu: () => void;
  onToggleDark: () => void;
}) {
  return (
    <header className="catalog-header">
      <div className="catalog-identity">
        <ProjectMark project="openboa" label="OpenBoa" size={30} />
        <span>Yogurt</span>
      </div>
      <nav className="catalog-top" aria-label="Yogurt guide">
        <Button
          emphasis={id !== "brand" ? "soft" : "quiet"}
          aria-current={id !== "brand" ? "page" : undefined}
          onClick={() => onGo("button")}
        >
          Components
        </Button>
        <Button
          emphasis={id === "brand" ? "soft" : "quiet"}
          aria-current={id === "brand" ? "page" : undefined}
          onClick={() => onGo("brand")}
        >
          Brand &amp; tokens
        </Button>
        <Link emphasis="quiet" href={guideHref("workflows")}>
          Workflows
        </Link>
      </nav>
      <div className="header-actions">
        <IconButton
          className="menu-toggle"
          label={menu ? "Close navigation" : "Browse components"}
          icon={menu ? "close" : "menu"}
          onClick={onToggleMenu}
          aria-expanded={menu}
          aria-controls={navigationId}
        />
        <IconButton
          label={dark ? "Use light appearance" : "Use dark appearance"}
          icon={dark ? "sun" : "moon"}
          onClick={onToggleDark}
        />
      </div>
    </header>
  );
}

export function CatalogSidebar({
  navigationRef,
  menuTriggerRef,
  navigationId,
  menu,
  hosted,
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
  hosted: boolean;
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
        if (!menu || !hosted) return;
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
