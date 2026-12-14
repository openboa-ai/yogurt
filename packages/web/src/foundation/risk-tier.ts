import type { Tone } from "./foundation.js";

export type RiskTier = "tier-1" | "tier-2" | "tier-3";
export type LegacyRiskTier = "low" | "medium" | "high";
export type DiffRiskTier = RiskTier | LegacyRiskTier;

export const RISK_TIER_META: Record<
  RiskTier,
  { readonly label: string; readonly shortLabel: string; readonly tone: Tone }
> = {
  "tier-1": { label: "Tier 1 · Low risk", shortLabel: "Low risk", tone: "neutral" },
  "tier-2": { label: "Tier 2 · Review", shortLabel: "Medium risk", tone: "warning" },
  "tier-3": { label: "Tier 3 · High risk", shortLabel: "High risk", tone: "danger" },
};

export function normalizeRiskTier(tier: DiffRiskTier): RiskTier {
  if (tier === "low") return "tier-1";
  if (tier === "medium") return "tier-2";
  if (tier === "high") return "tier-3";
  return tier;
}
