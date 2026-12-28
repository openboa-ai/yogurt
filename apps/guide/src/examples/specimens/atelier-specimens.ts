import type * as Y from "@openboa/yogurt";
import type { LivingCultureForm, LivingCulturePigment } from "@openboa/yogurt/agent-kit";

export const GLYPH_SPECIMENS: readonly {
  readonly variant: Y.KineticGlyphVariant;
  readonly role: string;
  readonly tone?: Y.KineticGlyphTone;
}[] = [
  { variant: "dot", role: "presence" },
  { variant: "plus", role: "datum" },
  { variant: "minus", role: "collapse" },
  { variant: "equals", role: "verified", tone: "success" },
  { variant: "cross", role: "halted", tone: "danger" },
  { variant: "asterisk", role: "attention", tone: "brand" },
  { variant: "one", role: "armed" },
  { variant: "zero", role: "idle" },
];

export const ATELIER_CULTURES: readonly {
  readonly id: string;
  readonly form: LivingCultureForm;
  readonly pigment: LivingCulturePigment;
  readonly roleLabel: string;
  readonly summary: string;
}[] = [
  {
    id: "culture-sage",
    form: "arch",
    pigment: "sage",
    roleLabel: "Verifier",
    summary: "Reconciling 14=14 settlement invariants across the active band.",
  },
  {
    id: "culture-ochre",
    form: "pear",
    pigment: "ochre",
    roleLabel: "Planner",
    summary: "Proposal: raise the execution ceiling from 4.0% to 4.4%.",
  },
  {
    id: "culture-coral",
    form: "cloud",
    pigment: "coral",
    roleLabel: "Reviewer",
    summary: "Holding dispatch until signed host receipt seals rev #49.",
  },
  {
    id: "culture-teal",
    form: "sprout",
    pigment: "sky",
    roleLabel: "Builder",
    summary: "120=120 counterfactual windows clean inside 5.0% safe band.",
  },
  {
    id: "culture-violet",
    form: "clover",
    pigment: "moss",
    roleLabel: "Observer",
    summary: "Watching quote staleness guardband with zero synthetic zeros.",
  },
  {
    id: "culture-rose",
    form: "star",
    pigment: "rose",
    roleLabel: "Auditor",
    summary: "Zero colored borders and 696 WCAG AA contrast pairs verified.",
  },
];

export const PLANE_OPTIONS: readonly Y.CoordinateOption[] = [
  { id: "gated", label: "Gated" },
  { id: "shadow", label: "Shadow" },
  { id: "replay", label: "Replay" },
];

export const PLANE_READOUTS: Record<string, string> = {
  gated: "01 / GATED · Human hold required before dispatch · 120=120 replays clean.",
  shadow: "02 / SHADOW · Mirrors live orders in sandbox · 0 external writes.",
  replay: "03 / REPLAY · Deterministic seed #91 counterfactual verification.",
};
