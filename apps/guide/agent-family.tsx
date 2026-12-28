import {
  AgentAvatar,
  type AgentColor,
  agentPresenceLabels,
  Button,
  ButtonGroup,
  Grid,
  getAgentFamily,
  Heading,
  Inline,
  type LivingCultureForm,
  PageHeader,
  Select,
  Stack,
  Text,
  Yogurt,
} from "@openboa/yogurt";
import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";

const { forms, pigments } = getAgentFamily();

type Presence = keyof typeof agentPresenceLabels;
const states = [
  "ready",
  "thinking",
  "working",
  "waiting",
  "blocked",
  "done",
] as const satisfies readonly Presence[];
const STEP_MS = 1800;

function titleCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function AgentFamily() {
  const [form, setForm] = useState<LivingCultureForm>("arch");
  const [state, setState] = useState<Presence>("ready");
  const [pigment, setPigment] = useState<AgentColor | undefined>(undefined);
  const [replay, setReplay] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function selectState(next: Presence) {
    clearTimeout(timer.current);
    setPlaying(false);
    setState(next);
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
      timer.current = setTimeout(() => show(index + 1), STEP_MS);
    }
    show(0);
  }

  return (
    <main data-family>
      <PageHeader
        title="Living cultures"
        detail={`Explore the ${forms.length}×${pigments.length} composable sculptural organic forms and matte mineral pigments (${forms.length * pigments.length} unnamed identities) with optical peripheral props across six causal states.`}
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
          value={pigment ?? ""}
          options={[
            { id: "", label: "All pigments" },
            ...pigments.map((id) => ({ id, label: titleCase(id) })),
          ]}
          onValueChange={(next) => {
            if (next === "") {
              setPigment(undefined);
              return;
            }
            const matched = pigments.find((item) => item === next);
            if (matched) setPigment(matched);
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
          <Heading variant="label">{titleCase(form)}</Heading>
          <Text variant="meta">96 px · {pigments.length} pigments</Text>
        </Inline>
        <Inline className="family-detail-pair" gap={16} key={replay}>
          {pigments.map((p) => {
            const resolvedPigment = pigment ?? p;
            return (
              <Stack key={`${form}-${p}`} data-detail-variant={`${form}-${p}`}>
                <AgentAvatar
                  form={form}
                  pigment={resolvedPigment}
                  size={96}
                  state={state}
                  trackCursor
                  label=""
                />
                <Text variant="meta">{titleCase(resolvedPigment)}</Text>
              </Stack>
            );
          })}
        </Inline>
      </section>
      <section aria-label="Roster preview">
        <Inline>
          <Heading variant="label">Roster</Heading>
          <Text variant="meta">24 px · {forms.length * pigments.length} living cultures</Text>
        </Inline>
        <Grid className="family-roster">
          {forms.map((f) => (
            <Button
              key={f}
              emphasis={f === form ? "soft" : "quiet"}
              aria-pressed={f === form}
              onClick={() => setForm(f)}
            >
              <span className="family-sample">
                <Text>{titleCase(f)}</Text>
                <span className="family-notch-row" key={replay}>
                  {pigments.map((p) => (
                    <span key={`${f}-${p}`} data-roster-variant={`${f}-${p}`}>
                      <AgentAvatar
                        form={f}
                        pigment={pigment ?? p}
                        state={state}
                        size={24}
                        label=""
                      />
                    </span>
                  ))}
                </span>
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
