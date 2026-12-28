import { Button, Icon, Link, PageHeader, Yogurt } from "@openboa/yogurt";
import catalog from "@openboa/yogurt/components";
import { type ComponentType, useEffect, useId, useMemo, useRef, useState } from "react";
import { BrandTokens } from "./brand-tokens";
import { CatalogEntryDetail } from "./catalog-detail";
import { type CatalogEntry, entries, findEntries } from "./catalog-index";
import { CatalogSidebar, CatalogStandaloneHeader } from "./catalog-navigation";
import { componentPreviews } from "./component-previews";
import { locationId, navigateSection, sectionHref, subscribeLocation } from "./routing";

function keyFromHash() {
  return (
    locationId("components") ||
    document.getElementById("yogurt-ui-library")?.dataset.initialComponent ||
    "button"
  );
}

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

function CatalogNotFoundHeader({
  hosted,
  onGo,
}: {
  hosted: boolean;
  onGo: (next: string) => void;
}) {
  return (
    <PageHeader
      className="catalog-intro"
      title="Component not found"
      detail="Choose a component from the index."
      action={
        <Link
          href={sectionHref("components", "button")}
          onClick={(event) => {
            if (hosted || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            onGo("button");
          }}
        >
          Browse components
        </Link>
      }
    />
  );
}

function resolveActivePreview(
  previewId: string | null | undefined,
  previewChoices: readonly string[] | undefined,
): string | undefined {
  return previewId && previewChoices?.includes(previewId) ? previewId : undefined;
}

function updateExpandedFamilies(previous: string[], family: string, open: boolean): string[] {
  return open ? [...new Set([...previous, family])] : previous.filter((item) => item !== family);
}

function CatalogMainContent({
  missing,
  id,
  entry,
  hosted,
  appearance,
  previewChoices,
  activePreview,
  inlinePreview,
  motionPreview,
  showCode,
  onToggleCode,
  onGo,
}: {
  missing: boolean;
  id: string;
  entry: CatalogEntry | undefined;
  hosted: boolean;
  appearance: "light" | "dark";
  previewChoices: readonly string[] | undefined;
  activePreview: string | undefined;
  inlinePreview: boolean;
  motionPreview?: ComponentType<{ id: string }>;
  showCode: boolean;
  onToggleCode: () => void;
  onGo: (next: string) => void;
}) {
  if (missing) return <CatalogNotFoundHeader hosted={hosted} onGo={onGo} />;
  if (id === "brand") return <BrandTokens />;
  if (!entry) return null;
  return (
    <CatalogEntryDetail
      id={id}
      entry={entry}
      appearance={appearance}
      previewChoices={previewChoices}
      activePreview={activePreview}
      inlinePreview={inlinePreview}
      motionPreview={motionPreview}
      showCode={showCode}
      onToggleCode={onToggleCode}
      hosted={hosted}
      onGo={onGo}
    />
  );
}

export function Catalog({
  inlinePreview = false,
  guideAppearance,
  motionPreview: MotionPreview,
  route,
}: {
  inlinePreview?: boolean;
  guideAppearance?: "light" | "dark";
  motionPreview?: ComponentType<{ id: string }>;
  route?: { id: string; preview: string | null };
}) {
  const [standaloneId, select] = useState(keyFromHash),
    [search, setSearch] = useState(""),
    [expanded, expand] = useState<string[]>(["Actions"]),
    [menu, setMenu] = useState(false),
    [dark, setDark] = useState(() => matchMedia("(prefers-color-scheme:dark)").matches),
    [showCode, setShowCode] = useState(false);
  const navigation = useRef<HTMLElement>(null);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const lastRevealed = useRef<string>(null);
  const navigationId = useId();
  const id = route?.id ?? standaloneId;
  const previousId = useRef(id);
  const availableEntries = guideAppearance ? catalog : entries;
  const families = [...new Set(availableEntries.map((item) => item.family))];
  const entry = availableEntries.find((item) => item.id === id) ?? availableEntries[0];
  const entryFamily = entry?.family;
  const previewChoices = guideAppearance ? componentPreviews[id] : undefined;
  const activePreview = resolveActivePreview(route?.preview, previewChoices);
  const missing = id !== "brand" && !availableEntries.some((item) => item.id === id);
  const hosted = Boolean(route);

  useEffect(() => {
    if (hosted) return;
    return subscribeLocation(() => {
      const next = keyFromHash();
      if (next === "yg-inspect") return;
      select(next);
      setMenu(false);
      setShowCode(false);
    });
  }, [hosted]);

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
    if (menu && hosted) navigation.current?.querySelector("input")?.focus({ preventScroll: true });
  }, [menu, hosted]);

  const matches = useMemo(() => findEntries(search, availableEntries), [search, availableEntries]);

  function go(next: string) {
    select(next);
    setMenu(false);
    setShowCode(false);
    navigateSection("components", next);
  }

  const appearance = guideAppearance ?? (dark ? "dark" : "light");

  return (
    <Yogurt appearance={appearance} className="catalog" data-hosted={hosted || undefined}>
      <Link className="skip" href="#yg-inspect">
        Skip to component
      </Link>
      {guideAppearance ? (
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
      ) : (
        <CatalogStandaloneHeader
          id={id}
          menu={menu}
          dark={dark}
          navigationId={navigationId}
          onGo={go}
          onToggleMenu={() => setMenu((open) => !open)}
          onToggleDark={() => setDark(!dark)}
        />
      )}
      <div className="catalog-body">
        <CatalogSidebar
          navigationRef={navigation}
          menuTriggerRef={menuTrigger}
          navigationId={navigationId}
          menu={menu}
          hosted={hosted}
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
          <CatalogMainContent
            missing={missing}
            id={id}
            entry={entry}
            hosted={hosted}
            appearance={appearance}
            previewChoices={previewChoices}
            activePreview={activePreview}
            inlinePreview={inlinePreview}
            motionPreview={MotionPreview}
            showCode={showCode}
            onToggleCode={() => setShowCode(!showCode)}
            onGo={go}
          />
        </main>
      </div>
    </Yogurt>
  );
}
