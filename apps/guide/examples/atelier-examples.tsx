import * as Y from "@openboa/yogurt";
import {
  FreeCultureTray,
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

const GLYPH_VARIANTS: readonly Y.KineticGlyphVariant[] = [
  "plus",
  "minus",
  "cross",
  "asterisk",
  "equals",
  "dot",
  "one",
  "zero",
];

const ALL_CULTURE_STATES: readonly LivingCultureState[] = [
  "ready",
  "thinking",
  "working",
  "waiting",
  "blocked",
  "done",
];

function KineticGlyphExample() {
  const [glyphVariant, setGlyphVariant] = useState<Y.KineticGlyphVariant>("plus");
  const [locked, setLocked] = useState(false);
  return (
    <Y.Stack gap={12}>
      <Y.Inline gap={12} align="center">
        <Y.Surface variant="recessed">
          <Y.KineticGlyph variant={glyphVariant} active={locked} size={24} label={glyphVariant} />
        </Y.Surface>
        <Y.Button emphasis="soft" size="compact" onClick={() => setLocked(!locked)}>
          {locked ? "Unlock datum" : "Lock datum 90°"}
        </Y.Button>
      </Y.Inline>
      <Y.Inline gap={6}>
        {GLYPH_VARIANTS.map((variant) => (
          <Y.Button
            key={variant}
            size="compact"
            emphasis={glyphVariant === variant ? "filled" : "soft"}
            onClick={() => setGlyphVariant(variant)}
          >
            {variant}
          </Y.Button>
        ))}
      </Y.Inline>
    </Y.Stack>
  );
}

function CausalShutterExample() {
  const [shutterKey, setShutterKey] = useState(0);
  const [bayerProgress, setBayerProgress] = useState(0);
  return (
    <Y.Stack gap={12}>
      <Y.CausalShutter mode="optical" triggerKey={shutterKey}>
        <Y.Surface variant="recessed">
          <Y.Inline justify="between" align="center" gap={12}>
            <Y.Text>Optical shutter sweeps only on explicit trigger (0% idle).</Y.Text>
            <Y.Button
              size="compact"
              emphasis="soft"
              onClick={() => setShutterKey((prev) => prev + 1)}
            >
              Sweep shutter
            </Y.Button>
          </Y.Inline>
        </Y.Surface>
      </Y.CausalShutter>
      <Y.CausalShutter mode="bayer" progress={bayerProgress}>
        <Y.Surface variant="recessed">
          <Y.Stack gap={8}>
            <Y.Text variant="help">4×4 Matte Mandarin Bayer commitment sweep</Y.Text>
            <Y.Inline gap={8}>
              {[0, 0.35, 0.7, 1].map((level) => (
                <Y.Button
                  key={level}
                  size="compact"
                  emphasis={bayerProgress === level ? "filled" : "soft"}
                  onClick={() => setBayerProgress(level)}
                >
                  {Math.round(level * 100)}%
                </Y.Button>
              ))}
            </Y.Inline>
          </Y.Stack>
        </Y.Surface>
      </Y.CausalShutter>
    </Y.Stack>
  );
}

function LivingCultureExample() {
  const [form, setForm] = useState<LivingCultureForm>("arch");
  const [pigment, setPigment] = useState<LivingCulturePigment>("sage");
  const [state, setState] = useState<LivingCultureState>("working");
  return (
    <Y.Stack gap={12}>
      <Y.Inline gap={16} align="center">
        <LivingCultureAvatar
          seed={`${form}-${pigment}`}
          form={form}
          pigment={pigment}
          state={state}
          size={84}
          trackCursor
        />
        <Y.Stack gap={6}>
          <Y.Text variant="meta">
            {form} · {pigment} · {state}
          </Y.Text>
          <Y.Inline gap={6}>
            {ALL_CULTURE_STATES.map((st) => (
              <Y.Button
                key={st}
                size="compact"
                emphasis={state === st ? "filled" : "soft"}
                onClick={() => setState(st)}
              >
                {st}
              </Y.Button>
            ))}
          </Y.Inline>
        </Y.Stack>
      </Y.Inline>
      <Y.Inline gap={6}>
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
      <Y.Inline gap={6}>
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
  );
}

function FreeCultureExample() {
  const [cultureId, setCultureId] = useState("verifier-01");
  const [vernierVal, setVernierVal] = useState(64);
  const [gaze, setGaze] = useState<number | null>(null);
  return (
    <Y.Stack gap={12}>
      <FreeCultureTray
        label="Active cultures"
        selectedId={cultureId}
        onSelect={setCultureId}
        externalGaze={gaze}
        cultures={[
          {
            id: "verifier-01",
            form: "arch",
            pigment: "sage",
            state: "working",
            roleLabel: "Verifier",
            summary: "Scanning 612 WCAG AA token contrast pairs.",
          },
          {
            id: "planner-02",
            form: "pear",
            pigment: "ochre",
            state: "thinking",
            roleLabel: "Planner",
            summary: "Evaluating next incremental batch boundary.",
          },
          {
            id: "reviewer-03",
            form: "dome",
            pigment: "coral",
            state: "waiting",
            roleLabel: "Reviewer",
            summary: "Waiting for host sign-off on release diff.",
          },
          {
            id: "builder-04",
            form: "drop",
            pigment: "teal",
            state: "done",
            roleLabel: "Builder",
            summary: "All six token artifacts compiled cleanly.",
          },
        ]}
      />
      <Y.CalibratedVernier
        label="Coupled gaze sweep"
        value={vernierVal}
        min={0}
        max={100}
        unit="%"
        onValueChange={setVernierVal}
        onGazeChange={setGaze}
      />
    </Y.Stack>
  );
}

export function AtelierExample({ id }: { id: string }) {
  const [armed, setArmed] = useState(false);
  const [railVal, setRailVal] = useState("desk");
  const [vernierVal, setVernierVal] = useState(64);
  const [gaze, setGaze] = useState<number | null>(null);
  const [note, setNote] = useState("");

  switch (id) {
    case "kinetic-glyph":
      return <KineticGlyphExample />;
    case "causal-shutter":
      return <CausalShutterExample />;
    case "binary-gate":
      return (
        <Y.Stack gap={12}>
          <Y.BinaryGate
            label="Autonomous execution"
            description="Arms the Matte Mandarin indicator dot only when set to 1."
            checked={armed}
            onCheckedChange={setArmed}
          />
          <Y.BinaryGate
            label="Locked safeguard"
            description="Disabled gates stay recessed with zero opacity haze."
            checked={false}
            onCheckedChange={() => {}}
            disabled
          />
        </Y.Stack>
      );
    case "coordinate-rail":
      return (
        <Y.Stack gap={8}>
          <Y.CoordinateRail
            label="Workspace plane"
            value={railVal}
            onValueChange={setRailVal}
            options={[
              { id: "desk", label: "Desk" },
              { id: "ledger", label: "Ledger" },
              { id: "guard", label: "Guardbands" },
            ]}
          />
          <Y.Text variant="meta" role="status">
            Active plane: {railVal}
          </Y.Text>
        </Y.Stack>
      );
    case "calibrated-vernier":
      return (
        <Y.Stack gap={12}>
          <Y.CalibratedVernier
            label="Allocation ceiling"
            value={vernierVal}
            min={0}
            max={100}
            step={2}
            unit="%"
            onValueChange={setVernierVal}
            onGazeChange={setGaze}
          />
          <Y.GuardbandTray
            label="Live guardband response"
            value={vernierVal}
            limit={75}
            max={100}
            unit="%"
            detail={gaze !== null ? "Sweeping vernier needle" : "Click readout for direct edit"}
          />
        </Y.Stack>
      );
    case "guardband-tray":
      return (
        <Y.Stack gap={12}>
          <Y.GuardbandTray
            label="Context budget"
            value={58}
            limit={75}
            max={100}
            unit="%"
            detail="Within nominal headroom"
          />
          <Y.GuardbandTray
            label="Risk ceiling"
            value={88}
            limit={75}
            max={100}
            unit="%"
            detail="Breach marks only over-limit slots"
          />
        </Y.Stack>
      );
    case "living-culture-avatar":
      return <LivingCultureExample />;
    case "free-culture-tray":
      return <FreeCultureExample />;
    case "quantized-ledger":
      return (
        <QuantizedLedger
          label="Observed run ledger"
          defaultExpandedIds={["row-01"]}
          rows={[
            {
              id: "row-01",
              title: "Token surface staircase",
              valueLabel: "14=14",
              ratio: 0.9,
              status: "verified",
              detail: "All neutral, paper, and mist CIE L* steps verified.",
              trace: [
                "09:12:04 compiled tokens.css + ui-tokens.css",
                "09:12:05 verified 612 WCAG AA pairs",
              ],
            },
            {
              id: "row-02",
              title: "Pending browser pass",
              valueLabel: "72%",
              ratio: 0.72,
              status: "pending",
              trace: ["09:12:18 executing Chromium verification matrix"],
            },
            {
              id: "row-03",
              title: "Latency budget ceiling",
              valueLabel: "1.14×",
              ratio: 1,
              status: "breach",
              detail: "Exceeded 1.00× ceiling during cold font load.",
            },
          ]}
        />
      );
    case "honest-reality-tray":
      return (
        <Y.Stack gap={12}>
          <HonestRealityTray
            title="Live quote stream unavailable"
            reason="Upstream feed stopped responding. Displaying last verified gap instead of fabricating zero."
            elapsedLabel="× 14m"
            tone="unavailable"
            onRetry={() => setNote("Reconnect requested from host.")}
          />
          <HonestRealityTray
            title="Stale inventory snapshot"
            reason="Snapshot age exceeded the 5-minute threshold."
            elapsedLabel="* 8m"
            tone="stale"
          />
          {note && (
            <Y.Text role="status" variant="help">
              {note}
            </Y.Text>
          )}
        </Y.Stack>
      );
    default:
      return null;
  }
}
