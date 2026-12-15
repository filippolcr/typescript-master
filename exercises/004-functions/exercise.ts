/**
 * Lesson 4 · Typing functions
 *
 * Open this file in your editor. Red squiggles are your to-do list.
 * Run it once it type-checks:
 *
 *   node exercises/004-functions/exercise.ts
 */
import { check, type Equal, type Expect } from '../_lib/assert.ts';

/** Placeholder: replace every TODO with the type you predict or design. */
type TODO = 'replace me';

// ---------------------------------------------------------------------------
// Exercise 1: read the compiler's mind
// Predict the type of each function WITHOUT hovering. Write it as a function
// type expression, e.g. `(a: number, b: string) => boolean`. Then hover.
// ---------------------------------------------------------------------------

function formatPrice(cents: number, currency = 'EUR') {
  return `${(cents / 100).toFixed(2)} ${currency}`;
}

function findSku(skus: readonly string[], prefix: string) {
  for (const sku of skus) {
    if (sku.startsWith(prefix)) return sku;
  }
  return null;
}

function tagAll(label: string, ...skus: string[]) {
  return skus.map((sku) => `${label}:${sku}`);
}

const double = (n: number) => n * 2;

function logLine(message: string, level?: string) {
  console.log(`[${level ?? 'info'}] ${message}`);
}

type _e1 = [
  Expect<Equal<typeof formatPrice, TODO>>, // how do callers see `currency`?
  Expect<Equal<typeof findSku, TODO>>, // two different `return`s
  Expect<Equal<typeof tagAll, TODO>>,
  Expect<Equal<typeof double, TODO>>, // try naming the parameter something other than `n`
  Expect<Equal<typeof logLine, TODO>>, // what does a function return when it returns nothing?
];

// ---------------------------------------------------------------------------
// Exercise 2: annotate parameters and return types
// The bodies are correct. Add parameter types and return types so that every
// check below compiles. Do not change the bodies or the checks.
// a) shippingCents: `express` may be left out (it then means "not express").
// b) welcomeMessage: `greeting` defaults to 'Welcome back'.
// c) fullName: `middle` may be left out. Where must it go in the list?
// ---------------------------------------------------------------------------

function shippingCents(weightGrams, express) {
  const base = 500 + Math.ceil(weightGrams / 100) * 10;
  return express === true ? base * 2 : base;
}

function welcomeMessage(name, greeting) {
  return `${greeting}, ${name}!`;
}

function fullName(middle, first, last) {
  return middle === undefined ? `${first} ${last}` : `${first} ${middle} ${last}`;
}

check('shipping, standard', shippingCents(1200), 620);
check('shipping, express', shippingCents(1200, true), 1240);
check('welcome, default', welcomeMessage('Ada'), 'Welcome back, Ada!');
check('welcome, custom', welcomeMessage('Ada', 'Hello'), 'Hello, Ada!');
check('full name', fullName('Ada', 'Lovelace'), 'Ada Lovelace');
check('full name, middle', fullName('Grace', 'Hopper', 'Brewster'), 'Grace Brewster Hopper');

// ---------------------------------------------------------------------------
// Exercise 3: rest parameters and spreading
// a) sumCents takes ANY number of amounts. Fix its parameter list.
// b) Spreading `keyboardLine` into lineTotal fails. Fix the declaration of
//    keyboardLine (not lineTotal, not the call). Label the positions.
// c) tagList needs AT LEAST one tag: a required `primary`, then any others.
// ---------------------------------------------------------------------------

function sumCents(amounts: number[]): number {
  let total = 0;
  for (const amount of amounts) total += amount;
  return total;
}

function lineTotal(unitPriceCents: number, quantity: number): number {
  return unitPriceCents * quantity;
}

const keyboardLine = [4999, 2];

function tagList(tags: string[]): string {
  return '';
}

const cartPrices = [4999, 1999, 8900];

check('sum, none', sumCents(), 0);
check('sum, three', sumCents(100, 200, 300), 600);
check('sum, spread', sumCents(...cartPrices), 15898);
check('line total, spread tuple', lineTotal(...keyboardLine), 9998);
check('tags', tagList('sale', 'new', 'audio'), 'sale, new, audio');
check('one tag', tagList('sale'), 'sale');

// ---------------------------------------------------------------------------
// Exercise 4: function types and callbacks
// a) Define PriceRule: a function that takes a price in cents and returns
//    the new price in cents.
// b) Implement percentOff and flatOff. Each RETURNS a PriceRule.
//    flatOff never goes below 0 (hint: Math.max).
// c) Give applyRules a rest parameter of rules and apply them in order.
// d) Type countWhere's predicate: it receives the item AND its index, and
//    answers yes or no.
// ---------------------------------------------------------------------------

type PriceRule = TODO;

function percentOff(percent: number): PriceRule {
  return 'replace me';
}

function flatOff(amountCents: number): PriceRule {
  return 'replace me';
}

function applyRules(cents: number): number {
  return cents;
}

function countWhere(items: readonly number[], predicate: TODO): number {
  let count = 0;
  items.forEach((item, index) => {
    if (predicate(item, index)) count += 1;
  });
  return count;
}

const tenPercentOff = percentOff(10);
type _e4 = [
  Expect<Equal<typeof tenPercentOff, (cents: number) => number>>,
];

check('10% off', applyRules(5000, tenPercentOff), 4500);
check('10% then 5 EUR off', applyRules(5000, percentOff(10), flatOff(500)), 4000);
check('never negative', applyRules(300, flatOff(500)), 0);
check('no rules', applyRules(5000), 5000);
check('count expensive', countWhere(cartPrices, (price) => price > 2000), 2);
check('count by index', countWhere(cartPrices, (_price, index) => index > 0), 2);

// ---------------------------------------------------------------------------
// Exercise 5 (stretch): overloads
// `range` has two legal call shapes:
//   range(end)                 -> 0, 1, ..., end - 1
//   range(start, end, step?)   -> start, start + step, ... (below end)
// Today one signature accepts nonsense like range(10, undefined, 2).
// Add two overload signatures above the implementation so that only the two
// shapes above are allowed. The @ts-expect-error at the bottom turns red
// ("Unused '@ts-expect-error' directive") until the nonsense call is rejected.
// ---------------------------------------------------------------------------

function range(startOrEnd: number, end?: number, step = 1): number[] {
  const start = end === undefined ? 0 : startOrEnd;
  const stop = end === undefined ? startOrEnd : end;
  const result: number[] = [];
  for (let i = start; i < stop; i += step) result.push(i);
  return result;
}

check('range(4)', range(4), [0, 1, 2, 3]);
check('range(1, 4)', range(1, 4), [1, 2, 3]);
check('range(0, 10, 3)', range(0, 10, 3), [0, 3, 6, 9]);

// @ts-expect-error
range(10, undefined, 2);
