// Tests for lib/config.ts. Run from the repo root:
//   quarto run tests/config_test.ts
import { readLanguages } from "../_extensions/rosetta/lib/config.ts";

let failures = 0;

function check(name: string, ok: boolean) {
  console.log(`${ok ? "ok  " : "FAIL"}  ${name}`);
  if (!ok) failures++;
}

function throws(fn: () => unknown): boolean {
  try {
    fn();
    return false;
  } catch {
    return true;
  }
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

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

if (failures > 0) Deno.exit(1);