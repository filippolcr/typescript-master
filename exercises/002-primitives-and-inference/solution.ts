/**
 * Lesson 2 · Solution
 *
 * Run:  node exercises/002-primitives-and-inference/solution.ts
 */
import { check, type Equal, type Expect } from '../_lib/assert.ts';

// ---------------------------------------------------------------------------
// Exercise 1: read the compiler's mind
// ---------------------------------------------------------------------------

const sku = 'KB-104';
let quantity = 3;
const isGift = false;
const ledgerId = 42n;
const order = { sku, quantity, isGift };
const unitLabel = quantity > 1 ? 'items' : 'item';

type _e1 = [
  Expect<Equal<typeof sku, 'KB-104'>>, // const + string literal: keeps the literal
  Expect<Equal<typeof quantity, number>>, // let: widened to number
  Expect<Equal<typeof isGift, false>>, // const + boolean literal
  Expect<Equal<typeof ledgerId, 42n>>, // bigint literals are literal types too
  // Object properties are mutable, so each one is widened, even though
  // `order` itself is const and `sku` was the literal 'KB-104'.
  Expect<Equal<typeof order, { sku: string; quantity: number; isGift: boolean }>>,
  // Each branch keeps its literal, and const keeps both (a union, see lesson 5).
  Expect<Equal<typeof unitLabel, 'items' | 'item'>>,
];

// ---------------------------------------------------------------------------
// Exercise 2: stop the widening
// ---------------------------------------------------------------------------

function formatPrice(amountInCents: number, currency: 'EUR'): string {
  return `${(amountInCents / 100).toFixed(2)} ${currency}`;
}

// `let currency = 'EUR'` widened to string. A const never changes, so it keeps 'EUR'.
const currency = 'EUR';

// Object properties widen, so annotate the object with the type you mean.
const shopSettings: { currency: 'EUR'; freeShippingFromCents: number } = {
  currency: 'EUR',
  freeShippingFromCents: 5000,
};

check('format with const', formatPrice(1999, currency), '19.99 EUR');
check('format with settings', formatPrice(4550, shopSettings.currency), '45.50 EUR');

// ---------------------------------------------------------------------------
// Exercise 3: null vs undefined
// ---------------------------------------------------------------------------

type Customer = {
  name: string;
  /** null = we asked, and the customer has no phone. */
  phone: string | null;
  /** Missing = the customer was not referred. */
  referralCode?: string;
};

function contactLine(customer: Customer): string {
  if (customer.phone === null) {
    return `${customer.name} (no phone)`;
  }
  return `${customer.name} (${customer.phone.replaceAll(' ', '')})`;
}

function referralDiscountPercent(customer: Customer): number {
  return customer.referralCode === undefined ? 0 : 10;
}

const ada: Customer = { name: 'Ada', phone: '+212 600 000 001', referralCode: 'GRACE10' };
const alan: Customer = { name: 'Alan', phone: null };

check('contact with phone', contactLine(ada), 'Ada (+212600000001)');
check('contact without phone', contactLine(alan), 'Alan (no phone)');
check('referred customer', referralDiscountPercent(ada), 10);
check('not referred', referralDiscountPercent(alan), 0);

// ---------------------------------------------------------------------------
// Exercise 4: big money with bigint
// ---------------------------------------------------------------------------

// Amounts in cents. The first one is above Number.MAX_SAFE_INTEGER, where
// `number` starts silently rounding.
const ledgerCents: bigint[] = [9_007_199_254_740_993n, 250n, 7n];

function sumCents(entries: bigint[]): bigint {
  let total = 0n; // inferred as bigint (a `let` widens 0n to bigint)
  for (const entry of entries) {
    total += entry;
  }
  return total;
}

function formatCents(cents: bigint): string {
  const whole = cents / 100n; // bigint division truncates, like integer division
  const fraction = cents % 100n;
  return `${whole}.${fraction.toString().padStart(2, '0')}`;
}

function addShippingFee(totalCents: bigint, feeCents: number): bigint {
  // bigint and number never mix implicitly: convert explicitly.
  return totalCents + BigInt(feeCents);
}

check('sum', sumCents(ledgerCents).toString(), '9007199254741250');
check('format', formatCents(sumCents(ledgerCents)), '90071992547412.50');
check('format small', formatCents(5n), '0.05');
check('shipping', addShippingFee(1000n, 499).toString(), '1499');

// ---------------------------------------------------------------------------
// Exercise 5 (stretch): unique symbols
// ---------------------------------------------------------------------------

// a) Every call to Symbol() creates a brand new, unique value, even with the same
//    description. A `const` keeps that identity in its type (`unique symbol`), so
//    TypeScript knows `VIP === VIP_AGAIN` can never be true and reports TS2367
//    ("This comparison appears to be unintentional because the types
//    'typeof VIP' and 'typeof VIP_AGAIN' have no overlap."). The line is deleted.
const VIP = Symbol('vip');

const customerTier: symbol = VIP;

// b) The original compared against a fresh Symbol('vip'), which is never equal
//    to anything else, so it always returned false.
function isVip(tier: symbol): boolean {
  return tier === VIP; // compare against the one shared constant
}

let anotherTier = VIP; // a `let` widens `unique symbol` to `symbol`

type _e5 = [
  Expect<Equal<typeof customerTier, symbol>>,
  Expect<Equal<typeof anotherTier, symbol>>,
  Expect<Equal<Equal<typeof VIP, symbol>, false>>, // `typeof VIP` is narrower than symbol
];

check('vip tier', isVip(customerTier), true);
check('a new symbol is never vip', isVip(Symbol('vip')), false);
check('description survives', VIP.description, 'vip');
