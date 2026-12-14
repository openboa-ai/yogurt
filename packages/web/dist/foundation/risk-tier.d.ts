import type { Tone } from "./foundation.js";
export type RiskTier = "tier-1" | "tier-2" | "tier-3";
export type LegacyRiskTier = "low" | "medium" | "high";
export type DiffRiskTier = RiskTier | LegacyRiskTier;
export declare const RISK_TIER_META: Record<RiskTier, {
    readonly label: string;
    readonly shortLabel: string;
    readonly tone: Tone;
}>;
export declare function normalizeRiskTier(tier: DiffRiskTier): RiskTier;
