// Tests for lib/twin.ts. Run from the repo root:
//   quarto run tests/twin_test.ts
import { check, finish } from "./check.ts";
import { isTwin, makeTwin } from "../_extensions/rosetta/lib/twin.ts";

const page = "---\ntitle: Hej\n---\n\nHej verden.\n";

check("a source page is not a twin", !isTwin(page));
check("its twin is a twin", isTwin(makeTwin(page, "da/index.qmd")));
check("the twin keeps the page text",
  makeTwin(page, "da/index.qmd").endsWith("title: Hej\n---\n\nHej verden.\n"));
check("a page without frontmatter gets one for the marker",
  isTwin(makeTwin("Hej verden.\n", "da/index.qmd")));

finish();