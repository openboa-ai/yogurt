import * as Y from "@openboa/yogurt";

export function WorkspaceModals({
  createOpen,
  onCreateOpenChange,
  onCreateAgent,
  manage,
  onManageChange,
  onAddWorkspace,
  restart,
  remove,
  onCloseConfirm,
  onConfirmAction,
}: {
  createOpen: boolean;
  onCreateOpenChange: (open: boolean) => void;
  onCreateAgent: (event: React.FormEvent<HTMLFormElement>) => void;
  manage: boolean;
  onManageChange: (open: boolean) => void;
  onAddWorkspace: (name: string) => void;
  restart: boolean;
  remove: boolean;
  onCloseConfirm: () => void;
  onConfirmAction: () => void;
}) {
  return (
    <>
      <Y.Dialog title="New agent" open={createOpen} onOpenChange={onCreateOpenChange}>
        {createOpen && (
          <form onSubmit={onCreateAgent}>
            <Y.Stack gap={8}>
              <Y.TextField label="Name" name="name" required />
              <Y.Button type="submit" tone="brand">
                Create agent
              </Y.Button>
            </Y.Stack>
          </form>
        )}
      </Y.Dialog>

      <Y.Dialog title="Add sample workspace" open={manage} onOpenChange={onManageChange}>
        {manage && (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const name = String(new FormData(event.currentTarget).get("name") ?? "").trim();
              if (name) {
                onAddWorkspace(name);
                onManageChange(false);
              }
            }}
          >
            <Y.Stack gap={8}>
              <Y.TextField label="Workspace name" name="name" required />
              <Y.Button type="submit" tone="brand">
                Add workspace
              </Y.Button>
            </Y.Stack>
          </form>
        )}
      </Y.Dialog>

      <Y.Dialog
        title={restart ? "Restart sample workspace?" : "Remove sample workspace?"}
        open={restart || remove}
        onOpenChange={(open) => {
          if (!open) onCloseConfirm();
        }}
      >
        <Y.Stack gap={8}>
          <Y.Text>
            {restart
              ? "This resets decisions, drafts, files, and views back to the initial sample state."
              : "This removes the workspace from the example menu."}
          </Y.Text>
          <Y.ButtonGroup label="Workspace decision">
            <Y.Button emphasis="soft" onClick={onCloseConfirm}>
              Cancel
            </Y.Button>
            <Y.Button tone="danger" onClick={onConfirmAction}>
              {restart ? "Restart sample" : "Remove workspace"}
            </Y.Button>
          </Y.ButtonGroup>
        </Y.Stack>
      </Y.Dialog>
    </>
  );
}
