import {
  Badge,
  Button,
  CodeBlock,
  Heading,
  Icon,
  IconButton,
  Inline,
  Link,
  type Material,
  Notice,
  PageHeader,
  ProjectMark,
  SearchField,
  SegmentedControl,
  SidebarContent,
  SidebarItem,
  SidebarSubmenu,
  Stack,
  Text,
  Yogurt,
} from "@openboa/yogurt";
import {
  type ComponentType,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import blocks from "../../catalog/blocks.json";
import catalog from "../../catalog/components.json";
import motion from "../../catalog/motion.json";
import specimenLayout from "../../catalog/specimens/layout.json";
import brandTokens from "../../design/tokens/brand.json";
import { BrandTokens } from "./brand-tokens";
import { componentPreviews, previewExport } from "./component-previews";
import { BlockExample } from "./examples/block-examples";
import { scopedExamples } from "./examples/scoped-examples";
import { Example } from "./examples/ui-examples";
import { guideHref, locationId, navigateSection, sectionHref, subscribeLocation } from "./routing";

const entries = [
  ...catalog,
  ...blocks.map((block) => ({ ...block, family: "Blocks", module: "blocks" })),
];
function foldName(name: string) {
  return name.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
}
function compactName(name: string) {
  return name.replace(/[\s_\p{Dash_Punctuation}]+/gu, "");
}
const compactPreviews = new Set(specimenLayout.compact);
const widePreviews = new Set(specimenLayout.wide);
const wideFamilies = new Set(specimenLayout.wideFamilies);
function previewLayout(entry: { id: string; family: string }) {
  if (compactPreviews.has(entry.id)) return "compact";
  if (wideFamilies.has(entry.family) || widePreviews.has(entry.id)) return "wide";
  return "field";
}
const previewName = (id: string) => (id[0]?.toUpperCase() ?? "") + id.slice(1).replaceAll("-", " ");
const offlineEntries = [...entries];
const hostedEntries = [...catalog];
const searchIndex = offlineEntries.map((entry) => {
  const names = [entry.name, entry.family, entry.id, ...(componentPreviews[entry.id] ?? [])].map(
    foldName,
  );
  return { entry, text: names.join(" "), aliases: names.map(compactName) };
});
const materials: { id: Material; label: string }[] = [
  { id: "neutral", label: "Neutral" },
  { id: "paper", label: "Paper" },
  { id: "mist", label: "Mist" },
];
const variants = new Set([
  "button",
  "card",
  "icon-button",
  "stack",
  "inline",
  "grid",
  "text-field",
  "textarea",
  "search-field",
  "select",
  "checkbox",
  "slider",
  "switch",
  "list",
  "list-row",
  "action-menu",
  "dialog",
  "empty-result",
  "badge",
  "status",
  "notice",
  "skeleton",
  "agent-avatar",
  "field",
]);
function keyFromHash() {
  return (
    locationId("components") ||
    document.getElementById("yogurt-ui-library")?.dataset.initialComponent ||
    "button"
  );
}
type CatalogEntry = (typeof offlineEntries)[number];
type GuidanceInfo = {
  useWhen: string;
  avoid: string;
  combineWith: string[];
  verify: string[];
};

// The embedded guide can run local form examples while its frame blocks navigation.
function submitPreviewForm(event: globalThis.MouseEvent, container: HTMLDivElement) {
  if (event.defaultPrevented || !(event.target instanceof Element)) return;
  const submitter = event.target.closest("button, input");
  if (
    !(submitter instanceof HTMLButtonElement || submitter instanceof HTMLInputElement) ||
    (submitter.type !== "submit" && submitter.type !== "image") ||
    submitter.matches(":disabled")
  )
    return;
  const form = submitter.form;
  if (!form || !container.contains(form)) return;
  event.preventDefault();
  if (!form.noValidate && !submitter.formNoValidate && !form.reportValidity()) return;
  form.dispatchEvent(new SubmitEvent("submit", { bubbles: true, cancelable: true, submitter }));
}

function installSnippet(
  id: string,
  entry: CatalogEntry,
  activePreview: string | undefined,
): string {
  if ("examples" in entry) {
    return `import { ${entry.name} } from "@openboa/yogurt/${entry.id}";`;
  }
  if (entry.family === "Blocks") {
    return `yogurt add ${id} --target web`;
  }
  const symbol = (activePreview && previewExport(id, activePreview)) || entry.name;
  return `import { ${symbol} } from "@openboa/yogurt/${entry.id}";`;
}

function CatalogStandaloneHeader({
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
          emphasis="quiet"
          size="compact"
          aria-current={id !== "brand" ? "page" : undefined}
          onClick={() => onGo("button")}
        >
          Components
        </Button>
        <Button
          emphasis="quiet"
          size="compact"
          aria-current={id === "brand" ? "page" : undefined}
          onClick={() => onGo("brand")}
        >
          Brand &amp; tokens
        </Button>
        <Link href={guideHref("workflows")}>Workflows</Link>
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

function CatalogSidebar({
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
  return (
    <aside
      ref={navigationRef}
      id={navigationId}
      data-open={menu}
      aria-label="Components"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !menu || !hosted) return;
        onCloseMenu();
        menuTriggerRef.current?.focus({ preventScroll: true });
      }}
    >
      <div className="catalog-search">
        <SearchField
          label="Find a component"
          placeholder="Find a component"
          value={search}
          onValueChange={onSearchChange}
        />
      </div>
      <SidebarContent label="Component index">
        {families.map((family) => {
          const rows = matches.filter((item) => item.family === family);
          if (!rows.length) return null;
          return (
            <SidebarSubmenu
              key={family}
              label={family}
              containsCurrent={rows.some((item) => item.id === id)}
              open={!!search || expanded.includes(family)}
              onOpenChange={(open) => onExpandChange(family, open)}
            >
              {rows.map((item) => (
                <SidebarItem
                  key={item.id}
                  label={item.name}
                  active={item.id === id}
                  href={sectionHref("components", item.id)}
                  onSelect={onCloseMenu}
                />
              ))}
            </SidebarSubmenu>
          );
        })}
        {!matches.length && <Text variant="help">No matching components.</Text>}
      </SidebarContent>
    </aside>
  );
}

function SpecimenStage({
  id,
  entry,
  appearance,
  material,
  inlinePreview,
  activePreview,
  motionPreview: MotionPreview,
}: {
  id: string;
  entry: CatalogEntry;
  appearance: "light" | "dark";
  material: Material;
  inlinePreview: boolean;
  activePreview: string | undefined;
  motionPreview?: ComponentType<{ id: string }>;
}) {
  const ScopedExample = scopedExamples[id];

  const attachPreviewRef = useCallback(
    (container: HTMLDivElement | null) => {
      if (!inlinePreview || !container) return;
      const handleClick = (event: globalThis.MouseEvent) => submitPreviewForm(event, container);
      container.addEventListener("click", handleClick);
      return () => container.removeEventListener("click", handleClick);
    },
    [inlinePreview],
  );

  function renderPreview() {
    if (MotionPreview && activePreview) return <MotionPreview id={activePreview} />;
    if (entry.family === "Blocks") return <BlockExample id={id} />;
    if (ScopedExample) return <ScopedExample id={id} />;
    return <Example id={id} />;
  }

  return (
    <Yogurt
      appearance={appearance}
      material={material}
      className="specimen"
      data-component={id}
      data-layout={previewLayout(entry)}
      key={id + (activePreview ?? "")}
    >
      <div ref={attachPreviewRef} className="specimen-inner">
        {renderPreview()}
      </div>
    </Yogurt>
  );
}

function CatalogGuidanceSection({
  guidance,
  onGo,
}: {
  guidance: GuidanceInfo;
  onGo: (next: string) => void;
}) {
  return (
    <section className="catalog-guidance">
      <Stack gap={12}>
        <Heading>When to use</Heading>
        <Text>{guidance.useWhen}</Text>
        <Text variant="help">{guidance.avoid}</Text>
        {guidance.combineWith.length > 0 && (
          <>
            <Heading level={3}>Works with</Heading>
            <Inline className="catalog-guidance-links" gap={8}>
              {guidance.combineWith.map((companion) => {
                const component = catalog.find((item) => item.id === companion);
                return (
                  <Link
                    key={companion}
                    className="guide-chip-link"
                    href={sectionHref("components", companion)}
                    onClick={(event) => {
                      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                      event.preventDefault();
                      onGo(companion);
                    }}
                  >
                    {component?.name ?? companion}
                  </Link>
                );
              })}
            </Inline>
          </>
        )}
        <Heading level={3}>Check</Heading>
        <Text variant="help">{guidance.verify.join(" · ")}</Text>
      </Stack>
    </section>
  );
}

const hostedButtonActions = [
  ["icon-button", "IconButton"],
  ["button-group", "ButtonGroup"],
  ["action-menu", "ActionMenu"],
  ["toggle", "Toggle"],
  ["confirm-dialog", "ConfirmDialog"],
] as const;

const offlineButtonActions = [
  ["copy-button", "Copy"],
  ["hold-button", "Hold to confirm"],
  ["icon-button", "IconButton"],
  ["action-menu", "ActionMenu"],
  ["confirm-dialog", "ConfirmDialog"],
] as const;

function RelatedButtonActions({ hosted }: { hosted: boolean }) {
  const actions = hosted ? hostedButtonActions : offlineButtonActions;
  return (
    <section className="related-actions">
      <Heading>Related actions</Heading>
      <Text variant="help">Use a dedicated control when the action has its own state or menu.</Text>
      <div>
        {actions.map(([targetId, label]) => (
          <Link
            key={targetId}
            className="guide-chip-link"
            href={sectionHref("components", targetId)}
          >
            {label}
          </Link>
        ))}
      </div>
    </section>
  );
}

function deprecationReplacements(entry: CatalogEntry): readonly string[] | null {
  if (!("status" in entry) || entry.status !== "deprecated") return null;
  return "replacedBy" in entry && Array.isArray(entry.replacedBy) ? entry.replacedBy : [];
}

function CatalogDeprecationNotice({
  replacedBy,
  onGo,
}: {
  replacedBy: readonly string[];
  onGo: (next: string) => void;
}) {
  return (
    <div className="catalog-deprecation">
      <Notice tone="warning" title="Deprecated compatibility entry">
        <Stack gap={8}>
          <Text variant="help">
            Retained for compatibility only. Prefer the canonical autonomous-work surfaces:
          </Text>
          <Inline className="catalog-guidance-links" gap={8}>
            {replacedBy.map((targetId) => {
              const replacement = catalog.find((item) => item.id === targetId);
              return (
                <Link
                  key={targetId}
                  className="guide-chip-link"
                  href={sectionHref("components", targetId)}
                  onClick={(event) => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                    event.preventDefault();
                    onGo(targetId);
                  }}
                >
                  {replacement?.name ?? targetId}
                </Link>
              );
            })}
          </Inline>
        </Stack>
      </Notice>
    </div>
  );
}

function CatalogEntryDetail({
  id,
  entry,
  appearance,
  material,
  onMaterialChange,
  previewChoices,
  activePreview,
  inlinePreview,
  motionPreview,
  compare,
  onToggleCompare,
  showCode,
  onToggleCode,
  hosted,
  onGo,
}: {
  id: string;
  entry: CatalogEntry;
  appearance: "light" | "dark";
  material: Material;
  onMaterialChange: (next: Material) => void;
  previewChoices: readonly string[] | undefined;
  activePreview: string | undefined;
  inlinePreview: boolean;
  motionPreview?: ComponentType<{ id: string }>;
  compare: boolean;
  onToggleCompare: () => void;
  showCode: boolean;
  onToggleCode: () => void;
  hosted: boolean;
  onGo: (next: string) => void;
}) {
  const guidance =
    "guidance" in entry && typeof entry.guidance === "object" ? entry.guidance : undefined;
  const replacedBy = deprecationReplacements(entry);
  const tokenLabel = {
    button: `Regular action · ${brandTokens.control.height} px high · ${brandTokens.radius.control} px flat-matte`,
    "motion-spring-dropdown": `Featured picker · ${brandTokens.control.comfort} px high · ${brandTokens.radius.panel} px corners`,
  }[id];

  return (
    <>
      <PageHeader
        className="catalog-intro"
        title={entry.name}
        detail={entry.description}
        eyebrow={entry.family}
        action={replacedBy ? <Badge tone="warning">Deprecated</Badge> : undefined}
      />
      {replacedBy && <CatalogDeprecationNotice replacedBy={replacedBy} onGo={onGo} />}
      <Inline className="preview-tools">
        <Heading level={2}>Preview</Heading>
        <SegmentedControl
          label="Neutral palette"
          options={materials}
          value={material}
          onValueChange={(v) => {
            const matched = materials.find((item) => item.id === v);
            if (matched) onMaterialChange(matched.id);
          }}
        />
      </Inline>
      {previewChoices && (
        <Inline className="preview-variant-links" gap={8}>
          <Link
            className="guide-chip-link"
            href={sectionHref("components", id)}
            aria-current={!activePreview ? "page" : undefined}
          >
            Default
          </Link>
          {previewChoices.map((key) => (
            <Link
              key={key}
              className="guide-chip-link"
              href={`${sectionHref("components", id)}?preview=${key}`}
              aria-current={activePreview === key ? "page" : undefined}
            >
              {previewName(key)}
            </Link>
          ))}
        </Inline>
      )}
      <SpecimenStage
        id={id}
        entry={entry}
        appearance={appearance}
        material={material}
        inlinePreview={inlinePreview}
        activePreview={activePreview}
        motionPreview={motionPreview}
      />
      <Inline className="preview-caption preview-surface-controls">
        {tokenLabel && <Text variant="meta">{tokenLabel}</Text>}
        <Button
          emphasis="quiet"
          size="compact"
          type="button"
          onClick={onToggleCompare}
          aria-expanded={compare}
        >
          {compare ? "Hide surfaces" : "Compare surfaces"}
        </Button>
      </Inline>
      {compare && (
        <div className="surface-comparison">
          {materials.map((m) => (
            <Yogurt key={m.id} material={m.id} appearance={appearance}>
              <span className="yg-meta">{m.label}</span>
              <div className="sample-material">
                <span>Saved view</span>
                <Button emphasis="soft" size="compact" onClick={() => onMaterialChange(m.id)}>
                  Apply
                </Button>
              </div>
            </Yogurt>
          ))}
        </div>
      )}
      {variants.has(id) && (
        <section className="variation">
          <Heading>Variations</Heading>
          <Yogurt
            appearance={appearance}
            material={material}
            className="specimen variant-body"
            data-variant-component={id}
            data-layout={previewLayout(entry)}
            key={id}
          >
            <div className="specimen-inner">
              <Example id={id} variation />
            </div>
          </Yogurt>
        </section>
      )}
      {guidance && <CatalogGuidanceSection guidance={guidance} onGo={onGo} />}
      {id === "button" && <RelatedButtonActions hosted={hosted} />}
      <section className="install-code">
        <Button emphasis="quiet" size="compact" aria-expanded={showCode} onClick={onToggleCode}>
          Use in a project
          <Icon name={showCode ? "down" : "next"} />
        </Button>
        {showCode && (
          <Stack gap={12}>
            <Text variant="help">From a project with the pinned Yogurt package installed.</Text>
            <CodeBlock
              language={entry.family === "Blocks" ? "Shell" : "TypeScript"}
              code={installSnippet(id, entry, activePreview)}
            />
            {motion
              .filter((item) => item.id === id)
              .map((item) => (
                <Text variant="help" key={item.id}>
                  <strong>{item.role}</strong> · {item.treatment}
                </Text>
              ))}
          </Stack>
        )}
      </section>
    </>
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

function filterCatalogEntries(
  search: string,
  availableEntries: readonly CatalogEntry[],
): CatalogEntry[] {
  const term = foldName(search.trim());
  const compact = compactName(term);
  return searchIndex
    .filter(({ entry }) => availableEntries.includes(entry))
    .filter(
      ({ text, aliases }) =>
        text.includes(term) ||
        (compact.length > 0 && aliases.some((alias) => alias.includes(compact))),
    )
    .map(({ entry }) => entry);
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

function resolveAvailableEntries(
  guideAppearance: "light" | "dark" | undefined,
  hasMotionPreview: boolean,
): readonly CatalogEntry[] {
  if (guideAppearance) return hostedEntries;
  return hasMotionPreview ? offlineEntries : entries;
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
  material,
  onMaterialChange,
  previewChoices,
  activePreview,
  inlinePreview,
  motionPreview,
  compare,
  onToggleCompare,
  showCode,
  onToggleCode,
  onGo,
}: {
  missing: boolean;
  id: string;
  entry: CatalogEntry | undefined;
  hosted: boolean;
  appearance: "light" | "dark";
  material: Material;
  onMaterialChange: (next: Material) => void;
  previewChoices: readonly string[] | undefined;
  activePreview: string | undefined;
  inlinePreview: boolean;
  motionPreview?: ComponentType<{ id: string }>;
  compare: boolean;
  onToggleCompare: () => void;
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
      material={material}
      onMaterialChange={onMaterialChange}
      previewChoices={previewChoices}
      activePreview={activePreview}
      inlinePreview={inlinePreview}
      motionPreview={motionPreview}
      compare={compare}
      onToggleCompare={onToggleCompare}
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
  guideMaterial,
  onGuideMaterialChange,
  motionPreview: MotionPreview,
  route,
}: {
  inlinePreview?: boolean;
  guideAppearance?: "light" | "dark";
  guideMaterial?: Material;
  onGuideMaterialChange?: (next: Material) => void;
  motionPreview?: ComponentType<{ id: string }>;
  route?: { id: string; preview: string | null };
}) {
  const [standaloneId, select] = useState(keyFromHash),
    [search, setSearch] = useState(""),
    [expanded, expand] = useState<string[]>(["Actions"]),
    [menu, setMenu] = useState(false),
    [dark, setDark] = useState(() => matchMedia("(prefers-color-scheme:dark)").matches),
    [localMaterial, setLocalMaterial] = useState<Material>("neutral"),
    [compare, setCompare] = useState(false),
    [showCode, setShowCode] = useState(false);
  const material = guideMaterial ?? localMaterial;
  const setMaterial = onGuideMaterialChange ?? setLocalMaterial;
  const navigation = useRef<HTMLElement>(null);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const lastRevealed = useRef<string>(null);
  const navigationId = useId();
  const id = route?.id ?? standaloneId;
  const previousId = useRef(id);
  const availableEntries = resolveAvailableEntries(guideAppearance, Boolean(MotionPreview));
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

  const matches = useMemo(
    () => filterCatalogEntries(search, availableEntries),
    [search, availableEntries],
  );

  function go(next: string) {
    select(next);
    setMenu(false);
    setShowCode(false);
    navigateSection("components", next);
  }

  const appearance = guideAppearance ?? (dark ? "dark" : "light");

  return (
    <Yogurt
      appearance={appearance}
      material={material}
      className="catalog"
      data-hosted={hosted || undefined}
    >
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
            material={material}
            onMaterialChange={setMaterial}
            previewChoices={previewChoices}
            activePreview={activePreview}
            inlinePreview={inlinePreview}
            motionPreview={MotionPreview}
            compare={compare}
            onToggleCompare={() => setCompare(!compare)}
            showCode={showCode}
            onToggleCode={() => setShowCode(!showCode)}
            onGo={go}
          />
        </main>
      </div>
    </Yogurt>
  );
}
