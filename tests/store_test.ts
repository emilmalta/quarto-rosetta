// Tests for lib/store.ts. Run from the repo root:
//   quarto run tests/store_test.ts
import { check, finish, same, throws } from "./check.ts";
import { syncStore } from "../_extensions/rosetta/lib/store.ts";

const first = syncStore(undefined, ["Hej"], ["en"]);
check("a new store has an empty translation per language",
  same(first.entries, [{ source: "Hej", en: "" }]));

const filled = first.text.replace("en: ''", "en: Hello");
check("translations already made are kept",
  same(syncStore(filled, ["Hej", "Farvel"], ["en"]).entries,
    [{ source: "Hej", en: "Hello" }, { source: "Farvel", en: "" }]));
check("a string gone from the page keeps its translation as unused",
  syncStore(filled, ["Farvel"], ["en"]).text.includes("unused: true"));
check("a store that is not a list is an error",
  throws(() => syncStore("source: Hej", ["Hej"], ["en"])));

finish();
