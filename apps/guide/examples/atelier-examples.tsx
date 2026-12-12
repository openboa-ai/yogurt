import * as Y from "@openboa/yogurt";
import {
  FreeCultureTray,
  HoldButton,
  HonestRealityTray,
  LIVING_CULTURE_FORMS,
  LIVING_CULTURE_PIGMENTS,
  LivingCultureAvatar,
  type LivingCultureForm,
  type LivingCulturePigment,
  type LivingCultureState,
  QuantizedLedger,
} from "@openboa/yogurt/agent-kit";
import { useState } from "react";

const GLYPH_SPECIMENS: readonly {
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

const CULTURE_STATE_OPTIONS: readonly Y.CoordinateOption[] = [
  { id: "ready", label: "Ready", index: "" },
  { id: "thinking", label: "Thinking", index: "" },
  { id: "working", label: "Working", index: "" },
  { id: "waiting", label: "Waiting", index: "" },
  { id: "blocked", label: "Blocked", index: "" },
  { id: "done", label: "Done", index: "" },
];

const ATELIER_CULTURES: readonly {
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
    form: "dome",
    pigment: "coral",
    roleLabel: "Reviewer",
    summary: "Holding dispatch until signed host receipt seals rev #49.",
  },
  {
    id: "culture-teal",
    form: "drop",
    pigment: "teal",
    roleLabel: "Builder",
    summary: "120=120 counterfactual windows clean inside 5.0% safe band.",
  },
  {
    id: "culture-violet",
    form: "mound",
    pigment: "violet",
    roleLabel: "Observer",
    summary: "Watching quote staleness guardband with zero synthetic zeros.",
  },
  {
    id: "culture-rose",
    form: "puff",
    pigment: "rose",
    roleLabel: "Auditor",
    summary: "Zero colored borders and 612 WCAG AA contrast pairs verified.",
  },
];

const PLANE_OPTIONS: readonly Y.CoordinateOption[] = [
  { id: "gated", label: "Gated" },
  { id: "shadow", label: "Shadow" },
  { id: "replay", label: "Replay" },
];

const PLANE_READOUTS: Record<string, string> = {
  gated: "01 / GATED · Human hold required before dispatch · 120=120 replays clean.",
  shadow: "02 / SHADOW · Mirrors live orders in sandbox · 0 external writes.",
  replay: "03 / REPLAY · Deterministic seed #91 counterfactual verification.",
};

function isCultureState(value: string): value is LivingCultureState {
  return (
    value === "ready" ||
    value === "thinking" ||
    value === "working" ||
    value === "waiting" ||
    value === "blocked" ||
    value === "done"
  );
}

function KineticGlyphExample() {
  const [selected, setSelected] = useState<Y.KineticGlyphVariant>("asterisk");
  const [locked, setLocked] = useState(false);
  return (
    <Y.Stack gap={16}>
      <Y.Inline justify="between" align="center" gap={12}>
        <Y.Inline gap={10} align="center">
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
        <Y.Button emphasis="soft" size="compact" onClick={() => setLocked((prev) => !prev)}>
          {locked ? "Unlock datum" : "Lock 90°"}
        </Y.Button>
      </Y.Inline>
      <Y.Inline gap={6}>
        {GLYPH_SPECIMENS.map((item) => (
          <Y.Button
            key={item.variant}
            size="compact"
            emphasis={selected === item.variant ? "filled" : "soft"}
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
      </Y.Inline>
    </Y.Stack>
  );
}

function CausalShutterExample() {
  const [opticalKey, setOpticalKey] = useState(0);
  const [ditherKey, setDitherKey] = useState(0);
  const [commits, setCommits] = useState(0);
  return (
    <Y.Stack gap={12}>
      <Y.Stack gap={6}>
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
            setDitherKey((prev) => prev + 1);
          }}
        />
        <Y.Inline justify="between" align="center" gap={8}>
          <Y.Text variant="meta">causal 4×4 bayer fill on press · * folds to = on receipt</Y.Text>
          <Y.Text variant="meta">REV #{48 + commits}</Y.Text>
        </Y.Inline>
      </Y.Stack>
      <Y.Divider />
      <Y.CausalShutter mode="optical" triggerKey={opticalKey}>
        <Y.Inline justify="between" align="center" gap={12}>
          <Y.Text variant="help">Diagonal 8-glyph optical curtain (260ms · 0% idle).</Y.Text>
          <Y.Button
            size="compact"
            emphasis="soft"
            onClick={() => setOpticalKey((prev) => prev + 1)}
          >
            Optical sweep
          </Y.Button>
        </Y.Inline>
      </Y.CausalShutter>
      <Y.CausalShutter mode="dither" triggerKey={ditherKey}>
        <Y.Inline justify="between" align="center" gap={12}>
          <Y.Text variant="help">4×4 Ordered Bayer halftone wipe (270ms · 0% idle).</Y.Text>
          <Y.Button size="compact" emphasis="soft" onClick={() => setDitherKey((prev) => prev + 1)}>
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
    <Y.Inline gap={20} align="center">
      <Y.BinaryGate label="Guard" checked={guard} onCheckedChange={setGuard} />
      <Y.BinaryGate label="Verify" checked={verify} onCheckedChange={setVerify} />
      <Y.BinaryGate label="Locked" checked={false} onCheckedChange={() => {}} disabled />
    </Y.Inline>
  );
}

function CoordinateRailExample() {
  const [plane, setPlane] = useState("gated");
  return (
    <Y.Stack gap={10}>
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
    <Y.Stack gap={16}>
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
    <Y.Stack gap={16}>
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

function LivingCultureExample() {
  const [form, setForm] = useState<LivingCultureForm>("pear");
  const [pigment, setPigment] = useState<LivingCulturePigment>("ochre");
  const [state, setState] = useState<LivingCultureState>("working");
  return (
    <Y.Stack gap={16}>
      <Y.CoordinateRail
        label="Living culture state"
        value={state}
        onValueChange={(next) => {
          if (isCultureState(next)) setState(next);
        }}
        options={CULTURE_STATE_OPTIONS}
        fullWidth
      />
      <Y.Inline gap={20} align="center">
        <LivingCultureAvatar
          seed={`${form}-${pigment}`}
          form={form}
          pigment={pigment}
          state={state}
          size={84}
          trackCursor
        />
        <Y.Stack gap={8}>
          <Y.Text variant="meta">
            {form} · {pigment} · {state}
          </Y.Text>
          <Y.Inline gap={4}>
            {LIVING_CULTURE_FORMS.map((f) => (
              <Y.Button
                key={f}
                size="compact"
                emphasis={form === f ? "filled" : "quiet"}
                onClick={() => setForm(f)}
              >
                {f}
              </Y.Button>
            ))}
          </Y.Inline>
          <Y.Inline gap={4}>
            {LIVING_CULTURE_PIGMENTS.map((p) => (
              <Y.Button
                key={p}
                size="compact"
                emphasis={pigment === p ? "filled" : "quiet"}
                onClick={() => setPigment(p)}
              >
                {p}
              </Y.Button>
            ))}
          </Y.Inline>
        </Y.Stack>
      </Y.Inline>
    </Y.Stack>
  );
}

function FreeCultureExample() {
  const [cultureId, setCultureId] = useState("culture-ochre");
  const [presence, setPresence] = useState<LivingCultureState>("ready");
  const [ceiling, setCeiling] = useState(4.4);
  const [gaze, setGaze] = useState<number | null>(null);
  return (
    <Y.Stack gap={12}>
      <Y.CoordinateRail
        label="Culture presence state"
        value={presence}
        onValueChange={(next) => {
          if (isCultureState(next)) setPresence(next);
        }}
        options={CULTURE_STATE_OPTIONS}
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

function LedgerExample() {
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
    <Y.Stack gap={12}>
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

export function AtelierSheetShowcase() {
  const [guard, setGuard] = useState(true);
  const [verify, setVerify] = useState(false);
  const [plane, setPlane] = useState("gated");
  const [ceiling, setCeiling] = useState(4.4);
  const [staleness, setStaleness] = useState(14);
  const [presence, setPresence] = useState<LivingCultureState>("ready");
  const [selectedCulture, setSelectedCulture] = useState("culture-ochre");
  const [gaze, setGaze] = useState<number | null>(null);
  const [retries, setRetries] = useState(0);

  return (
    <div className="atelier-sheet-grid">
      <article className="atelier-sheet-cell">
        <header className="atelier-plate-head">
          <span>01 / COMMITMENT ACTUATOR</span>
          <span>ONE PRIMARY #EB8434</span>
        </header>
        <Y.Stack gap={16}>
          <Y.Inline gap={8} align="center">
            <Y.Button emphasis="filled" tone="brand">
              Commit ceiling
            </Y.Button>
            <Y.Button emphasis="soft">Pause</Y.Button>
            <Y.Button emphasis="quiet">
              <Y.KineticGlyph variant="cross" size={11} />
              Dismiss
            </Y.Button>
            <Y.Button emphasis="soft" disabled>
              Locked
            </Y.Button>
          </Y.Inline>
          <CausalShutterExample />
        </Y.Stack>
      </article>

      <article className="atelier-sheet-cell">
        <header className="atelier-plate-head">
          <span>02 / BINARY GATES &amp; COORDINATE RAIL</span>
          <span>[ 0 | 1 ] · 4PX SIGNAL</span>
        </header>
        <Y.Stack gap={16}>
          <Y.Inline gap={20} align="center">
            <Y.BinaryGate label="Guard" checked={guard} onCheckedChange={setGuard} />
            <Y.BinaryGate label="Verify" checked={verify} onCheckedChange={setVerify} />
            <Y.BinaryGate label="Locked" checked={false} onCheckedChange={() => {}} disabled />
          </Y.Inline>
          <Y.Stack gap={8}>
            <Y.CoordinateRail
              label="Execution plane"
              value={plane}
              onValueChange={setPlane}
              options={PLANE_OPTIONS}
              fullWidth
            />
            <Y.CausalShutter mode="dither" triggerKey={plane}>
              <Y.Text variant="meta">{PLANE_READOUTS[plane] ?? PLANE_READOUTS.gated}</Y.Text>
            </Y.CausalShutter>
          </Y.Stack>
        </Y.Stack>
      </article>

      <article className="atelier-sheet-cell">
        <header className="atelier-plate-head">
          <span>03 / VERNIER &amp; GUARDBAND</span>
          <span>MONO SCALE · 1 NEEDLE</span>
        </header>
        <Y.Stack gap={16}>
          <Y.CalibratedVernier
            label="Execution ceiling *"
            value={ceiling}
            min={2.0}
            max={6.0}
            step={0.1}
            limit={5.0}
            unit="%"
            onValueChange={setCeiling}
            onGazeChange={setGaze}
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
      </article>

      <article className="atelier-sheet-cell">
        <header className="atelier-plate-head">
          <span>04 / QUANTIZED LEDGER &amp; TRACE</span>
          <span>MONO BEADS · IN-PLACE</span>
        </header>
        <LedgerExample />
      </article>

      <article className="atelier-sheet-cell">
        <header className="atelier-plate-head">
          <span>05 / HONEST REALITY</span>
          <span>ZERO BORDER · 5×5 MATRIX</span>
        </header>
        <Y.Stack gap={12}>
          <Y.CausalShutter mode="optical" triggerKey={retries}>
            <HonestRealityTray
              title="Quote feed unavailable"
              reason="Order dispatch remains held closed. Missing data is never coerced to 0."
              elapsedLabel="14m"
              tone="breach"
              onRetry={() => setRetries((prev) => prev + 1)}
            />
          </Y.CausalShutter>
          {retries > 0 && (
            <Y.Text variant="meta" role="status">
              Reconnect attempt #{retries} dispatched.
            </Y.Text>
          )}
        </Y.Stack>
      </article>

      <article className="atelier-sheet-cell">
        <header className="atelier-plate-head">
          <span>06 / LIVING CULTURES</span>
          <span>6 UNNAMED · FREE TRAY</span>
        </header>
        <Y.Stack gap={12}>
          <Y.CoordinateRail
            label="Sheet culture presence"
            value={presence}
            onValueChange={(next) => {
              if (isCultureState(next)) setPresence(next);
            }}
            options={CULTURE_STATE_OPTIONS}
            fullWidth
          />
          <FreeCultureTray
            label="Sheet living cultures"
            selectedId={selectedCulture}
            onSelect={setSelectedCulture}
            externalGaze={gaze}
            cultures={ATELIER_CULTURES.map((item) => ({ ...item, state: presence }))}
          />
        </Y.Stack>
      </article>
    </div>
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
    case "living-culture-avatar":
      return <LivingCultureExample />;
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
