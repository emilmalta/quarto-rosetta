// The translation store: _translations/<page>.yml, one entry per string.
//
//   - source: Hej verden
//     en: Hello world
//     kl: ''
import { parse, stringify } from "stdlib/yaml";

export type Entry = Record<string, string | boolean>;

const HEADER = [
  "# Managed by rosetta. Fill in the empty '' fields.",
  "# `source` is copied from the page: change the text there, not here.",
  "",
].join("\n");

function translated(entry: Entry | undefined, lang: string): string {
  const value = entry?.[lang];
  return typeof value === "string" ? value : "";
}

// Brings a store up to date with a page's strings. Translations already
// made are kept. A string no longer on the page keeps its translations as
// `unused: true` at the end, so a typo fix in the source loses no work.
export function syncStore(
  existing: string | undefined,
  strings: string[],
  targets: string[],
): { entries: Entry[]; text: string } {
  const old = existing ? parse(existing) : [];
  if (old !== null && !Array.isArray(old)) {
    throw new Error("should be a list of entries, each with a `source`");
  }

  const bySource = new Map<string, Entry>();
  for (const entry of old ?? []) {
    if (typeof entry?.source === "string") bySource.set(entry.source, entry);
  }

  const entryFor = (source: string): Entry => {
    const entry: Entry = { source };
    for (const lang of targets) entry[lang] = translated(bySource.get(source), lang);
    return entry;
  };

  const entries = strings.map(entryFor);
  const unused = [...bySource.keys()]
    .filter((source) => !strings.includes(source))
    .map(entryFor)
    .filter((entry) => targets.some((lang) => translated(entry, lang).trim() !== ""))
    .map((entry) => ({ ...entry, unused: true }));

  const all = [...entries, ...unused];
  const yaml = all.length > 0 ? stringify(all, { lineWidth: -1 }) : "[]\n";
  return { entries, text: HEADER + yaml };
}

// The target languages in which every string of a page is translated.
export function completeLanguages(entries: Entry[], targets: string[]): string[] {
  return targets.filter((lang) =>
    entries.every((entry) => translated(entry, lang).trim() !== "")
  );
}
