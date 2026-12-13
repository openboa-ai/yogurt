import {
  AgentMesh,
  Button,
  CausalShutter,
  Heading,
  Inline,
  Notice,
  ProjectMark,
  Stack,
  Surface,
  Text,
  TextField,
} from "@openboa/yogurt";
import { useLayoutEffect, useRef, useState } from "react";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function accountSubmitLabel(emailOnly: boolean, signup: boolean): string {
  if (emailOnly) return signup ? "Email me a sign-up link" : "Email me a sign-in link";
  return signup ? "Create account" : "Sign in";
}

function hasInvalidAccountInput(
  email: string,
  name: string,
  password: string,
  signup: boolean,
  emailOnly: boolean,
): boolean {
  if (!EMAIL_RE.test(email)) return true;
  if (signup && !emailOnly && !name.trim()) return true;
  return !emailOnly && password.length < 8;
}

function AccountComplete({ emailOnly, onRestart }: { emailOnly: boolean; onRestart: () => void }) {
  return (
    <Stack gap={12}>
      <Notice title="Preview complete">
        {emailOnly ? "No email was sent." : "No account or session was created."}
      </Notice>
      <Button emphasis="soft" onClick={onRestart}>
        Start again
      </Button>
    </Stack>
  );
}

function AccountForm({
  title,
  signup,
  emailOnly,
  onComplete,
}: {
  title: string;
  signup: boolean;
  emailOnly: boolean;
  onComplete: () => void;
}) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [attempts, setAttempts] = useState(0);
  const attempted = attempts > 0;
  const needsName = signup && !emailOnly;
  const form = useRef<HTMLFormElement>(null);
  useLayoutEffect(() => {
    if (attempts > 0)
      form.current?.querySelector<HTMLInputElement>('input[aria-invalid="true"]')?.focus();
  }, [attempts]);
  const emailError = attempted && !EMAIL_RE.test(email);
  const nameError = attempted && needsName && !name.trim();
  const passwordError = attempted && !emailOnly && password.length < 8;

  return (
    <form
      className="yg-form"
      ref={form}
      aria-label={title}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setAttempts((value) => value + 1);
        if (hasInvalidAccountInput(email, name, password, signup, emailOnly)) return;
        setPassword("");
        onComplete();
      }}
    >
      <Stack gap={12}>
        {needsName && (
          <TextField
            label="Name"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            error={nameError ? "Enter your name." : undefined}
          />
        )}
        <TextField
          type="email"
          label="Work email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={emailError ? "Enter a valid email address." : undefined}
        />
        {!emailOnly && (
          <TextField
            type="password"
            label="Password"
            autoComplete={signup ? "new-password" : "current-password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={passwordError ? "Enter at least eight characters." : undefined}
          />
        )}
        <Button type="submit">{accountSubmitLabel(emailOnly, signup)}</Button>
      </Stack>
    </form>
  );
}

function SampleRelease() {
  return (
    <Surface className="template-account-art">
      <Stack gap={8} className="template-account-release">
        <Inline align="center" justify="between">
          <Text variant="label">Workspace 2.4</Text>
          <Text variant="meta" mono>
            Sample · rev 1
          </Text>
        </Inline>
        <AgentMesh
          variant="pulse"
          label="Sample release team"
          nodes={[
            {
              id: "Mira",
              name: "Mira",
              role: "Testing",
              statusLabel: "Tested search on shared documents",
            },
            {
              id: "Theo",
              name: "Theo",
              role: "Review",
              statusLabel: "Requested an archived search example",
            },
          ]}
          edges={[
            {
              id: "search",
              from: "Mira",
              to: "Theo",
              kind: "peer_review",
              label: "Workspace search review",
            },
          ]}
        />
      </Stack>
    </Surface>
  );
}

export function AccountPreview({ id }: { id: string }) {
  const [mode, layout] = id.split("-");
  const signup = mode === "signup";
  const emailOnly = layout === "email";
  const title = signup ? "Create your account" : "Sign in to Fieldwork";
  const [complete, setComplete] = useState(false);
  const hasArtwork = layout === "split" || layout === "framed";
  const pane = useRef<HTMLDivElement>(null);
  const previous = useRef(complete);
  useLayoutEffect(() => {
    if (previous.current === complete) return;
    previous.current = complete;
    pane.current?.querySelector<HTMLElement>(complete ? "button" : "input")?.focus();
  }, [complete]);

  const form = (
    <Stack gap={16} className="template-account-fields">
      <Inline>
        <ProjectMark project="yogurt" label="" size={28} />
        <Text>Fieldwork</Text>
      </Inline>
      <Stack gap={4}>
        <Heading>{title}</Heading>
        <CausalShutter triggerKey={Number(complete)}>
          {!complete && (
            <Text variant="help">
              {emailOnly
                ? "Preview a one-time link with a sample address."
                : "Preview only. Use sample details."}
            </Text>
          )}
        </CausalShutter>
      </Stack>
      <div ref={pane}>
        <CausalShutter mode="dither" triggerKey={Number(complete)}>
          {complete ? (
            <AccountComplete emailOnly={emailOnly} onRestart={() => setComplete(false)} />
          ) : (
            <AccountForm
              title={title}
              signup={signup}
              emailOnly={emailOnly}
              onComplete={() => setComplete(true)}
            />
          )}
        </CausalShutter>
      </div>
    </Stack>
  );

  return (
    <div className="template-account" data-layout={layout}>
      <div className="template-account-main">
        {layout === "muted" || layout === "framed" ? <Surface>{form}</Surface> : form}
      </div>
      {hasArtwork && <SampleRelease />}
    </div>
  );
}
