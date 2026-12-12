/**
 * Tiny type-level testing helpers used by the exercises.
 *
 *   type _ = Expect<Equal<typeof result, number>>;
 *
 * If the two types are not identical, the line turns red in your editor
 * and `npm run check:exercises` fails.
 */
export type Equal<X, Y> =
  (<T>() => T extends X ? 1 : 2) extends <T>() => T extends Y ? 1 : 2 ? true : false;

export type Expect<T extends true> = T;

/** Runtime assertion for value-level checks. Throws with a helpful message. */
export function check<T>(label: string, actual: T, expected: T): void {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) throw new Error(`✗ ${label}: expected ${e}, got ${a}`);
  console.log(`✓ ${label}`);
}
