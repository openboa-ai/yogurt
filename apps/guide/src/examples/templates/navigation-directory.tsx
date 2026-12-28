import {
  ActionMenu,
  Calendar,
  Icon,
  SidebarGroup,
  SidebarItem,
  SidebarSubmenu,
  Stack,
  Text,
} from "@openboa/yogurt";

export const destinations = [
  {
    id: "overview",
    label: "Overview",
    icon: "home",
    detail: "Release 2.4",
    state: "In review",
    note: "The team can finish testing while the brief is under review.",
  },
  {
    id: "brief",
    label: "Release brief",
    icon: "copy",
    detail: "Release 2.4 · Scope",
    state: "Draft",
    note: "Include the new workspace search. Keep the billing changes out of this release.",
  },
  {
    id: "notes",
    label: "Review notes",
    icon: "menu",
    detail: "Release 2.4 · Search",
    state: "In review",
    note: "Show how to find an archived document by its previous name.",
  },
  {
    id: "archive",
    label: "Archive",
    icon: "bookmark",
    detail: "Release 2.3",
    state: "Published",
    note: "Added keyboard navigation to the document picker.",
  },
  {
    id: "settings",
    label: "Settings",
    icon: "person",
    detail: "Release notifications",
    state: "Mentions only",
    note: "Only direct mentions interrupt the team during review.",
  },
] as const;

export type Destination = (typeof destinations)[number];

export const noTriggerLayouts = new Set(["dialog", "popover", "dual", "nested-panes"]);

export function DestinationRows({
  items,
  current,
  onChoose,
}: {
  items: readonly Destination[];
  current: string;
  onChoose: (value: string) => void;
}) {
  return (
    <>
      {items.map((item) => (
        <SidebarItem
          key={item.id}
          label={item.label}
          active={item.id === current}
          onSelect={() => onChoose(item.id)}
          icon={<Icon name={item.icon} />}
        />
      ))}
    </>
  );
}

export function NavigationDirectory({
  id,
  current,
  date,
  project,
  onDateChange,
  onProjectSelect,
  onChoose,
}: {
  id: string;
  current: string;
  date: string;
  project: string;
  onDateChange: (value: string) => void;
  onProjectSelect: (name: string) => void;
  onChoose: (value: string) => void;
}) {
  const rows = (items: readonly Destination[]) => (
    <DestinationRows items={items} current={current} onChoose={onChoose} />
  );

  switch (id) {
    case "calendar":
      return (
        <Stack gap={16}>
          <Calendar label="Scheduled work" value={date} onValueChange={onDateChange} />
          <Text variant="help">Selected {date}</Text>
          {rows(destinations.slice(0, 2))}
        </Stack>
      );
    case "nested-panes":
      return (
        <SidebarGroup label="Projects">
          {["Studio", "Operations"].map((name) => (
            <SidebarItem
              key={name}
              label={name}
              active={project === name}
              onSelect={() => onProjectSelect(name)}
            />
          ))}
        </SidebarGroup>
      );
    case "dropdown":
      return (
        <>
          {rows(destinations.slice(0, 1))}
          <ActionMenu
            label="Release documents"
            items={destinations.slice(1, 3)}
            onSelect={onChoose}
          />
          {rows(destinations.slice(3))}
        </>
      );
    case "collapsible":
      return (
        <>
          <SidebarSubmenu label="Workspace" defaultOpen>
            {rows(destinations.slice(0, 3))}
          </SidebarSubmenu>
          <SidebarSubmenu label="Administration">{rows(destinations.slice(3))}</SidebarSubmenu>
        </>
      );
    case "files":
      return (
        <SidebarSubmenu label="Project files" defaultOpen>
          <SidebarSubmenu label="Release 2.4" defaultOpen>
            {rows(destinations.slice(1, 3))}
          </SidebarSubmenu>
          <SidebarSubmenu label="Past releases">{rows(destinations.slice(3, 4))}</SidebarSubmenu>
        </SidebarSubmenu>
      );
    case "nested":
      return (
        <>
          {rows(destinations.slice(0, 1))}
          <SidebarGroup label="Release documents">{rows(destinations.slice(1, 3))}</SidebarGroup>
          {rows(destinations.slice(3))}
        </>
      );
    case "floating":
    case "expandable":
      return (
        <>
          {rows(destinations.slice(0, 1))}
          <SidebarSubmenu
            label="Release documents"
            defaultOpen={id === "floating"}
            containsCurrent={current === "brief" || current === "notes"}
          >
            {rows(destinations.slice(1, 3))}
          </SidebarSubmenu>
          {rows(destinations.slice(3))}
        </>
      );
    default:
      return (
        <>
          <SidebarGroup label="Workspace">{rows(destinations.slice(0, 3))}</SidebarGroup>
          {id !== "secondary" && (
            <SidebarGroup label="Administration">{rows(destinations.slice(3))}</SidebarGroup>
          )}
        </>
      );
  }
}
