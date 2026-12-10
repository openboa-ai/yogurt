import { Button, Slider } from "@openboa/yogurt";
import { type CSSProperties, type ReactNode, useEffect, useState } from "react";

function Player() {
  const tracks = ["Quiet morning", "Open windows", "After the rain"];
  const [track, setTrack] = useState(0),
    [playing, setPlaying] = useState(false);
  return (
    <div className="utility-demo utility-player">
      <span className="utility-record" data-playing={playing || undefined} aria-hidden="true">
        ♪
      </span>
      <div>
        <small>LOCAL PLAYER PREVIEW</small>
        <strong className="utility-track" key={track}>
          {tracks[track]}
        </strong>
        <span role="status">{playing ? "Playing preview" : "Paused"}</span>
      </div>
      <div className="utility-row">
        <Button
          size="compact"
          emphasis="quiet"
          aria-label="Previous track"
          onClick={() => setTrack((track + 2) % 3)}
        >
          ◀◀
        </Button>
        <Button size="compact" onClick={() => setPlaying(!playing)}>
          {playing ? "Pause" : "Play"}
        </Button>
        <Button
          size="compact"
          emphasis="quiet"
          aria-label="Next track"
          onClick={() => setTrack((track + 1) % 3)}
        >
          ▶▶
        </Button>
      </div>
    </div>
  );
}
function Approval() {
  const [state, setState] = useState<"pending" | "approved" | "declined">("pending");
  return (
    <div className="utility-demo utility-panel">
      <small>TOOL REQUEST</small>
      <strong>Read project notes</strong>
      <span>Allow this preview to use the selected notes?</span>
      {state === "pending" ? (
        <div className="utility-row">
          <Button size="compact" emphasis="soft" onClick={() => setState("declined")}>
            Decline
          </Button>
          <Button size="compact" onClick={() => setState("approved")}>
            Allow once
          </Button>
        </div>
      ) : (
        <>
          <span className="utility-decision" role="status" data-state={state}>
            {state === "approved" ? "Allowed in preview" : "Declined in preview"}
          </span>
          <Button size="compact" emphasis="quiet" onClick={() => setState("pending")}>
            Reset
          </Button>
        </>
      )}
    </div>
  );
}

function Dots() {
  const [page, setPage] = useState(0);
  const notes = ["Gather ideas", "Find a direction", "Make it happen", "Share the result"];
  return (
    <div className="utility-demo utility-panel">
      <strong>{notes[page]}</strong>
      <span>
        Step {page + 1} of {notes.length}
      </span>
      <nav
        className="utility-dots"
        aria-label="Preview steps"
        style={{ "--yg-dot-index": page } as CSSProperties}
      >
        <span className="utility-dot-marker" aria-hidden="true" />
        {notes.map((note, i) => (
          <button
            type="button"
            key={note}
            aria-label={`Step ${i + 1}: ${note}`}
            aria-current={i === page ? "step" : undefined}
            onClick={() => setPage(i)}
          />
        ))}
      </nav>
    </div>
  );
}
function Notifications() {
  const [enabled, setEnabled] = useState(false);
  const [touched, setTouched] = useState(false);
  return (
    <div className="utility-demo">
      <button
        className="utility-bell"
        type="button"
        aria-label="Notifications"
        aria-pressed={enabled}
        onClick={() => {
          setEnabled(!enabled);
          setTouched(true);
        }}
      >
        <svg
          key={String(enabled)}
          data-rung={touched || undefined}
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 17h14l-2-3V9a5 5 0 0 0-10 0v5z" />
          <path d="M10 20a2 2 0 0 0 4 0" />
        </svg>
        {enabled && <i />}
      </button>
      <strong className="utility-bell-label" key={String(enabled)}>
        {enabled ? "Notifications on" : "Notifications off"}
      </strong>
      <span role="status">Preview preference only</span>
    </div>
  );
}
function Connection() {
  const [connected, setConnected] = useState(false);
  return (
    <div className="utility-demo utility-panel">
      <div className="utility-row">
        <span className="utility-indicator" data-on={connected || undefined} />
        <strong>{connected ? "Connected" : "Disconnected"}</strong>
      </div>
      <span>Simulated workspace connection</span>
      <Button size="compact" emphasis="soft" onClick={() => setConnected(!connected)}>
        {connected ? "Simulate disconnect" : "Simulate connect"}
      </Button>
    </div>
  );
}
function Unlock() {
  const [phase, setPhase] = useState<"locked" | "scanning" | "unlocked">("locked");
  useEffect(() => {
    if (phase !== "scanning") return;
    const scan = setTimeout(() => setPhase("unlocked"), 1800);
    return () => clearTimeout(scan);
  }, [phase]);
  return (
    <div className="utility-demo utility-panel">
      <span className="utility-lock" data-phase={phase} aria-hidden="true">
        <svg
          viewBox="0 0 48 48"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path
            className="utility-lock-brackets"
            pathLength="1"
            d="M9 18v-6a3 3 0 0 1 3-3h6M30 9h6a3 3 0 0 1 3 3v6M39 30v6a3 3 0 0 1-3 3h-6M18 39h-6a3 3 0 0 1-3-3v-6"
          />
          <path
            className="utility-lock-face"
            pathLength="1"
            d="M18 20v2m12-2v2m-11 6a6 6 0 0 0 10 0"
          />
          <path className="utility-lock-check" pathLength="1" d="m16 24 5 5 11-12" />
        </svg>
        <i />
      </span>
      <strong role="status">
        {phase === "scanning"
          ? "Checking preview"
          : phase === "unlocked"
            ? "Preview unlocked"
            : "Preview locked"}
      </strong>
      <span>No account or system setting changes.</span>
      <Button
        size="compact"
        emphasis="soft"
        onClick={() =>
          setPhase((current) => {
            if (current !== "locked") return "locked";
            return matchMedia("(prefers-reduced-motion: reduce)").matches ? "unlocked" : "scanning";
          })
        }
      >
        {phase === "scanning"
          ? "Cancel check"
          : phase === "unlocked"
            ? "Simulate lock"
            : "Simulate unlock"}
      </Button>
    </div>
  );
}
function keyedLetters(word: string) {
  const counts = new Map<string, number>();
  return Array.from(word).map((letter, offset) => {
    const seen = counts.get(letter) ?? 0;
    counts.set(letter, seen + 1);
    return {
      id: `${letter}-${seen}`,
      letter,
      delay: Math.min(offset * 35, 450),
    };
  });
}

function DynamicText() {
  const [name, setName] = useState("");
  const word = name.trim() || "friend";
  const letters = keyedLetters(word);
  return (
    <div className="utility-demo">
      <label className="utility-label">
        Name
        <input
          value={name}
          maxLength={32}
          onChange={(event) => setName(event.target.value)}
          placeholder="Add your name"
        />
      </label>
      <p className="utility-greeting">
        Hello,{" "}
        <strong>
          <span className="motion-extra-sr">{word}</span>
          {letters.map(({ id, letter, delay }) => (
            <span
              aria-hidden="true"
              key={id}
              style={{ "--letter-delay": `${delay}ms` } as CSSProperties}
            >
              {letter === " " ? "\u00a0" : letter}
            </span>
          ))}
        </strong>
        .
      </p>
      <span>Make yourself at home.</span>
    </div>
  );
}
function Volume() {
  const [volume, setVolume] = useState(60),
    [muted, setMuted] = useState(false);
  return (
    <div className="utility-demo">
      <Slider
        label="Preview volume"
        value={muted ? 0 : volume}
        min={0}
        max={100}
        formatValue={(value) => (muted ? "Muted" : `${value}%`)}
        onValueChange={(value) => {
          setVolume(value);
          setMuted(false);
        }}
      />
      <Button size="compact" emphasis="soft" aria-pressed={muted} onClick={() => setMuted(!muted)}>
        {muted ? "Unmute" : "Mute"}
      </Button>
    </div>
  );
}
export const extraUtilities: { id: string; title: string; body: ReactNode }[] = [
  { id: "music-player", title: "Music player", body: <Player /> },
  { id: "tool-approval", title: "Tool approval", body: <Approval /> },
  { id: "pagination-dots", title: "Pagination dots", body: <Dots /> },
  { id: "notification-bell", title: "Notification bell", body: <Notifications /> },
  { id: "connection-state", title: "Connection state", body: <Connection /> },
  { id: "unlock-state", title: "Unlock state", body: <Unlock /> },
  { id: "dynamic-text", title: "Dynamic text", body: <DynamicText /> },
  { id: "volume-control", title: "Volume control", body: <Volume /> },
];
