import {
  AgentAvatar,
  ButtonGroup,
  Card,
  type GazeState,
  Inline,
  LIVING_CULTURE_FORMS,
  LIVING_CULTURE_PIGMENTS,
  Link,
  ProjectMark,
  SegmentedControl,
  Select,
  Stack,
  Surface,
  Table,
  Text,
} from "@openboa/yogurt";
import { useState } from "react";
import food from "../../../../design/assets/projects/emoji.json";
import { GuideGrid, GuidePage, GuideSection } from "./layout";

const chapters = [
  ["general-emoji", "General emoji"],
  ["applications", "Applications"],
  ["emoji", "Project emoji"],
  ["icons", "Icons"],
  ["agents", "Agent shapes"],
  ["motion", "Motion"],
  ["data", "Charts"],
] as const;
const samples = [
  ["1f60a", "Smiling face"],
  ["1f44d", "Thumbs up"],
  ["1f525", "Fire"],
  ["1f680", "Rocket"],
  ["1f3a8", "Artist palette"],
  ["1f992", "Giraffe"],
  ["1f52d", "Telescope"],
  ["1f433", "Spouting whale"],
] as const;
const ids = ["yogurt", "sourdough", "meatball", "coffee"] as const;
const states = [
  ["ready", "Ready"],
  ["thinking", "Thinking"],
  ["working", "Working"],
  ["waiting", "Waiting for you"],
  ["blocked", "Blocked"],
  ["done", "Finished"],
] as const;

function ProjectEmoji() {
  const [ink, setInk] = useState("paper");
  return (
    <Stack gap={16}>
      <Inline gap={16}>
        <SegmentedControl
          label="Surface"
          options={[
            { id: "paper", label: "Paper" },
            { id: "ink", label: "Ink" },
          ]}
          value={ink}
          onValueChange={setInk}
        />
      </Inline>
      <GuideGrid>
        {ids.map((id) => {
          const drawing = food.projects.find((project) => project.name === id);
          if (!drawing) return null;
          return (
            <Card key={id} title={id} description={drawing.description}>
              <Stack gap={12}>
                <Surface className="guide-proof" data-ink={ink === "ink" || undefined}>
                  <Stack gap={8}>
                    <ProjectMark project={id} size={96} label="" />
                    <Inline gap={8}>
                      {[16, 24, 32].map((size) => (
                        <ProjectMark key={size} project={id} size={size} label="" />
                      ))}
                    </Inline>
                  </Stack>
                </Surface>
                <Inline gap={12}>
                  <Link href={`/assets/projects/${id}.svg`} download>
                    SVG
                  </Link>
                  <Link href={`/assets/projects/${id}.png`} download>
                    PNG
                  </Link>
                </Inline>
              </Stack>
            </Card>
          );
        })}
      </GuideGrid>
    </Stack>
  );
}

function Motion() {
  const [state, setState] = useState<GazeState>("ready");
  return (
    <Surface className="guide-panel" id="motion-demo">
      <Stack gap={16}>
        <Select
          label="Agent state"
          options={states.map(([id, label]) => ({ id, label }))}
          value={state}
          onValueChange={(next) => {
            const matched = states.find(([id]) => id === next);
            if (matched) setState(matched[0]);
          }}
        />
        <Inline gap={24}>
          <AgentAvatar form="pear" pigment="ochre" state={state} size={96} trackCursor />
          <AgentAvatar form="pear" pigment="ochre" state={state} size={24} />
        </Inline>
        <Text role="status">Planner · {states.find(([id]) => id === state)?.[1]}</Text>
      </Stack>
    </Surface>
  );
}

export function DesignSources() {
  return (
    <GuidePage
      title="Design sources"
      detail="Start with the file you can edit. A food emoji identifies a project, a face identifies an agent, an icon names an action, and a chart answers a question."
      chapters={chapters}
      action={
        <ButtonGroup label="Explore design sources">
          <Link href="/agents" emphasis="soft" size="touch">
            Explore agent motion
          </Link>
          <Link href="/emoji" emphasis="filled" size="touch">
            Browse emoji
          </Link>
        </ButtonGroup>
      }
    >
      <GuideSection id="general-emoji" title="General emoji">
        <Text>
          Find faces, gestures, animals, places, activities, objects, symbols and flags. Each
          sequence has an editable drawing and a transparent chat export.
        </Text>
        <Inline className="guide-emoji-preview-strip" gap={8}>
          {samples.map(([id, label]) => (
            <Link key={id} href={`/emoji?emoji=${id}`} aria-label={label} emphasis="quiet">
              <img src={`/assets/emoji/svg/${id}.svg`} width="28" height="28" alt="" />
            </Link>
          ))}
        </Inline>
        <Link href="/emoji">Open the complete emoji catalog</Link>
      </GuideSection>
      <GuideSection id="applications" title="Brand applications">
        <Text>
          Introduce the company on a cover with the full signature and a single thought. In this
          16:9 example, the wordmark stays outlined and the headline stays editable in Rethink Sans.
        </Text>
        <Card
          title="Company opener"
          action={
            <Link href="/assets/applications/company-opener.svg" download>
              Download editable SVG
            </Link>
          }
        >
          <img
            src="/assets/applications/company-opener.svg"
            alt="OpenBoa cover reading Every limit has a shelf life."
            width={640}
            height={360}
            loading="lazy"
          />
        </Card>
        <Link href="/tokens#catalog">Product component catalog</Link>
      </GuideSection>
      <GuideSection id="emoji" title="Project emoji">
        <Text>
          Pure-2D flat-matte mineral marks identify each OpenBoa service: a mineral teal cup with a
          peeled sage lid for yogurt, an ochre boule with two transparent diagonal scores for
          sourdough, a coral meatball with crimson glaze and sage leaf for meatball, and an adaptive
          matte mug with an ochre collar for coffee.
        </Text>
        <ProjectEmoji />
      </GuideSection>
      <GuideSection id="icons" title="Icons">
        <Text>
          Use icons to support a clear action. Give an icon-only control a label that describes its
          effect.
        </Text>
        <Inline gap={12}>
          {["search", "expand", "check", "close"].map((id) => (
            <Link key={id} href={`/assets/icons/${id}.svg`} emphasis="soft" download>
              <img src={`/assets/icons/${id}.svg`} width="16" height="16" alt="" />
              {id}
            </Link>
          ))}
        </Inline>
      </GuideSection>
      <GuideSection id="agents" title="Living cultures">
        <Text>
          Six organic soft-body forms paired with six mineral pigments form 36 deterministic unnamed
          living cultures with 120fps physics and zero hardcoded character names.
        </Text>
        <Inline gap={16}>
          {LIVING_CULTURE_FORMS.map((form, idx) => (
            <AgentAvatar
              key={form}
              form={form}
              pigment={LIVING_CULTURE_PIGMENTS[idx] ?? "sage"}
              size={44}
              state="ready"
              label={form}
            />
          ))}
        </Inline>
        <Inline gap={16}>
          <Link href="/agents">Open the 6×6 living culture gallery</Link>
        </Inline>
      </GuideSection>
      <GuideSection id="motion" title="Agent motion">
        <Text>
          Compare the same causal state at 96 and 24 px. Read the text label alongside the motion.
        </Text>
        <Motion />
        <Link href="/assets/agents/presence-motion.json" download>
          Causal presence state vocabulary
        </Link>
      </GuideSection>
      <GuideSection id="data" title="Data visualization">
        <Text>
          A bar compares a count from a common zero. Pure mineral color identifies the same measure
          on each row.
        </Text>
        <GuideGrid>
          <Card title="6×6 Living culture matrix">
            <Text variant="help">
              Every host seed hashes cleanly across 6 organic silhouettes and 6 mineral pigments
              with guaranteed WCAG AA eye contrast.
            </Text>
          </Card>
          <Table caption="Composable culture dimensions">
            <thead>
              <tr>
                <th scope="col">Axis</th>
                <th scope="col">Count</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Organic forms</th>
                <td>{LIVING_CULTURE_FORMS.length}</td>
              </tr>
              <tr>
                <th scope="row">Mineral pigments</th>
                <td>{LIVING_CULTURE_PIGMENTS.length}</td>
              </tr>
              <tr>
                <th scope="row">Causal states</th>
                <td>{states.length}</td>
              </tr>
            </tbody>
          </Table>
        </GuideGrid>
      </GuideSection>
    </GuidePage>
  );
}
