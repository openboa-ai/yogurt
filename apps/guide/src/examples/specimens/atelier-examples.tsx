import * as Y from "@openboa/yogurt";
import {
  FreeCultureTray,
  HoldButton,
  HonestRealityTray,
  type LivingCultureState,
  QuantizedLedger,
} from "@openboa/yogurt/agent-kit";
import { useState } from "react";
import {
  ATELIER_CULTURES,
  GLYPH_SPECIMENS,
  PLANE_OPTIONS,
  PLANE_READOUTS,
} from "./atelier-specimens";
import { cultureOptions, isCultureState } from "./culture-options";

function KineticGlyphExample() {
  const [selected, setSelected] = useState<Y.KineticGlyphVariant>("asterisk");
  const [locked, setLocked] = useState(false);
  return (
    <Y.Stack gap={12}>
      <Y.Inline justify="between" gap={8}>
        <Y.Inline>
          <Y.KineticGlyph
            variant={selected}
            active={locked}
            size={20}
            tone={GLYPH_SPECIMENS.find((item) => item.variant === selected)?.tone ?? "neutral"}
            label={selected}
          />
          <Y.Text variant="meta">
            {selected} · {locked ? "90° datum locked" : "resting geometry"}
          </Y.Text>
        </Y.Inline>
        <Y.Button emphasis="soft" onClick={() => setLocked((prev) => !prev)}>
          {locked ? "Unlock datum" : "Lock 90°"}
        </Y.Button>
      </Y.Inline>
      <fieldset className="glyph-choices" aria-label="Symbol">
        {GLYPH_SPECIMENS.map((item) => (
          <Y.Button
            key={item.variant}
            emphasis={selected === item.variant ? "filled" : "soft"}
            aria-pressed={selected === item.variant}
            onClick={() => setSelected(item.variant)}
          >
            <Y.KineticGlyph
              variant={item.variant}
              size={12}
              tone={selected === item.variant ? "neutral" : item.tone}
            />
            {item.role}
          </Y.Button>
        ))}
      </fieldset>
    </Y.Stack>
  );
}

export function CausalShutterExample() {
  const [opticalKey, setOpticalKey] = useState(0);
  const [ditherKey, setDitherKey] = useState(0);
  const [commits, setCommits] = useState(0);
  return (
    <Y.Stack gap={8}>
      <Y.Stack>
        <HoldButton
          variant="bayer"
          tone="brand"
          fullWidth
          durationMs={800}
          label="Hold 0.8s to commit 4.4%"
          holdingLabel="Holding 4.4%…"
          doneLabel="Committed 4.4%"
          onConfirm={() => {
            setCommits((prev) => prev + 1);
          }}
        />
        <Y.Inline justify="between">
          <Y.Text variant="meta">causal 4×4 bayer fill on press · * folds to = on receipt</Y.Text>
          <Y.CausalShutter mode="optical" triggerKey={commits}>
            <Y.Text variant="meta">REV #{48 + commits}</Y.Text>
          </Y.CausalShutter>
        </Y.Inline>
      </Y.Stack>
      <Y.Divider />
      <Y.CausalShutter mode="optical" triggerKey={opticalKey}>
        <Y.Inline justify="between" gap={8}>
          <Y.Text variant="help">A diagonal sweep reveals the next record.</Y.Text>
          <Y.Button emphasis="soft" onClick={() => setOpticalKey((prev) => prev + 1)}>
            Optical sweep
          </Y.Button>
        </Y.Inline>
      </Y.CausalShutter>
      <Y.CausalShutter mode="dither" triggerKey={ditherKey}>
        <Y.Inline justify="between" gap={8}>
          <Y.Text variant="help">A fine halftone reveals the next surface.</Y.Text>
          <Y.Button emphasis="soft" onClick={() => setDitherKey((prev) => prev + 1)}>
            Bayer wipe
          </Y.Button>
        </Y.Inline>
      </Y.CausalShutter>
    </Y.Stack>
  );
}

function BinaryGateExample() {
  const [guard, setGuard] = useState(true);
  const [verify, setVerify] = useState(false);
  return (
    <Y.Inline gap={12}>
      <Y.BinaryGate label="Guard" checked={guard} onCheckedChange={setGuard} />
      <Y.BinaryGate label="Verify" checked={verify} onCheckedChange={setVerify} />
      <Y.BinaryGate label="Locked" checked={false} onCheckedChange={() => undefined} disabled />
    </Y.Inline>
  );
}

function CoordinateRailExample() {
  const [plane, setPlane] = useState("gated");
  return (
    <Y.Stack>
      <Y.CoordinateRail
        label="Execution plane mode"
        value={plane}
        onValueChange={setPlane}
        options={PLANE_OPTIONS}
        fullWidth
      />
      <Y.Text variant="meta" role="status">
        {PLANE_READOUTS[plane] ?? PLANE_READOUTS.gated}
      </Y.Text>
    </Y.Stack>
  );
}

function VernierAndGuardbandExample() {
  const [ceiling, setCeiling] = useState(4.4);
  const [staleness, setStaleness] = useState(14);
  return (
    <Y.Stack gap={12}>
      <Y.CalibratedVernier
        label="Execution ceiling *"
        value={ceiling}
        min={2.0}
        max={6.0}
        step={0.1}
        limit={5.0}
        unit="%"
        onValueChange={setCeiling}
      />
      <Y.Divider />
      <Y.GuardbandTray
        label="Quote staleness"
        detail="10m max"
        value={staleness}
        limit={10}
        max={16}
        unit="m"
        onValueChange={setStaleness}
      />
    </Y.Stack>
  );
}

function GuardbandExample() {
  const [staleness, setStaleness] = useState(14);
  return (
    <Y.Stack gap={12}>
      <Y.GuardbandTray
        label="Quote staleness"
        detail="10m max"
        value={staleness}
        limit={10}
        max={16}
        unit="m"
        onValueChange={setStaleness}
      />
      <Y.Divider />
      <Y.GuardbandTray
        label="Context headroom"
        detail="75% safe band"
        value={58}
        limit={75}
        max={100}
        unit="%"
      />
    </Y.Stack>
  );
}

function FreeCultureExample() {
  const [cultureId, setCultureId] = useState("culture-ochre");
  const [presence, setPresence] = useState<LivingCultureState>("ready");
  const [ceiling, setCeiling] = useState(4.4);
  const [gaze, setGaze] = useState<number | null>(null);
  return (
    <Y.Stack gap={8}>
      <Y.CoordinateRail
        label="Culture presence state"
        value={presence}
        onValueChange={(next) => {
          if (isCultureState(next)) setPresence(next);
        }}
        options={cultureOptions}
        fullWidth
      />
      <FreeCultureTray
        label="Unnamed living cultures"
        selectedId={cultureId}
        onSelect={setCultureId}
        externalGaze={gaze}
        cultures={ATELIER_CULTURES.map((item) => ({ ...item, state: presence }))}
      />
      <Y.CalibratedVernier
        label="Coupled gaze sweep"
        value={ceiling}
        min={2.0}
        max={6.0}
        step={0.1}
        limit={5.0}
        unit="%"
        showSteppers={false}
        onValueChange={setCeiling}
        onGazeChange={setGaze}
      />
    </Y.Stack>
  );
}

export function LedgerExample() {
  return (
    <QuantizedLedger
      label="Observed run ledger"
      defaultExpandedIds={["row-01"]}
      rows={[
        {
          id: "row-01",
          title: "Execution ceiling",
          valueLabel: "+0.4%",
          ratio: 0.9,
          status: "pending",
          stateLabel: "approval",
          detail:
            "Counterfactual seed #91 verified 120=120 windows inside 4.0%–4.4% band with 0 guardrail breaches.",
          trace: ["sha256:9f4a...c218 · rev #48"],
        },
        {
          id: "row-02",
          title: "Settlement ledger",
          valueLabel: "14=14",
          ratio: 0.95,
          status: "verified",
          stateLabel: "verified",
          trace: ["reconciled 14=14 signed host receipts"],
        },
        {
          id: "row-03",
          title: "Quote feed",
          valueLabel: "\u00d7 14m",
          ratio: 0.25,
          status: "breach",
          stateLabel: "halted",
          trace: ["upstream feed paused; order dispatch held closed"],
        },
      ]}
    />
  );
}

function HonestRealityExample() {
  const [retries, setRetries] = useState(0);
  return (
    <Y.Stack gap={8}>
      <HonestRealityTray
        title="Quote feed unavailable"
        reason="Order dispatch remains held closed. Missing data is never coerced to 0."
        elapsedLabel="14m"
        tone="breach"
        onRetry={() => setRetries((prev) => prev + 1)}
      />
      <HonestRealityTray
        title="Inventory snapshot stale"
        reason="Snapshot age exceeded the 5-minute threshold; waiting on next receipt."
        elapsedLabel="8m"
        tone="stale"
      />
      {retries > 0 && (
        <Y.Text variant="meta" role="status">
          Reconnect attempt #{retries} dispatched.
        </Y.Text>
      )}
    </Y.Stack>
  );
}

export function AtelierExample({ id }: { id: string }) {
  switch (id) {
    case "kinetic-glyph":
      return <KineticGlyphExample />;
    case "causal-shutter":
      return <CausalShutterExample />;
    case "binary-gate":
      return <BinaryGateExample />;
    case "coordinate-rail":
      return <CoordinateRailExample />;
    case "calibrated-vernier":
      return <VernierAndGuardbandExample />;
    case "guardband-tray":
      return <GuardbandExample />;
    case "free-culture-tray":
      return <FreeCultureExample />;
    case "quantized-ledger":
      return <LedgerExample />;
    case "honest-reality-tray":
      return <HonestRealityExample />;
    default:
      return null;
  }
}
