import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
export const kit = fileURLToPath(new URL("../../", import.meta.url));
export const read = (path) => readFileSync(path, "utf8");
export const json = (path) => JSON.parse(read(join(kit, path)));

export function scratch(t) {
  const dir = mkdtempSync(join(tmpdir(), "yogurt-source-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}
