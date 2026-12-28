import {
  AgentAvatar,
  Button,
  CalibratedVernier,
  CausalShutter,
  CoordinateRail,
  Heading,
  Inline,
  KineticGlyph,
  LIVING_CULTURE_PROP_LABELS,
  LIVING_CULTURE_PROPS,
  Link,
  type LivingCultureForm,
  type LivingCulturePigment,
  type LivingCultureProp,
  type LivingCulturePropInput,
  type LivingCultureState,
  Stack,
  Text,
} from "@openboa/yogurt";
import { FreeCultureTray } from "@openboa/yogurt/agent-kit";
import { useState } from "react";
import { cultureOptions, isCultureState } from "../examples/specimens/culture-options";

const HERO_CULTURES_PRIMARY: readonly {
  readonly id: string;
  readonly form: LivingCultureForm;
  readonly pigment: LivingCulturePigment;
  readonly roleLabel: string;
  readonly summary: string;
}[] = [
  {
    id: "stage-cloud",
    form: "cloud",
    pigment: "sky",
    roleLabel: "Cloud · Sky",
    summary: "Three-lobe ceramic cloud silhouette holding steady while optical cues shutter above.",
  },
  {
    id: "stage-sprout",
    form: "sprout",
    pigment: "moss",
    roleLabel: "Sprout · Moss",
    summary: "Single-contour botanical crown bud paired with calibrated matcha mineral fill.",
  },
  {
    id: "stage-clover",
    form: "clover",
    pigment: "sage",
    roleLabel: "Clover · Sage",
    summary: "Four-lobe blossom cushion verifying 14=14 settlement invariants.",
  },
  {
    id: "stage-ghost",
    form: "ghost",
    pigment: "violet",
    roleLabel: "Ghost · Violet",
    summary: "Three-scallop floating culture undulating smoothly at 120fps soft-body cadence.",
  },
  {
    id: "stage-star",
    form: "star",
    pigment: "ochre",
    roleLabel: "Star · Ochre",
    summary: "Five-point plush pillow star firing radial optical fireworks upon host receipt.",
  },
  {
    id: "stage-pebble",
    form: "pebble",
    pigment: "coral",
    roleLabel: "Pebble · Coral",
    summary: "Canted river-stone solid preserving 5.8:1+ Matte Charcoal eye legibility.",
  },
];

const HERO_CULTURES_SECONDARY: readonly {
  readonly form: LivingCultureForm;
  readonly pigment: LivingCulturePigment;
  readonly state: LivingCultureState;
  readonly prop: LivingCultureProp;
  readonly label: string;
  readonly scene: string;
}[] = [
  {
    form: "arch",
    pigment: "teal",
    state: "working",
    prop: "laptop",
    label: "Arch · Teal",
    scene: "Coding · Laptop",
  },
  {
    form: "pear",
    pigment: "rose",
    state: "working",
    prop: "magnifier",
    label: "Pear · Rose",
    scene: "Audit · Inspect",
  },
  {
    form: "dome",
    pigment: "ochre",
    state: "working",
    prop: "wrench",
    label: "Dome · Ochre",
    scene: "Repair · Fix",
  },
  {
    form: "drop",
    pigment: "sky",
    state: "waiting",
    prop: "coffee",
    label: "Drop · Sky",
    scene: "Break · Coffee",
  },
  {
    form: "mound",
    pigment: "sage",
    state: "ready",
    prop: "heart",
    label: "Mound · Sage",
    scene: "Warm · Delight",
  },
  {
    form: "puff",
    pigment: "moss",
    state: "ready",
    prop: "zzz",
    label: "Puff · Moss",
    scene: "Idle · Snooze",
  },
];

const CULTURE_STATE_META: Record<LivingCultureState, string> = {
  ready: "READY · 0 peripheral clutter · calm organic solid breathing with natural glances",
  thinking: "THINKING · optical shutter → solid lightbulb + asymmetric curious squint",
  working: "WORKING · optical shutter → solid slate laptop + rising 1 0 + code sparks",
  waiting: "WAITING · polite double-hop + solid Matte Orange (*) decision card + radar ticks",
  blocked: "BLOCKED · impact recoil + solid Matte Kiln Red (×) stop shield + guardband brackets",
  done: "DONE · crouch → high hop + 10-ray optical firework → solid Matte Sage (=) medal",
};

function cultureStateGlyph(state: LivingCultureState): "cross" | "equals" | "dot" | "asterisk" {
  if (state === "blocked") return "cross";
  if (state === "done") return "equals";
  if (state === "ready") return "dot";
  return "asterisk";
}

function cultureStateTone(state: LivingCultureState): "danger" | "success" | "brand" | "neutral" {
  if (state === "blocked") return "danger";
  if (state === "done") return "success";
  if (state === "waiting" || state === "working") return "brand";
  return "neutral";
}

const PROP_DEFAULT_STATE: Record<LivingCultureProp, LivingCultureState> = {
  laptop: "working",
  magnifier: "working",
  wrench: "working",
  document: "working",
  bulb: "thinking",
  card: "waiting",
  coffee: "waiting",
  shield: "blocked",
  medal: "done",
  heart: "ready",
  bolt: "ready",
  zzz: "ready",
};

function formatCultureBanner(state: LivingCultureState, prop: LivingCulturePropInput): string {
  if (prop === "auto" || prop === "none") return CULTURE_STATE_META[state];
  return `PROP / ${LIVING_CULTURE_PROP_LABELS[prop].toUpperCase()} · optical shutter → flat-matte solid object + live acting`;
}

export function BrandCulturesBand() {
  const [cultureState, setCultureState] = useState<LivingCultureState>("working");
  const [cultureProp, setCultureProp] = useState<LivingCulturePropInput>("auto");
  const [selectedCulture, setSelectedCulture] = useState("stage-star");
  const [cultureReplay, setCultureReplay] = useState(0);
  const [fireworkRemount, setFireworkRemount] = useState(0);
  const [cultureGaze, setCultureGaze] = useState<number | null>(null);
  const [cultureDial, setCultureDial] = useState(4.4);

  function triggerDoneFirework() {
    if (cultureState === "done" && cultureProp === "auto") {
      setFireworkRemount((n) => n + 1);
    }
    setCultureProp("auto");
    setCultureState("done");
    setCultureReplay((n) => n + 1);
  }

  function selectPropMood(nextProp: LivingCulturePropInput) {
    setCultureProp(nextProp);
    if (nextProp !== "auto" && nextProp !== "none") {
      setCultureState(PROP_DEFAULT_STATE[nextProp]);
    }
    setCultureReplay((n) => n + 1);
  }

  return (
    <section id="cultures" className="brand-band" aria-labelledby="cultures-heading">
      <div className="brand-band-head">
        <span className="brand-band-code">
          03 / LIVING CULTURES · 12 FORMS × 8 PIGMENTS × 12 PROPS
        </span>
        <Inline gap={8}>
          <Button emphasis="soft" onClick={triggerDoneFirework}>
            <KineticGlyph variant="asterisk" size={11} tone="brand" />
            Firework burst
          </Button>
          <Link href="/agents">All 96 cultures</Link>
          <Link href="/library#emoji">Project emoji</Link>
        </Inline>
      </div>
      <Stack gap={16} className="brand-band-intro">
        <Heading level={2} id="cultures-heading">
          Permanent organic solids, optical shutter props &amp; situational acting
        </Heading>
        <Text variant="help">
          Twelve sculptural silhouettes × eight mineral pigments (96 unnamed identities). Bodies
          stay calm and solid while situational objects—laptop, magnifier, wrench, lightbulb,
          coffee, stop shield, verified medal, heart, bolt, snooze—shutter in via quantized optical
          operators. Click any culture to poke it.
        </Text>
      </Stack>

      <Stack gap={16} className="brand-culture-console">
        <CoordinateRail
          label="Living culture state"
          value={cultureState}
          onValueChange={(next) => {
            if (isCultureState(next)) {
              setCultureProp("auto");
              setCultureState(next);
              setCultureReplay((n) => n + 1);
            }
          }}
          options={cultureOptions}
          fullWidth
        />

        <Inline className="brand-prop-picker">
          <Button
            emphasis={cultureProp === "auto" ? "filled" : "soft"}
            onClick={() => selectPropMood("auto")}
          >
            Auto
          </Button>
          {LIVING_CULTURE_PROPS.map((propId) => (
            <Button
              key={propId}
              emphasis={cultureProp === propId ? "filled" : "soft"}
              onClick={() => selectPropMood(propId)}
            >
              {LIVING_CULTURE_PROP_LABELS[propId]}
            </Button>
          ))}
        </Inline>

        <div key={fireworkRemount}>
          <FreeCultureTray
            label="OpenBoa living cultures"
            selectedId={selectedCulture}
            onSelect={setSelectedCulture}
            externalGaze={cultureGaze}
            avatarSize={68}
            showLabels
            cultures={HERO_CULTURES_PRIMARY.map((item) => ({
              ...item,
              state: cultureState,
              prop: cultureProp,
            }))}
          />
        </div>

        <div className="brand-culture-secondary">
          {HERO_CULTURES_SECONDARY.map((item) => (
            <div key={item.form} className="brand-culture-mini">
              <AgentAvatar
                form={item.form}
                pigment={item.pigment}
                state={item.state}
                prop={item.prop}
                size={60}
                trackCursor
                externalGaze={cultureGaze}
                label={`${item.label} · ${item.scene}`}
              />
              <Text variant="meta">{item.scene}</Text>
            </div>
          ))}
        </div>

        <CausalShutter
          mode="optical"
          triggerKey={`${cultureState}:${cultureProp}:${cultureReplay}`}
        >
          <div className="brand-culture-meta-bar">
            <KineticGlyph
              variant={cultureStateGlyph(cultureState)}
              size={11}
              tone={cultureStateTone(cultureState)}
            />
            <Text variant="meta">{formatCultureBanner(cultureState, cultureProp)}</Text>
          </div>
        </CausalShutter>

        <CalibratedVernier
          label="Coupled gaze sweep — drag to steer all 12 living cultures"
          value={cultureDial}
          min={2.0}
          max={6.0}
          step={0.1}
          limit={5.0}
          unit="%"
          showSteppers={false}
          onValueChange={setCultureDial}
          onGazeChange={setCultureGaze}
        />
      </Stack>
    </section>
  );
}
