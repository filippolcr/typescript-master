/**
 * Lesson 4 · Solution
 *
 * Run:  node exercises/004-functions/solution.ts
 */
import { check, type Equal, type Expect } from '../_lib/assert.ts';

// ---------------------------------------------------------------------------
// Exercise 1: read the compiler's mind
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
  // A default value makes the parameter optional for callers, and its type is
  // inferred from the default. The return type is inferred from the template.
  Expect<Equal<typeof formatPrice, (cents: number, currency?: string) => string>>,
  // Two return statements: the inferred return type is the union of both.
  Expect<Equal<typeof findSku, (skus: readonly string[], prefix: string) => string | null>>,
  // A rest parameter shows up as `...name: T[]` in the function type.
  Expect<Equal<typeof tagAll, (label: string, ...skus: string[]) => string[]>>,
  // Parameter NAMES do not matter for type equality, only types and positions.
  Expect<Equal<typeof double, (value: number) => number>>,
  // A function that returns nothing returns `void`.
  Expect<Equal<typeof logLine, (message: string, level?: string) => void>>,
];

// ---------------------------------------------------------------------------
// Exercise 2: annotate parameters and return types
// ---------------------------------------------------------------------------

// `express` is optional, so it is `boolean | undefined` inside the function.
// `express === true` treats "left out" the same as `false`.
function shippingCents(weightGrams: number, express?: boolean): number {
  const base = 500 + Math.ceil(weightGrams / 100) * 10;
  return express === true ? base * 2 : base;
}

// A default parameter needs no annotation: its type comes from the default.
function welcomeMessage(name: string, greeting = 'Welcome back'): string {
  return `${greeting}, ${name}!`;
}

// Optional parameters must come after the required ones.
function fullName(first: string, last: string, middle?: string): string {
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
// ---------------------------------------------------------------------------

function sumCents(...amounts: number[]): number {
  let total = 0;
  for (const amount of amounts) total += amount;
  return total;
}

function lineTotal(unitPriceCents: number, quantity: number): number {
  return unitPriceCents * quantity;
}

// A tuple annotation tells the compiler there are exactly two numbers,
// so spreading it into lineTotal is allowed.
const keyboardLine: [unitPriceCents: number, quantity: number] = [4999, 2];

// A required first parameter, then a rest: "at least one tag".
function tagList(primary: string, ...others: string[]): string {
  return [primary, ...others].join(', ');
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
// ---------------------------------------------------------------------------

type PriceRule = (cents: number) => number;

function percentOff(percent: number): PriceRule {
  return (cents) => Math.round(cents * (1 - percent / 100));
}

function flatOff(amountCents: number): PriceRule {
  return (cents) => Math.max(0, cents - amountCents);
}

function applyRules(cents: number, ...rules: PriceRule[]): number {
  let result = cents;
  for (const rule of rules) result = rule(result);
  return result;
}

function countWhere(items: readonly number[], predicate: (item: number, index: number) => boolean): number {
  let count = 0;
  items.forEach((item, index) => {
    if (predicate(item, index)) count += 1;
  });
  return count;
}

const tenPercentOff = percentOff(10);
type _e4 = [
  // A type alias is just a name: PriceRule IS `(cents: number) => number`.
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
// ---------------------------------------------------------------------------

// Overload signatures: the only two ways callers may call `range`.
function range(end: number): number[];
function range(start: number, end: number, step?: number): number[];
// Implementation signature: compatible with both overloads, invisible to callers.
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

// A step without an end makes no sense, and no overload allows it:
// @ts-expect-error
range(10, undefined, 2);
