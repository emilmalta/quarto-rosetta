// A tiny test helper, used by every *_test.ts file.
let failures = 0;

export function check(name: string, ok: boolean) {
  console.log(`${ok ? "ok  " : "FAIL"}  ${name}`);
  if (!ok) failures++;
}

export function throws(fn: () => unknown): boolean {
  try {
    fn();
    return false;
  } catch {
    return true;
  }
}

export const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

// Call last: a failed check makes the script exit with an error
export function finish() {
  if (failures > 0) Deno.exit(1);
}