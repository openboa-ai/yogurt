import { Button, CausalShutter, Icon, Link, PageHeader, Yogurt } from "@openboa/yogurt";
import catalog from "@openboa/yogurt/components";
import { type ComponentType, useEffect, useId, useMemo, useRef, useState } from "react";
import { CatalogEntryDetail } from "./catalog-detail";
import { findEntries } from "./catalog-index";
import { CatalogSidebar } from "./catalog-navigation";
import type { PreviewId } from "./component-previews";
import { componentPreviews } from "./component-previews";

function revealActiveNavItem(
  container: HTMLElement | null,
  id: string,
  lastRevealed: React.MutableRefObject<string | null>,
  canReveal: boolean,
) {
  const list = container?.querySelector("nav");
  if (!list?.clientHeight || !canReveal) {
    lastRevealed.current = null;
    return;
  }
  const active = list.querySelector("a[aria-current=page]");
  if (!active || active.closest("[inert]") || lastRevealed.current === id) return;
  lastRevealed.current = id;
  const available = list.getBoundingClientRect();
  const row = active.getBoundingClientRect();
  if (row.top < available.top) list.scrollTop += row.top - available.top;
  if (row.bottom > available.bottom) list.scrollTop += row.bottom - available.bottom;
}

function updateExpandedFamilies(previous: string[], family: string, open: boolean): string[] {
  return open ? [...new Set([...previous, family])] : previous.filter((item) => item !== family);
}

export function Catalog({
  guideAppearance,
  motionPreview: MotionPreview,
  route,
}: {
  guideAppearance: "light" | "dark";
  motionPreview?: ComponentType<{ id: PreviewId }>;
  route: { id: string; preview: string | null };
}) {
  const [search, setSearch] = useState(""),
    [expanded, expand] = useState<string[]>(["Actions"]),
    [menu, setMenu] = useState(false),
    [showCode, setShowCode] = useState(false);
  const navigation = useRef<HTMLElement>(null);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const lastRevealed = useRef<string>(null);
  const navigationId = useId();
  const id = route.id;
  const previousId = useRef(id);
  const families = [...new Set(catalog.map((item) => item.family))];
  const entry = catalog.find((item) => item.id === id);
  const entryFamily = entry?.family;
  const previewChoices = componentPreviews[id];
  const activePreview = previewChoices?.find((key) => key === route.preview);
  useEffect(() => {
    if (previousId.current === id) return;
    previousId.current = id;
    setMenu(false);
    setShowCode(false);
  }, [id]);

  useEffect(() => {
    if (!entryFamily) return;
    expand((all) => (all.includes(entryFamily) ? all : [...all, entryFamily]));
  }, [entryFamily]);

  useEffect(() => {
    const familyOpen = Boolean(entryFamily && expanded.includes(entryFamily));
    revealActiveNavItem(navigation.current, id, lastRevealed, !search && (menu || familyOpen));
  }, [id, entryFamily, expanded, menu, search]);

  useEffect(() => {
    if (menu) navigation.current?.querySelector("input")?.focus({ preventScroll: true });
  }, [menu]);

  const matches = useMemo(() => findEntries(search), [search]);

  const appearance = guideAppearance;
  return (
    <Yogurt appearance={appearance} className="catalog" data-hosted>
      <Link presentation="skip" href="#yg-inspect">
        Skip to component
      </Link>
      <div className="guide-catalog-tools">
        <Button
          ref={menuTrigger}
          emphasis="quiet"
          onClick={() => setMenu((open) => !open)}
          aria-expanded={menu}
          aria-controls={navigationId}
        >
          <Icon name={menu ? "close" : "menu"} />
          Browse components
        </Button>
      </div>
      <div className="catalog-body">
        <CatalogSidebar
          navigationRef={navigation}
          menuTriggerRef={menuTrigger}
          navigationId={navigationId}
          menu={menu}
          search={search}
          families={families}
          matches={matches}
          expanded={expanded}
          id={id}
          onSearchChange={setSearch}
          onCloseMenu={() => setMenu(false)}
          onExpandChange={(family, open) =>
            expand((previous) => updateExpandedFamilies(previous, family, open))
          }
        />
        <main id="yg-inspect" tabIndex={-1}>
          <CausalShutter className="catalog-detail-shutter" triggerKey={id}>
            {!entry ? (
              <PageHeader
                title="Component not found"
                className="catalog-intro"
                detail="Choose a component from the index."
                action={<Link href="/components">Browse components</Link>}
              />
            ) : (
              <CatalogEntryDetail
                id={id}
                entry={entry}
                appearance={appearance}
                previewChoices={previewChoices}
                activePreview={activePreview}
                motionPreview={MotionPreview}
                showCode={showCode}
                onToggleCode={() => setShowCode(!showCode)}
              />
            )}
          </CausalShutter>
        </main>
      </div>
    </Yogurt>
  );
}
