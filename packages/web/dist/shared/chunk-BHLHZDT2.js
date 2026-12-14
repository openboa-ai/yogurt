"use client";

// packages/web/src/foundation/risk-tier.ts
var RISK_TIER_META = {
  "tier-1": { label: "Tier 1 \xB7 Low risk", shortLabel: "Low risk", tone: "neutral" },
  "tier-2": { label: "Tier 2 \xB7 Review", shortLabel: "Medium risk", tone: "warning" },
  "tier-3": { label: "Tier 3 \xB7 High risk", shortLabel: "High risk", tone: "danger" }
};
function normalizeRiskTier(tier) {
  if (tier === "low") return "tier-1";
  if (tier === "medium") return "tier-2";
  if (tier === "high") return "tier-3";
  return tier;
}

export {
  RISK_TIER_META,
  normalizeRiskTier
};
