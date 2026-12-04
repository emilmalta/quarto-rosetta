// Tests for lib/extract.ts. Run from the repo root:
//   quarto run tests/extract_test.ts
import { check, finish, same } from "./check.ts";
import { bodyUnits, pageStrings } from "../_extensions/rosetta/lib/extract.ts";

const texts = (lines: string[]) => bodyUnits(lines).map((unit) => unit.text);

check("a paragraph's lines become one string",
  same(texts(["Hej", "verden."]), ["Hej verden."]));
check("a heading keeps its # and {#id} out of the string",
  same(bodyUnits(["## Om os {#om}"]).map((u) => [u.prefix, u.text, u.suffix]),
    [["## ", "Om os", " {#om}"]]));
check("list items are separate strings",
  same(texts(["- en", "- to"]), ["en", "to"]));
check("code blocks are not translated",
  same(texts(["```{r}", "x <- 1", "```", "Tekst."]), ["Tekst."]));
check("div fences, shortcodes and tables are not translated",
  same(texts([":::{.callout}", "{{< pagebreak >}}", "| a | b |", "Tekst."]), ["Tekst."]));
check("text without letters is not translated",
  same(texts(["2026"]), []));
check("title comes first, and a repeated string appears once",
  same(pageStrings("---\ntitle: Hej\n---\n\nHej\n\nHej\n"), ["Hej"]));

finish();
