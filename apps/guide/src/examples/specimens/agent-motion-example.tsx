import {
  AgentAvatar,
  type AgentPresence,
  agentPresenceLabels,
  Button,
  Inline,
  LIVING_CULTURE_FORMS,
  LIVING_CULTURE_PIGMENTS,
  type LivingCultureForm,
  type LivingCulturePigment,
  Select,
  Stack,
  Text,
} from "@openboa/yogurt";
import { useEffect, useRef, useState } from "react";

const states = [
  "ready",
  "thinking",
  "working",
  "waiting",
  "blocked",
  "done",
] as const satisfies readonly AgentPresence[];
const options = states.map((id) => ({ id, label: agentPresenceLabels[id] }));
const sequence = ["thinking", "working", "waiting", "blocked", "done", "ready"] as const;
const STEP_MS = 1800;

export function AgentMotionExample({ both = false, variation = false }) {
  const [state, setState] = useState<AgentPresence>("ready");
  const [form, setForm] = useState<LivingCultureForm>(variation ? "dome" : "pear");
  const [pigment, setPigment] = useState<LivingCulturePigment>(variation ? "coral" : "ochre");
  const [playing, setPlaying] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function stop() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setPlaying(false);
  }

  function play() {
    if (playing) {
      stop();
      setState("ready");
      return;
    }
    setPlaying(true);
    setState(sequence[0]);
    let elapsed = 0;
    timers.current = sequence.map((_, index) => {
      elapsed += STEP_MS;
      return setTimeout(() => {
        const next = sequence[index + 1];
        if (next) setState(next);
        else stop();
      }, elapsed);
    });
  }

  return (
    <Stack gap={8} className="agent-motion-example">
      <div className="agent-motion-stage">
        {both ? (
          (
            [
              ["arch", "sage", "Planner"],
              ["pear", "ochre", "Verifier"],
              ["dome", "coral", "Builder"],
            ] as const
          ).map(([f, p, role]) => (
            <div className="agent-motion-sample" key={role}>
              <AgentAvatar form={f} pigment={p} state={state} size={84} trackCursor label="" />
              <Text variant="meta">{role}</Text>
            </div>
          ))
        ) : (
          <div className="agent-motion-sample">
            <AgentAvatar
              form={form}
              pigment={pigment}
              state={state}
              size={84}
              trackCursor
              label=""
            />
            <Text variant="meta">
              {form} · {pigment}
            </Text>
          </div>
        )}
      </div>
      {!both && (
        <Stack gap={8}>
          <fieldset className="agent-motion-choices" aria-label="Form">
            {LIVING_CULTURE_FORMS.map((f) => (
              <Button
                key={f}
                emphasis={form === f ? "filled" : "quiet"}
                aria-pressed={form === f}
                onClick={() => setForm(f)}
              >
                {f}
              </Button>
            ))}
          </fieldset>
          <fieldset className="agent-motion-choices" aria-label="Color">
            {LIVING_CULTURE_PIGMENTS.map((p) => (
              <Button
                key={p}
                emphasis={pigment === p ? "filled" : "quiet"}
                aria-pressed={pigment === p}
                onClick={() => setPigment(p)}
              >
                {p}
              </Button>
            ))}
          </fieldset>
        </Stack>
      )}
      {both && (
        <Inline gap={8} className="agent-motion-roster">
          <Text variant="help">Roster size</Text>
          <AgentAvatar form="arch" pigment="sage" size={24} state={state} label="Planner" />
          <AgentAvatar form="pear" pigment="ochre" size={24} state={state} label="Verifier" />
          <AgentAvatar form="dome" pigment="coral" size={24} state={state} label="Builder" />
        </Inline>
      )}
      <Text variant="help" className="agent-motion-status" role="status">
        {agentPresenceLabels[state]}
      </Text>
      <Inline align="end" gap={8} className="agent-motion-tools">
        <Stack className="agent-motion-choice">
          <Select
            label="Agent state"
            options={options}
            value={state}
            onValueChange={(next) => {
              stop();
              const matched = states.find((item) => item === next);
              if (matched) setState(matched);
            }}
          />
        </Stack>
        <Button emphasis="soft" onClick={play}>
          {playing ? "Stop sequence" : "Play sequence"}
        </Button>
      </Inline>
    </Stack>
  );
}
