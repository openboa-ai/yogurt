import { randomUUID } from "node:crypto";
import {
  linkSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname, isAbsolute, relative, resolve, sep } from "node:path";

function assertWithin(root, candidate, label) {
  const rel = relative(root, candidate);
  if (rel === ".." || rel.startsWith(`..${sep}`) || isAbsolute(rel)) {
    throw Error(`Install path escapes project root: ${label}`);
  }
}

function assertNoEscapingAncestors(root, targetDir, label) {
  assertWithin(root, targetDir, label);
  const rel = relative(root, targetDir);
  if (!rel) return;
  let cursor = root;
  for (const part of rel.split(sep)) {
    cursor = resolve(cursor, part);
    let stat;
    try {
      stat = lstatSync(cursor);
    } catch (err) {
      if (err?.code === "ENOENT") break;
      throw err;
    }
    if (stat.isSymbolicLink()) {
      throw Error(`Install path traverses symbolic link: ${label}`);
    }
    if (!stat.isDirectory()) {
      throw Error(`Install path parent is not a directory: ${label}`);
    }
  }
}

export function installFiles(project, files) {
  const root = realpathSync(project);
  const planned = Array.from(files, ([relPath, source]) => {
    const dest = resolve(root, relPath);
    assertWithin(root, dest, relPath);
    assertNoEscapingAncestors(root, dirname(dest), relPath);
    return { relPath, dest, source };
  });
  const pending = [];
  for (const entry of planned) {
    let existing = null;
    try {
      existing = lstatSync(entry.dest);
    } catch (err) {
      if (err?.code !== "ENOENT") throw err;
    }
    if (!existing) {
      pending.push(entry);
      continue;
    }
    if (
      existing.isSymbolicLink() ||
      !existing.isFile() ||
      !readFileSync(entry.dest).equals(entry.source)
    )
      throw Error(`Existing edit at ${entry.dest}. Keep it and compare the pinned package source.`);
  }
  const created = [];
  try {
    for (const entry of pending) {
      const targetDir = dirname(entry.dest);
      mkdirSync(targetDir, { recursive: true });
      assertWithin(root, realpathSync(targetDir), entry.relPath);
      const temp = `${entry.dest}.${randomUUID()}.tmp`;
      writeFileSync(temp, entry.source, { flag: "wx" });
      try {
        linkSync(temp, entry.dest);
        created.push(entry);
      } finally {
        unlinkSync(temp);
      }
    }
  } catch (err) {
    for (const entry of created) {
      try {
        const stat = lstatSync(entry.dest);
        if (stat.isFile() && readFileSync(entry.dest).equals(entry.source)) {
          rmSync(entry.dest);
        }
      } catch {
        // Preserve the original install error while attempting best-effort rollback.
      }
    }
    throw err;
  }
  return pending.length;
}
