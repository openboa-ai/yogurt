import { motionCell } from "../foundation/motion-cells.js";
import { SWEEP_STEP_MS } from "../foundation/optical.js";
import { advanceSprings, SPRING_PRESETS, snap, springPreset } from "../foundation/spring-motion.js";

export function animateTabMarker(
  marker: HTMLElement,
  group: HTMLElement,
  profile: "underline" | "pill" | "dock",
) {
  const dock = profile === "dock";
  const left = springPreset(0, dock ? "smooth" : "snappy");
  const edge = springPreset(0, dock ? "smooth" : "gentle");
  const sides = [left, edge];
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  let active: HTMLButtonElement | null = null;
  let observedTab: HTMLButtonElement | null = null;
  let frame = 0;
  let last = 0;
  let y = 0;
  let disposed = false;

  function measure() {
    if (!active) return;
    left.target = active.offsetLeft;
    edge.target = active.offsetLeft + active.offsetWidth;
    y = active.offsetTop;
    marker.style.setProperty("--yg-selection-height", `${active.offsetHeight}px`);
    marker.style.setProperty("--yg-selection-y", `${y}px`);
  }
  function paintMarker() {
    marker.style.setProperty("--yg-selection-x", `${left.position}px`);
    const width = edge.position - left.position;
    marker.style.setProperty("--yg-selection-width", `${Math.max(0, width)}px`);
    if (profile !== "pill") return;
    // Each side exposes one step of travel, rounded to whole Bayer cells.
    // Spring velocity also carries an interrupted reversal through zero.
    const cell = motionCell.detail;
    const limit = Math.min(8, Math.max(0, Math.floor(width / (2 * cell))));
    const depth = (velocity: number) =>
      Math.min(limit, Math.round((Math.abs(velocity) * SWEEP_STEP_MS) / (1000 * cell))) * cell;
    marker.style.setProperty("--yg-edge-left", `${depth(left.velocity)}px`);
    marker.style.setProperty("--yg-edge-right", `${depth(edge.velocity)}px`);
  }
  function tick(now: number) {
    const elapsed = (now - last) / 1000;
    last = now;
    // Bound the remaining excursion using spring energy, including velocity
    // at a target crossing. Stop blending once both edges are subpixel.
    const tolerance = 0.25 / Math.max(1, window.devicePixelRatio);
    const moving =
      advanceSprings(sides, elapsed) &&
      sides.some(
        (side) =>
          Math.hypot(side.position - side.target, side.velocity / Math.sqrt(side.stiffness)) >
          tolerance,
      );
    if (!moving) {
      syncAnimation(true);
      return;
    }
    paintMarker();
    frame = requestAnimationFrame(tick);
  }
  function clearActive() {
    cancelAnimationFrame(frame);
    frame = 0;
    active = null;
    if (observedTab) {
      size.unobserve(observedTab);
      observedTab = null;
    }
    marker.removeAttribute("data-ready");
    marker.removeAttribute("data-moving");
  }
  function observeTab(next: HTMLButtonElement) {
    if (observedTab === next) return;
    if (observedTab) size.unobserve(observedTab);
    size.observe(next);
    observedTab = next;
  }
  function configureSprings(direction: boolean) {
    const lead = direction ? edge : left;
    const trail = direction ? left : edge;
    lead.stiffness = SPRING_PRESETS.snappy.stiffness;
    lead.damping = SPRING_PRESETS.snappy.damping;
    trail.stiffness = SPRING_PRESETS.gentle.stiffness;
    trail.damping = SPRING_PRESETS.gentle.damping;
  }
  function syncAnimation(shouldSnap: boolean) {
    marker.setAttribute("data-ready", "");
    if (shouldSnap) {
      marker.removeAttribute("data-moving");
      snap(left, left.target);
      snap(edge, edge.target);
      paintMarker();
      cancelAnimationFrame(frame);
      frame = 0;
    } else if (!frame) {
      if (profile === "pill") marker.setAttribute("data-moving", "");
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function refresh() {
    if (disposed) return;
    const next = group.querySelector<HTMLButtonElement>(':scope > button[aria-selected="true"]');
    if (!next?.offsetWidth) {
      clearActive();
      return;
    }
    const prev = active;
    const changed = next !== prev;
    const previousRow = y;
    const direction = next.offsetLeft >= left.position;
    active = next;
    observeTab(next);
    measure();
    if (!dock && changed) configureSprings(direction);
    // Observing the new tab queues an initial resize. Keep the running spring's velocity.
    syncAnimation(media.matches || !prev || (!changed && !frame) || previousRow !== y);
  }

  const mutations = new MutationObserver(refresh);
  mutations.observe(group, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["aria-selected", "dir"],
  });
  // An inherited direction change can mirror positions without resizing the rail.
  for (let parent = group.parentElement; parent; parent = parent.parentElement) {
    mutations.observe(parent, { attributeFilter: ["dir"] });
  }
  const size = new ResizeObserver(refresh);
  size.observe(group);
  media.addEventListener("change", refresh);
  void group.ownerDocument.fonts?.ready.then(refresh, () => undefined);
  refresh();
  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    mutations.disconnect();
    size.disconnect();
    media.removeEventListener("change", refresh);
  };
}
