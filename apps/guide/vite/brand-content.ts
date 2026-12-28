import tokens from "@openboa/yogurt/palette";
import { BRAND_ORANGE, DANGER_FILL, SUCCESS_FILL, WARNING_FILL } from "../brand-colors";

const CANVAS = tokens.color.canvas;

export const chapters = [
  ["identity", "01 Identity"],
  ["family", "02 Services"],
  ["cultures", "03 Living Cultures"],
  ["atelier", "04 Atelier"],
  ["logo", "05 Marks & Spec"],
  ["files", "06 Files"],
].map(([id, label]) => ({ id, label, href: `#${id}` }));

export const PRINCIPLES = [
  {
    id: "monochrome",
    index: "01",
    label: "Signal",
    title: "97% monochrome · 3% signal",
    detail: `The canvas stays ${CANVAS[0]} in light mode and ${CANVAS[950]} in dark mode. Keep everyday controls quiet so one important action can stand out.`,
  },
  {
    id: "dual-face",
    index: "02",
    label: "Marks",
    title: "Organic Solid (agentic) ↔ 11×11 Optical Pattern (cutting-edge)",
    detail:
      "OpenBoa and every service share a 1:1 silhouette twin—calm flat-matte mineral form for brand surfaces, adaptive currentColor Swiss beads and vector operators for product chrome.",
  },
  {
    id: "shutter",
    index: "03",
    label: "Motion",
    title: "Quantized 11×11 tile-by-tile sweeps · 0% idle JS churn",
    detail:
      "Transitions snap through · + − = × * 1 0 in discrete mechanical steps, synchronized with wavefront text decode and instant settle under reduced motion.",
  },
  {
    id: "cultures",
    index: "04",
    label: "Agents",
    title: "Permanent organic solid bodies · Optical peripheral expressions",
    detail:
      "Twelve sculptural forms × eight mineral pigments (96 unnamed identities) keep intact matte bodies while thinking, working, waiting, blocked, and done firework bursts shutter around the perimeter.",
  },
] as const;

export const names = [
  {
    project: "meatball",
    code: "01",
    slogan: "keep the ball rolling",
    role: "Autonomous workflow momentum",
    detail: "A familiar invitation to keep work moving already has the word “ball” in it.",
  },
  {
    project: "sourdough",
    code: "02",
    slogan: "put the dough to work",
    role: "Multi-agent execution studio",
    detail: "Dough is something a baker works with and an everyday word for money.",
  },
  {
    project: "yogurt",
    code: "03",
    slogan: "ships with live cultures",
    role: "Shared design system & UI SDK",
    detail:
      "A spoonful of yogurt carries its culture into the next batch. This kit carries OpenBoa’s words, type and shapes into the next product.",
  },
  {
    project: "coffee",
    code: "04",
    slogan: "wake up the studio",
    role: "Everyday conversation surfaces",
    detail:
      "An adaptive flat-matte mug with an ochre collar and rising steam for everyday conversation surfaces.",
  },
] as const;

export const PALETTE_PROOF = [
  { label: "Light", token: "canvas.0", hex: CANVAS[0], role: "Canvas" },
  { label: "Dark", token: "canvas.950", hex: CANVAS[950], role: "Canvas" },
  { label: "Commitment", token: "orange.500", hex: BRAND_ORANGE, role: "3% Primary" },
  { label: "Kiln Red", token: "red.500", hex: DANGER_FILL, role: "Danger" },
  { label: "Botanical Sage", token: "sage.600", hex: SUCCESS_FILL, role: "Success" },
  { label: "Signal Ochre", token: "ochre.500", hex: WARNING_FILL, role: "Warning" },
] as const;
