import {
  AgentAvatar,
  type AgentColor,
  type AgentVariant,
  agentPresenceLabels,
  Button,
  ButtonGroup,
  Grid,
  getAgentFamily,
  Heading,
  Inline,
  PageHeader,
  Select,
  Stack,
  Text,
  Yogurt,
} from "@openboa/yogurt";
import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import motion from "../../design/assets/agents/avatar-motion.json";

const { shapes: agentShapes, variants: agentVariants } = getAgentFamily();

type Presence = keyof typeof agentPresenceLabels;
type Shape = keyof typeof agentShapes;
const shapes = [
  "kai",
  "sol",
  "wide-oval",
  "low-dome",
  "round-triangle",
  "tall-capsule",
  "round-diamond",
  "wide-base",
  "wide-crown",
  "tilted-oval",
  "drop",
  "round-star",
  "bean",
  "round-pentagon",
  "round-heart",
] as const satisfies readonly Shape[];
const states = [
  "ready",
  "thinking",
  "working",
  "waiting",
  "blocked",
  "done",
] as const satisfies readonly Presence[];
const colors = [
  "slate.300",
  "slate.400",
  "blue.300",
  "blue.400",
  "indigo.300",
  "violet.200",
  "violet.300",
  "purple.400",
  "magenta.300",
  "rose.300",
  "rose.400",
  "red.400",
  "terracotta.200",
  "terracotta.300",
  "orange.400",
  "earth.300",
  "ochre.200",
  "ochre.300",
  "yellow.300",
  "lime.300",
  "sage.300",
  "sage.400",
  "teal.200",
  "teal.300",
  "green.400",
  "cyan.300",
] as const satisfies readonly AgentColor[];
const variants = [
  "kai-top",
  "kai-bottom",
  "kai-right",
  "kai-left",
  "sol-bottom",
  "sol-right",
  "sol-left",
  "wide-oval-top",
  "wide-oval-bottom",
  "wide-oval-right",
  "wide-oval-left",
  "low-dome-bottom",
  "low-dome-left",
  "low-dome-right",
  "round-triangle-bottom",
  "round-triangle-right",
  "round-triangle-left",
  "tall-capsule-top",
  "tall-capsule-bottom",
  "tall-capsule-right",
  "tall-capsule-left",
  "round-diamond-left",
  "round-diamond-right",
  "wide-base-top",
  "wide-base-bottom",
  "wide-base-right",
  "wide-crown-top",
  "wide-crown-left",
  "wide-crown-right",
  "tilted-oval-top",
  "tilted-oval-bottom",
  "tilted-oval-left",
  "drop-bottom",
  "drop-right",
  "drop-left",
  "round-star-right",
  "round-star-left",
  "bean-top",
  "bean-bottom",
  "bean-left",
  "round-pentagon-bottom",
  "round-pentagon-right",
  "round-pentagon-left",
  "round-heart-right",
  "round-heart-left",
] as const satisfies readonly AgentVariant[];
const byShape = new Map<Shape, AgentVariant[]>(
  shapes.map((shape) => [shape, variants.filter((id) => agentVariants[id].shape === shape)]),
);

export function AgentFamily() {
  const [shape, setShape] = useState<Shape>("kai");
  const [state, setState] = useState<Presence>("ready");
  const [color, setColor] = useState<AgentColor>();
  const [replay, setReplay] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function selectState(state: Presence) {
    clearTimeout(timer.current);
    setPlaying(false);
    setState(state);
  }

  function playSequence() {
    if (playing) {
      selectState("ready");
      return;
    }
    setPlaying(true);
    setReplay((value) => value + 1);
    const sequence: Presence[] = ["thinking", "working", "waiting", "blocked", "done", "ready"];
    function show(index: number) {
      const current = sequence[index];
      if (!current) {
        setPlaying(false);
        return;
      }
      setState(current);
      timer.current = setTimeout(() => show(index + 1), motion.clips[current].duration + 240);
    }
    show(0);
  }

  return (
    <main data-family>
      <PageHeader
        title="Agent family"
        detail="Explore the shapes and play through each agent state."
      />
      <Grid className="family-controls" gap={12}>
        <Select
          label="Agent state"
          value={state}
          options={states.map((id) => ({ id, label: agentPresenceLabels[id] }))}
          onValueChange={(next) => {
            const matched = states.find((item) => item === next);
            if (matched) selectState(matched);
          }}
        />
        <Select
          label="Color"
          value={color ?? ""}
          options={[
            { id: "", label: "Original colors" },
            ...colors.map((id) => ({ id, label: id })),
          ]}
          onValueChange={(next) => {
            if (next === "") {
              setColor(undefined);
              return;
            }
            const matched = colors.find((item) => item === next);
            if (matched) setColor(matched);
          }}
        />
        <ButtonGroup label="Agent playback">
          <Button emphasis="soft" onClick={() => setReplay((value) => value + 1)}>
            Replay state
          </Button>
          <Button onClick={playSequence}>{playing ? "Stop sequence" : "Play sequence"}</Button>
        </ButtonGroup>
      </Grid>
      <section aria-label="Detail preview" className="family-detail">
        <Inline>
          <Heading>{agentShapes[shape].name}</Heading>
          <Text variant="meta">96 px</Text>
        </Inline>
        <Inline className="family-detail-pair" gap={16} key={replay}>
          {(byShape.get(shape) ?? []).map((id) => (
            <Stack key={id} data-detail-variant={id}>
              <AgentAvatar agent={id} color={color} size={96} state={state} label="" />
              <Text>{agentVariants[id].notch}</Text>
            </Stack>
          ))}
        </Inline>
      </section>
      <section aria-label="Roster preview">
        <Inline>
          <Heading>Roster</Heading>
          <Text variant="meta">24 px</Text>
        </Inline>
        <Grid className="family-roster" gap={8}>
          {shapes.map((id) => (
            <Button
              key={id}
              emphasis={id === shape ? "soft" : "quiet"}
              aria-pressed={id === shape}
              onClick={() => setShape(id)}
            >
              <Text>{agentShapes[id].name}</Text>
              <span className="family-notch-row" key={replay}>
                {(byShape.get(id) ?? []).map((variant) => (
                  <span key={variant} data-roster-variant={variant}>
                    <AgentAvatar agent={variant} color={color} state={state} size={24} label="" />
                  </span>
                ))}
              </span>
            </Button>
          ))}
        </Grid>
      </section>
    </main>
  );
}

const host = document.getElementById("yogurt-agent-family");
if (host)
  createRoot(host).render(
    <Yogurt>
      <AgentFamily />
    </Yogurt>,
  );
