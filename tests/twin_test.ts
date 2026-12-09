// Tests for lib/twin.ts. Run from the repo root:
//   quarto run tests/twin_test.ts
import { check, finish } from "./check.ts";
import { isTwin, makeTwin } from "../_extensions/rosetta/lib/twin.ts";

const page = "---\ntitle: Hej\n---\n\n## Om os {#om}\n\nHej verden.\n";
const english = new Map([["Hej", "Hello"], ["Om os", "About us"]]);
const twin = makeTwin(page, "da/index.qmd", "_translations/index.yml", "en",
  (source) => english.get(source) ?? "");

check("a source page is not a twin", !isTwin(page));
check("its twin is a twin", isTwin(twin));
check("the twin has the translated title", twin.includes("title: Hello"));
check("the twin says its language", twin.includes("lang: en"));
check("a translated heading keeps its # and {#id}", twin.includes("## About us {#om}"));
check("an untranslated string stays in the source language", twin.includes("Hej verden."));
check("a page without frontmatter gets one for the marker",
  isTwin(makeTwin("Hej verden.\n", "da/index.qmd", "_translations/index.yml", "en", () => "")));
check("a complete twin is searchable", !twin.includes("search: false"));
check("an incomplete twin is left out of search",
  makeTwin(page, "da/index.qmd", "_translations/index.yml", "en", () => "", false)
    .includes("search: false"));

const marked = makeTwin(page, "da/index.qmd", "_translations/index.yml", "en",
  (source) => english.get(source) ?? "", false, "mark");
check("mark: untranslated text is tagged with the language it is in",
  marked.includes('[Hej verden.]{.rosetta-untranslated .rosetta-mark lang="da"}'));
check("mark: translated text is not tagged", marked.includes("## About us {#om}"));
check("source: the language is labelled, without the tag",
  makeTwin(page, "da/index.qmd", "_translations/index.yml", "en", () => "", false, "source")
    .includes('[Hej verden.]{.rosetta-untranslated lang="da"}'));
check("hide: untranslated text is left as it is",
  !makeTwin(page, "da/index.qmd", "_translations/index.yml", "en", () => "", false, "hide")
    .includes("rosetta-untranslated"));
check("a footnote line is never wrapped",
  makeTwin("---\ntitle: Hej\n---\n\n[^1]: En note.\n", "da/index.qmd", "_translations/index.yml",
    "en", () => "", false, "mark").includes("\n[^1]: En note."));

const figures = [
  "---", "title: Hej", "---", "",
  '![Befolkning](/fig.png){fig-alt="Et søjlediagram"}', "",
  "```{r}", "#| fig-cap: Figurtekst", "plot(1)", "```", "",
].join("\n");
const figureWords = new Map([["Befolkning", "Population"], ["Et søjlediagram", 'A "bar" chart'],
  ["Figurtekst", "Caption: with a colon"]]);
const figureTwin = makeTwin(figures, "da/index.qmd", "_translations/index.yml", "en",
  (source) => figureWords.get(source) ?? "", true, "mark");
check("a figure's caption and alt text are translated in place",
  figureTwin.includes(`![Population](/fig.png){fig-alt='A "bar" chart'}`));
check("a code-cell caption is written as a quoted YAML value",
  figureTwin.includes('#| fig-cap: "Caption: with a colon"'));
check("an untranslated caption is never wrapped in a tag",
  makeTwin(figures, "da/index.qmd", "_translations/index.yml", "en", () => "", false, "mark")
    .includes('![Befolkning](/fig.png){fig-alt="Et søjlediagram"}'));

finish();
