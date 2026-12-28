import * as Y from "@openboa/yogurt";
import {
  FreeCultureTray,
  HonestRealityTray,
  type LivingCultureState,
} from "@openboa/yogurt/agent-kit";
import { useState } from "react";
import { BRAND_ORANGE } from "../../brand/brand-colors";
import { CausalShutterExample, LedgerExample } from "./atelier-examples";
import { ATELIER_CULTURES, PLANE_OPTIONS, PLANE_READOUTS } from "./atelier-specimens";
import { cultureOptions, isCultureState } from "./culture-options";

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
          <span>ONE PRIMARY {BRAND_ORANGE}</span>
        </header>
        <Y.Stack gap={12}>
          <Y.Inline>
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
        <Y.Stack gap={12}>
          <Y.Inline gap={12}>
            <Y.BinaryGate label="Guard" checked={guard} onCheckedChange={setGuard} />
            <Y.BinaryGate label="Verify" checked={verify} onCheckedChange={setVerify} />
            <Y.BinaryGate
              label="Locked"
              checked={false}
              onCheckedChange={() => undefined}
              disabled
            />
          </Y.Inline>
          <Y.Stack>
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
        <Y.Stack gap={8}>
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
        <Y.Stack gap={8}>
          <Y.CoordinateRail
            label="Sheet culture presence"
            value={presence}
            onValueChange={(next) => {
              if (isCultureState(next)) setPresence(next);
            }}
            options={cultureOptions}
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
