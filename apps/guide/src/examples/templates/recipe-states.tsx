import * as Y from "@openboa/yogurt";
import { type ReactElement, useEffect, useRef, useState } from "react";
import { NavigationPreview } from "./navigation";
import pairingPreview from "./pairing-preview.svg";
import { SampleForm } from "./recipe-forms";
import type { Recipe } from "./recipes";
import { ComposeStudy, TypeStudy } from "./studies";

function AccountChoice() {
  const [account, setAccount] = useState("");
  return (
    <Y.RadioGroup
      label="Choose a receiving account"
      options={[
        { id: "operating", label: "Operating account" },
        { id: "reserve", label: "Reserve account" },
      ]}
      value={account}
      onValueChange={setAccount}
      help="This preview uses sample accounts. It cannot connect to a bank."
    />
  );
}

interface EmptyState {
  readonly title: string;
  readonly detail: string;
  readonly action: string;
  readonly next: ReactElement;
}

const emptyStates: Record<string, EmptyState> = {
  "no-members": {
    title: "Your team is empty",
    detail: "Invite a teammate to share this workspace.",
    action: "Invite a teammate",
    next: <SampleForm id="invite" />,
  },
  "no-bank": {
    title: "No account connected",
    detail: "Connect an account to receive payments.",
    action: "Connect an account",
    next: <AccountChoice />,
  },
  "no-release": {
    title: "No releases yet",
    detail: "Start a draft for the first version in this catalog.",
    action: "Start a release",
    next: (
      <Y.Stack gap={12}>
        <Y.TextField label="Version" placeholder="1.0" />
        <Y.Textarea label="Release notes" help="This draft stays in the preview." />
      </Y.Stack>
    ),
  },
  "no-catalog": {
    title: "Nothing saved",
    detail: "Browse the catalog and save a collection for later.",
    action: "Browse collections",
    next: (
      <Y.Stack gap={12}>
        <Y.Text>Choose collections to keep in this preview.</Y.Text>
        <Y.Checkbox label="Field recordings" />
        <Y.Checkbox label="Studio sessions" />
      </Y.Stack>
    ),
  },
};

function NoticeStateRecipe({ id }: { id: "alert" | "milestone" }) {
  const [active, setActive] = useState(false);
  const isAlert = id === "alert";
  return (
    <Y.Stack gap={12}>
      <Y.Notice
        tone={isAlert ? "warning" : "success"}
        title={isAlert ? "Response time increased" : "First 50 reviews complete"}
      >
        {isAlert
          ? "The service exceeded 140 ms for five minutes."
          : "The studio reached its monthly target."}
      </Y.Notice>
      <Y.Inline>
        <Y.Button emphasis="soft" disabled={active} onClick={() => setActive(true)}>
          {isAlert ? "Acknowledge" : "Mark seen"}
        </Y.Button>
        {active && <Y.Status>Seen.</Y.Status>}
      </Y.Inline>
    </Y.Stack>
  );
}

function TimedStateRecipe({ mode }: { mode: "loading-card" | "syncing" }) {
  const [active, setActive] = useState(false);
  const [synced, setSynced] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function run() {
    setActive(true);
    if (mode === "syncing") setSynced(false);
    timer.current = setTimeout(() => {
      setActive(false);
      setSynced(true);
    }, 900);
  }

  if (mode === "syncing") {
    return (
      <Y.Stack gap={12}>
        {active || synced ? (
          <Y.Progress
            label={active ? "Syncing sample changes" : "Sample sync complete"}
            value={active ? undefined : 100}
          />
        ) : (
          <Y.Text variant="help">Ready to sync</Y.Text>
        )}
        <Y.Inline>
          <Y.Button pending={active} onClick={run}>
            Preview sync
          </Y.Button>
        </Y.Inline>
      </Y.Stack>
    );
  }

  return (
    <Y.Stack gap={12}>
      <Y.Text>Studio workspace</Y.Text>
      {active ? (
        <Y.Spinner label="Loading workspace" />
      ) : synced ? (
        <Y.Status tone="success">Workspace ready.</Y.Status>
      ) : (
        <Y.Text variant="help">3 open reviews · Updated today</Y.Text>
      )}
      <Y.Inline>
        <Y.Button emphasis="soft" pending={active} onClick={run}>
          Preview reload
        </Y.Button>
      </Y.Inline>
    </Y.Stack>
  );
}

export function StateRecipe({ recipe }: { recipe: Recipe }) {
  const { id } = recipe;
  const [active, setActive] = useState(false);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState(45);
  const empty = emptyStates[id];

  if (empty) {
    return active ? (
      empty.next
    ) : (
      <Y.EmptyResult
        title={empty.title}
        action={<Y.Button onClick={() => setActive(true)}>{empty.action}</Y.Button>}
      >
        {empty.detail}
      </Y.EmptyResult>
    );
  }

  switch (id) {
    case "not-found":
      return (
        <Y.EmptyResult
          title="This page is unavailable"
          action={<Y.Link href="/examples/sourdough">Return to workspace</Y.Link>}
        >
          The page may have moved or the address may have changed.
        </Y.EmptyResult>
      );
    case "workspace":
      return (
        <Y.Stack gap={12}>
          <Y.Text>Studio workspace</Y.Text>
          <Y.Inline>
            <Y.Link href="/examples/sourdough">Open workspace</Y.Link>
          </Y.Inline>
        </Y.Stack>
      );
    case "agent":
      return (
        <>
          <Y.Inline>
            <Y.Button disabled={active} onClick={() => setOpen(true)}>
              Review activation
            </Y.Button>
            {active && <Y.Status>Sample request recorded. Activation unconfirmed.</Y.Status>}
          </Y.Inline>
          <Y.ConfirmDialog
            decision={{
              id: "activate",
              revision: "1",
              title: "Activate review agent?",
              consequence:
                "The agent could read the preview queue. Publishing would still require your approval.",
              available: true,
              confirmLabel: "Request activation",
            }}
            open={open}
            onOpenChange={setOpen}
            onConfirm={() => setActive(true)}
          />
        </>
      );
    case "alert":
    case "milestone":
      return <NoticeStateRecipe id={id} />;
    case "loading":
      return (
        <Y.Stack gap={12}>
          <Y.CausalShutter mode="dither" triggerKey={Number(active)}>
            {active ? (
              <Y.List label="Loaded records">
                <Y.ListRow title="Release review" description="Updated today" />
              </Y.List>
            ) : (
              <Y.Skeleton label="Loading records" lines={3} />
            )}
          </Y.CausalShutter>
          <Y.Inline>
            <Y.Button emphasis="soft" onClick={() => setActive(!active)}>
              {active ? "Show loading state" : "Show records"}
            </Y.Button>
          </Y.Inline>
        </Y.Stack>
      );
    case "loading-card":
    case "syncing":
      return <TimedStateRecipe mode={id} />;
    case "connect":
      return (
        <Y.Stack gap={12}>
          <img
            className="template-pairing-code"
            src={pairingPreview}
            width={112}
            height={112}
            alt="Sample QR code for pairing a device"
          />
          <Y.CodeBlock language="Pairing code" code="STUDIO-2468" />
        </Y.Stack>
      );
    case "entry":
      return (
        <Y.Stack gap={12}>
          <Y.Switch label="Unlock entry" checked={active} onCheckedChange={setActive} />
          <Y.Status tone={active ? "warning" : "success"}>
            {active ? "Preview unlocked" : "Preview secured"}
          </Y.Status>
        </Y.Stack>
      );
    case "appliance":
      return (
        <Y.Stack gap={16}>
          <Y.Switch label="Room lights" defaultChecked />
          <Y.Slider label="Light level" value={position} onValueChange={setPosition} unit="%" />
        </Y.Stack>
      );
    default:
      return null;
  }
}

export function FoundationRecipe({
  recipe,
  appearance,
}: {
  recipe: Recipe;
  appearance: "light" | "dark";
}) {
  const [action, setAction] = useState("");
  switch (recipe.id) {
    case "appearance":
      return <ComposeStudy guideAppearance={appearance} />;
    case "type-specimen":
      return <TypeStudy />;
    case "controls":
      return <SampleForm id="controls" />;
    case "icons":
      return (
        <Y.Stack gap={12}>
          <Y.Inline>
            <Y.IconButton
              label="Save view"
              icon="bookmark"
              onClick={() => setAction("View saved.")}
            />
            <Y.IconButton
              label="Copy reference"
              icon="copy"
              onClick={() => {
                void navigator.clipboard.writeText("Studio review").then(
                  () => setAction("Reference copied."),
                  () => setAction("Copy failed."),
                );
              }}
            />
            <Y.IconButton
              label="Open details"
              icon="info"
              onClick={() => setAction("Studio review · Version 2.4")}
            />
          </Y.Inline>
          {action && <Y.Status>{action}</Y.Status>}
        </Y.Stack>
      );
    case "shortcuts":
      return (
        <Y.List label="Keyboard shortcuts">
          <Y.ListRow title="Find a command" trailing={<Y.Badge variant="outline">⌘ K</Y.Badge>} />
          <Y.ListRow title="Find in document" trailing={<Y.Badge variant="outline">⌘ F</Y.Badge>} />
          <Y.ListRow
            title="Close the current menu"
            trailing={<Y.Badge variant="outline">Esc</Y.Badge>}
          />
        </Y.List>
      );
    case "directory":
      return <NavigationPreview id="grouped" />;
    case "faq":
      return (
        <Y.Accordion
          label="Workspace help"
          items={[
            {
              id: "invite",
              title: "Who can invite teammates?",
              content: "Workspace administrators can invite members and assign their initial role.",
            },
            {
              id: "private",
              title: "Who can see my drafts?",
              content: "Drafts stay private until you share them with the workspace.",
            },
            {
              id: "undo",
              title: "Can I change a saved view?",
              content: "Open the view settings and save your changes.",
            },
          ]}
        />
      );
    default:
      return null;
  }
}
