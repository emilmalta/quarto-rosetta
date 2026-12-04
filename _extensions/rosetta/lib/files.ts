// Reading and writing files. Paths are relative to the project root.

// Every .qmd in the project, skipping anything that starts with _ or .
// (_site, _extensions, .quarto, partials like _footer.qmd). Sorted, so
// runs are repeatable.
export function listQmds(dir = "."): string[] {
  const found: string[] = [];
  for (const entry of Deno.readDirSync(dir)) {
    if (entry.name.startsWith("_") || entry.name.startsWith(".")) continue;
    const path = dir === "." ? entry.name : `${dir}/${entry.name}`;
    if (entry.isDirectory) found.push(...listQmds(path));
    else if (entry.name.endsWith(".qmd")) found.push(path);
  }
  return found.sort();
}

// The text of a file, or undefined if there is no such file.
export function readIfExists(path: string): string | undefined {
  try {
    return Deno.readTextFileSync(path);
  } catch {
    return undefined;
  }
}

// Writes only when the content changed, so `quarto preview` does not see
// a "new" file after every render and render again forever. True if it wrote.
export function writeIfChanged(path: string, text: string): boolean {
  if (readIfExists(path) === text) return false;
  if (path.includes("/")) {
    Deno.mkdirSync(path.slice(0, path.lastIndexOf("/")), { recursive: true });
  }
  Deno.writeTextFileSync(path, text);
  return true;
}

