// The languages a site is published in, from `rosetta: languages: [...]`.
// No rosetta key means the site does not use rosetta: an empty list.
// A rosetta key without a proper list is a mistake, so we stop.
export function readLanguages(config: any): string[] {
  if (config?.rosetta === undefined) return [];
  const languages = config.rosetta?.languages;
  if (!Array.isArray(languages) || !languages.every((x) => typeof x === "string")) {
    throw new Error("rosetta: `rosetta.languages` must be a list of language codes, like [da, en]");
  }
  return languages;
}

// The site's public address, from `website: site-url:` in _quarto.yml,
// without a trailing slash. undefined when the site does not set one.
export function readSiteUrl(config: any): string | undefined {
  const url = config?.website?.["site-url"];
  if (typeof url !== "string" || url.trim() === "") return undefined;
  return url.trim().replace(/\/+$/, "");
}

// What readers get where a twin has no translation yet, from
// `rosetta: untranslated:`.
//   hide:   the switcher only offers a language the page is complete in
//   source: the switcher always offers it; untranslated text is shown in
//           the language it was written in
//   mark:   like source, with a small tag on that text (the default)
export type Untranslated = "hide" | "source" | "mark";

export function readUntranslated(config: any): Untranslated {
  const value = config?.rosetta?.untranslated ?? "mark";
  if (value !== "hide" && value !== "source" && value !== "mark") {
    throw new Error(`rosetta: \`rosetta.untranslated\` must be hide, source or mark, not '${value}'`);
  }
  return value;
}

// Names for languages in the switcher, from `rosetta: names:`, for the ones
// the browser has no name for: { kl: "Kalaallisut" }. undefined if not set.
export function readNames(config: any): Record<string, string> | undefined {
  const names = config?.rosetta?.names;
  if (names === undefined) return undefined;
  const ok = typeof names === "object" && names !== null && !Array.isArray(names) &&
    Object.values(names).every((name) => typeof name === "string");
  if (!ok) {
    throw new Error("rosetta: `rosetta.names` must map language codes to names, like {kl: Kalaallisut}");
  }
  return names;
}
