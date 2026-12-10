import {
  Button,
  Heading,
  Inline,
  Notice,
  ProjectMark,
  Stack,
  Surface,
  Text,
  TextField,
} from "@openboa/yogurt";
import { useState } from "react";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function accountHeading(complete: boolean, emailOnly: boolean, title: string): string {
  if (!complete) return title;
  return emailOnly ? "Check your inbox" : "You’re ready to continue";
}

function accountSubmitLabel(emailOnly: boolean, signup: boolean): string {
  if (emailOnly) return "Continue with email";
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
    <Stack gap={16}>
      <Notice title="Preview complete">
        {emailOnly
          ? "An email link would be sent in a connected product."
          : "A connected product would continue to your workspace."}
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
  const [attempted, setAttempted] = useState(false);
  const needsName = signup && !emailOnly;
  const emailError = attempted && !EMAIL_RE.test(email);
  const nameError = attempted && needsName && !name.trim();
  const passwordError = attempted && !emailOnly && password.length < 8;

  return (
    <form
      className="yg-form"
      aria-label={title}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setAttempted(true);
        if (hasInvalidAccountInput(email, name, password, signup, emailOnly)) return;
        setPassword("");
        onComplete();
      }}
    >
      <Stack gap={16}>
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
        <Text variant="help">Demo only. Use sample values.</Text>
      </Stack>
    </form>
  );
}

export function AccountPreview({ id }: { id: string }) {
  const [mode, layout] = id.split("-");
  const signup = mode === "signup";
  const emailOnly = layout === "email";
  const title = signup ? "Create your account" : "Sign in to Fieldwork";
  const [complete, setComplete] = useState(false);
  const hasArtwork = layout === "split" || layout === "framed";

  const form = (
    <Stack gap={24} className="template-account-fields">
      <Inline>
        <ProjectMark project="yogurt" label="" size={28} />
        <Text>Fieldwork</Text>
      </Inline>
      <Stack gap={4}>
        <Heading>{accountHeading(complete, emailOnly, title)}</Heading>
        <Text variant="help">
          {emailOnly
            ? "Use a one-time link to continue."
            : "Your release notes and review work, all in one place."}
        </Text>
      </Stack>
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
    </Stack>
  );

  return (
    <div className="template-account" data-layout={layout}>
      <div className="template-account-main">
        {layout === "muted" || layout === "framed" ? <Surface>{form}</Surface> : form}
      </div>
      {hasArtwork && (
        <Surface className="template-account-art">
          <Stack gap={16}>
            <ProjectMark project="yogurt" label="" size={128} />
            <Heading>Make room for good work.</Heading>
            <Text>Share what changed, what’s next, and what still needs a decision.</Text>
          </Stack>
        </Surface>
      )}
    </div>
  );
}
