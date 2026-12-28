import {
  Button,
  Card,
  CausalShutter,
  Heading,
  Inline,
  Link,
  PageHeader,
  Select,
  Stack,
  Surface,
} from "@openboa/yogurt";
import { useState } from "react";
import { MetricRecipe, RecordRecipe } from "../examples/templates/recipe-data";
import { FormRecipe } from "../examples/templates/recipe-forms";
import { FoundationRecipe, StateRecipe } from "../examples/templates/recipe-states";
import type { Recipe, recipeFamilies } from "../examples/templates/recipes";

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
            <Link emphasis="soft" href="/patterns">
              All patterns
            </Link>
          }
        />
        <Inline align="end">
          <Stack className="template-family-choice">
            <Select
              label="Example"
              value={recipe.id}
              options={family.recipes.map((item) => ({ id: item.id, label: item.title }))}
              onValueChange={setSelected}
            />
          </Stack>
          <Button emphasis="quiet" onClick={() => setReset((value) => value + 1)}>
            Reset preview
          </Button>
        </Inline>
        <Surface
          className="template-stage template-recipe-preview"
          data-layout="centered"
          data-family={family.id}
        >
          <CausalShutter mode="dither" triggerKey={`${recipe.id}:${reset}`}>
            <Card key={`${recipe.id}:${reset}`} title={recipe.title} description={recipe.detail}>
              <Preview family={family.id} recipe={recipe} appearance={appearance} />
            </Card>
          </CausalShutter>
        </Surface>
        <Stack gap={8}>
          <Heading level={2}>Components used</Heading>
          <Inline className="template-component-links">
            {componentIds.map((id) => (
              <Link key={id} emphasis="soft" href={`/components/${id}`}>
                {id}
              </Link>
            ))}
          </Inline>
        </Stack>
      </Stack>
    </main>
  );
}
