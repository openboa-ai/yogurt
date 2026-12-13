"use client";
import type { AgentColor, AgentVariant, GazeState } from "../identity/identity.js";
import { AgentNodeMark } from "./orchestration-shared.js";

export type AgentSignalTone = "neutral" | "brand" | "success" | "warning" | "danger";

export interface AgentRelayStep {
  id: string;
  name: string;
  caption?: string;
  agent?: AgentVariant;
  color?: AgentColor;
  state?: GazeState;
  isBoard?: boolean;
  tone?: AgentSignalTone;
  /** Telemetry caption rendered above the incoming filament from the previous step. */
  edgeLabel?: string;
  edgeActive?: boolean;
}

export interface AgentRelayProps {
  steps: readonly AgentRelayStep[];
  size?: "sm" | "md";
  label?: string;
  onSelectStep?: (step: AgentRelayStep) => void;
  className?: string;
}

export function AgentRelay({
  steps,
  size = "md",
  label = "Agent handoff chain",
  onSelectStep,
  className = "",
}: AgentRelayProps) {
  if (steps.length === 0) return null;
  const glyphSize = size === "sm" ? 28 : 34;

  return (
    <section className={`yg-agent-relay ${className}`.trim()} data-size={size} aria-label={label}>
      {steps.map((step, idx) => {
        const clickable = Boolean(onSelectStep && !step.isBoard);
        return (
          <div key={step.id} className="yg-relay-segment">
            {idx > 0 && (
              <div
                className="yg-relay-link"
                data-active={step.edgeActive ? "true" : "false"}
                aria-hidden="true"
              >
                {step.edgeLabel && <span className="yg-relay-edge-cap">{step.edgeLabel}</span>}
                <svg
                  className="yg-relay-svg"
                  viewBox="0 0 104 18"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M 2 9 C 30 9, 68 9, 96 9"
                    className="yg-relay-filament"
                    data-active={step.edgeActive ? "true" : "false"}
                  />
                  <path d="M 91 5.5 L 98 9 L 91 12.5" className="yg-relay-arrow" />
                  {step.edgeActive && <circle r="2.2" cy="9" cx="12" className="yg-relay-bead" />}
                </svg>
              </div>
            )}

            {clickable ? (
              <button
                type="button"
                className="yg-relay-node yg-relay-node-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectStep?.(step);
                }}
              >
                <AgentNodeMark
                  agent={step.agent}
                  color={step.color}
                  state={step.state}
                  size={glyphSize}
                />
                <span className="yg-relay-node-meta">
                  <span className="yg-relay-node-name">{step.name}</span>
                  {step.caption && <span className="yg-relay-node-cap">{step.caption}</span>}
                </span>
              </button>
            ) : (
              <div className="yg-relay-node" data-board={step.isBoard ? "true" : "false"}>
                <AgentNodeMark
                  agent={step.agent}
                  color={step.color}
                  state={step.state}
                  isBoard={step.isBoard}
                  size={glyphSize}
                />
                <span className="yg-relay-node-meta">
                  <span className="yg-relay-node-name">{step.name}</span>
                  {step.caption && <span className="yg-relay-node-cap">{step.caption}</span>}
                </span>
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}
