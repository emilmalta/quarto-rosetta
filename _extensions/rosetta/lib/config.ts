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
