// rosetta: pre-render script, run by Quarto's Deno before any page renders.
import { parse } from "stdlib/yaml";
import { readLanguages } from "./lib/config.ts";

const projectDir = Deno.env.get("QUARTO_PROJECT_DIR") ?? Deno.cwd();
const config = parse(Deno.readTextFileSync(`${projectDir}/_quarto.yml`));
const languages = readLanguages(config);

if (languages.length === 0) {
  console.log("rosetta: no rosetta.languages in _quarto.yml, nothing to do");
} else {
  console.log(`rosetta: languages ${languages.join(", ")}`);
}