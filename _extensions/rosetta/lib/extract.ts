// Finding the translatable text of a page, and where each piece sits.
import { splitPage } from "./page.ts";

// Frontmatter fields that are translated
export const FIELDS = ["title", "subtitle", "description"];

// One piece of text in the body: lines start..end (0-based, inclusive).
// The prefix ("## ", "- ") and suffix ("{#id}") stay as they are.
export interface Unit {
  text: string;
  start: number;
  end: number;
  prefix: string;
  suffix: string;
}

const FENCE = /^\s*(```|~~~)/; // code blocks and code cells
const SKIP = /^\s*(:::|<|\{\{<|\||#\||!\[|\$\$)/; // divs, HTML, shortcodes, tables, cell options, images, math
const HEADING = /^(#{1,6}\s+)(.*?)(\s*\{[^}]*\})?\s*$/;
const ITEM = /^(\s*(?:[-*+]|\d+[.)])\s+|\s*>\s*)(.*)$/; // list items, quotes

// The translatable pieces of a body. A paragraph's lines are joined into one
// piece; a heading, list item or quote line starts a new one.
export function bodyUnits(lines: string[]): Unit[] {
  const units: Unit[] = [];
  let inCode = false;
  let open: Unit | undefined; // the paragraph or list item still collecting lines

  lines.forEach((line, n) => {
    if (FENCE.test(line)) {
      inCode = !inCode;
      open = undefined;
      return;
    }
    if (inCode || line.trim() === "" || SKIP.test(line)) {
      open = undefined;
      return;
    }
    const heading = line.match(HEADING);
    if (heading) {
      units.push({ text: heading[2], start: n, end: n, prefix: heading[1], suffix: heading[3] ?? "" });
      open = undefined;
      return;
    }
    const item = line.match(ITEM);
    if (item) {
      open = { text: item[2].trim(), start: n, end: n, prefix: item[1], suffix: "" };
      units.push(open);
      return;
    }
    if (open) {
      open.text += " " + line.trim();
      open.end = n;
      return;
    }
    open = { text: line.trim(), start: n, end: n, prefix: line.match(/^\s*/)![0], suffix: "" };
    units.push(open);
  });

  // Only text with letters in it needs translating
  return units.filter((unit) => /\p{L}/u.test(unit.text));
}

// Every string to translate in a page, fields first, each once.
export function pageStrings(text: string): string[] {
  const { meta, body } = splitPage(text);
  const fields = FIELDS.map((field) => meta[field])
    .filter((value): value is string => typeof value === "string");
  return [...new Set([...fields, ...bodyUnits(body).map((unit) => unit.text)])];
}
