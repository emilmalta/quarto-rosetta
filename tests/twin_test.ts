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

finish();
