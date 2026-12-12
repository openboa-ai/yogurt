import type { LivingCultureState } from "./living-culture-shapes.js";

export type LivingCultureProp =
  | "laptop"
  | "magnifier"
  | "wrench"
  | "document"
  | "bulb"
  | "card"
  | "coffee"
  | "shield"
  | "medal"
  | "heart"
  | "bolt"
  | "zzz";

export type LivingCulturePropInput = LivingCultureProp | "auto" | "none";

export const LIVING_CULTURE_PROPS: readonly LivingCultureProp[] = [
  "laptop",
  "magnifier",
  "wrench",
  "document",
  "bulb",
  "card",
  "coffee",
  "shield",
  "medal",
  "heart",
  "bolt",
  "zzz",
] as const;

export const LIVING_CULTURE_PROP_LABELS: Record<LivingCultureProp, string> = {
  laptop: "Laptop",
  magnifier: "Inspect",
  wrench: "Fix",
  document: "Write",
  bulb: "Idea",
  card: "Decision",
  coffee: "Coffee",
  shield: "Blocked",
  medal: "Verified",
  heart: "Delight",
  bolt: "Alert",
  zzz: "Snooze",
};

export const PROP_ANCHOR_COORDS: Record<LivingCultureProp, readonly [number, number]> = {
  laptop: [74, 74],
  magnifier: [79, 72],
  wrench: [82, 68],
  document: [78, 72],
  bulb: [84, 15],
  card: [84, 15],
  coffee: [80, 76],
  shield: [84, 16],
  medal: [84, 16],
  heart: [84, 15],
  bolt: [84, 15],
  zzz: [84, 15],
};

export function resolveLivingCultureProp(
  state: LivingCultureState,
  prop: LivingCulturePropInput = "auto",
): LivingCultureProp | null {
  if (prop === "none") return null;
  if (prop !== "auto") return prop;
  switch (state) {
    case "ready":
      return null;
    case "thinking":
      return "bulb";
    case "working":
      return "laptop";
    case "waiting":
      return "card";
    case "blocked":
      return "shield";
    case "done":
      return "medal";
  }
}

function LaptopArt() {
  return (
    <>
      <path
        d="M55.5 82.8L61.2 78.2H86.6L90.2 82.8Q90.6 84.2 88.8 84.2H56.8Q55 84.2 55.5 82.8Z"
        fill="var(--yg-lc-obj-primary)"
        stroke="var(--yg-lc-obj-edge)"
        strokeWidth="0.95"
        strokeLinejoin="round"
      />
      <path
        d="M62.5 62Q62.8 60 64.8 60H85.8Q87.8 60 87.5 62L86.4 78.2H61.4Z"
        fill="var(--yg-lc-obj-secondary)"
        stroke="var(--yg-lc-obj-edge)"
        strokeWidth="0.95"
        strokeLinejoin="round"
      />
      <circle cx="74.5" cy="69.2" r="2.1" fill="var(--yg-brand)" />
    </>
  );
}

function MagnifierArt() {
  return (
    <>
      <rect
        x="79.2"
        y="71.6"
        width="13.8"
        height="4.2"
        rx="2.1"
        transform="rotate(45 81 73.7)"
        fill="var(--yg-lc-obj-primary)"
        stroke="var(--yg-lc-obj-edge)"
        strokeWidth="0.95"
      />
      <path
        fillRule="evenodd"
        d="M75 59.2A8.8 8.8 0 1 0 75 76.8A8.8 8.8 0 1 0 75 59.2ZM75 62.6A5.4 5.4 0 1 1 75 73.4A5.4 5.4 0 1 1 75 62.6Z"
        fill="var(--yg-lc-obj-secondary)"
        stroke="var(--yg-lc-obj-edge)"
        strokeWidth="0.95"
      />
      <circle cx="83.6" cy="76.6" r="1.45" fill="var(--yg-brand)" />
    </>
  );
}

function WrenchArt() {
  return (
    <g transform="translate(82 68) rotate(-38)">
      <path
        d="M-2.6 -1H2.6V14.2A2.6 2.6 0 0 1 -2.6 14.2Z"
        fill="var(--yg-lc-obj-primary)"
        stroke="var(--yg-lc-obj-edge)"
        strokeWidth="0.95"
        strokeLinejoin="round"
      />
      <path
        d="M-6.6 -7.2A6.9 6.9 0 1 0 6.6 -7.2L3.3 -7.2V-3Q0 -1.7 -3.3 -3V-7.2Z"
        fill="var(--yg-lc-obj-secondary)"
        stroke="var(--yg-lc-obj-edge)"
        strokeWidth="0.95"
        strokeLinejoin="round"
      />
      <circle cx="0" cy="4.2" r="1.5" fill="var(--yg-brand)" />
    </g>
  );
}

function DocumentArt() {
  return (
    <>
      <rect
        x="68"
        y="60"
        width="20"
        height="24"
        rx="3"
        fill="var(--yg-lc-obj-secondary)"
        stroke="var(--yg-lc-obj-edge)"
        strokeWidth="0.95"
      />
      <rect x="72" y="66.2" width="12" height="1.9" rx="0.95" fill="var(--yg-lc-obj-ink)" />
      <rect x="72" y="71.2" width="12" height="1.9" rx="0.95" fill="var(--yg-lc-obj-ink)" />
      <rect x="72" y="76.2" width="6.5" height="1.9" rx="0.95" fill="var(--yg-brand)" />
    </>
  );
}

function BulbArt() {
  return (
    <>
      <circle
        cx="84"
        cy="13.5"
        r="7.4"
        fill="var(--yg-lc-obj-secondary)"
        stroke="var(--yg-lc-obj-edge)"
        strokeWidth="0.95"
      />
      <rect
        x="80.6"
        y="21.9"
        width="6.8"
        height="2.4"
        rx="1.2"
        fill="var(--yg-lc-obj-primary)"
        stroke="var(--yg-lc-obj-edge)"
        strokeWidth="0.85"
      />
      <circle cx="84" cy="13.5" r="2.7" fill="var(--yg-brand)" />
    </>
  );
}

function CardArt() {
  return (
    <>
      <path
        d="M75.5 8.5H91.5Q94 8.5 94 11V19Q94 21.5 91.5 21.5H81L77 25V21.5H75.5Q73 21.5 73 19V11Q73 8.5 75.5 8.5Z"
        fill="var(--yg-lc-obj-secondary)"
        stroke="var(--yg-lc-obj-edge)"
        strokeWidth="0.95"
        strokeLinejoin="round"
      />
      <path
        d="M83.5 11.6V18.4M80.5 13.3L86.5 16.7M86.5 13.3L80.5 16.7"
        stroke="var(--yg-brand)"
        strokeWidth="1.9"
        strokeLinecap="butt"
      />
    </>
  );
}

function CoffeeArt() {
  return (
    <>
      <path
        d="M87 72H89.6A2.9 2.9 0 0 1 89.6 77.8H87"
        fill="none"
        stroke="var(--yg-lc-obj-edge)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M87 72H89.6A2.9 2.9 0 0 1 89.6 77.8H87"
        fill="none"
        stroke="var(--yg-lc-obj-primary)"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M72 68.8H87.2V78A5.4 5.4 0 0 1 81.8 83.4H77.4A5.4 5.4 0 0 1 72 78Z"
        fill="var(--yg-lc-obj-secondary)"
        stroke="var(--yg-lc-obj-edge)"
        strokeWidth="0.95"
        strokeLinejoin="round"
      />
      <circle cx="79.6" cy="75.8" r="1.8" fill="var(--yg-brand)" />
    </>
  );
}

function ShieldArt() {
  return (
    <>
      <polygon
        points="80.4,7.4 87.6,7.4 92.6,12.4 92.6,19.6 87.6,24.6 80.4,24.6 75.4,19.6 75.4,12.4"
        fill="var(--yg-danger-fill)"
      />
      <path
        d="M80.8 12.8L87.2 19.2M87.2 12.8L80.8 19.2"
        stroke="var(--boa-color-neutral-0)"
        strokeWidth="2.1"
        strokeLinecap="butt"
      />
    </>
  );
}

function MedalArt() {
  return (
    <>
      <circle cx="84" cy="16" r="8.4" fill="var(--yg-success-fill)" />
      <path
        d="M80.1 14.1H87.9M80.1 17.9H87.9"
        stroke="var(--boa-color-neutral-0)"
        strokeWidth="2.0"
        strokeLinecap="butt"
      />
    </>
  );
}

function HeartArt() {
  return (
    <path
      d="M84 22.8C84 22.8 75.6 17.6 75.6 12.6A4.4 4.4 0 0 1 84 11A4.4 4.4 0 0 1 92.4 12.6C92.4 17.6 84 22.8 84 22.8Z"
      fill="var(--boa-color-terracotta-300)"
    />
  );
}

function BoltArt() {
  return (
    <polygon
      points="85.8,6.2 78.2,15.8 83.2,15.8 81.6,23.8 89.6,13.6 84.4,13.6"
      fill="var(--yg-brand)"
    />
  );
}

function ZzzArt() {
  return (
    <>
      <path
        d="M75.5 17.8H81.2L75.5 23.5H81.2"
        fill="none"
        stroke="var(--yg-text)"
        strokeOpacity="0.52"
        strokeWidth="1.8"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      <path
        d="M84.4 8.6H92.2L84.4 16.4H92.2"
        fill="none"
        stroke="var(--yg-text)"
        strokeOpacity="0.86"
        strokeWidth="2.1"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
    </>
  );
}

function PropArtSwitch({ prop }: { prop: LivingCultureProp }) {
  switch (prop) {
    case "laptop":
      return <LaptopArt />;
    case "magnifier":
      return <MagnifierArt />;
    case "wrench":
      return <WrenchArt />;
    case "document":
      return <DocumentArt />;
    case "bulb":
      return <BulbArt />;
    case "card":
      return <CardArt />;
    case "coffee":
      return <CoffeeArt />;
    case "shield":
      return <ShieldArt />;
    case "medal":
      return <MedalArt />;
    case "heart":
      return <HeartArt />;
    case "bolt":
      return <BoltArt />;
    case "zzz":
      return <ZzzArt />;
  }
}

export function LivingCulturePropObject({
  prop,
  visible,
}: {
  prop: LivingCultureProp | null;
  visible: boolean;
}) {
  if (!prop) {
    return <g className="yg-lc-obj" data-prop="none" opacity="0" />;
  }
  const [ax, ay] = PROP_ANCHOR_COORDS[prop];
  return (
    <g
      className="yg-lc-obj"
      data-prop={prop}
      data-ax={ax}
      data-ay={ay}
      opacity={visible ? "1" : "0"}
    >
      <PropArtSwitch prop={prop} />
    </g>
  );
}
