import {
  ButtonGroup,
  Disclosure,
  Grid,
  Heading,
  Inline,
  Link,
  ProjectMark,
  Stack,
  Surface,
  Text,
} from "@openboa/yogurt";
import { FreeCultureTray } from "@openboa/yogurt/agent-kit";
import { useState } from "react";
import tokens from "../../../design/tokens/brand.json";
import { AtelierSheetShowcase } from "../examples/atelier-examples";
import { GuideSection } from "./guides/layout";
import "./brand.css";

const chapters = [
  ["family", "Names"],
  ["atelier", "Atelier"],
  ["voice", "Voice"],
  ["logo", "Logo"],
  ["type", "Type and color"],
  ["files", "Files"],
].map(([id, label]) => ({ id, label, href: `#${id}` }));

const names = [
  {
    project: "meatball",
    slogan: "keep the ball rolling",
    detail: "A familiar invitation to keep work moving already has the word “ball” in it.",
  },
  {
    project: "sourdough",
    slogan: "put the dough to work",
    detail: "Dough is something a baker works with and an everyday word for money.",
  },
  {
    project: "yogurt",
    slogan: "ships with live cultures",
    detail:
      "A spoonful of yogurt carries its culture into the next batch. This kit carries OpenBoa’s words, type and shapes into the next product.",
  },
  {
    project: "coffee",
    slogan: "wake up the studio",
    detail:
      "An adaptive flat-matte mug with an ochre collar and rising steam for everyday conversation surfaces.",
  },
] as const;

const signature = "/assets/logo/openboa-lockup.svg";
const artwork = [
  {
    title: "Horizontal signature",
    href: signature,
    width: 150,
    height: 30,
    detail: "Introduce OpenBoa on a company page, a cover or a presentation.",
  },
  {
    title: "Organic solid mark",
    href: "/assets/logo/openboa-mark-organic.svg",
    width: 48,
    height: 48,
    detail:
      "Matte Mandarin (#EB8434) squircle with a 6-spoke negative-space asterisk for brand signatures and app icons.",
  },
  {
    title: "Geometric monotone mark",
    href: "/assets/logo/openboa-mark-geometric.svg",
    width: 48,
    height: 48,
    detail:
      "1:1 silhouette twin built from a 3-tone optical bead grid in adaptive currentColor for product chrome.",
  },
  {
    title: "Wordmark",
    href: "/assets/logo/openboa-wordmark.svg",
    width: 120,
    height: 27,
    detail: "Use the outlined name alone for a company credit.",
  },
];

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
  const [selectedFamilyCulture, setSelectedFamilyCulture] = useState("culture-pear");
  return (
    <main className="guide-brand">
      <Grid className="guide-brand-opening" gap={32}>
        <Stack className="guide-brand-title" gap={12}>
          <Text variant="help">OpenBoa design system</Text>
          <Heading level={1}>Yogurt</Heading>
        </Stack>
        <Stack className="guide-brand-intro" gap={16}>
          <Text className="guide-brand-slogan">
            ships with <strong>live cultures</strong>
          </Text>
          <Text className="guide-brand-description">
            Shared design tokens, original artwork, product language, and a UI SDK for browsers and
            desktop WebViews.
          </Text>
          <ButtonGroup label="Explore Yogurt">
            <Link href="/tokens" emphasis="soft" size="regular">
              Explore the design system
            </Link>
            <Link href="/components" emphasis="filled" tone="brand" size="regular">
              Browse components
            </Link>
          </ButtonGroup>
        </Stack>
        <Surface className="guide-brand-artwork" aria-hidden="true">
          <ProjectMark project="yogurt" label="" size={240} />
        </Surface>
      </Grid>
      <Stack gap={32} className="guide-brand-body">
        <nav
          aria-label="Brand guide sections"
          className="yg-nav-list"
          data-orientation="horizontal"
        >
          {chapters.map((chapter) => (
            <Link key={chapter.id} href={chapter.href}>
              {chapter.label}
            </Link>
          ))}
        </nav>
        <section
          id="identity"
          className="guide-company-story"
          aria-label="OpenBoa company introduction"
        >
          <Grid className="guide-company-layout" gap={32}>
            <img src={signature} alt="OpenBoa" width={184} height={37} />
            <Stack gap={12}>
              <Heading>Every limit has a shelf life.</Heading>
              <Text>
                Nothing is permanently out of reach. OpenBoa exists to break what stands between
                imagination and reality.
              </Text>
            </Stack>
          </Grid>
        </section>
        <GuideSection id="family" title="The OpenBoa family">
          <Text>
            In <strong>OpenBoa</strong>, <strong>Boa</strong> stands for{" "}
            <strong>Business of Agents</strong>. Breaking limits is the permanent purpose; we put it
            to work by building the Business of Agents in the open. Write OpenBoa with a capital O
            and B in company introductions and credits, lead with a project’s own name when someone
            is using it, and keep repository names lowercase.
          </Text>
          <Grid className="guide-brand-cards" gap={24}>
            {names.map(({ project, slogan, detail }) => (
              <article key={project}>
                <Stack gap={8}>
                  <ProjectMark project={project} label="" size={32} />
                  <Heading level={3}>{project}</Heading>
                  <Text>{slogan}</Text>
                  <Text variant="help">{detail}</Text>
                </Stack>
              </article>
            ))}
          </Grid>
          <Text>
            Autonomous workers resolve deterministically across six organic living-culture forms and
            six mineral pigments—never hardcoded character names—breathing freely on one recessed
            matte tray.
          </Text>
          <FreeCultureTray
            label="OpenBoa living cultures"
            selectedId={selectedFamilyCulture}
            onSelect={setSelectedFamilyCulture}
            cultures={[
              {
                id: "culture-arch",
                form: "arch",
                pigment: "sage",
                state: "working",
                roleLabel: "Arch · Sage",
                summary: "Reconciling 14=14 invariants across the neutral Z-axis staircase.",
              },
              {
                id: "culture-pear",
                form: "pear",
                pigment: "ochre",
                state: "thinking",
                roleLabel: "Pear · Ochre",
                summary: "Proposal: raise the execution ceiling from 4.0% to 4.4%.",
              },
              {
                id: "culture-dome",
                form: "dome",
                pigment: "coral",
                state: "waiting",
                roleLabel: "Dome · Coral",
                summary: "Holding release dispatch until signed host receipt seals rev #49.",
              },
              {
                id: "culture-drop",
                form: "drop",
                pigment: "teal",
                state: "done",
                roleLabel: "Drop · Teal",
                summary: "All six token artifacts and 612 WCAG AA pairs verified.",
              },
              {
                id: "culture-mound",
                form: "mound",
                pigment: "violet",
                state: "ready",
                roleLabel: "Mound · Violet",
                summary: "Standing by on borderless matte ground with zero idle noise.",
              },
              {
                id: "culture-puff",
                form: "puff",
                pigment: "rose",
                state: "blocked",
                roleLabel: "Puff · Rose",
                summary: "Paused on upstream quote staleness rather than coercing to 0.",
              },
            ]}
          />
          <Inline gap={16}>
            <Link href="/library#emoji">Project emoji</Link>
            <Link href="/agents">Agent family</Link>
          </Inline>
        </GuideSection>
        <GuideSection id="atelier" title="Flat Matte Atelier">
          <Text>
            Six signature instruments arranged on one continuous hairline sheet—pure achromatic
            neutral ground, a single Matte Mandarin (#EB8434) focal signal, zero colored borders,
            and borderless recessed wells.
          </Text>
          <AtelierSheetShowcase />
        </GuideSection>
        <GuideSection id="voice" title="Voice">
          <Text>
            “Shelf life” gives a big claim an ordinary unit of time. The Vision copy pairs it
            directly with OpenBoa’s purpose—breaking what stands between imagination and reality.
          </Text>
          <Text>
            A repository description can reward a second reading. Someone looking for a missing
            agent needs the result and a way forward. The roster says{" "}
            <strong>No matching agents.</strong> The button reads <strong>Clear filters</strong>.
          </Text>
          <Disclosure label="Plainspoken copy study">
            <Stack gap={12}>
              <Text>
                <strong>Home.</strong> We can build more of what we imagine.
              </Text>
              <Text>
                <strong>Vision.</strong> Nothing is permanently out of reach. OpenBoa exists to
                break what stands between imagination and reality.
              </Text>
              <Text>
                <strong>Name.</strong> OpenBoa — Business of Agents.
              </Text>
            </Stack>
          </Disclosure>
          <Link href="/content/terms.json" download>
            English terms by context
          </Link>
        </GuideSection>
        <GuideSection id="logo" title="Logo">
          <Text>
            OpenBoa uses a 1:1 dual-face mark sharing one 84×84 squircle and 6-spoke empty
            negative-space asterisk: the Matte Mandarin organic solid for brand surfaces, and the
            adaptive monotone bead grid for quiet instrument chrome.
          </Text>
          <Stack gap={24}>
            {artwork.map((item) => (
              <Grid key={item.href} className="guide-brand-asset-row" gap={24}>
                <Surface className="guide-brand-art">
                  <img src={item.href} width={item.width} height={item.height} alt="" />
                </Surface>
                <Stack gap={8}>
                  <Heading level={3}>{item.title}</Heading>
                  <Text>{item.detail}</Text>
                  <Inline>
                    <Link
                      href={item.href}
                      download
                      aria-label={`Download ${item.title.toLowerCase()} SVG`}
                    >
                      Download SVG
                    </Link>
                  </Inline>
                </Stack>
              </Grid>
            ))}
          </Stack>
          <Stack id="wordmark-study">
            <Disclosure label="Signature proportions and placement">
              <Stack gap={12}>
                <Text>
                  Use the horizontal SVG as one piece. In the B2 construction, the flat capital B is
                  60 units high and the visible symbol is 80. The symbol-to-name gap is 18 units.
                  The symbol’s center sits 3 units below the capital’s center.
                </Text>
                <Surface className="guide-brand-art">
                  <img
                    src={signature}
                    width={160}
                    height={32}
                    alt="OpenBoa horizontal signature on paper"
                  />
                </Surface>
                <Text variant="help">
                  The Matte Mandarin organic mark keeps its exact pigment across Day and Night,
                  while the outlined wordmark and geometric mark adapt automatically to the surface.
                </Text>
              </Stack>
            </Disclosure>
          </Stack>
        </GuideSection>
        <GuideSection id="type" title="Type and color">
          <Text>
            Use Rethink Sans for headings, paragraphs and interface labels. Use weight{" "}
            {tokens.type.roleWeight.heading} for headings, {tokens.type.roleWeight.body} for
            paragraphs and {tokens.type.roleWeight.ui} for interface labels. The outlined OpenBoa
            signature uses weight {tokens.type.roleWeight.wordmark}. Use tabular figures for IDs and
            times.
          </Text>
          <Text>
            Matte Mandarin (<code>orange.500</code>, #EB8434) paired with Matte Carbon ink (
            <code>neutral.850</code>, #141414) carries OpenBoa’s single primary commitment signal
            across Day and Night on pure achromatic surfaces.
          </Text>
          <Inline gap={16}>
            <Link href="/tokens#type">Type scale</Link>
            <Link href="/tokens#color">Shared palette</Link>
            <Link href="/#wordmark-study">Wordmark study</Link>
          </Inline>
        </GuideSection>
        <GuideSection id="files" title="Files">
          <Grid className="guide-brand-cards" gap={24}>
            {resources.map(({ label, links }) => (
              <Stack key={label} gap={8}>
                <Heading level={3}>{label}</Heading>
                {links.map((link) => (
                  <Link key={link.href} href={link.href} download>
                    {link.label}
                  </Link>
                ))}
              </Stack>
            ))}
          </Grid>
          <Inline gap={16}>
            <Link href="/library">Design sources</Link>
            <Link href="/adoption#intent">Use in an intent</Link>
            <Link href="/assets/fonts/rethink-sans/OFL.txt">Typeface license</Link>
          </Inline>
        </GuideSection>
      </Stack>
    </main>
  );
}
