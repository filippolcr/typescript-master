/**
 * Lesson 5 · Union and literal types
 *
 * Open this file in your editor. Red squiggles are your to-do list.
 * Run it once it type-checks:
 *
 *   node exercises/005-unions-and-literals/exercise.ts
 *
 * Note: the exercises use `noUncheckedIndexedAccess`, so reading `array[i]`
 * with a `number` index gives `T | undefined`.
 */
import { check, type Equal, type Expect } from '../_lib/assert.ts';

/** Placeholder: replace every TODO with the type you predict or design. */
type TODO = 'replace me';

// ---------------------------------------------------------------------------
// Exercise 1: read the compiler's mind
// Predict each type WITHOUT hovering, replace each TODO, then hover to check.
// ---------------------------------------------------------------------------

const methodA = 'GET';
let methodB = 'GET';
const direction = Math.random() > 0.5 ? 'up' : 'down';
let mutableDirection = Math.random() > 0.5 ? 'up' : 'down';
const requestA = { method: 'GET', retries: 3 };
const requestB = { method: 'GET', retries: 3 } as const;
const sizes = ['S', 'M', 'L'] as const;

function currencyCode() {
  return 'EUR';
}
function stockLevel(units: number) {
  if (units < 10) return 'low';
  return 'high';
}
const code = currencyCode();
const level = stockLevel(3);

type LooseCurrency = 'EUR' | 'USD' | string;

type _e1 = [
  Expect<Equal<typeof methodA, TODO>>,
  Expect<Equal<typeof methodB, TODO>>,
  Expect<Equal<typeof direction, TODO>>,
  Expect<Equal<typeof mutableDirection, TODO>>,
  Expect<Equal<typeof requestA, TODO>>,
  Expect<Equal<typeof requestB, TODO>>,
  Expect<Equal<typeof sizes, TODO>>,
  Expect<Equal<typeof code, TODO>>,
  Expect<Equal<typeof level, TODO>>,
  Expect<Equal<LooseCurrency, TODO>>,
];

// ---------------------------------------------------------------------------
// Exercise 2: closed sets
// a) Define the three types below as literal unions:
//    - Currency: EUR, USD or MAD
//    - PaymentStatus: unpaid, paid or refunded
//    - Rating: 1 to 5 stars
// b) formatPrice puts the currency symbol in front of the amount:
//    EUR -> '€', USD -> '$', MAD -> 'MAD ' (with a trailing space).
// c) canRefund: only paid orders can be refunded.
// d) upgrade adds one star, but never goes above 5. Do it WITHOUT returning
//    `current + 1` (that is a number, not a Rating).
// ---------------------------------------------------------------------------

type Currency = TODO;
type PaymentStatus = TODO;
type Rating = TODO;

type _e2 = [
  Expect<Equal<Currency, 'EUR' | 'USD' | 'MAD'>>,
  Expect<Equal<PaymentStatus, 'unpaid' | 'paid' | 'refunded'>>,
  Expect<Equal<Rating, 1 | 2 | 3 | 4 | 5>>,
];

function formatPrice(cents: number, currency: Currency): string {
  return '';
}

function canRefund(status: PaymentStatus): boolean {
  return false;
}

function upgrade(current: Rating): Rating {
  return current;
}

check('euros', formatPrice(4999, 'EUR'), '€49.99');
check('dollars', formatPrice(300, 'USD'), '$3.00');
check('dirhams', formatPrice(12050, 'MAD'), 'MAD 120.50');
check('refund paid', canRefund('paid'), true);
check('refund unpaid', canRefund('unpaid'), false);
check('upgrade 3', upgrade(3), 4);
check('upgrade 5 stays 5', upgrade(5), 5);

// These lines must become errors once the types are right. Uncomment to verify:
// formatPrice(100, 'GBP');
// canRefund('Paid');
// const tooMany: Rating = 6;

// ---------------------------------------------------------------------------
// Exercise 3: fix the widened literals
// Each block below fails because a literal was widened to `string`.
// Fix each one with a DIFFERENT technique, as the type tests require:
// a) annotate the object with a type,
// b) use `as const` on ONE property only (`name` must stay a mutable string),
// c) use `as const` on the whole array.
// Do not change the functions.
// ---------------------------------------------------------------------------

type HttpMethod = 'GET' | 'POST';
function send(url: string, method: HttpMethod): string {
  return `${method} ${url}`;
}

const checkoutOptions = { url: '/api/checkout', method: 'POST' };
check('send', send(checkoutOptions.url, checkoutOptions.method), 'POST /api/checkout');

type Theme = 'light' | 'dark';
function themeClass(theme: Theme): string {
  return `theme-${theme}`;
}

const userPrefs = { name: 'Ada', theme: 'dark' };
userPrefs.name = 'Ada Lovelace';
check('theme', themeClass(userPrefs.theme), 'theme-dark');

type ShopCurrency = 'EUR' | 'USD';
const SUPPORTED = ['EUR', 'USD'];
function defaultCurrency(): ShopCurrency {
  return SUPPORTED[0];
}
check('default currency', defaultCurrency(), 'EUR');

type _e3 = [
  Expect<Equal<typeof checkoutOptions, { url: string; method: HttpMethod }>>,
  Expect<Equal<typeof userPrefs, { name: string; theme: 'dark' }>>,
  Expect<Equal<typeof SUPPORTED, readonly ['EUR', 'USD']>>,
];

// ---------------------------------------------------------------------------
// Exercise 4: work with what they share
// a) displayId: strings get a '#' in front as they are ('#A-1042'); numbers
//    are zero-padded to 6 digits ('#001043'). You need one `typeof` check.
// b) priceLabel: null means "Price on request"; otherwise format as euros.
// c) itemSummary: '<kind>: <title> (€<price>)'. Use only properties that
//    BOTH Product and Service have.
// ---------------------------------------------------------------------------

function displayId(id: string | number): string {
  return '';
}

function priceLabel(priceCents: number | null): string {
  return '';
}

type Product = { kind: 'product'; sku: string; title: string; priceCents: number; weightGrams: number };
type Service = { kind: 'service'; title: string; priceCents: number; hours: number };

function itemSummary(item: Product | Service): string {
  return '';
}

check('string id', displayId('A-1042'), '#A-1042');
check('number id', displayId(1043), '#001043');
check('price', priceLabel(4999), '€49.99');
check('no price', priceLabel(null), 'Price on request');
check(
  'product summary',
  itemSummary({ kind: 'product', sku: 'KB-104', title: 'Keyboard', priceCents: 4999, weightGrams: 800 }),
  'product: Keyboard (€49.99)',
);
check(
  'service summary',
  itemSummary({ kind: 'service', title: 'Setup help', priceCents: 3000, hours: 1 }),
  'service: Setup help (€30.00)',
);

// ---------------------------------------------------------------------------
// Exercise 5 (stretch): one list, one type
// a) Make PLANS the single source of truth: an `as const` tuple, in upgrade
//    order. Derive Plan from it (see "Preview: a union from a list").
// b) parsePlan turns user input into a Plan, ignoring case and surrounding
//    spaces, or returns null. Never claim a string is a Plan: return an
//    element of PLANS.
// c) nextPlan returns the plan after the given one, or null for the last.
// ---------------------------------------------------------------------------

const PLANS = ['free', 'pro', 'team', 'enterprise'];
type Plan = TODO;

type _e5 = [Expect<Equal<Plan, 'free' | 'pro' | 'team' | 'enterprise'>>];

function parsePlan(text: string): Plan | null {
  return null;
}

function nextPlan(plan: Plan): Plan | null {
  return null;
}

check('parse pro', parsePlan('  PRO '), 'pro');
check('parse unknown', parsePlan('gold'), null);
check('free -> pro', nextPlan('free'), 'pro');
check('team -> enterprise', nextPlan('team'), 'enterprise');
check('enterprise is last', nextPlan('enterprise'), null);
