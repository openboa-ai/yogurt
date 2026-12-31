import { readFileSync, realpathSync, statSync, writeFileSync } from "node:fs";
import { isAbsolute, relative, sep } from "node:path";
import { resolveSdk } from "./resolve-sdk.mjs";

export function embed(file) {
  const { project } = resolveSdk(".", "web");
  const image = realpathSync(file);
  const local = relative(project, image);
  const parts = local.split(sep);
  if (isAbsolute(local) || parts.some((p) => !p || p.startsWith(".") || p === "node_modules")) {
    throw Error("Choose a local image inside the project source.");
  }
  const stat = statSync(image);
  if (!stat.isFile() || stat.size > 4 * 1024 * 1024) {
    throw Error("Use a regular image up to 4 MiB. Keep larger media in the host asset pipeline.");
  }
  const bytes = readFileSync(image);
  const ext = image.split(".").pop().toLowerCase();
  const type = ext === "jpg" ? "jpeg" : ext;
  const head = bytes.subarray(0, 12).toString("hex");
  const supported =
    (type === "png" && head.startsWith("89504e470d0a1a0a")) ||
    (type === "jpeg" && head.startsWith("ffd8ff")) ||
    (type === "webp" && head.startsWith("52494646") && head.endsWith("57454250"));
  if (!supported) throw Error("Expected a PNG, JPEG or WebP with matching file signature.");
  const url = `data:image/${type};base64,${bytes.toString("base64")}`;
  writeFileSync(`${image}.js`, `export default ${JSON.stringify(url)};\n`, { flag: "wx" });
  console.log("Created", `${relative(project, image)}.js`);
}
