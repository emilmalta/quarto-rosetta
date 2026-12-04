// Where pages, twins and stores live: each language has a top-level folder.
// This is the only file that knows that layout.

// The language of a page is its top-level folder, if that is one of the
// site's languages. "da/about.qmd" -> "da"; "about.qmd" -> undefined.
export function languageOf(path: string, languages: string[]): string | undefined {
  const folder = path.split("/")[0];
  return path.includes("/") && languages.includes(folder) ? folder : undefined;
}

// The twins of a page: the same path in every other language folder.
// "da/sub/about.qmd" -> ["en/sub/about.qmd", "kl/sub/about.qmd"]
export function twinPaths(path: string, languages: string[]): string[] {
  const lang = languageOf(path, languages);
  if (lang === undefined) return [];
  const rest = path.slice(lang.length + 1);
  return languages.filter((l) => l !== lang).map((l) => `${l}/${rest}`);
}

// Where a page's translations are kept, shared by the page and its twins.
// "da/sub/about.qmd" -> "_translations/sub/about.yml"
export function storePath(path: string, languages: string[]): string {
  const lang = languageOf(path, languages) ?? "";
  const rest = lang ? path.slice(lang.length + 1) : path;
  return `_translations/${rest.replace(/\.qmd$/, ".yml")}`;
}
