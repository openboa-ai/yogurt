import {
  ActionMenu,
  Button,
  CausalShutter,
  Dialog,
  EmptyResult,
  IconButton,
  Inline,
  Link,
  List,
  ListRow,
  Navbar,
  PageHeader,
  ProjectMark,
  runViewportShutter,
  ScrollArea,
  SearchField,
  SegmentedControl,
  Stack,
  Text,
  Yogurt,
} from "@openboa/yogurt";
import {
  lazy,
  Suspense,
  startTransition,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import "../../../design/styles/brand.css";
import "../../../design/styles/ui.css";
import "./shell.css";
import blocks from "../../../catalog/blocks.json";
import catalogComponents from "../../../catalog/components.json";
import motionCatalog from "../../../catalog/motion-components.json";
import {
  componentAliases,
  componentPreviews,
  legacyMotionPreviews,
  motionDestinations,
} from "../component-previews";
import { canonicalGuideUrl, guidePages, matchGuidePath } from "../guide-routes.mjs";
import {
  currentLocationPath,
  currentLocationUrl,
  pushLocationUrl,
  readLocationOrigin,
  replaceLocationUrl,
  resolveLocationUrl,
  subscribeLocation,
} from "../routing";

const blockIds = new Set(blocks.map((block) => block.id));
type SurfaceMaterial = "neutral" | "paper" | "mist";
const materials = [
  { id: "neutral", label: "Neutral" },
  { id: "paper", label: "Paper" },
  { id: "mist", label: "Mist" },
] as const;

const globalSearchItems = [
  ...catalogComponents.map((item) => ({
    id: `c:${item.id}`,
    title: item.name,
    detail: `Component · ${item.family}`,
    href: `/components/${item.id}`,
  })),
  ...motionCatalog.components.map((item) => ({
    id: `m:${item.id}`,
    title: item.name,
    detail: `Motion · ${item.guidance.useWhen}`,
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
    detail: "Example · Multi-pane AI agent cockpit",
    href: "/examples",
  },
];

function resolveComponentRedirect(next: URL): string | null {
  const slug = next.pathname.split("/")[2];
  if (!slug) return null;
  const alias = componentAliases.get(slug);
  if (alias) {
    if (alias.preview) {
      const preview = next.searchParams.get("preview");
      if (!preview || !componentPreviews[alias.component]?.includes(preview)) {
        next.searchParams.set("preview", alias.preview);
      }
    }
    return `/components/${alias.component}${next.search}${next.hash}`;
  }
  if (blockIds.has(slug)) {
    return `/patterns/${slug}${next.search}${next.hash}`;
  }
  return null;
}

function resolveMotionRedirect(next: URL): string {
  const legacy = next.pathname.split("/")[2] || next.hash.slice(1);
  const example = legacyMotionPreviews[legacy] ?? legacy;
  const id = motionDestinations.get(example);
  if (!id) return "/components";
  if (id.startsWith("motion-")) return `/components/${id}`;
  const search = new URLSearchParams(next.search);
  search.set("preview", example);
  return `/components/${id}?${search}`;
}

function hostedUrl(url: URL) {
  const canonical = canonicalGuideUrl(url);
  if (!canonical) return null;
  const next = new URL(canonical, url.origin);
  const page = matchGuidePath(next.pathname);
  if (page?.id === "components") return resolveComponentRedirect(next) ?? canonical;
  if (page?.id === "workflows") return "/playbook";
  if (page?.id === "motion-comparison") return "/components";
  if (page?.id === "motion") return resolveMotionRedirect(next);
  return canonical;
}

const BrandPage = lazy(() => import("./brand").then((m) => ({ default: m.BrandPage })));
const SystemGuide = lazy(() => import("./guides/system").then((m) => ({ default: m.SystemGuide })));
const DesignSources = lazy(() =>
  import("./guides/library").then((m) => ({ default: m.DesignSources })),
);
const AdoptionGuide = lazy(() =>
  import("./guides/adoption").then((m) => ({ default: m.AdoptionGuide })),
);
const Playbook = lazy(() => import("./guides/playbook").then((m) => ({ default: m.Playbook })));
const EmojiGallery = lazy(() =>
  import("./guides/emoji").then((m) => ({ default: m.EmojiGallery })),
);
const Catalog = lazy(() => import("./components").then((m) => ({ default: m.Components })));
const Templates = lazy(() => import("./templates").then((m) => ({ default: m.Templates })));
const Examples = lazy(() => import("./examples").then((m) => ({ default: m.Examples })));
const AgentFamily = lazy(() => import("./agents").then((m) => ({ default: m.AgentFamily })));
const destinations = guidePages
  .filter((page) => ["system", "components", "templates", "examples"].includes(page.id))
  .map((page) => ({ id: page.id, label: page.title, href: page.path }));
type Appearance = "light" | "dark";

function currentUrl() {
  return hostedUrl(currentLocationUrl()) ?? currentLocationPath();
}

const startingUrl = currentUrl();
if (startingUrl !== currentLocationPath()) {
  replaceLocationUrl(startingUrl);
}

function loadAppearance(): Appearance {
  try {
    const saved = localStorage.getItem("yogurt-guide-appearance");
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    /* A private session can still use the system appearance. */
  }
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

const initialAppearance = loadAppearance();
document.documentElement.dataset.appearance = initialAppearance;

function alignPage(url: URL, focusHeading: boolean) {
  const main = document.getElementById("guide-content");
  let target: HTMLElement | null = null;
  if (url.hash.length > 1) {
    try {
      target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    } catch {
      /* Ignore an invalid fragment. */
    }
  }
  if (target) {
    if (target === main) target.focus({ preventScroll: true });
    target.scrollIntoView();
    return;
  }
  if (!focusHeading) return;
  const heading = main?.querySelector<HTMLElement>("h1");
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  } else main?.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function GuideContent({
  id,
  appearance,
  material,
  onMaterialChange,
  href,
}: {
  id: string;
  appearance: Appearance;
  material: SurfaceMaterial;
  onMaterialChange: (next: SurfaceMaterial) => void;
  href: string;
}) {
  const previousHref = useRef(startingUrl);
  useLayoutEffect(() => {
    const next = resolveLocationUrl(href);
    const previous = resolveLocationUrl(previousHref.current);
    previousHref.current = href;
    const frame = requestAnimationFrame(() => alignPage(next, previous.pathname !== next.pathname));
    return () => cancelAnimationFrame(frame);
  }, [href]);

  const url = resolveLocationUrl(href);
  switch (id) {
    case "brand":
      return <BrandPage />;
    case "system":
      return <SystemGuide />;
    case "library":
      return <DesignSources />;
    case "adoption":
      return <AdoptionGuide />;
    case "playbook":
      return <Playbook key={url.search} />;
    case "emoji":
      return <EmojiGallery key={url.search} />;
    case "components":
      return (
        <Catalog
          guideAppearance={appearance}
          guideMaterial={material}
          onGuideMaterialChange={onMaterialChange}
          url={url}
        />
      );
    case "templates":
      return (
        <Templates key={url.pathname} id={url.pathname.split("/")[2]} appearance={appearance} />
      );
    case "examples":
      return (
        <Examples
          key={url.pathname}
          id={url.pathname.split("/")[2]}
          appearance={appearance}
          material={material}
        />
      );
    case "agents":
      return (
        <div className="guide-agents">
          <AgentFamily />
        </div>
      );
    default:
      return (
        <main>
          <PageHeader title="Guide page not found" action={<Link href="/">Go to Yogurt</Link>} />
        </main>
      );
  }
}

function isPlainPrimaryClick(event: MouseEvent): boolean {
  return !(
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.altKey ||
    event.ctrlKey ||
    event.shiftKey
  );
}

function findInternalLinkUrl(event: MouseEvent): string | null {
  if (!isPlainPrimaryClick(event)) return null;
  const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
  if (!(link instanceof HTMLAnchorElement)) return null;
  if ((link.target && link.target !== "_self") || link.hasAttribute("download")) return null;
  const target = new URL(link.href);
  return target.origin === readLocationOrigin() ? hostedUrl(target) : null;
}

function Guide() {
  const [href, setHref] = useState(startingUrl);
  const [appearance, setAppearance] = useState(initialAppearance);
  const [material, setMaterial] = useState<SurfaceMaterial>("neutral");
  const [menu, setMenu] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [navMarkSweep, setNavMarkSweep] = useState(0);
  const url = resolveLocationUrl(href);
  const page = matchGuidePath(url.pathname);
  const id = page?.id ?? "missing";

  useLayoutEffect(() => {
    document.documentElement.dataset.appearance = appearance;
  }, [appearance]);

  function navigateTo(nextHref: string) {
    if (nextHref !== currentUrl()) {
      pushLocationUrl(nextHref);
      startTransition(() => setHref(currentUrl()));
    }
    setMenu(false);
    setSearchOpen(false);
    setSearchQuery("");
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return;
      if (id === "examples") return;
      event.preventDefault();
      setSearchOpen(true);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [id]);

  const searchResults = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    if (!term) return globalSearchItems.slice(0, 14);
    return globalSearchItems
      .filter((item) => `${item.title} ${item.detail}`.toLowerCase().includes(term))
      .slice(0, 20);
  }, [searchQuery]);

  useEffect(() => {
    function followLocation() {
      startTransition(() => setHref(currentUrl()));
      setMenu(false);
    }
    function followLink(event: MouseEvent) {
      const canonical = findInternalLinkUrl(event);
      if (!canonical) return;
      event.preventDefault();
      if (canonical !== currentUrl()) {
        pushLocationUrl(canonical);
        followLocation();
      } else {
        setMenu(false);
        const next = resolveLocationUrl(canonical);
        requestAnimationFrame(() => alignPage(next, !next.hash));
      }
    }
    const unsubscribeLocation = subscribeLocation(followLocation);
    document.addEventListener("click", followLink);
    return () => {
      document.removeEventListener("click", followLink);
      unsubscribeLocation();
    };
  }, []);

  useEffect(() => {
    document.title =
      id === "brand"
        ? "Yogurt · OpenBoa design system"
        : `${page?.title ?? "Page not found"} · Yogurt`;
  }, [id, page?.title]);

  function toggleAppearance() {
    const next = appearance === "dark" ? "light" : "dark";
    try {
      localStorage.setItem("yogurt-guide-appearance", next);
    } catch {
      /* The current session retains the selection. */
    }
    runViewportShutter(
      () => {
        document.documentElement.dataset.appearance = next;
        flushSync(() => setAppearance(next));
      },
      { direction: next === "dark" ? "rtl" : "ltr", durationMs: 460 },
    );
  }

  function changeMaterial(nextMaterial: SurfaceMaterial) {
    if (nextMaterial === material) return;
    runViewportShutter(
      () => {
        flushSync(() => setMaterial(nextMaterial));
      },
      { direction: "ltr", durationMs: 380 },
    );
  }

  const active = page?.parent ?? id;
  return (
    <Yogurt appearance={appearance} material={material} className="guide-shell">
      <Link className="guide-skip" href="#guide-content">
        Skip to content
      </Link>
      <div className="guide-masthead-wrap">
        <Navbar
          variant="sections"
          className="guide-masthead"
          label="Yogurt guide"
          destinations={destinations}
          current={active}
          currentKind={active === id ? "page" : "location"}
          expanded={menu}
          onExpandedChange={setMenu}
          identity={
            <Link
              href="/"
              className="guide-identity"
              aria-label="Yogurt home"
              onClick={() => setNavMarkSweep((n) => n + 1)}
            >
              <ProjectMark
                project="yogurt"
                face="geometric"
                entryDelayMs={280}
                sweepNonce={navMarkSweep}
                label=""
                size={24}
              />
              Yogurt
            </Link>
          }
          action={
            <Inline gap={6} wrap={false} align="center" className="guide-global-controls">
              <Button
                emphasis="soft"
                size="compact"
                className="guide-kbd-button"
                aria-label="Search guide"
                onClick={() => setSearchOpen(true)}
              >
                ⌘K
              </Button>
              <span className="guide-material-desktop">
                <SegmentedControl
                  label="Surface material"
                  value={material}
                  onValueChange={(next) => {
                    const matched = materials.find((item) => item.id === next);
                    if (matched) changeMaterial(matched.id);
                  }}
                  options={[...materials]}
                />
              </span>
              <span className="guide-material-compact">
                <ActionMenu
                  label="Surface material"
                  triggerText={materials.find((item) => item.id === material)?.label ?? "Neutral"}
                  triggerSize="compact"
                  items={[...materials]}
                  onSelect={(next) => {
                    const matched = materials.find((item) => item.id === next);
                    if (matched) changeMaterial(matched.id);
                  }}
                />
              </span>
              <IconButton
                size="compact"
                icon={appearance === "dark" ? "sun" : "moon"}
                label={appearance === "dark" ? "Use light appearance" : "Use dark appearance"}
                onClick={toggleAppearance}
              />
            </Inline>
          }
        />
      </div>
      <div id="guide-content" className="guide-content" tabIndex={-1}>
        <CausalShutter mode="optical" triggerKey={url.pathname} decodeText={false}>
          <Suspense
            fallback={
              <Text className="guide-loading" role="status">
                Loading guide…
              </Text>
            }
          >
            <GuideContent
              id={id}
              appearance={appearance}
              material={material}
              onMaterialChange={changeMaterial}
              href={href}
            />
          </Suspense>
        </CausalShutter>
      </div>
      <Dialog title="Search Yogurt" open={searchOpen} onOpenChange={setSearchOpen}>
        <Stack gap={12}>
          <SearchField
            label="Search components, patterns and guides"
            placeholder="Search components, patterns, tokens…"
            hiddenLabel
            size="compact"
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
    </Yogurt>
  );
}

const root = document.getElementById("yogurt-guide");
if (root) createRoot(root).render(<Guide />);
