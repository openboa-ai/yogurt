"use client";
import {
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
  ScrollArea as SDKScrollArea,
} from "@ui-sdk/react/scroll-area";
import type { ComponentProps, CSSProperties, HTMLAttributes, ReactNode } from "react";
import { createElement } from "react";

export type Appearance = "auto" | "light" | "dark";
export type Material = "neutral" | "paper" | "mist";
export type Density = "compact" | "default" | "comfortable" | "regular" | "spacious";
export type Contrast = "standard" | "high";
export type MarketConvention = "western" | "kr";
export type Tone = "neutral" | "brand" | "success" | "warning" | "danger" | "accent";
export type Size = "compact" | "regular" | "touch";
export type ControlSize = Size | "comfortable" | "spacious";
export type SurfaceElevation = "groove" | "recessed" | "ground" | "raised" | "thumb" | "outlined";

export interface Option {
  id: string;
  label: string;
  disabled?: boolean;
  description?: string;
}

type Box = HTMLAttributes<HTMLDivElement>;

export function cx(...values: (string | undefined | false)[]) {
  return values.filter(Boolean).join(" ");
}

export type CssVars = Record<`--${string}`, string | number | undefined>;

export function cssVars(vars: CssVars, base?: CSSProperties): CSSProperties {
  const merged: CSSProperties = { ...base };
  Object.assign(merged, vars);
  return merged;
}

export {
  runViewportShutter,
  type ViewportShutterOptions,
} from "./bayer-shutter.js";
export {
  advanceSprings,
  playSprings,
  SPRING_PRESETS,
  type Spring,
  type SpringPresetName,
  snap,
  spring,
  springPreset,
} from "./spring-motion.js";

function normalizeDensity(density?: Density): "compact" | "default" | "comfortable" | undefined {
  if (!density) return undefined;
  if (density === "regular") return "default";
  if (density === "spacious") return "comfortable";
  return density;
}

export function Yogurt({
  appearance = "auto",
  material = "neutral",
  density = "default",
  contrast = "standard",
  marketConvention = "western",
  className,
  ...props
}: Box & {
  appearance?: Appearance;
  material?: Material;
  density?: Density;
  contrast?: Contrast;
  marketConvention?: MarketConvention;
}) {
  return (
    <div
      {...props}
      className={cx("yg-root", className)}
      data-appearance={appearance}
      data-material={material}
      data-density={normalizeDensity(density)}
      data-contrast={contrast === "high" ? "high" : undefined}
      data-market-convention={marketConvention !== "western" ? marketConvention : undefined}
    />
  );
}

type TextProps = (
  | (ComponentProps<"span"> & { as?: "span" })
  | (ComponentProps<"p"> & { as: "p" })
  | (ComponentProps<"code"> & { as: "code" })
) & {
  variant?: "body" | "reading" | "help" | "meta" | "cap" | "label";
  mono?: boolean;
  tabular?: boolean;
};

export function Text({
  as = "span",
  variant = "body",
  mono,
  tabular,
  className,
  ...props
}: TextProps) {
  return createElement(as, {
    ...props,
    className: cx("yg-text", className),
    "data-type": variant,
    "data-mono": mono || as === "code" ? "true" : undefined,
    "data-tabular": tabular ? "true" : undefined,
  });
}

export function Heading({
  level = 2,
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement> & { level?: 1 | 2 | 3 | 4 | 5 | 6 }) {
  return createElement(`h${level}`, {
    ...props,
    "data-level": level,
    className: cx("yg-heading", className),
  });
}

type GapStep = 2 | 4 | 6 | 8 | 10 | 12 | 16 | 20 | 24 | 32 | 40 | 48 | 64;
type Layout = Box & { gap?: GapStep };

function layoutStyle(gap: Layout["gap"], style?: CSSProperties) {
  return cssVars({ "--yg-gap": `var(--boa-space-${gap})` }, style);
}

export function Stack({
  gap = 8,
  align,
  className,
  style,
  ...props
}: Layout & { align?: "stretch" | "start" | "center" | "end" }) {
  return (
    <div
      {...props}
      className={cx("yg-stack", className)}
      data-align={align}
      style={layoutStyle(gap, style)}
    />
  );
}

export function Inline({
  gap = 8,
  align,
  justify,
  wrap = true,
  className,
  style,
  ...props
}: Layout & {
  align?: "start" | "center" | "end" | "baseline" | "stretch";
  justify?: "start" | "center" | "end" | "between";
  wrap?: boolean;
}) {
  return (
    <div
      {...props}
      className={cx("yg-inline", className)}
      data-align={align}
      data-justify={justify}
      data-wrap={wrap ? undefined : "false"}
      style={layoutStyle(gap, style)}
    />
  );
}

export function Grid({ gap = 12, className, style, ...props }: Layout) {
  return <div {...props} className={cx("yg-grid", className)} style={layoutStyle(gap, style)} />;
}

export function Surface({
  density = "default",
  variant,
  elevation,
  className,
  ...props
}: Box & {
  density?: Density;
  variant?: "surface" | "raised" | "canvas" | "outlined" | "recessed" | "groove";
  elevation?: SurfaceElevation;
}) {
  const resolvedVariant =
    elevation ??
    (variant === "canvas" ? "ground" : variant === "surface" ? "raised" : (variant ?? "raised"));
  return (
    <div
      {...props}
      className={cx("yg-surface", className)}
      data-density={normalizeDensity(density)}
      data-variant={resolvedVariant}
    />
  );
}

export function Divider({
  orientation = "horizontal",
  className,
}: {
  orientation?: "horizontal" | "vertical";
  className?: string;
} = {}) {
  return (
    <hr
      className={cx("yg-divider", className)}
      data-orientation={orientation === "vertical" ? "vertical" : undefined}
      aria-orientation={orientation === "vertical" ? "vertical" : undefined}
    />
  );
}

export function ScrollArea({ label, className, children, ...props }: Box & { label: string }) {
  return (
    <SDKScrollArea {...props} className={cx("yg-scroll", className)}>
      <ScrollAreaViewport
        className="yg-scroll-viewport"
        role="region"
        aria-label={label}
        tabIndex={0}
      >
        <ScrollAreaContent className="yg-scroll-content">{children}</ScrollAreaContent>
      </ScrollAreaViewport>
      <ScrollAreaScrollbar className="yg-scroll-bar" orientation="vertical">
        <ScrollAreaThumb className="yg-scroll-thumb" />
      </ScrollAreaScrollbar>
    </SDKScrollArea>
  );
}

const paths = {
  // Core navigation & UI
  close: "m6 6 12 12M18 6 6 18",
  check: "m5 12.5 4.2 4.2L19 7",
  search: "m16.5 16.5 4 4M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0",
  down: "m6 9 6 6 6-6",
  up: "m6 15 6-6 6 6",
  next: "m9 6 6 6-6 6",
  back: "m15 6-6 6 6 6",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  copy: "M9 8h11v13H9zM15 5V3H4v13h2",
  menu: "M4 6h16M4 12h16M4 18h16",
  more: "",
  home: "M4 10.5 12 4l8 6.5v9H14v-5h-4v5H4z",
  bookmark: "M6 4h12v16l-6-4-6 4z",
  person: "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M5 20a7 7 0 0 1 14 0",
  users:
    "M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19M13 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0M20 19v-1.2a3 3 0 0 0-2.2-2.9M16.5 4.3a3 3 0 0 1 0 5.4",
  moon: "M20 15.5A9 9 0 0 1 8.5 4 9 9 0 1 0 20 15.5",
  sun: "M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19",
  arrow: "M4 12h15m-6-6 6 6-6 6",
  "arrow-up-right": "M7 17 17 7M9 7h8v8",
  send: "M12 19V5m-6 6 6-6 6 6",
  info: "M12 11v6m0-10v.1M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0",
  alert:
    "M12 9v4m0 4v.1M10.3 3.9 2.6 17.5A1.8 1.8 0 0 0 4.2 20h15.6a1.8 1.8 0 0 0 1.6-2.5L13.7 3.9a1.9 1.9 0 0 0-3.4 0",
  "check-circle": "m8.5 12.2 2.4 2.4 4.8-5.1M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0",
  chat: "M4 5h16v11H9l-5 4z",
  inbox:
    "M4 13h4.5l1.5 2.5h4l1.5-2.5H20M4 13V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z",
  bell: "M6 10a6 6 0 1 1 12 0c0 4 1.5 5.5 2 6H4c.5-.5 2-2 2-6M10 19a2 2 0 0 0 4 0",
  workflow: "M4 4h6v6H4zM14 14h6v6h-6zM7 10v7h7",
  calendar: "M4 6h16v14H4zM8 3v5m8-5v5M4 10h16",
  chart: "M4 5v15h16M8 15l4-5 3 2 5-6",
  "trending-up": "M3 17l6-6 4 4 8-8M15 7h6v6",
  "trending-down": "M3 7l6 6 4-4 8 8M15 17h6v-6",
  ledger: "M5 4h14v16H5zM9 8h6M9 12h6M9 16h4",
  puzzle: "M7 8h3V6a2 2 0 0 1 4 0v2h4v4h2v4h-2v4h-5v-2a2 2 0 0 0-4 0v2H5v-5h2a2 2 0 0 0 0-4H5V8z",
  sliders: "M5 4v16m7-16v16m7-16v16M3 8h4m3 8h4m3-6h4",
  settings:
    "M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7M12 3v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4",
  folder: "M3 7h7l2 2h9v11H3z",
  "folder-open": "M3 7h6l2 2h9v3H5l-2 7V7m0 12 2-7h16l-2 7z",
  file: "M6 3h8l4 4v14H6zM14 3v4h4",
  "file-code": "M6 3h8l4 4v14H6zM14 3v4h4M10 13l-2 2 2 2m4-4 2 2-2 2",
  "git-branch":
    "M6 4v12M18 8a2 2 0 1 1-4 0 2 2 0 0 1 4 0M8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0M16 10c0 4-3 6-8 6",
  "git-diff": "M6 5v14M18 5v14M4 9h4M16 15h4M18 13v4",
  terminal: "M4 6h16v12H4zM8 10l2.5 2L8 14m4.5 0H16",
  code: "m8 8-4 4 4 4m8-8 4 4-4 4m-5 2 2-12",
  clock: "M12 6v6l4 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0",
  play: "M7 5v14l12-7z",
  pause: "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z",
  refresh:
    "M4 12a8 8 0 0 1 13.7-5.6L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.6L4 15.5M4 20v-4.5h4.5",
  shield: "M12 3 5 6v6c0 4.5 3 7.8 7 9 4-1.2 7-4.5 7-9V6z",
  lock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  unlock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 6.7-1.4",
  eye: "M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6S2.5 12 2.5 12M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5",
  trash: "M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13",
  edit: "M4 20h4l11-11-4-4L4 16zM13.5 6.5l4 4",
  filter: "M4 6h16l-6 7v5l-4 2v-7z",
  link: "M9.5 14.5 14.5 9.5M7 12l-2 2a3.5 3.5 0 0 0 5 5l2-2M17 12l2-2a3.5 3.5 0 0 0-5-5l-2 2",
  download: "M12 4v11m-4-4 4 4 4-4M5 17v2a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2",
  upload: "M12 16V5m-4 4 4-4 4 4M5 17v2a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2",
  layers: "M12 4 3 9l9 5 9-5zM3 14l9 5 9-5",
  cpu: "M7 7h10v10H7zM9 3v4m6-4v4M9 17v4m6-4v4M3 9h4m-4 6h4M17 9h4m-4 6h4",
  database:
    "M5 6c0 1.7 3.1 3 7 3s7-1.3 7-3-3.1-3-7-3-7 1.3-7 3M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3",
  sparkles:
    "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z",
  panel: "M4 5h16v14H4zM9 5v14",
  hash: "M5 9h14M5 15h14M10 4 8 20M16 4l-2 16",
} as const;

export type IconName = keyof typeof paths;
export type IconSize = 14 | 16 | 20 | 24;

export function Icon({
  name,
  label,
  size = 16,
  className,
}: {
  name: IconName;
  label?: string;
  size?: IconSize;
  className?: string;
}) {
  return (
    <svg
      className={cx("yg-icon", className)}
      data-size={size}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {name === "more" ? (
        <>
          <circle cx="5.5" cy="12" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="18.5" cy="12" r="1.4" fill="currentColor" stroke="none" />
        </>
      ) : (
        <path d={paths[name]} vectorEffect="non-scaling-stroke" />
      )}
    </svg>
  );
}

export type Content = { children: ReactNode };
