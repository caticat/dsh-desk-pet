import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Sprites are served by the Host route. Inlining them again would bloat client.js
// past a megabyte and silently fork the artwork into two sources of truth.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = fs.readFileSync(path.join(root, "client.js"), "utf8");
// Runtime image responses need a MIME prefix. Only reject actual embedded payloads.
if (/data:image\/png;base64,[A-Za-z0-9+/]{24}/i.test(src)) {
  console.error("client.js contains inlined PNG data; skins must be served by the Host route");
  process.exitCode = 1;
} else {
  console.log("client.js carries no inlined artwork (" + Math.round(src.length / 1024) + " KB)");
}
