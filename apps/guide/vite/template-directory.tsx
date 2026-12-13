import {
  AgentAvatar,
  Avatar,
  Button,
  Card,
  CausalShutter,
  Heading,
  Icon,
  Inline,
  Link,
  PageHeader,
  ProjectMark,
  Select,
  Stack,
  Switch,
  Text,
} from "@openboa/yogurt";
import { useState } from "react";
import blocks from "../../../catalog/blocks.json";
import { studies, templateGroups } from "../examples/templates/catalog";
import { MetricRecipe, RecordRecipe } from "../examples/templates/recipe-data";
import { FormRecipe } from "../examples/templates/recipe-forms";
import { FoundationRecipe, StateRecipe } from "../examples/templates/recipe-states";
import { type Recipe, recipeFamilies } from "../examples/templates/recipes";

const recommendedGroups = [
  {
    id: "workspace",
    title: "Follow the work",
    detail: "Find the owner and see what can continue.",
    patterns: ["agent-workspace", "project-workspace", "operations-library"],
  },
  {
    id: "records",
    title: "Inspect the evidence",
    detail: "Trace a result to its source and spot gaps.",
    patterns: ["run-inspector", "artifact-library", "collection-browser"],
  },
  {
    id: "collaboration",
    title: "Resolve an exception",
    detail: "Decide which action can proceed.",
    patterns: ["attention-inbox", "decision-review"],
  },
  {
    id: "scope",
    title: "Set direction and access",
    detail: "Edit a rule or permission where it applies.",
    patterns: ["work-direction", "agent-profile", "project-settings", "project-access"],
  },
  {
    id: "navigation",
    title: "Move between workspaces",
    detail: "Keep each selection and draft with its owner.",
    patterns: ["agent-sidebar", "project-sidebar"],
  },
];

// These samples are inert. The link beside each one opens the working pattern.
function PatternSample({ id }: { id: string }) {
  switch (id) {
    case "agent-workspace":
      return (
        <Inline gap={8} align="center" wrap={false}>
          <AgentAvatar agent="Sol" label="" size={52} animated={false} />
          <span className="pattern-handoff" />
          <AgentAvatar agent="Kai" label="" size={52} animated={false} />
        </Inline>
      );
    case "project-workspace":
      return (
        <Inline gap={12} align="center" wrap={false}>
          <ProjectMark project="sourdough" label="" size={44} />
          <Stack gap={4}>
            <strong>Sourdough</strong>
            <Inline gap={8} className="pattern-wide">
              <span>Work</span>
              <span>Sources</span>
              <span>Instructions</span>
            </Inline>
          </Stack>
        </Inline>
      );
    case "operations-library":
      return (
        <Stack gap={8}>
          <Inline align="center" justify="between">
            <strong>Workspace digest</strong>
            <Text variant="meta" mono>
              09:30
            </Text>
          </Inline>
          <div className="pattern-week">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
              <span key={day}>{day[0]}</span>
            ))}
          </div>
        </Stack>
      );
    case "run-inspector":
      return (
        <Stack gap={8}>
          <Inline align="center" gap={6}>
            <Icon name="check-circle" /> Read instructions
          </Inline>
          <Inline align="center" gap={6}>
            <Icon name="alert" /> <strong>Read notes</strong>
          </Inline>
        </Stack>
      );
    case "artifact-library":
      return (
        <div className="pattern-paper">
          <Inline align="center" gap={6}>
            <Icon name="file" /> <strong>Launch brief</strong>
          </Inline>
          <span className="pattern-text-lines" />
          <Text variant="meta" mono>
            PDF · 1.2 MB
          </Text>
        </div>
      );
    case "collection-browser":
      return (
        <Stack gap={6}>
          <div className="pattern-sample-line">
            <Icon name="search" /> Release
          </div>
          <Inline align="center" gap={6}>
            <ProjectMark project="sourdough" label="" size={20} />
            <strong>Release review</strong>
          </Inline>
        </Stack>
      );
    case "attention-inbox":
      return (
        <Stack gap={4}>
          <Inline align="center" gap={6} wrap={false}>
            <AgentAvatar agent="Kai" label="" size={24} animated={false} />
            <strong>Release draft</strong>
            <span className="pattern-wide">09:42</span>
          </Inline>
          <Inline align="center" gap={6} wrap={false}>
            <AgentAvatar agent="Sol" label="" size={24} animated={false} />
            Handoff to Sol
          </Inline>
        </Stack>
      );
    case "decision-review":
      return (
        <Stack gap={8} align="center">
          <strong>Archive this review?</strong>
          <Inline gap={8} align="center">
            <span>Cancel</span>
            <span className="pattern-decision">Archive</span>
          </Inline>
        </Stack>
      );
    case "work-direction":
      return (
        <Stack gap={6}>
          <Inline align="center" gap={4}>
            <Icon name="minus" /> <del>All readings</del>
          </Inline>
          <Inline align="center" gap={4}>
            <Icon name="plus" /> <strong>Verified only</strong>
          </Inline>
        </Stack>
      );
    case "agent-profile":
      return (
        <Inline gap={8} align="center" wrap={false}>
          <AgentAvatar agent="arch-sage" label="" size={56} animated={false} />
          <Stack gap={4}>
            <Inline align="center" gap={6}>
              <strong>Kai</strong>
              <Icon name="edit" size={14} />
            </Inline>
            <span className="pattern-wide">This agent</span>
          </Stack>
        </Inline>
      );
    case "project-settings":
      return (
        <Stack gap={6}>
          <Switch label="Send a digest" defaultChecked />
          <div className="pattern-sample-line">
            <span>Weekly</span>
            <Icon name="down" size={14} />
          </div>
        </Stack>
      );
    case "project-access":
      return (
        <Stack gap={4}>
          <Inline align="center" gap={6}>
            <Avatar label="Maya Chen" size={22} />
            <strong>Maya</strong>
            <span>Owner</span>
          </Inline>
          <Inline align="center" gap={6}>
            <Avatar label="Jules Reed" size={22} />
            <strong>Jules</strong>
            <span>Can edit</span>
          </Inline>
        </Stack>
      );
    case "agent-sidebar":
    case "project-sidebar": {
      const people = id === "agent-sidebar";
      return (
        <div className="pattern-pane">
          <Stack gap={4}>
            <Inline gap={4} align="center">
              {people ? (
                <AgentAvatar agent="Kai" label="" size={22} animated={false} />
              ) : (
                <Icon name="down" />
              )}
              <strong>{people ? "Kai" : "Delivery"}</strong>
            </Inline>
            <Inline gap={4} align="center">
              {people ? (
                <AgentAvatar agent="Sol" label="" size={22} animated={false} />
              ) : (
                <Icon name="check" />
              )}
              {people ? "Sol" : "Reviews"}
            </Inline>
          </Stack>
          <Stack gap={8} className="pattern-wide">
            <strong>{people ? "Release brief" : "Review queue"}</strong>
            <span className="pattern-text-lines" />
          </Stack>
        </div>
      );
    }
    default:
      return null;
  }
}

export function PatternGallery() {
  return (
    <main className="guide-templates template-gallery">
      <Stack gap={24}>
        <PageHeader
          title="Patterns"
          detail="Open a pattern to try it with sample data and find the components it uses."
        />
        {recommendedGroups.map((group) => (
          <section
            key={group.id}
            className="template-gallery-section"
            aria-labelledby={`patterns-${group.id}`}
          >
            <Stack gap={4}>
              <Heading level={2} id={`patterns-${group.id}`}>
                {group.title}
              </Heading>
              <Text variant="help">{group.detail}</Text>
            </Stack>
            <div className="template-gallery-board">
              {group.patterns.map((id) => {
                const block = blocks.find((item) => item.id === id);
                if (!block) return null;
                const title = id
                  .split("-")
                  .map((word) => (word[0]?.toUpperCase() ?? "") + word.slice(1))
                  .join(" ");
                return (
                  <article
                    key={id}
                    className="guide-pattern-item guide-pattern-card"
                    data-pattern={id}
                  >
                    <div className="guide-pattern-preview" aria-hidden="true" inert>
                      <PatternSample id={id} />
                    </div>
                    <Link
                      className="guide-pattern-link"
                      href={`/patterns/${id}`}
                      aria-label={`Open ${title}`}
                    >
                      <Inline align="center" justify="between" gap={4} wrap={false}>
                        <Heading level={3}>{title}</Heading>
                        <Icon name="arrow" />
                      </Inline>
                      <Text variant="help">{block.description}</Text>
                    </Link>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
        <section aria-labelledby="pattern-practice" className="template-gallery-section">
          <Stack gap={12}>
            <Stack gap={4}>
              <Heading level={2} id="pattern-practice">
                Build a screen
              </Heading>
              <Text variant="help">Focused studies and interactive screen foundations.</Text>
            </Stack>
            <Inline className="template-component-links">
              {[
                ...recipeFamilies.map((family) => ({ id: family.id, title: family.title })),
                ...studies,
                ...templateGroups.flatMap(({ label, items }) => {
                  const first = items[0];
                  return first
                    ? [{ id: first.id, title: items.length === 1 ? first.title : label }]
                    : [];
                }),
              ].map((item) => (
                <Link key={item.id} className="guide-chip-link" href={`/patterns/${item.id}`}>
                  {item.title}
                </Link>
              ))}
            </Inline>
          </Stack>
        </section>
      </Stack>
    </main>
  );
}

function Preview({
  family,
  recipe,
  appearance,
}: {
  family: string;
  recipe: Recipe;
  appearance: "light" | "dark";
}) {
  if (family === "forms") return <FormRecipe recipe={recipe} />;
  if (family === "records") return <RecordRecipe recipe={recipe} />;
  if (family === "metrics") return <MetricRecipe recipe={recipe} />;
  if (family === "states") return <StateRecipe recipe={recipe} />;
  return <FoundationRecipe recipe={recipe} appearance={appearance} />;
}

export function TemplateFamily({
  family,
  initialId,
  appearance,
}: {
  family: (typeof recipeFamilies)[number];
  initialId?: string;
  appearance: "light" | "dark";
}) {
  const firstRecipeId = family.recipes[0]?.id ?? "";
  const [selected, setSelected] = useState(
    initialId === family.id ? firstRecipeId : (initialId ?? firstRecipeId),
  );
  const [reset, setReset] = useState(0);
  const recipe = family.recipes.find((item) => item.id === selected) ?? family.recipes[0];
  if (!recipe) return null;
  const componentIds = [
    ...new Set([
      "card",
      ...recipe.components,
      ...(family.id === "metrics" && recipe.components.includes("chart")
        ? ["segmented-control"]
        : []),
    ]),
  ];

  return (
    <main className="guide-templates">
      <Stack gap={24}>
        <PageHeader
          title={family.title}
          detail="Try this example with sample data."
          action={
            <Link className="guide-chip-link" href="/patterns">
              All patterns
            </Link>
          }
        />
        <div className="template-family-controls">
          <Select
            label="Example"
            value={recipe.id}
            options={family.recipes.map((item) => ({ id: item.id, label: item.title }))}
            onValueChange={setSelected}
          />
          <Button emphasis="quiet" size="compact" onClick={() => setReset((value) => value + 1)}>
            Reset preview
          </Button>
        </div>
        <div
          className="template-stage template-recipe-preview"
          data-layout="centered"
          data-family={family.id}
        >
          <CausalShutter mode="dither" triggerKey={`${recipe.id}:${reset}`}>
            <Card key={`${recipe.id}:${reset}`} title={recipe.title} description={recipe.detail}>
              <Preview family={family.id} recipe={recipe} appearance={appearance} />
            </Card>
          </CausalShutter>
        </div>
        <Stack gap={8}>
          <Heading level={2}>Components used</Heading>
          <Inline className="template-component-links">
            {componentIds.map((id) => (
              <Link key={id} className="guide-chip-link" href={`/components/${id}`}>
                {id}
              </Link>
            ))}
          </Inline>
        </Stack>
      </Stack>
    </main>
  );
}
