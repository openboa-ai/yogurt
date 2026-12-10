"use client";

import {
  Button,
  EmptyResult,
  FilterBar,
  Heading,
  List,
  type Project,
  ProjectMark,
  ResourceRow,
  resourceLabels,
  SearchField,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarItem,
  SidebarLayout,
  SidebarTrigger,
  Stack,
  Tabs,
  Text,
  ThreadRow,
  type WorkspaceResource,
  type WorkspaceThread,
} from "@openboa/yogurt";
import { type ReactNode, useState } from "react";

export interface WorkspaceProject {
  id: string;
  title: string;
  description?: string;
  mark?: Project;
  threads: readonly WorkspaceThread[];
  sources: readonly WorkspaceResource[];
  instructions?: string;
}

export interface ProjectWorkspaceProps {
  projects: readonly WorkspaceProject[];
  projectId: string | null;
  onProjectChange: (projectId: string) => void;
  selection?: { projectId: string; threadId?: string; sourceId?: string };
  onOpenThread?: (projectId: string, threadId: string) => void;
  onOpenSource?: (projectId: string, sourceId: string) => void;
  onPinSource?: (projectId: string, sourceId: string, pinned: boolean) => void;
  onNewChat?: (projectId: string) => void;
  onAddSource?: (projectId: string) => void;
  onEditInstructions?: (projectId: string) => void;
  onShare?: (projectId: string) => void;
  onCreateProject?: () => void;
  composer?: (projectId: string) => ReactNode;
}

function matches(query: string, ...fields: (string | undefined)[]) {
  return fields.join(" ").toLowerCase().includes(query.trim().toLowerCase());
}

function ProjectChatsPanel({
  project,
  selectedThreadId,
  search,
  onSearchChange,
  onOpenThread,
  newChat,
  composer,
}: {
  project: WorkspaceProject;
  selectedThreadId?: string;
  search: string;
  onSearchChange: (value: string) => void;
  onOpenThread?: (projectId: string, threadId: string) => void;
  newChat?: ReactNode;
  composer?: (projectId: string) => ReactNode;
}) {
  const threads = project.threads.filter((row) => matches(search, row.title, row.preview));
  return (
    <Stack gap={12}>
      {composer?.(project.id)}
      {project.threads.length > 0 && (
        <FilterBar
          label="Find a project chat"
          hiddenLabel
          placeholder="Find a project chat..."
          query={search}
          onQueryChange={onSearchChange}
        >
          {newChat}
        </FilterBar>
      )}
      {threads.length > 0 ? (
        <List label={`${project.title} chats`}>
          {threads.map((thread) => (
            <ThreadRow
              key={thread.id}
              thread={thread}
              selected={thread.id === selectedThreadId}
              onOpen={onOpenThread && ((id) => onOpenThread(project.id, id))}
            />
          ))}
        </List>
      ) : search.trim() ? (
        <EmptyResult query={search} onClear={() => onSearchChange("")} />
      ) : (
        <EmptyResult title="No project chats yet" action={newChat}>
          Start a chat with this project's context.
        </EmptyResult>
      )}
    </Stack>
  );
}

function ProjectSourcesPanel({
  project,
  selectedSourceId,
  search,
  onSearchChange,
  onOpenSource,
  onPinSource,
  addSource,
}: {
  project: WorkspaceProject;
  selectedSourceId?: string;
  search: string;
  onSearchChange: (value: string) => void;
  onOpenSource?: (projectId: string, sourceId: string) => void;
  onPinSource?: (projectId: string, sourceId: string, pinned: boolean) => void;
  addSource?: ReactNode;
}) {
  const sources = project.sources.filter((row) =>
    matches(search, row.title, resourceLabels[row.kind], row.detail),
  );
  return (
    <Stack gap={12}>
      {project.sources.length > 0 && (
        <FilterBar
          label="Find a project source"
          hiddenLabel
          placeholder="Find a project source..."
          query={search}
          onQueryChange={onSearchChange}
        >
          {addSource}
        </FilterBar>
      )}
      {sources.length > 0 ? (
        <List label={`${project.title} sources`}>
          {sources.map((resource) => (
            <ResourceRow
              key={resource.id}
              resource={resource}
              selected={resource.id === selectedSourceId}
              onOpen={onOpenSource && ((id) => onOpenSource(project.id, id))}
              onPinChange={onPinSource && ((id, pinned) => onPinSource(project.id, id, pinned))}
            />
          ))}
        </List>
      ) : search.trim() ? (
        <EmptyResult query={search} onClear={() => onSearchChange("")} />
      ) : (
        <EmptyResult title="No project sources yet" action={addSource}>
          Add files, links or saved work for this project.
        </EmptyResult>
      )}
    </Stack>
  );
}

function ProjectView({
  project,
  selection,
  onOpenThread,
  onOpenSource,
  onPinSource,
  onNewChat,
  onAddSource,
  onEditInstructions,
  onShare,
  composer,
}: Omit<ProjectWorkspaceProps, "projects" | "projectId" | "onProjectChange" | "onCreateProject"> & {
  project: WorkspaceProject;
}) {
  const [tab, setTab] = useState("chats");
  const [threadSearch, setThreadSearch] = useState("");
  const [sourceSearch, setSourceSearch] = useState("");
  const current = selection?.projectId === project.id ? selection : undefined;
  const newChat = onNewChat && (
    <Button emphasis="soft" size="compact" onClick={() => onNewChat(project.id)}>
      New chat
    </Button>
  );
  const addSource = onAddSource && (
    <Button emphasis="soft" size="compact" onClick={() => onAddSource(project.id)}>
      Add source
    </Button>
  );
  const editInstructions = onEditInstructions && (
    <Button emphasis="soft" size="compact" onClick={() => onEditInstructions(project.id)}>
      Edit instructions
    </Button>
  );

  return (
    <Stack gap={16} className="yg-project-view">
      <header className="yg-project-header">
        <div className="yg-project-identity">
          {project.mark && <ProjectMark project={project.mark} label="" />}
          <div>
            <Heading level={2}>{project.title}</Heading>
            {project.description && (
              <Text variant="help" className="yg-project-description">
                {project.description}
              </Text>
            )}
          </div>
        </div>
        {onShare && (
          <Button emphasis="quiet" size="compact" onClick={() => onShare(project.id)}>
            Share
          </Button>
        )}
      </header>
      <Tabs
        label="Project content"
        presentation="underline"
        value={tab}
        onValueChange={setTab}
        items={[
          {
            id: "chats",
            label: "Chats",
            panel: (
              <ProjectChatsPanel
                project={project}
                selectedThreadId={current?.threadId}
                search={threadSearch}
                onSearchChange={setThreadSearch}
                onOpenThread={onOpenThread}
                newChat={newChat}
                composer={composer}
              />
            ),
          },
          {
            id: "sources",
            label: "Sources",
            panel: (
              <ProjectSourcesPanel
                project={project}
                selectedSourceId={current?.sourceId}
                search={sourceSearch}
                onSearchChange={setSourceSearch}
                onOpenSource={onOpenSource}
                onPinSource={onPinSource}
                addSource={addSource}
              />
            ),
          },
          {
            id: "instructions",
            label: "Instructions",
            panel: project.instructions ? (
              <Stack gap={12}>
                <Text className="yg-project-instructions">{project.instructions}</Text>
                {editInstructions && <div>{editInstructions}</div>}
              </Stack>
            ) : (
              <EmptyResult title="No instructions yet" action={editInstructions}>
                Set guidelines for conversations in this project.
              </EmptyResult>
            ),
          },
        ]}
      />
    </Stack>
  );
}

export function ProjectWorkspace({
  projects,
  projectId,
  onProjectChange,
  onCreateProject,
  ...view
}: ProjectWorkspaceProps) {
  const [query, setQuery] = useState("");
  const project = projects.find((row) => row.id === projectId);
  const shown = projects.filter((row) => matches(query, row.title, row.description));
  return (
    <section aria-label="Project workspace" className="yg-project-workspace">
      <SidebarLayout
        label="Project directory"
        variant="flat"
        width="12.5rem"
        navigation={
          <>
            <SidebarHeader>
              <Stack gap={8}>
                <Heading level={4}>Projects</Heading>
                {projects.length > 0 && (
                  <SearchField
                    label="Find a project"
                    placeholder="Find a project"
                    hiddenLabel
                    size="compact"
                    value={query}
                    onValueChange={setQuery}
                  />
                )}
              </Stack>
            </SidebarHeader>
            <SidebarContent label="Available projects">
              {shown.map((row) => (
                <SidebarItem
                  key={row.id}
                  label={row.title}
                  active={row.id === projectId}
                  icon={row.mark && <ProjectMark project={row.mark} label="" size={20} />}
                  onSelect={() => onProjectChange(row.id)}
                />
              ))}
              {!shown.length && query.trim() && (
                <EmptyResult query={query} onClear={() => setQuery("")} />
              )}
            </SidebarContent>
            {onCreateProject && (
              <SidebarFooter>
                <Button emphasis="quiet" size="compact" onClick={onCreateProject}>
                  New project
                </Button>
              </SidebarFooter>
            )}
          </>
        }
      >
        <Stack gap={12} className="yg-project-main">
          <div>
            <SidebarTrigger label="Projects" showLabel />
          </div>
          {project ? (
            <ProjectView key={project.id} project={project} {...view} />
          ) : (
            <EmptyResult title={projects.length ? "Choose a project" : "No projects available"}>
              {projects.length
                ? "Pick an available project to see its chats and sources."
                : "A project will appear here once it is available to you."}
            </EmptyResult>
          )}
        </Stack>
      </SidebarLayout>
    </section>
  );
}
