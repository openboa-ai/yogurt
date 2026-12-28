import "@openboa/yogurt/agent-kit.css";
import { BRAND_ORANGE } from "./brand-colors";
import "./brand.css";
import {
  Button,
  ButtonGroup,
  CausalShutter,
  CoordinateRail,
  cssVars,
  Disclosure,
  type DualFace,
  Grid,
  Heading,
  Inline,
  KineticGlyph,
  LIVING_CULTURE_FORMS,
  LIVING_CULTURE_PIGMENTS,
  Link,
  OpenBoaLockup,
  ProjectMark,
  Stack,
  Text,
} from "@openboa/yogurt";
import blocks from "@openboa/yogurt/blocks";
import components from "@openboa/yogurt/components";
import tokens from "@openboa/yogurt/palette";
import { useState } from "react";
import { AtelierSheetShowcase } from "../examples/specimens/atelier-sheet";
import { artwork, BrandArtworkSpecimen } from "./brand-artwork";
import { chapters, names, PALETTE_PROOF, PRINCIPLES } from "./brand-content";
import { BrandCulturesBand } from "./brand-cultures";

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
          97% MONOCHROME · 3% {BRAND_ORANGE} · {components.length} COMPONENTS ·{" "}
          {LIVING_CULTURE_FORMS.length * LIVING_CULTURE_PIGMENTS.length} LIVING CULTURES
        </span>
      </div>

      <Grid className="guide-brand-opening">
        <Stack className="guide-brand-title" gap={10}>
          <Text variant="help" className="brand-eyebrow">
            OpenBoa design system
          </Text>
          <Heading level={1} variant="display">
            Yogurt
          </Heading>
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
            <Link href="/tokens" emphasis="soft">
              Explore the design system
            </Link>
            <Link href="/components" emphasis="filled" tone="brand">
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
                className="brand-hero-mark"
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

      <nav aria-label="Brand guide sections" className="brand-chapter-strip">
        <Inline>
          {chapters.map((chapter) => (
            <Link emphasis="quiet" key={chapter.id} href={chapter.href}>
              {chapter.label}
            </Link>
          ))}
        </Inline>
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
              <Heading variant="value" level={2}>
                Every limit has a shelf life.
              </Heading>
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
            <Heading variant="value" level={2} id="family-heading">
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
                    <Inline justify="between" gap={8}>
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
            <Inline gap={12}>
              <Link href="/components">{components.length} components</Link>
              <Link href="/patterns">{blocks.length} patterns</Link>
              <Link href="/examples">Sourdough Studio</Link>
            </Inline>
          </div>
          <Stack gap={12} className="brand-band-intro">
            <Heading variant="value" level={2} id="atelier-heading">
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
            <Heading variant="value" level={2} id="logo-heading">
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
            <Heading variant="value" level={2} id="files-heading">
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
