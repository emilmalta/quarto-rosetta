// rosetta: pre-render script, run by Quarto's Deno before any page renders.
import { parse } from "stdlib/yaml";
import { readLanguages } from "./lib/config.ts";
import { listQmds, readIfExists, writeIfChanged } from "./lib/files.ts";
import { twinPaths } from "./lib/paths.ts";
import { isTwin, makeTwin } from "./lib/twin.ts";

Deno.chdir(Deno.env.get("QUARTO_PROJECT_DIR") ?? Deno.cwd());
const languages = readLanguages(parse(Deno.readTextFileSync("_quarto.yml")));

if (languages.length === 0) {
  console.log("rosetta: no rosetta.languages in _quarto.yml, nothing to do");
  Deno.exit(0);
}

let written = 0;
const problems: string[] = [];

for (const path of listQmds()) {
  const text = Deno.readTextFileSync(path);
  if (isTwin(text)) continue;
  for (const twin of twinPaths(path, languages)) {
    const existing = readIfExists(twin);
    if (existing !== undefined && !isTwin(existing)) {
      problems.push(`${twin} is written by hand, so it can't be the twin of ${path}. Rename or delete one of them.`);
      continue;
    }
    if (writeIfChanged(twin, makeTwin(text, path))) written++;
  }
}

console.log(`rosetta: languages ${languages.join(", ")}; ${written} twin(s) written`);
for (const problem of problems) console.error(`rosetta: ERROR ${problem}`);
if (problems.length > 0) Deno.exit(1);