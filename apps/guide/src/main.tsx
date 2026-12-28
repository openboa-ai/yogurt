import {
  Button,
  CausalShutter,
  IconButton,
  Inline,
  Link,
  Navbar,
  PageHeader,
  ProjectMark,
  runViewportShutter,
  Text,
  Yogurt,
} from "@openboa/yogurt";
import {
  lazy,
  Suspense,
  startTransition,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import "@openboa/yogurt/core.css";
import "./shell.css";
import blocks from "@openboa/yogurt/blocks";
import { canonicalGuideUrl, guidePages, matchGuidePath } from "../guide-routes.mjs";
import { componentAliases, motionDestinations } from "./components/component-previews";
import {
  currentLocationPath,
  currentLocationUrl,
  pushLocationUrl,
  readLocationOrigin,
  replaceLocationUrl,
  resolveLocationUrl,
  subscribeLocation,
} from "./routing";

const blockIds = new Set(blocks.map((block) => block.id));

const GuideSearch = lazy(() => import("./guide-search").then((m) => ({ default: m.GuideSearch })));

function resolveComponentRedirect(next: URL): string | null {
  const slug = next.pathname.split("/")[2];
  if (!slug) return null;
  const alias = componentAliases.get(slug);
  if (alias) return `/components/${alias}${next.search}${next.hash}`;
  if (blockIds.has(slug)) {
    return `/patterns/${slug}${next.search}${next.hash}`;
  }
  return null;
}

function resolveMotionRedirect(next: URL): string {
  const example = next.pathname.split("/")[2] || next.hash.slice(1);
  const id = motionDestinations.get(example);
  if (!id) return "/components";
  const search = new URLSearchParams(next.search);
  search.set("preview", example);
  return `/components/${id}?${search}`;
}

function hostedUrl(url: URL) {
  const canonical = canonicalGuideUrl(url);
  if (!canonical) return null;
  const next = new URL(canonical, url.origin);
  if (/^\/(components|patterns)\/conversation-panel\/?$/.test(next.pathname))
    return `/patterns/work-direction${next.search}${next.hash}`;
  const page = matchGuidePath(next.pathname);
  if (page?.id === "components") return resolveComponentRedirect(next) ?? canonical;
  if (page?.id === "workflows") return "/playbook";
  if (page?.id === "motion-comparison") return "/components";
  if (page?.id === "motion") return resolveMotionRedirect(next);
  return canonical;
}

const BrandPage = lazy(() => import("./brand/brand").then((m) => ({ default: m.BrandPage })));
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
const Catalog = lazy(() =>
  import("./components/components").then((m) => ({ default: m.Components })),
);
const Templates = lazy(() =>
  import("./patterns/templates").then((m) => ({ default: m.Templates })),
);
const Examples = lazy(() => import("./examples/examples").then((m) => ({ default: m.Examples })));
const AgentFamily = lazy(() =>
  import("./agents/agent-family").then((m) => ({ default: m.AgentFamily })),
);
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
  href,
}: {
  id: string;
  appearance: Appearance;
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
      return <Catalog guideAppearance={appearance} url={url} />;
    case "templates":
      return (
        <Templates key={url.pathname} id={url.pathname.split("/")[2]} appearance={appearance} />
      );
    case "examples":
      return (
        <Examples key={url.pathname} id={url.pathname.split("/")[2]} appearance={appearance} />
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
  const [menu, setMenu] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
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

  const active = page?.parent ?? id;
  return (
    <Yogurt appearance={appearance} className="guide-shell">
      <Link presentation="skip" href="#guide-content">
        Skip to content
      </Link>
      <div className="guide-masthead-wrap">
        <Navbar
          variant="sections"
          className="guide-masthead"
          placement="page"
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
              presentation="block"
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
              <Text variant="card">Yogurt</Text>
            </Link>
          }
          action={
            <Inline wrap={false} className="guide-global-controls">
              <Button emphasis="soft" aria-label="Search guide" onClick={() => setSearchOpen(true)}>
                ⌘K
              </Button>
              <IconButton
                icon={appearance === "dark" ? "sun" : "moon"}
                label={appearance === "dark" ? "Use light appearance" : "Use dark appearance"}
                onClick={toggleAppearance}
              />
            </Inline>
          }
        />
      </div>
      <div id="guide-content" className="guide-content" tabIndex={-1}>
        <CausalShutter mode="optical" triggerKey={id === "components" ? id : url.pathname}>
          <Suspense
            fallback={
              <Text className="guide-loading" role="status">
                Loading guide…
              </Text>
            }
          >
            <GuideContent id={id} appearance={appearance} href={href} />
          </Suspense>
        </CausalShutter>
      </div>
      {searchOpen && (
        <Suspense fallback={<Text role="status">Loading search…</Text>}>
          <GuideSearch navigateTo={navigateTo} onClose={() => setSearchOpen(false)} />
        </Suspense>
      )}
    </Yogurt>
  );
}

const root = document.getElementById("yogurt-guide");
if (root) createRoot(root).render(<Guide />);
