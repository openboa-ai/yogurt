export function readLocationHash(): string {
  return typeof location === "undefined" ? "" : location.hash;
}

export function readLocationSearch(): string {
  return typeof location === "undefined" ? "" : location.search;
}

export function readLocationOrigin(): string {
  return typeof location === "undefined" ? "http://localhost" : location.origin;
}

export function currentLocationPath(): string {
  return typeof location === "undefined"
    ? "/"
    : location.pathname + location.search + location.hash;
}

export function currentLocationUrl(): URL {
  return new URL(typeof location === "undefined" ? "http://localhost/" : location.href);
}

export function resolveLocationUrl(href: string): URL {
  return new URL(href, readLocationOrigin());
}

export function pushLocationUrl(url: string): void {
  if (typeof history !== "undefined") history.pushState(null, "", url);
}

export function replaceLocationUrl(url: string): void {
  if (typeof history !== "undefined") history.replaceState(history.state, "", url);
}

export function subscribeLocation(
  listener: () => void,
  options: { popstate?: boolean; hashchange?: boolean } = {},
): () => void {
  if (typeof window === "undefined") return () => undefined;
  const { popstate = true, hashchange = true } = options;
  if (popstate) window.addEventListener("popstate", listener);
  if (hashchange) window.addEventListener("hashchange", listener);
  return () => {
    if (hashchange) window.removeEventListener("hashchange", listener);
    if (popstate) window.removeEventListener("popstate", listener);
  };
}

export function sectionHref(section: "components", id: string) {
  return `/${section}/${encodeURIComponent(id)}`;
}
