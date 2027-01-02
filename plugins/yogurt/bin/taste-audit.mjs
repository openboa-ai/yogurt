// Philosophy, brand, and materiality sensors for inspect-ui.mjs (Yogurt 3.0).
// Evaluates inside the live Chromium viewport in < 15 ms with zero extra launches.

export const TASTE_AUDIT_EXPRESSION = `(function yogurtTasteAudit() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  function isVisible(el) {
    if (!el || !el.getBoundingClientRect) return false;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  }

  function describeEl(el) {
    const tag = el.tagName.toLowerCase();
    const cls = typeof el.className === "string" ? el.className.trim().split(/\\s+/).slice(0, 2).join(".") : "";
    const txt = (el.innerText || el.textContent || "").trim().replace(/\\s+/g, " ").slice(0, 28);
    return tag + (cls ? "." + cls : "") + (txt ? '("' + txt + '")' : "");
  }

  function parseRgba(str) {
    if (!str || str === "none" || str === "transparent") return null;
    const m = str.match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)(?:,\\s*([\\d.]+))?\\)/);
    if (!m) return null;
    return {
      r: Number(m[1]),
      g: Number(m[2]),
      b: Number(m[3]),
      a: m[4] !== undefined ? parseFloat(m[4]) : 1,
    };
  }

  function relLum(c) {
    const chan = (v) => {
      const n = v / 255;
      return n <= 0.03928 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * chan(c.r) + 0.7152 * chan(c.g) + 0.0722 * chan(c.b);
  }

  function contrast(a, b) {
    const l1 = relLum(a);
    const l2 = relLum(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  function resolveBackdrop(el) {
    let cur = el;
    while (cur && cur.nodeType === 1) {
      const c = parseRgba(getComputedStyle(cur).backgroundColor);
      if (c && c.a >= 0.85) return c;
      cur = cur.parentElement;
    }
    return { r: 252, g: 252, b: 253, a: 1 };
  }

  // 1. Zero colored borders on HTML containers, cards, notices, badges, and panels.
  const coloredBorders = [];
  const borderSelectors = "div, section, article, aside, form, header, footer, li, .yg-card, .yg-notice, .yg-badge";
  for (const el of document.querySelectorAll(borderSelectors)) {
    if (coloredBorders.length >= 4 || !isVisible(el)) continue;
    const cls = typeof el.className === "string" ? el.className : "";
    if (cls.includes("work-encoder-dot") || el.closest("svg")) continue;
    const cs = getComputedStyle(el);
    const sides = [
      [parseFloat(cs.borderTopWidth), cs.borderTopStyle, cs.borderTopColor],
      [parseFloat(cs.borderRightWidth), cs.borderRightStyle, cs.borderRightColor],
      [parseFloat(cs.borderBottomWidth), cs.borderBottomStyle, cs.borderBottomColor],
      [parseFloat(cs.borderLeftWidth), cs.borderLeftStyle, cs.borderLeftColor],
    ];
    for (const [w, st, colStr] of sides) {
      if (!Number.isFinite(w) || w < 0.75 || st === "none") continue;
      const c = parseRgba(colStr);
      if (!c || c.a < 0.25) continue;
      const spread = Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b);
      if (spread >= 30) {
        coloredBorders.push({ el: describeEl(el), color: colStr });
        break;
      }
    }
  }

  // 2. Zero pure glare #FFFFFF / #000000 backgrounds on root, canvas, or major surfaces.
  const pureGlareSurfaces = [];
  for (const el of [document.documentElement, document.body, ...document.querySelectorAll("main, .work-spread, .yg-card, section, article")]) {
    if (pureGlareSurfaces.length >= 4 || !el || !el.getBoundingClientRect) continue;
    const r = el.getBoundingClientRect();
    if (el !== document.documentElement && el !== document.body && (r.width < 160 || r.height < 70)) continue;
    const c = parseRgba(getComputedStyle(el).backgroundColor);
    if (!c || c.a < 0.95) continue;
    const isPureWhite = c.r === 255 && c.g === 255 && c.b === 255;
    const isPureBlack = c.r === 0 && c.g === 0 && c.b === 0;
    if (isPureWhite || isPureBlack) {
      pureGlareSurfaces.push({ el: describeEl(el), color: isPureWhite ? "#ffffff" : "#000000" });
    }
  }

  // 3. Single-layer surface containment: zero card-in-card nesting (.yg-card .yg-card).
  const nestedCards = [];
  for (const inner of document.querySelectorAll(".yg-card .yg-card")) {
    if (nestedCards.length >= 4 || !isVisible(inner)) continue;
    nestedCards.push(describeEl(inner));
  }

  // 4. Semiotic badge silence: count visible badges above the fold on desktop.
  let badgesAboveFold = 0;
  for (const b of document.querySelectorAll(".yg-badge")) {
    if (!isVisible(b)) continue;
    const r = b.getBoundingClientRect();
    if (r.top >= 0 && r.top < vh) badgesAboveFold++;
  }

  // 5. Singular focal commitment: at most 1 filled Matte Orange CTA per decision zone.
  const brandButtons = [];
  for (const btn of document.querySelectorAll("button, [role='button']")) {
    if (!isVisible(btn) || btn.disabled || btn.getAttribute("aria-disabled") === "true") continue;
    const isBrandAttr = btn.getAttribute("data-tone") === "brand" && btn.getAttribute("data-emphasis") === "filled";
    const bg = parseRgba(getComputedStyle(btn).backgroundColor);
    const isMatteOrange = Boolean(bg && bg.a >= 0.85 && bg.r >= 195 && bg.g >= 95 && bg.g <= 155 && bg.b <= 75);
    if (isBrandAttr || isMatteOrange) {
      const r = btn.getBoundingClientRect();
      const zone = btn.closest("form, .yg-card, .work-decision, section, article, main") || document.body;
      brandButtons.push({
        label: (btn.innerText || btn.getAttribute("aria-label") || "").trim().slice(0, 28),
        aboveFold: r.top >= 0 && r.bottom <= vh,
        zone,
      });
    }
  }
  const zoneCounts = new Map();
  for (const b of brandButtons) {
    zoneCounts.set(b.zone, (zoneCounts.get(b.zone) || 0) + 1);
  }
  const offendingZones = new Set(
    [...zoneCounts.entries()].filter(([, count]) => count >= 2).map(([zone]) => zone),
  );
  const competingBrandCtas =
    offendingZones.size > 0
      ? brandButtons
          .filter((b) => offendingZones.has(b.zone))
          .map((b) => b.label)
          .filter(Boolean)
          .slice(0, 4)
      : [];

  // 6. SVG figure-ground non-text contrast (>= 2.5 calibrated guard for 3:1 target).
  const lowContrastSvgMarks = [];
  for (const svg of document.querySelectorAll("svg")) {
    if (lowContrastSvgMarks.length >= 4 || !isVisible(svg)) continue;
    if (svg.closest("button, [role='button'], .yg-badge, .yg-icon, .work-capacity")) continue;
    const sr = svg.getBoundingClientRect();
    if (sr.width <= 64 || sr.height <= 50) continue;
    const svgArea = sr.width * sr.height;
    const backdrop = resolveBackdrop(svg);
    const textBoxes = Array.from(svg.querySelectorAll("text"))
      .filter(isVisible)
      .map((t) => t.getBoundingClientRect());

    const shapes = Array.from(svg.querySelectorAll("rect, circle, polygon")).filter(isVisible);
    const shapeInfo = shapes.map((sh, idx) => {
      const r = sh.getBoundingClientRect();
      const cs = getComputedStyle(sh);
      const effOp = parseFloat(cs.fillOpacity || "1") * parseFloat(cs.opacity || "1");
      const fill = parseRgba(cs.fill);
      const fillRatio = fill && fill.a >= 0.7 && effOp >= 0.65 ? contrast(fill, backdrop) : null;
      const stroke = parseRgba(cs.stroke);
      const sw = parseFloat(cs.strokeWidth || "0");
      const strokeRatio = stroke && stroke.a >= 0.6 && sw >= 1 ? contrast(stroke, backdrop) : 1;
      return { sh, idx, r, cs, effOp, fill, fillRatio, strokeRatio };
    });

    for (const item of shapeInfo) {
      if (lowContrastSvgMarks.length >= 4) break;
      const { sh, idx, r, cs, effOp, fill, fillRatio, strokeRatio } = item;
      const area = r.width * r.height;
      if (r.width < 10 || r.height < 8 || area > svgArea * 0.35) continue;
      if (effOp < 0.65 || !fill || fill.a < 0.7 || fillRatio == null) continue;
      const overlapsText = textBoxes.some(
        (tb) => Math.min(tb.right, r.right) - Math.max(tb.left, r.left) >= 4 &&
                Math.min(tb.bottom, r.bottom) - Math.max(tb.top, r.top) >= 4,
      );
      if (overlapsText) continue;
      // Exclude background tracks/tiles when a later higher-contrast foreground mark sits inside/over them.
      const hasForegroundOverlay = shapeInfo.some((other) => {
        if (other.idx <= idx) return false;
        if ((other.fillRatio ?? 1) < 2.5 && other.strokeRatio < 2.5) return false;
        const ox = Math.min(other.r.right, r.right) - Math.max(other.r.left, r.left);
        const oy = Math.min(other.r.bottom, r.bottom) - Math.max(other.r.top, r.top);
        return ox >= 4 && oy >= 4;
      });
      if (hasForegroundOverlay) continue;
      if (fillRatio < 2.5 && strokeRatio < 2.5) {
        lowContrastSvgMarks.push({
          tag: sh.tagName.toLowerCase(),
          fill: cs.fill,
          ratio: Number(fillRatio.toFixed(2)),
        });
      }
    }
  }

  // 7. Desktop card inner-truncation / hidden-overflow copy check.
  const innerTruncations = [];
  if (vw >= 900) {
    const scope = ":is(.yg-card, .work-card, .work-workbench-inspector, .work-subject)";
    for (const el of document.querySelectorAll(scope + " :is(p, span, dd, dt, li, strong, div)")) {
      if (innerTruncations.length >= 4 || !isVisible(el)) continue;
      if (el.closest("code, pre, table, svg, .work-table-scroll, [role='tablist'], .yg-segment, button")) continue;
      const cs = getComputedStyle(el);
      if (cs.overflowX !== "hidden" && cs.overflowX !== "clip") continue;
      if (el.clientWidth < 60 || el.clientHeight < 12) continue;
      const directText = Array.from(el.childNodes)
        .filter((n) => n.nodeType === 3)
        .map((n) => (n.nodeValue || "").trim())
        .join(" ");
      if (!directText || directText.length < 6) continue;
      if (el.scrollWidth > el.clientWidth + 6) {
        innerTruncations.push({
          el: describeEl(el),
          scrollW: Math.round(el.scrollWidth),
          clientW: Math.round(el.clientWidth),
        });
      }
    }
  }

  return {
    coloredBorders,
    pureGlareSurfaces,
    nestedCards,
    badgesAboveFold,
    competingBrandCtas,
    lowContrastSvgMarks,
    innerTruncations,
  };
})()`;

export function collectTasteIssues(taste, issues) {
  if (!taste) return;
  if (taste.coloredBorders?.length) {
    const list = taste.coloredBorders.map((b) => `${b.el} (${b.color})`).join("; ");
    issues.push(
      `brand: ${taste.coloredBorders.length} colored HTML border(s) violate Yogurt 3.0 silent chrome (${list}) — use achromatic var(--yg-border-subtle) or spacing/Z-depth instead`,
    );
  }
  if (taste.pureGlareSurfaces?.length) {
    const list = taste.pureGlareSurfaces.map((s) => `${s.el} (${s.color})`).join("; ");
    issues.push(
      `brand: pure ${list} surface glare detected — bind var(--yg-canvas), var(--yg-raised), or var(--yg-surface-list) instead of #ffffff/#000000`,
    );
  }
  if (taste.nestedCards?.length) {
    issues.push(
      `composition: card-in-card nesting (.yg-card .yg-card) detected (${taste.nestedCards.join(", ")}) — keep single-layer unibody containment with spacing and UI.Divider`,
    );
  }
  if ((taste.badgesAboveFold || 0) > 10) {
    issues.push(
      `semiotics: ${taste.badgesAboveFold} visible badges above the fold — suppress routine-state pills ("Ready", "Active") and use aligned UI.Table columns or UI.RecordFacts`,
    );
  }
  if (taste.competingBrandCtas?.length) {
    issues.push(
      `brand: multiple filled Matte Orange commitment CTAs competing (${taste.competingBrandCtas.join(", ")}) — reserve tone="brand" emphasis="filled" for at most ONE primary commitment per decision zone`,
    );
  }
  if (taste.lowContrastSvgMarks?.length) {
    const list = taste.lowContrastSvgMarks
      .map((m) => `${m.tag} ${m.fill} (${m.ratio}:1)`)
      .join("; ");
    issues.push(
      `contrast: ${taste.lowContrastSvgMarks.length} low-contrast SVG data mark(s) (<2.5:1 against surface: ${list}) — use var(--yg-brand), var(--yg-text), or var(--yg-chart-1..4) for >= 3:1 legibility`,
    );
  }
  if (taste.innerTruncations?.length) {
    const list = taste.innerTruncations
      .map((c) => `${c.el} ${c.scrollW}px>${c.clientW}px`)
      .join("; ");
    issues.push(
      `desktop: clipped/truncated text inside card (${list}) — allow natural wrapping or widen the column instead of hiding overflow`,
    );
  }
}
