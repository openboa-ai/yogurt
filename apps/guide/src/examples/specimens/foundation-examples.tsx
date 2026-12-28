import * as Y from "@openboa/yogurt";
import samples from "../../../../../catalog/specimens/components.json";
import { mark, projects, titles } from "./example-data";

export function FoundationExample({ id, variation }: { id: string; variation: boolean }) {
  switch (id) {
    case "yogurt":
    case "surface":
      return (
        <Y.Surface>
          <Y.Stack>
            {mark()}
            <Y.Heading>Weekly review</Y.Heading>
            <Y.Text variant="help">A saved view in Sourdough.</Y.Text>
          </Y.Stack>
        </Y.Surface>
      );
    case "text":
      return (
        <Y.Stack gap={4}>
          <Y.Text>{samples.text.body}</Y.Text>
          <Y.Text variant="help">{samples.text.help}</Y.Text>
          <Y.Text variant="meta">{samples.text.meta}</Y.Text>
        </Y.Stack>
      );
    case "heading":
      return (
        <Y.Stack gap={4}>
          <Y.Heading>{samples.heading.title}</Y.Heading>
          <Y.Text variant="help">{samples.heading.help}</Y.Text>
        </Y.Stack>
      );
    case "icon":
      return (
        <Y.Inline gap={12}>
          {(["search", "check", "down", "arrow", "clock"] as const).map((n) => (
            <Y.Icon key={n} name={n} label={n} />
          ))}
        </Y.Inline>
      );
    case "stack":
    case "inline":
    case "grid": {
      const Layout = id === "stack" ? Y.Stack : id === "inline" ? Y.Inline : Y.Grid;
      return (
        <Layout gap={variation ? 12 : undefined}>
          {projects.map((p) => (
            <Y.Inline key={p.id}>
              {mark(p.id)}
              {p.label}
            </Y.Inline>
          ))}
        </Layout>
      );
    }
    case "divider":
      return (
        <div>
          <Y.Text>Current review</Y.Text>
          <Y.Divider />
          <Y.Text variant="help">Archived on Friday</Y.Text>
        </div>
      );
    case "scroll-area":
      return (
        <Y.ScrollArea className="sample-scroll" label="Past reviews">
          <Y.Stack>
            {titles.map((t) => (
              <Y.Text key={t}>{t}</Y.Text>
            ))}
          </Y.Stack>
        </Y.ScrollArea>
      );
    default:
      return null;
  }
}
