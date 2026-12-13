import {
  Composer,
  type DraftAttachment,
  Stack,
  Status,
  Text,
  VoiceControl,
  type VoiceState,
} from "@openboa/yogurt";
import { useState } from "react";
import samples from "../../../catalog/specimens/components.json";
import {
  ArtifactLibrary,
  type LibraryArtifact,
} from "../../../packages/recipes/artifact-library/web";
import { ProjectAccess, type ProjectRole } from "../../../packages/recipes/project-access/web";

const sources: LibraryArtifact[] = [
  {
    id: "summary",
    name: "November review",
    kind: "page",
    detail: "6 decisions · 2 open checks",
    source: "Review log",
    asOf: "2026-11-20",
    pinned: true,
    preview: (
      <Text>
        Kai removed the launch date from revision 7. Sol is checking the date and the support lead
        before the team publishes the release note.
      </Text>
    ),
  },
  {
    id: "brief",
    name: "Launch brief.pdf",
    kind: "file",
    detail: "PDF · 1.2 MB",
    source: "Release folder",
    asOf: "2026-11-19",
    preview: (
      <Text>
        Executive summary · The team approved the copy and distribution list. Public release still
        needs a confirmed launch date and a named support lead.
      </Text>
    ),
  },
  {
    id: "research",
    name: "Interview notes",
    kind: "link",
    detail: "5 interviews",
    source: "Research notes",
    asOf: "2026-11-18",
    preview: (
      <Text>
        Three of five operators asked who handles launch-day issues. The other two already use the
        support queue.
      </Text>
    ),
  },
  {
    id: "library",
    name: "Support workspace",
    kind: "app",
    detail: "Last checked Nov 18",
    preview: (
      <Text>
        The Nov 18 roster lists no launch-day lead. Check the latest schedule with the support team
        before assigning coverage.
      </Text>
    ),
  },
];

export function WorkspaceExample({ id }: { id: string }) {
  const [voice, setVoice] = useState<VoiceState>("idle");
  const [draft, setDraft] = useState("");
  const [files, setFiles] = useState<DraftAttachment[]>([
    { id: "brief", name: samples.composer.attachment, detail: samples.composer.detail },
  ]);
  const [result, setResult] = useState("");
  const [tool, setTool] = useState("Tools");
  const [selected, setSelected] = useState<string | undefined>("summary");
  const [artifacts, setArtifacts] = useState(sources);
  const [revision, setRevision] = useState(1);
  const [members, setMembers] = useState<
    { id: string; name: string; detail?: string; role: "owner" | ProjectRole }[]
  >([
    { id: "maya", name: "Maya Chen", detail: "maya@openboa.ai", role: "owner" },
    { id: "jules", name: "Jules Reed", detail: "jules@openboa.ai", role: "edit" },
    { id: "devon", name: "Devon Park", detail: "devon@openboa.ai", role: "view" },
  ]);
  if (id === "voice-control")
    return (
      <Stack gap={12}>
        <VoiceControl
          state={voice}
          duration={voice === "review" ? "0:12" : undefined}
          preview={<span className="yg-help">Launch review memo</span>}
          onStart={() => setVoice("recording")}
          onStop={() => setVoice("review")}
          onDiscard={() => setVoice("idle")}
          onSend={() => {
            setVoice("idle");
            setResult("Voice note added to this preview.");
          }}
        />
        {result && <Status>{result}</Status>}
      </Stack>
    );
  if (id === "composer")
    return (
      <Stack gap={12}>
        <Composer
          label={samples.composer.label}
          value={draft}
          onValueChange={setDraft}
          mentionPeople={[
            { id: "maya", label: "Maya Chen" },
            { id: "jules", label: "Jules Reed" },
          ]}
          attachments={files}
          onRemoveAttachment={(id) => setFiles((all) => all.filter((item) => item.id !== id))}
          onAddAttachment={() =>
            setFiles((all) =>
              all.some((item) => item.id === "notes")
                ? all
                : [
                    ...all,
                    {
                      id: "notes",
                      name: samples.composer.additionalAttachment,
                      detail: samples.composer.detail,
                    },
                  ],
            )
          }
          toolLabel={tool}
          tools={[
            { id: "search", label: "Search sources" },
            { id: "research", label: "Research mode" },
          ]}
          onTool={(id) => setTool(id === "search" ? "Search sources" : "Research mode")}
          onSend={({ text, attachmentIds }) => {
            setResult(
              text ? `Draft sent: ${text}` : `Attached sources sent: ${attachmentIds.length}`,
            );
            setDraft("");
            setFiles([]);
          }}
        />
        <Text variant="help">{samples.composer.hint}</Text>
        {result && <Status>{result}</Status>}
      </Stack>
    );
  if (id === "artifact-library")
    return (
      <ArtifactLibrary
        artifacts={artifacts}
        selectedId={selected}
        onOpen={setSelected}
        onAdd={() => {
          const nextId = `note-${artifacts.length + 1}`;
          setArtifacts((all) => [
            ...all,
            {
              id: nextId,
              name: `Release note draft ${artifacts.length - sources.length + 1}`,
              kind: "page",
              detail: "Private draft · Just now",
              preview: (
                <Text>The team approved the copy. Launch timing is still under review.</Text>
              ),
            },
          ]);
          setSelected(nextId);
        }}
        onPinChange={(id, pinned) =>
          setArtifacts((all) => all.map((item) => (item.id === id ? { ...item, pinned } : item)))
        }
      />
    );
  return (
    <Stack gap={12}>
      <ProjectAccess
        project={{ id: "launch", name: "Launch review" }}
        revision={String(revision)}
        members={members}
        onInvite={(projectId, email, role) => {
          if (projectId !== "launch") return;
          if (members.some((item) => item.id === email))
            return setResult("This person already has access.");
          setMembers((all) => [
            ...all,
            { id: email, name: email.split("@")[0] || email, detail: email, role },
          ]);
          setRevision((value) => value + 1);
          setResult("Invite added to this preview.");
        }}
        onChangeRole={(projectId, id, role) => {
          if (projectId !== "launch") return;
          setMembers((all) => all.map((item) => (item.id === id ? { ...item, role } : item)));
          setRevision((value) => value + 1);
          setResult("Access updated.");
        }}
        onRemove={(projectId, id) => {
          if (projectId !== "launch") return;
          setMembers((all) => all.filter((item) => item.id !== id));
          setRevision((value) => value + 1);
          setResult("Access removed.");
        }}
      />
      {result && <Status>{result}</Status>}
    </Stack>
  );
}
