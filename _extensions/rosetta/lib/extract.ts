// Finding the translatable text of a page, and where each piece sits.
import { splitPage } from "./page.ts";

// Frontmatter fields that are translated
export const FIELDS = ["title", "subtitle", "description"];

// One piece of text in the body: lines start..end (0-based, inclusive).
// The prefix ("## ", "- ") and suffix ("{#id}") stay as they are.
//
// A piece `inside` a line (an image caption, an attribute like fig-alt="..."
// or a code-cell option like `#| fig-cap: ...`) sits at characters
// from..to of line `start`, and says how its text is written there:
//   caption: as it is
//   attr:    in quotes, like "..." (from..to includes the quotes)
//   option:  as a YAML value (from..to is everything after "fig-cap: ")
export interface Unit {
  text: string;
  start: number;
  end: number;
  prefix: string;
  suffix: string;
  inside?: { from: number; to: number; as: "caption" | "attr" | "option" };
}

const FENCE = /^\s*(```|~~~)/; // code blocks and code cells
const SKIP = /^\s*(:::|<|\{\{<|\||#\||!\[|\$\$)/; // divs, HTML, shortcodes, tables, cell options, images, math
const HEADING = /^(#{1,6}\s+)(.*?)(\s*\{[^}]*\})?\s*$/;
const ITEM = /^(\s*(?:[-*+]|\d+[.)])\s+|\s*>\s*)(.*)$/; // list items, quotes

// A figure on its own line: ![caption](file){attributes}
const IMAGE = /^(\s*!\[)(.*)\]\([^)]*\)(\{[^}]*\})?\s*$/;
// Attributes with text in them, on an image or a ::: div line
const ATTR = /\b(?:fig-cap|fig-alt|tbl-cap|title)=("[^"]*"|'[^']*')/g;
// Code-cell options with text in them: #| fig-cap: "..."
const OPTION = /^(\s*(?:#|\/\/)\|\s*(?:fig-cap|fig-alt|tbl-cap):\s+)(\S.*?)\s*$/;

// The text of a YAML value written on one line: quotes taken off
function unquote(value: string): string {
  const quote = value[0];
  if ((quote !== '"' && quote !== "'") || !value.endsWith(quote) || value.length < 2) return value;
  const inner = value.slice(1, -1);
  return quote === '"' ? inner.replace(/\\"/g, '"') : inner.replace(/''/g, "'");
}

// The pieces inside one line that is not running text
function insideUnits(line: string, n: number, inCode: boolean): Unit[] {
  const piece = (text: string, from: number, to: number, as: "caption" | "attr" | "option"): Unit =>
    ({ text, start: n, end: n, prefix: "", suffix: "", inside: { from, to, as } });

  if (inCode) {
    const option = line.match(OPTION);
    // A value starting with | or > continues on the next lines: left alone
    if (!option || /^[|>]/.test(option[2])) return [];
    const from = option[1].length;
    return [piece(unquote(option[2]), from, from + option[2].length, "option")];
  }

  const found: Unit[] = [];
  const image = line.match(IMAGE);
  if (image) {
    const from = image[1].length;
    found.push(piece(image[2], from, from + image[2].length, "caption"));
  }
  if (image || /^\s*:::/.test(line)) {
    for (const attr of line.matchAll(ATTR)) {
      const from = attr.index + attr[0].indexOf("=") + 1;
      found.push(piece(attr[1].slice(1, -1), from, from + attr[1].length, "attr"));
    }
  }
  return found.sort((a, b) => a.inside!.from - b.inside!.from);
}

// The translatable pieces of a body, in the order they appear. A paragraph's
// lines are joined into one piece; a heading, list item or quote line starts
// a new one. Figures, divs and code cells give the pieces inside their lines.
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
      units.push(...insideUnits(line, n, inCode));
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
