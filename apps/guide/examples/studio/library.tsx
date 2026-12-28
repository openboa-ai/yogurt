import * as Y from "@openboa/yogurt";
import { useEffect, useState } from "react";
import { type AgentRecord, options, type studioFiles } from "./fixtures";

type StudioFile = (typeof studioFiles)[number];

function FileContext({
  agents,
  file,
  onOpen,
}: {
  agents: readonly AgentRecord[];
  file: StudioFile;
  onOpen: () => void;
}) {
  const owner = agents.find((agent) => agent.name === file.owner);
  return (
    <Y.Stack className="studio-panel" gap={12}>
      <Y.CausalShutter triggerKey={`${file.kind} ${file.size}`}>
        <Y.Inline justify="between">
          <Y.Text variant="help">{file.kind}</Y.Text>
          <Y.Text variant="meta" mono>
            {file.size}
          </Y.Text>
        </Y.Inline>
      </Y.CausalShutter>
      <Y.CausalShutter triggerKey={file.id}>
        <Y.Stack gap={8}>
          <Y.Heading level={3} className="studio-heading">
            {file.name}
          </Y.Heading>
          <Y.Text as="p" className="studio-file-excerpt" mono={file.kind !== "Document"}>
            {file.detail}
          </Y.Text>
        </Y.Stack>
      </Y.CausalShutter>
      <Y.Inline justify="between">
        <Y.Inline>
          {owner && <Y.AgentAvatar agent={owner.art} color={owner.color} size={24} label="" />}
          <Y.CausalShutter triggerKey={file.owner}>
            <Y.Text>{file.owner}</Y.Text>
          </Y.CausalShutter>
        </Y.Inline>
        <Y.Button emphasis="soft" onClick={onOpen}>
          Open file <Y.Icon name="arrow" size={14} />
        </Y.Button>
      </Y.Inline>
    </Y.Stack>
  );
}

function RemovalContext({
  selection,
  onRemove,
}: {
  selection: StudioFile[];
  onRemove: () => void;
}) {
  return (
    <Y.Stack className="studio-panel" gap={8}>
      <Y.CausalShutter triggerKey={selection.length}>
        <Y.Heading level={3} className="studio-heading">
          {selection.length} selected
        </Y.Heading>
      </Y.CausalShutter>
      {selection.map((item) => (
        <Y.Text key={item.id}>{item.name}</Y.Text>
      ))}
      {selection.length > 0 ? (
        <Y.Button emphasis="soft" tone="danger" onClick={onRemove}>
          Remove from sample
        </Y.Button>
      ) : (
        <Y.Text variant="help">Select files to remove from this sample.</Y.Text>
      )}
    </Y.Stack>
  );
}

export function Library({
  agents,
  files,
  target,
  onRemove,
}: {
  agents: readonly AgentRecord[];
  files: typeof studioFiles;
  target?: { id: string };
  onRemove: (ids: string[]) => void;
}) {
  const [kind, setKind] = useState("All files");
  const [layout, setLayout] = useState("List");
  const [owner, setOwner] = useState("All agents");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("");
  const [preview, setPreview] = useState(false);
  const [selecting, setSelecting] = useState(false);
  const [checked, setChecked] = useState<string[]>([]);
  const [folders, setFolders] = useState<string[]>([]);
  const [folder, setFolder] = useState(false);
  useEffect(() => {
    if (target) {
      setSelected(target.id);
      setPreview(true);
    }
  }, [target]);
  const file = files.find((item) => item.id === selected);
  const matches = files.filter(
    (item) =>
      (kind === "All files" || item.kind === kind) &&
      (owner === "All agents" || item.owner === owner) &&
      item.name.toLowerCase().includes(query.toLowerCase()),
  );
  const visibleSelection = matches.filter((item) => checked.includes(item.id));
  const focus = matches.find((item) => item.id === selected) ?? matches[0];
  function inspect(id: string) {
    setSelected(id);
    setPreview(true);
  }
  return (
    <div className="studio-split-pane">
      <Y.Stack gap={8}>
        <Y.Inline className="studio-split">
          <Y.Inline>
            <Y.SearchField
              label="Find files"
              placeholder="Find files"
              hiddenLabel
              value={query}
              onValueChange={setQuery}
            />
            <Y.Select
              label="Owner"
              hiddenLabel
              value={owner}
              options={options(
                ...new Set([
                  "All agents",
                  ...files.map((item) => item.owner),
                  ...agents.map((person) => person.name),
                ]),
              )}
              onValueChange={setOwner}
            />
          </Y.Inline>
          <Y.ButtonGroup label="File actions">
            <Y.Button emphasis="quiet" onClick={() => setFolder(true)}>
              <Y.Icon name="plus" size={14} /> New folder
            </Y.Button>
            <Y.Button
              emphasis="soft"
              aria-pressed={selecting}
              onClick={() => {
                setSelecting(!selecting);
                setChecked([]);
              }}
            >
              {selecting ? "Done selecting" : "Select files"}
            </Y.Button>
          </Y.ButtonGroup>
        </Y.Inline>
        <Y.Inline className="studio-split">
          <Y.SegmentedControl
            label="File type"
            value={kind}
            options={options("All files", "Document", "Spreadsheet", "Code")}
            onValueChange={setKind}
          />
          <Y.SegmentedControl
            label="File layout"
            value={layout}
            options={options("List", "Grid")}
            onValueChange={setLayout}
          />
        </Y.Inline>
        {folders.map((name) => (
          <Y.Inline key={name}>
            <Y.Icon name="folder" />
            <Y.Text>{name}</Y.Text>
            <Y.Text variant="help">Empty</Y.Text>
          </Y.Inline>
        ))}
        <Y.CausalShutter mode="dither" triggerKey={`${layout} ${selecting}`}>
          {matches.length ? (
            <Y.List
              label="Files"
              layout={layout === "Grid" ? "grid" : "stack"}
              minWidth={226}
              className="studio-file-list"
            >
              {matches.map((item) =>
                selecting ? (
                  <li key={item.id}>
                    <Y.Checkbox
                      label={`Select ${item.name}`}
                      checked={checked.includes(item.id)}
                      onCheckedChange={(value) =>
                        setChecked((previous) =>
                          value ? [...previous, item.id] : previous.filter((id) => id !== item.id),
                        )
                      }
                    />
                  </li>
                ) : (
                  <Y.ListRow
                    key={item.id}
                    title={item.name}
                    description={`${item.owner} · ${item.kind}`}
                    leading={
                      <Y.Icon
                        name={
                          item.kind === "Code"
                            ? "file-code"
                            : item.kind === "Spreadsheet"
                              ? "ledger"
                              : "file"
                        }
                      />
                    }
                    trailing={
                      <Y.Text variant="meta" mono>
                        {item.size}
                      </Y.Text>
                    }
                    current={focus?.id === item.id}
                    onActivate={() => inspect(item.id)}
                  />
                ),
              )}
            </Y.List>
          ) : (
            <Y.EmptyResult
              query={query || (kind === "All files" ? owner : kind)}
              onClear={() => {
                setKind("All files");
                setOwner("All agents");
                setQuery("");
              }}
            />
          )}
        </Y.CausalShutter>
      </Y.Stack>
      <Y.CausalShutter mode="dither" triggerKey={Number(selecting)}>
        {selecting ? (
          <RemovalContext
            selection={visibleSelection}
            onRemove={() => {
              onRemove(visibleSelection.map((item) => item.id));
              setChecked([]);
              setSelecting(false);
            }}
          />
        ) : (
          focus && <FileContext agents={agents} file={focus} onOpen={() => inspect(focus.id)} />
        )}
      </Y.CausalShutter>
      <Y.Dialog
        title={file?.name ?? "File preview"}
        open={preview && !!file}
        onOpenChange={setPreview}
      >
        {file && (
          <Y.Stack gap={8}>
            <Y.Text variant="help">
              {file.kind} · {file.owner} · {file.size}
            </Y.Text>
            <Y.CodeBlock
              language={file.kind === "Spreadsheet" ? "CSV" : file.kind}
              code={file.detail}
            />
          </Y.Stack>
        )}
      </Y.Dialog>
      <Y.Dialog title="New folder" open={folder} onOpenChange={setFolder}>
        {folder && (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const name = String(new FormData(event.currentTarget).get("name") ?? "").trim();
              if (name) {
                setFolders((previous) => [...new Set([...previous, name])]);
                setFolder(false);
              }
            }}
          >
            <Y.Stack gap={8}>
              <Y.TextField label="Folder name" name="name" required />
              <Y.Button type="submit">Create folder</Y.Button>
            </Y.Stack>
          </form>
        )}
      </Y.Dialog>
    </div>
  );
}
