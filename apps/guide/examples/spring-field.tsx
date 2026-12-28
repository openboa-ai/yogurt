import { IconButton, InputGroup, Text } from "@openboa/yogurt";
import { useEffect, useId, useRef, useState } from "react";

export function SpringInputExample() {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [value, setValue] = useState("");
  const [result, setResult] = useState<"idle" | "invalid" | "flying" | "done">("idle");
  useEffect(() => () => clearTimeout(timeout.current), []);

  function submit() {
    if (result === "flying" || result === "done") return;
    if (value.trim().length < 2) {
      setResult("invalid");
      input.current?.focus();
      return;
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setResult("done");
    else {
      setResult("flying");
      timeout.current = setTimeout(() => setResult("done"), 250 + Array.from(value).length * 16);
    }
    input.current?.blur();
  }

  return (
    <form
      className="motion-spring-field"
      data-result={result}
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <InputGroup
        id={id}
        ref={input}
        label="Name this workspace"
        motion="spring"
        value={value}
        aria-invalid={result === "invalid" || undefined}
        aria-describedby={result === "invalid" ? `${id}-feedback` : undefined}
        readOnly={result === "flying" || result === "done"}
        onChange={(event) => {
          setValue(event.currentTarget.value);
          setResult("idle");
        }}
        trailing={
          <IconButton
            icon={result === "done" ? "check" : "arrow"}
            type={result === "done" ? "button" : "submit"}
            label={result === "done" ? "Rename workspace" : "Use name"}
            onClick={
              result === "done"
                ? (event) => {
                    // The same button becomes a submitter before this click finishes.
                    event.preventDefault();
                    setValue("");
                    setResult("idle");
                    input.current?.focus();
                  }
                : undefined
            }
          />
        }
      />
      <Text variant="help" id={`${id}-feedback`} role="status">
        {result === "invalid"
          ? "Enter at least two characters."
          : result === "done"
            ? "Workspace named"
            : ""}
      </Text>
    </form>
  );
}
