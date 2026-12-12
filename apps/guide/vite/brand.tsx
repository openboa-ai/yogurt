import {
  AgentAvatar,
  Button,
  ButtonGroup,
  CalibratedVernier,
  CausalShutter,
  CoordinateRail,
  cssVars,
  Disclosure,
  type DualFace,
  Grid,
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
  OpenBoaLockup,
  OpenBoaMark,
  OpenBoaWordmark,
  ProjectMark,
  Stack,
  Text,
} from "@openboa/yogurt";
import { FreeCultureTray } from "@openboa/yogurt/agent-kit";
import { useState } from "react";
import tokens from "../../../design/tokens/brand.json";
import { AtelierSheetShowcase } from "../examples/atelier-examples";
import "./brand.css";

const BRAND_ORANGE = tokens.color.orange["500"];
const MATTE_GROUND = tokens.color.neutral["100"];
const MATTE_CHARCOAL = tokens.color.neutral["850"];
const DANGER_RED = tokens.color.red["500"];
const SUCCESS_SAGE = tokens.color.sage["600"];
const WARNING_OCHRE = tokens.color.ochre["500"];

const chapters = [
  ["identity", "01 Identity"],
  ["family", "02 Services"],
  ["cultures", "03 Living Cultures"],
  ["atelier", "04 Atelier"],
  ["logo", "05 Marks & Spec"],
  ["files", "06 Files"],
].map(([id, label]) => ({ id, label, href: `#${id}` }));

const PRINCIPLES = [
  {
    id: "monochrome",
    index: "01",
    label: "97/3 Signal",
    title: "97% quiet glare-free monochrome · 3% Matte Orange focal signal",
    detail: `Everyday controls, borders, and focus rings stay strictly achromatic on ${MATTE_GROUND} Day and ${MATTE_CHARCOAL} Night—zero #FFFFFF, zero #000000, zero colored borders.`,
  },
  {
    id: "dual-face",
    index: "02",
    label: "Dual-Face",
    title: "Organic Solid (agentic) ↔ 11×11 Optical Pattern (cutting-edge)",
    detail:
      "OpenBoa and every service share a 1:1 silhouette twin—calm flat-matte mineral form for brand surfaces, adaptive currentColor Swiss beads and vector operators for product chrome.",
  },
  {
    id: "shutter",
    index: "03",
    label: "Optical Shutter",
    title: "Quantized 11×11 tile-by-tile sweeps · 0% idle animation",
    detail:
      "Transitions snap through · + − = × * 1 0 in discrete mechanical steps, synchronized with wavefront text decode and instant settle under reduced motion.",
  },
  {
    id: "cultures",
    index: "04",
    label: "Living Cultures",
    title: "Permanent organic solid bodies · Optical peripheral expressions",
    detail:
      "Twelve sculptural forms × eight mineral pigments (96 unnamed identities) keep intact matte bodies while thinking, working, waiting, blocked, and done firework bursts shutter around the perimeter.",
  },
] as const;

const names = [
  {
    project: "meatball",
    code: "01",
    slogan: "keep the ball rolling",
    role: "Autonomous workflow momentum",
    detail: "A familiar invitation to keep work moving already has the word “ball” in it.",
  },
  {
    project: "sourdough",
    code: "02",
    slogan: "put the dough to work",
    role: "Multi-agent execution studio",
    detail: "Dough is something a baker works with and an everyday word for money.",
  },
  {
    project: "yogurt",
    code: "03",
    slogan: "ships with live cultures",
    role: "Shared design system & UI SDK",
    detail:
      "A spoonful of yogurt carries its culture into the next batch. This kit carries OpenBoa’s words, type and shapes into the next product.",
  },
  {
    project: "coffee",
    code: "04",
    slogan: "wake up the studio",
    role: "Everyday conversation surfaces",
    detail:
      "An adaptive flat-matte mug with an ochre collar and rising steam for everyday conversation surfaces.",
  },
] as const;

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

const CULTURE_STATES: readonly { readonly id: LivingCultureState; readonly label: string }[] = [
  { id: "ready", label: "Ready" },
  { id: "thinking", label: "Thinking" },
  { id: "working", label: "Working" },
  { id: "waiting", label: "Waiting" },
  { id: "blocked", label: "Blocked" },
  { id: "done", label: "Done" },
];

const CULTURE_STATE_META: Record<LivingCultureState, string> = {
  ready: "READY · 0 peripheral clutter · calm organic solid breathing with natural glances",
  thinking: "THINKING · optical shutter → solid lightbulb + asymmetric curious squint",
  working: "WORKING · optical shutter → solid slate laptop + rising 1 0 + code sparks",
  waiting: "WAITING · polite double-hop + solid Matte Orange (*) decision card + radar ticks",
  blocked: "BLOCKED · impact recoil + solid Matte Kiln Red (×) stop shield + guardband brackets",
  done: "DONE · crouch → high hop + 10-ray optical firework → solid Matte Sage (=) medal",
};

const signature = "/assets/logo/openboa-lockup.svg";
const artwork = [
  {
    id: "lockup",
    code: "01",
    title: "Horizontal signature",
    href: signature,
    width: 150,
    height: 30,
    detail: "Company covers, headers and presentations (B2 construction).",
  },
  {
    id: "organic",
    code: "02",
    title: "Organic solid mark",
    href: "/assets/logo/openboa-mark-organic.svg",
    width: 48,
    height: 48,
    detail: `Matte Orange (${BRAND_ORANGE}) 84×84 squircle with 6-spoke negative-space asterisk.`,
  },
  {
    id: "geometric",
    code: "03",
    title: "Geometric monotone mark",
    href: "/assets/logo/openboa-mark-geometric.svg",
    width: 48,
    height: 48,
    detail: "1:1 silhouette twin built from a 3-tone optical bead grid in adaptive currentColor.",
  },
  {
    id: "wordmark",
    code: "04",
    title: "Wordmark",
    href: "/assets/logo/openboa-wordmark.svg",
    width: 120,
    height: 27,
    detail: "Outlined OpenBoa name alone for compact company credits.",
  },
] as const;

const PALETTE_PROOF = [
  { label: "Day Ground", token: "neutral.100", hex: MATTE_GROUND, role: "97% Canvas" },
  { label: "Night Ink", token: "neutral.850", hex: MATTE_CHARCOAL, role: "97% Ink" },
  { label: "Commitment", token: "orange.500", hex: BRAND_ORANGE, role: "3% Primary" },
  { label: "Kiln Red", token: "red.500", hex: DANGER_RED, role: "Danger" },
  { label: "Botanical Sage", token: "sage.600", hex: SUCCESS_SAGE, role: "Success" },
  { label: "Signal Ochre", token: "ochre.500", hex: WARNING_OCHRE, role: "Warning" },
] as const;

function BrandArtworkSpecimen({
  id,
  width,
  height,
  face,
  sweepNonce,
}: {
  id: (typeof artwork)[number]["id"];
  width: number;
  height: number;
  face?: DualFace;
  sweepNonce?: number;
}) {
  switch (id) {
    case "lockup":
      return (
        <OpenBoaLockup
          width={width}
          height={height}
          face={face ?? "geometric"}
          sweepNonce={sweepNonce}
          entryDelayMs={220}
          label=""
        />
      );
    case "organic":
      return <OpenBoaMark face="organic" entrySweep={false} size={width} label="" />;
    case "geometric":
      return <OpenBoaMark face="geometric" entrySweep={false} size={width} label="" />;
    case "wordmark":
      return <OpenBoaWordmark width={width} height={height} label="" />;
  }
}

const resources = [
  { label: "Logo artwork", links: artwork.map((item) => ({ label: item.title, href: item.href })) },
  {
    label: "Web fonts",
    links: [
      { label: "Upright WOFF2", href: "/assets/fonts/rethink-sans/rethink-sans.woff2" },
      { label: "Italic WOFF2", href: "/assets/fonts/rethink-sans/rethink-sans-italic.woff2" },
    ],
  },
  {
    label: "App fonts",
    links: [
      { label: "Upright TTF", href: "/assets/fonts/rethink-sans/rethink-sans.ttf" },
      { label: "Italic TTF", href: "/assets/fonts/rethink-sans/rethink-sans-italic.ttf" },
    ],
  },
  {
    label: "Design tokens and styles",
    links: [
      { label: "Token JSON", href: "/tokens/brand.json" },
      { label: "CSS variables", href: "/styles/tokens.css" },
      { label: "Font stylesheet", href: "/styles/brand.css" },
      { label: "Component stylesheet", href: "/styles/components.css" },
    ],
  },
];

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

function BrandCulturesBand() {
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
        <Inline gap={8} align="center">
          <Button size="compact" emphasis="soft" onClick={triggerDoneFirework}>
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
          options={CULTURE_STATES.map((item) => ({
            id: item.id,
            index: "",
            label: item.label,
          }))}
          fullWidth
        />

        <Inline gap={6} align="center" className="brand-prop-picker">
          <Button
            size="compact"
            emphasis={cultureProp === "auto" ? "filled" : "soft"}
            onClick={() => selectPropMood("auto")}
          >
            Auto
          </Button>
          {LIVING_CULTURE_PROPS.map((propId) => (
            <Button
              key={propId}
              size="compact"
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

export function BrandPage() {
  const [heroFace, setHeroFace] = useState<DualFace>("geometric");
  const [heroSweep, setHeroSweep] = useState(0);
  const [principleId, setPrincipleId] = useState<string>("monochrome");
  const [logoFace, setLogoFace] = useState<DualFace>("geometric");
  const [logoSweep, setLogoSweep] = useState(0);
  const [activeService, setActiveService] = useState<(typeof names)[number]["project"] | null>(
    null,
  );

  const activePrinciple = PRINCIPLES.find((item) => item.id === principleId) ?? PRINCIPLES[0];
  const currentService = names.find((item) => item.project === activeService) ?? names[2];

  function toggleHeroFace() {
    setHeroFace((prev) => (prev === "geometric" ? "organic" : "geometric"));
    setHeroSweep((n) => n + 1);
  }

  function toggleLogoFace() {
    setLogoFace((prev) => (prev === "geometric" ? "organic" : "geometric"));
    setLogoSweep((n) => n + 1);
  }

  function toggleServiceFocus(project: (typeof names)[number]["project"]) {
    setActiveService((prev) => (prev === project ? null : project));
  }

  return (
    <main className="guide-brand">
      <div className="brand-telemetry-strip" aria-hidden="true">
        <span className="brand-telemetry-item">
          <KineticGlyph variant="asterisk" size={10} />
          OPENBOA · YOGURT 2.0 FLAT MATTE ATELIER
        </span>
        <span className="brand-telemetry-item">
          97% MONOCHROME · 3% {BRAND_ORANGE} · 94 COMPONENTS · 96 LIVING CULTURES
        </span>
      </div>

      <Grid className="guide-brand-opening">
        <Stack className="guide-brand-title" gap={10}>
          <Text variant="help" className="brand-eyebrow">
            OpenBoa design system
          </Text>
          <Heading level={1}>Yogurt</Heading>
        </Stack>

        <Stack className="guide-brand-intro" gap={20}>
          <Stack gap={10}>
            <Text className="guide-brand-slogan">
              ships with <strong>live cultures</strong>
            </Text>
            <Text className="guide-brand-description">
              Shared design tokens, original artwork, product language, and a UI SDK for browsers
              and desktop WebViews.
            </Text>
          </Stack>

          <ButtonGroup label="Explore Yogurt">
            <Link href="/tokens" emphasis="soft" size="regular">
              Explore the design system
            </Link>
            <Link href="/components" emphasis="filled" tone="brand" size="regular">
              Browse components
            </Link>
          </ButtonGroup>

          <div className="brand-principle-console">
            <CoordinateRail
              label="Design pillars"
              value={principleId}
              onValueChange={setPrincipleId}
              options={PRINCIPLES.map((item) => ({
                id: item.id,
                index: item.index,
                label: item.label,
              }))}
              fullWidth
            />
            <CausalShutter mode="optical" triggerKey={activePrinciple.id}>
              <div className="brand-principle-readout">
                <Text className="brand-principle-title">{activePrinciple.title}</Text>
                <Text variant="help">{activePrinciple.detail}</Text>
              </div>
            </CausalShutter>
          </div>
        </Stack>

        <div className="guide-brand-artwork">
          <div className="brand-drafting-head" aria-hidden="true">
            <span>00 / DUAL-FACE SPECIMEN</span>
            <span>{heroFace === "geometric" ? "GEOMETRIC MONOTONE" : "ORGANIC SOLID"}</span>
          </div>
          <div className="brand-hero-well">
            <span className="brand-hero-crosshair" aria-hidden="true">
              <KineticGlyph variant="plus" size={16} />
            </span>
            <span className="brand-hero-crosshair brand-hero-crosshair-tr" aria-hidden="true">
              <KineticGlyph variant="plus" size={16} />
            </span>
            <Button
              emphasis="quiet"
              className="brand-hero-sweep-trigger"
              aria-label="Toggle Yogurt dual-face mark"
              onClick={toggleHeroFace}
            >
              <ProjectMark
                project="yogurt"
                face={heroFace}
                sweepNonce={heroSweep}
                entryDelayMs={360}
                label=""
                size={220}
              />
            </Button>
            <span className="brand-hero-crosshair brand-hero-crosshair-bl" aria-hidden="true">
              <KineticGlyph variant="plus" size={16} />
            </span>
            <span className="brand-hero-crosshair brand-hero-crosshair-br" aria-hidden="true">
              <KineticGlyph variant="plus" size={16} />
            </span>
          </div>
          <Text variant="meta" className="brand-drafting-foot">
            SOLID → GEOMETRIC ENTRY · CLICK MARK TO INVERT · 11×11 SHUTTER
          </Text>
        </div>
      </Grid>

      <nav
        aria-label="Brand guide sections"
        className="yg-nav-list brand-chapter-strip"
        data-orientation="horizontal"
      >
        {chapters.map((chapter) => (
          <Link key={chapter.id} href={chapter.href}>
            {chapter.label}
          </Link>
        ))}
      </nav>

      <Stack className="guide-brand-body">
        <section
          id="identity"
          className="brand-band guide-company-story"
          aria-label="OpenBoa company introduction"
        >
          <div className="brand-band-head">
            <span className="brand-band-code">01 / OPENBOA IDENTITY</span>
            <span className="brand-band-meta">BUSINESS OF AGENTS · DUAL-FACE SIGNATURE</span>
          </div>
          <Grid className="guide-company-layout">
            <Stack gap={12} className="brand-identity-stage">
              <Button
                emphasis="quiet"
                className="brand-lockup-trigger"
                aria-label="Toggle OpenBoa signature face"
                onClick={toggleLogoFace}
              >
                <OpenBoaLockup
                  width={204}
                  height={41}
                  face={logoFace}
                  sweepNonce={logoSweep}
                  entryDelayMs={220}
                  label="OpenBoa"
                />
              </Button>
              <Text variant="meta" className="brand-drafting-foot">
                SOLID → GEOMETRIC ON ENTRY · CLICK SIGNATURE TO INVERT
              </Text>
            </Stack>
            <Stack gap={12} className="brand-manifesto-copy">
              <Heading level={2}>Every limit has a shelf life.</Heading>
              <Text>
                Nothing is permanently out of reach. OpenBoa exists to break what stands between
                imagination and reality. In <strong>OpenBoa</strong>, <strong>Boa</strong> stands
                for <strong>Business of Agents</strong>—building quiet, radically honest instruments
                in the open.
              </Text>
            </Stack>
          </Grid>
        </section>

        <section id="family" className="brand-band" aria-labelledby="family-heading">
          <div className="brand-band-head">
            <span className="brand-band-code">02 / THE OPENBOA FAMILY</span>
            <span className="brand-band-meta">MONOTONE DEFAULT · SOLID → OPTICAL ENTRY</span>
          </div>
          <Stack gap={16} className="brand-band-intro">
            <Heading level={2} id="family-heading">
              Four services, one dual-face grammar
            </Heading>
            <Text variant="help">
              Every OpenBoa product enters as a flat-matte organic solid and automatically sweeps
              into calm 11×11 geometric monotone. Inspect any service to reveal its solid face.
            </Text>
          </Stack>
          <Grid className="brand-service-sheet">
            {names.map(({ project, code, slogan, detail }, index) => {
              const selected = activeService === project;
              const markFace: DualFace = selected ? "organic" : "geometric";
              return (
                <article
                  key={project}
                  className="brand-service-cell"
                  data-selected={selected || undefined}
                >
                  <Stack gap={12}>
                    <Inline justify="between" align="center" gap={8}>
                      <ProjectMark
                        project={project}
                        face={markFace}
                        entryDelayMs={160 + index * 90}
                        label=""
                        size={32}
                      />
                      <Text variant="meta">{code}</Text>
                    </Inline>
                    <Stack gap={4}>
                      <Heading level={3}>{project}</Heading>
                      <Text className="brand-service-slogan">{slogan}</Text>
                    </Stack>
                    <Text variant="help">{detail}</Text>
                    <Inline>
                      <Button
                        size="compact"
                        emphasis={selected ? "soft" : "quiet"}
                        onClick={() => toggleServiceFocus(project)}
                      >
                        {selected ? "Solid face" : "Inspect"}
                      </Button>
                    </Inline>
                  </Stack>
                </article>
              );
            })}
          </Grid>
          <CausalShutter mode="optical" triggerKey={activeService ?? "monotone"}>
            <div className="brand-service-foot">
              <KineticGlyph variant="equals" size={11} />
              <Text variant="meta">
                {activeService
                  ? `${currentService.code} / ${currentService.project.toUpperCase()} · ${currentService.role} · solid spotlight`
                  : "ALL 4 SERVICES · MONOTONE GEOMETRIC RESTING STATE · SELECT TO REVEAL SOLID"}
              </Text>
            </div>
          </CausalShutter>
        </section>

        <BrandCulturesBand />

        <section id="atelier" className="brand-band" aria-labelledby="atelier-heading">
          <div className="brand-band-head">
            <span className="brand-band-code">04 / FLAT MATTE ATELIER</span>
            <Inline gap={12} align="center">
              <Link href="/components">111 components</Link>
              <Link href="/patterns">14 patterns</Link>
              <Link href="/examples">Sourdough Studio</Link>
            </Inline>
          </div>
          <Stack gap={12} className="brand-band-intro">
            <Heading level={2} id="atelier-heading">
              Six signature instruments on one hairline sheet
            </Heading>
            <Text variant="help">
              Direct-manipulation surfaces built on glare-free monochrome ground, one Matte Orange (
              {BRAND_ORANGE}) commitment signal, zero colored borders, and borderless recessed
              wells.
            </Text>
          </Stack>
          <AtelierSheetShowcase />
        </section>

        <section id="logo" className="brand-band" aria-labelledby="logo-heading">
          <div className="brand-band-head">
            <span className="brand-band-code">05 / MARKS, TYPE &amp; VOICE</span>
            <span className="brand-band-meta">SINGLE SOURCE OF TRUTH · SSOT SPECIMENS</span>
          </div>
          <Stack gap={16} className="brand-band-intro">
            <Heading level={2} id="logo-heading">
              Dual-face mark specimens &amp; 97/3 matte palette
            </Heading>
          </Stack>

          <Grid className="brand-mark-sheet">
            {artwork.map((item) => (
              <article key={item.href} className="brand-mark-cell">
                <div className="brand-mark-cell-head">
                  <Text variant="meta">{item.code}</Text>
                  <Link
                    href={item.href}
                    download
                    aria-label={`Download ${item.title.toLowerCase()} SVG`}
                  >
                    SVG ↓
                  </Link>
                </div>
                <div className="brand-mark-well">
                  <BrandArtworkSpecimen
                    id={item.id}
                    width={item.width}
                    height={item.height}
                    face={item.id === "lockup" ? logoFace : undefined}
                    sweepNonce={item.id === "lockup" ? logoSweep : undefined}
                  />
                </div>
                <Stack gap={4}>
                  <Heading level={3}>{item.title}</Heading>
                  <Text variant="help">{item.detail}</Text>
                </Stack>
              </article>
            ))}
          </Grid>

          <Stack id="wordmark-study" className="brand-wordmark-study">
            <Disclosure label="Signature proportions and placement (B2 construction)">
              <Stack gap={12}>
                <Text>
                  Use the horizontal SVG as one piece. In the B2 construction, the flat capital B is
                  60 units high and the visible symbol is 80. The symbol-to-name gap is 18 units.
                  The symbol’s center sits 3 units below the capital’s center.
                </Text>
                <div className="brand-mark-well">
                  <OpenBoaLockup width={160} height={32} label="OpenBoa horizontal signature" />
                </div>
                <Text variant="help">
                  The Matte Orange organic mark keeps its exact pigment across Day and Night, while
                  the outlined wordmark and geometric mark adapt automatically to the surface.
                </Text>
              </Stack>
            </Disclosure>
          </Stack>

          <Grid className="brand-spec-split">
            <section id="type" className="brand-spec-col" aria-labelledby="type-heading">
              <Stack gap={12}>
                <Heading level={3} id="type-heading">
                  Type &amp; calibrated matte pigments
                </Heading>
                <Text variant="help">
                  Rethink Sans ({tokens.type.roleWeight.heading} heading ·{" "}
                  {tokens.type.roleWeight.body} body · {tokens.type.roleWeight.ui} UI ·{" "}
                  {tokens.type.roleWeight.wordmark} wordmark), metric-matched Pretendard CJK, and
                  JetBrains Mono tabular indices.
                </Text>
                <div className="brand-palette-strip">
                  {PALETTE_PROOF.map((chip) => (
                    <div key={chip.token} className="brand-palette-chip">
                      <span
                        className="brand-palette-swatch"
                        style={cssVars({ "--brand-chip": chip.hex })}
                        aria-hidden="true"
                      />
                      <Text variant="meta">{chip.label}</Text>
                      <Text variant="meta">{chip.hex}</Text>
                    </div>
                  ))}
                </div>
                <Inline gap={16}>
                  <Link href="/tokens#type">Type scale</Link>
                  <Link href="/tokens#color">Shared palette</Link>
                  <Link href="/#wordmark-study">Wordmark study</Link>
                </Inline>
              </Stack>
            </section>

            <section id="voice" className="brand-spec-col" aria-labelledby="voice-heading">
              <Stack gap={12}>
                <Heading level={3} id="voice-heading">
                  Plainspoken voice
                </Heading>
                <Text variant="help">
                  “Shelf life” gives a big claim an ordinary unit of time. When an agent is missing,
                  the roster states <strong>No matching agents.</strong> and offers{" "}
                  <strong>Clear filters</strong>—never fake zeros or coy apology copy.
                </Text>
                <Disclosure label="Plainspoken copy study">
                  <Stack gap={10}>
                    <Text>
                      <strong>Home.</strong> We can build more of what we imagine.
                    </Text>
                    <Text>
                      <strong>Vision.</strong> Nothing is permanently out of reach. OpenBoa exists
                      to break what stands between imagination and reality.
                    </Text>
                    <Text>
                      <strong>Name.</strong> OpenBoa — Business of Agents.
                    </Text>
                  </Stack>
                </Disclosure>
                <Inline gap={16}>
                  <Link href="/content/terms.json" download>
                    English terms by context
                  </Link>
                </Inline>
              </Stack>
            </section>
          </Grid>
        </section>

        <section id="files" className="brand-band brand-band-last" aria-labelledby="files-heading">
          <div className="brand-band-head">
            <span className="brand-band-code">06 / DISTRIBUTION &amp; FILES</span>
            <Inline gap={16}>
              <Link href="/library">Design sources</Link>
              <Link href="/adoption#intent">Use in an intent</Link>
              <Link href="/assets/fonts/rethink-sans/OFL.txt">Typeface license</Link>
            </Inline>
          </div>
          <Stack gap={16} className="brand-band-intro">
            <Heading level={2} id="files-heading">
              Verified assets, fonts &amp; token sources
            </Heading>
          </Stack>
          <Grid className="brand-files-sheet">
            {resources.map(({ label, links }) => (
              <Stack key={label} gap={8} className="brand-file-col">
                <Heading level={3}>{label}</Heading>
                {links.map((link) => (
                  <Link key={link.href} href={link.href} download>
                    {link.label}
                  </Link>
                ))}
              </Stack>
            ))}
          </Grid>
        </section>
      </Stack>
    </main>
  );
}
