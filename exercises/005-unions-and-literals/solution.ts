/**
 * Lesson 5 · Solution
 *
 * Run:  node exercises/005-unions-and-literals/solution.ts
 */
import { check, type Equal, type Expect } from '../_lib/assert.ts';

// ---------------------------------------------------------------------------
// Exercise 1: read the compiler's mind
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
  // A const can never change, so it keeps the literal.
  Expect<Equal<typeof methodA, 'GET'>>,
  // A let can be reassigned, so the literal widens.
  Expect<Equal<typeof methodB, string>>,
  // Two literals in a conditional give a union; const keeps it...
  Expect<Equal<typeof direction, 'up' | 'down'>>,
  // ...and let widens it.
  Expect<Equal<typeof mutableDirection, string>>,
  // Object properties are mutable, so they widen.
  Expect<Equal<typeof requestA, { method: string; retries: number }>>,
  // as const: no widening, and every property readonly.
  Expect<Equal<typeof requestB, { readonly method: 'GET'; readonly retries: 3 }>>,
  // as const on an array: a readonly tuple of literals.
  Expect<Equal<typeof sizes, readonly ['S', 'M', 'L']>>,
  // One literal returned everywhere: widened.
  Expect<Equal<typeof code, string>>,
  // Several distinct literals returned: kept as a union.
  Expect<Equal<typeof level, 'low' | 'high'>>,
  // `| string` swallows the literals.
  Expect<Equal<LooseCurrency, string>>,
];

// ---------------------------------------------------------------------------
// Exercise 2: closed sets
// ---------------------------------------------------------------------------

type Currency = 'EUR' | 'USD' | 'MAD';
type PaymentStatus = 'unpaid' | 'paid' | 'refunded';
type Rating = 1 | 2 | 3 | 4 | 5;

type _e2 = [
  Expect<Equal<Currency, 'EUR' | 'USD' | 'MAD'>>,
  Expect<Equal<PaymentStatus, 'unpaid' | 'paid' | 'refunded'>>,
  Expect<Equal<Rating, 1 | 2 | 3 | 4 | 5>>,
];

// One key per currency, so indexing with any Currency is valid.
const CURRENCY_SYMBOLS = { EUR: '€', USD: '$', MAD: 'MAD ' } as const;

function formatPrice(cents: number, currency: Currency): string {
  return `${CURRENCY_SYMBOLS[currency]}${(cents / 100).toFixed(2)}`;
}

function canRefund(status: PaymentStatus): boolean {
  return status === 'paid';
}

// A lookup table instead of arithmetic: every value is a Rating literal, so
// the result is a Rating without any `+ 1` on the union.
const NEXT_RATING = { 1: 2, 2: 3, 3: 4, 4: 5, 5: 5 } as const;

function upgrade(current: Rating): Rating {
  return NEXT_RATING[current];
}

check('euros', formatPrice(4999, 'EUR'), '€49.99');
check('dollars', formatPrice(300, 'USD'), '$3.00');
check('dirhams', formatPrice(12050, 'MAD'), 'MAD 120.50');
check('refund paid', canRefund('paid'), true);
check('refund unpaid', canRefund('unpaid'), false);
check('upgrade 3', upgrade(3), 4);
check('upgrade 5 stays 5', upgrade(5), 5);

// ---------------------------------------------------------------------------
// Exercise 3: fix the widened literals
// ---------------------------------------------------------------------------

type HttpMethod = 'GET' | 'POST';
function send(url: string, method: HttpMethod): string {
  return `${method} ${url}`;
}

// a) The annotation gives 'POST' something to be checked against, so it is
//    never widened (and reassigning method to 'BREW' would be an error).
const checkoutOptions: { url: string; method: HttpMethod } = { url: '/api/checkout', method: 'POST' };
check('send', send(checkoutOptions.url, checkoutOptions.method), 'POST /api/checkout');

type Theme = 'light' | 'dark';
function themeClass(theme: Theme): string {
  return `theme-${theme}`;
}

// b) Only `theme` is frozen; `name` stays a mutable string.
const userPrefs = { name: 'Ada', theme: 'dark' as const };
userPrefs.name = 'Ada Lovelace';
check('theme', themeClass(userPrefs.theme), 'theme-dark');

type ShopCurrency = 'EUR' | 'USD';
// c) A readonly tuple: position 0 is known to be "EUR", even with
//    noUncheckedIndexedAccess.
const SUPPORTED = ['EUR', 'USD'] as const;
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
// ---------------------------------------------------------------------------

function displayId(id: string | number): string {
  // padStart only exists on strings, so the number case needs narrowing.
  if (typeof id === 'number') {
    return `#${String(id).padStart(6, '0')}`;
  }
  return `#${id}`;
}

function priceLabel(priceCents: number | null): string {
  if (priceCents === null) {
    return 'Price on request';
  }
  return `€${(priceCents / 100).toFixed(2)}`;
}

type Product = { kind: 'product'; sku: string; title: string; priceCents: number; weightGrams: number };
type Service = { kind: 'service'; title: string; priceCents: number; hours: number };

function itemSummary(item: Product | Service): string {
  // kind, title and priceCents exist on both members, so no check is needed.
  return `${item.kind}: ${item.title} (${priceLabel(item.priceCents)})`;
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
// ---------------------------------------------------------------------------

const PLANS = ['free', 'pro', 'team', 'enterprise'] as const;
type Plan = (typeof PLANS)[number];

type _e5 = [Expect<Equal<Plan, 'free' | 'pro' | 'team' | 'enterprise'>>];

function parsePlan(text: string): Plan | null {
  const normalized = text.trim().toLowerCase();
  for (const plan of PLANS) {
    // plan is a Plan; comparing it with a string is fine (they overlap).
    if (plan === normalized) {
      return plan;
    }
  }
  return null;
}

function nextPlan(plan: Plan): Plan | null {
  const index = PLANS.indexOf(plan);
  // A number index into the tuple gives Plan | undefined.
  return PLANS[index + 1] ?? null;
}

check('parse pro', parsePlan('  PRO '), 'pro');
check('parse unknown', parsePlan('gold'), null);
check('free -> pro', nextPlan('free'), 'pro');
check('team -> enterprise', nextPlan('team'), 'enterprise');
check('enterprise is last', nextPlan('enterprise'), null);
