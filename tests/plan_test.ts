// Tests for lib/plan.ts. Run from the repo root:
//   quarto run tests/plan_test.ts
import { check, finish, same } from "./check.ts";
import { type Kind, planPage } from "../_extensions/rosetta/lib/plan.ts";

const langs = ["da", "en", "kl"];
const file = (lang: string, kind: Kind) => ({ path: `${lang}/about.qmd`, lang, kind });

const one = planPage([file("da", "source"), file("en", "twin")], langs);
check("one source: translate it into every language without a hand-written page",
  one.action === "translate" && one.source.lang === "da" && same(one.targets, ["en", "kl"]));

const kept = planPage([file("da", "source"), file("en", "source")], ["da", "en"]);
check("every language written by hand: nothing to do, no error",
  kept.action === "none");

const twoOfThree = planPage([file("da", "source"), file("en", "source")], langs);
check("two sources and a missing language: an error",
  twoOfThree.action === "error" && twoOfThree.message.includes("kl"));

const optedOut = planPage([file("da", "source"), file("en", "opted-out")], langs);
check("an opted-out page is kept, and the other one is the source",
  optedOut.action === "translate" && optedOut.source.lang === "da" &&
    same(optedOut.targets, ["kl"]));

const allOut = planPage([file("da", "opted-out")], langs);
check("only opted-out pages: nothing to do", allOut.action === "none");

const regenerate = planPage([file("da", "twin"), file("en", "source"), file("kl", "twin")], langs);
check("twins are regenerated from whichever page is the source",
  regenerate.action === "translate" && regenerate.source.lang === "en" &&
    same(regenerate.targets, ["da", "kl"]));

finish();
