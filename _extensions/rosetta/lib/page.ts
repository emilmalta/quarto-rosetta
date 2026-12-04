// A page as frontmatter + body, and back again.
import { parse, stringify } from "stdlib/yaml";

export type Meta = Record<string, unknown>;

export interface Page {
  meta: Meta; // the frontmatter, parsed
  body: string[]; // the lines after it
}

function isMap(x: unknown): x is Meta {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

// Splits a .qmd into its frontmatter and body. No frontmatter: empty meta.
export function splitPage(text: string): Page {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  if (lines[0].trim() === "---") {
    const close = lines.findIndex((line, n) => n > 0 && line.trim() === "---");
    if (close > 0) {
      const meta = parse(lines.slice(1, close).join("\n"), { schema: "core" });
      return { meta: isMap(meta) ? meta : {}, body: lines.slice(close + 1) };
    }
  }
  return { meta: {}, body: lines };
}

// Puts a page back together, with a comment as the first frontmatter line.
// The "core" schema keeps dates as text, so `date: 2026-12-04` survives.
export function joinPage(meta: Meta, body: string[], comment: string): string {
  const yaml = Object.keys(meta).length > 0
    ? stringify(meta, { schema: "core", lineWidth: -1 })
    : "";
  return `---\n# ${comment}\n${yaml}---\n${body.join("\n")}`;
}
