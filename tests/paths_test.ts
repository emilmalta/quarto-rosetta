// Tests for lib/paths.ts. Run from the repo root:
//   quarto run tests/paths_test.ts
import { check, finish, same } from "./check.ts";
import { languageOf, pageKey, storePath, twinPaths } from "../_extensions/rosetta/lib/paths.ts";

const langs = ["da", "en", "kl"];

check("a page's language is its top folder",
  languageOf("da/about.qmd", langs) === "da");
check("a root page has no language",
  languageOf("about.qmd", langs) === undefined);
check("a folder that is not a language gives no language",
  languageOf("docs/about.qmd", langs) === undefined);
check("twins go in every other language folder",
  same(twinPaths("da/about.qmd", langs), ["en/about.qmd", "kl/about.qmd"]));
check("any language can be the source, and subfolders are kept",
  same(twinPaths("en/sub/x.qmd", langs), ["da/sub/x.qmd", "kl/sub/x.qmd"]));
check("a page outside the language folders has no twins",
  same(twinPaths("about.qmd", langs), []));
check("a page and its twins share one store",
  storePath("da/sub/x.qmd", langs) === "_translations/sub/x.yml");
check("a page's key is its path inside the language folder",
  pageKey("kl/sub/x.qmd", langs) === "sub/x");

finish();