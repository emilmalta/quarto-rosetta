// Tests for lib/config.ts. Run from the repo root:
//   quarto run tests/config_test.ts
import { readLanguages, readSiteUrl } from "../_extensions/rosetta/lib/config.ts";
import { check, finish, same, throws } from "./check.ts";

check("reads the language list",
  same(readLanguages({ rosetta: { languages: ["da", "en"] } }), ["da", "en"]));
check("no rosetta key gives an empty list",
  same(readLanguages({}), []));
check("rosetta: da is an error",
  throws(() => readLanguages({ rosetta: "da" })));
check("languages: da is an error",
  throws(() => readLanguages({ rosetta: { languages: "da" } })));
check("a non-text code is an error",
  throws(() => readLanguages({ rosetta: { languages: ["da", 1] } })));

check("site-url is read without its trailing slash",
  readSiteUrl({ website: { "site-url": "https://example.org/docs/" } }) === "https://example.org/docs");
check("no site-url gives undefined",
  readSiteUrl({ website: { title: "Demo" } }) === undefined);

finish();