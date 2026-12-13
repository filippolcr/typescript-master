/**
 * Lesson 2 · Primitive types and type inference
 *
 * Open this file in your editor. Red squiggles are your to-do list.
 * Run it once it type-checks:
 *
 *   node exercises/002-primitives-and-inference/exercise.ts
 */
import { check, type Equal, type Expect } from '../_lib/assert.ts';

/** Placeholder: replace every TODO with the type you predict. */
type TODO = 'replace me';

// ---------------------------------------------------------------------------
// Exercise 1: read the compiler's mind
// Predict the inferred type of each value WITHOUT hovering, replace each TODO,
// then hover to check yourself. Every line must type-check.
// ---------------------------------------------------------------------------

const sku = 'KB-104';
let quantity = 3;
const isGift = false;
const ledgerId = 42n;
const order = { sku, quantity, isGift };
const unitLabel = quantity > 1 ? 'items' : 'item';

type _e1 = [
  Expect<Equal<typeof sku, TODO>>,
  Expect<Equal<typeof quantity, TODO>>,
  Expect<Equal<typeof isGift, TODO>>,
  Expect<Equal<typeof ledgerId, TODO>>,
  Expect<Equal<typeof order, TODO>>,
  Expect<Equal<typeof unitLabel, TODO>>, // hint: two literals joined by `|`
];

// ---------------------------------------------------------------------------
// Exercise 2: stop the widening
// formatPrice only accepts the literal type 'EUR'. Make both calls compile
// WITHOUT changing formatPrice and WITHOUT using `as`.
// ---------------------------------------------------------------------------

function formatPrice(amountInCents: number, currency: 'EUR'): string {
  return `${(amountInCents / 100).toFixed(2)} ${currency}`;
}

let currency = 'EUR';

const shopSettings = {
  currency: 'EUR',
  freeShippingFromCents: 5000,
};

check('format with const', formatPrice(1999, currency), '19.99 EUR');
check('format with settings', formatPrice(4550, shopSettings.currency), '45.50 EUR');

// ---------------------------------------------------------------------------
// Exercise 3: null vs undefined
// Fix both functions so they handle the "no value" cases. Keep the Customer type.
// ---------------------------------------------------------------------------

type Customer = {
  name: string;
  /** null = we asked, and the customer has no phone. */
  phone: string | null;
  /** Missing = the customer was not referred. */
  referralCode?: string;
};

function contactLine(customer: Customer): string {
  return `${customer.name} (${customer.phone.replaceAll(' ', '')})`;
}

function referralDiscountPercent(customer: Customer): number {
  // Should be 10 for referred customers, 0 otherwise.
  return customer.referralCode === null ? 0 : 10;
}

const ada: Customer = { name: 'Ada', phone: '+212 600 000 001', referralCode: 'GRACE10' };
const alan: Customer = { name: 'Alan', phone: null };

check('contact with phone', contactLine(ada), 'Ada (+212600000001)');
check('contact without phone', contactLine(alan), 'Alan (no phone)');
check('referred customer', referralDiscountPercent(ada), 10);
check('not referred', referralDiscountPercent(alan), 0);

// ---------------------------------------------------------------------------
// Exercise 4: big money with bigint
// The ledger stores amounts in cents. The first entry is too big for `number`
// to hold exactly. Switch the ledger to bigint and make every check pass.
// ---------------------------------------------------------------------------

const ledgerCents = [9_007_199_254_740_993, 250, 7];

function sumCents(entries: number[]): number {
  let total = 0;
  for (const entry of entries) {
    total += entry;
  }
  return total;
}

// TODO: implement with bigint arithmetic. Expected format: "123.45".
function formatCents(cents: bigint): string {
  return '';
}

// TODO: return a bigint. The fee arrives as a plain number.
function addShippingFee(totalCents: bigint, feeCents: number): bigint {
  return totalCents + feeCents;
}

check('sum', sumCents(ledgerCents).toString(), '9007199254741250');
check('format', formatCents(sumCents(ledgerCents)), '90071992547412.50');
check('format small', formatCents(5n), '0.05');
check('shipping', addShippingFee(1000n, 499).toString(), '1499');

// ---------------------------------------------------------------------------
// Exercise 5 (stretch): unique symbols
// a) The compiler rejects the comparison on `sameTier`. Read the error, explain
//    it in a comment, then delete that line.
// b) isVip type-checks but its runtime check fails. Fix it.
// c) Fill in the TODOs.
// ---------------------------------------------------------------------------

const VIP = Symbol('vip');
const VIP_AGAIN = Symbol('vip');
const sameTier = VIP === VIP_AGAIN;

const customerTier: symbol = VIP;

function isVip(tier: symbol): boolean {
  return tier === Symbol('vip');
}

let anotherTier = VIP;

type _e5 = [
  Expect<Equal<typeof customerTier, TODO>>,
  Expect<Equal<typeof anotherTier, TODO>>,
  Expect<Equal<Equal<typeof VIP, symbol>, TODO>>, // true or false?
];

check('vip tier', isVip(customerTier), true);
check('a new symbol is never vip', isVip(Symbol('vip')), false);
check('description survives', VIP.description, 'vip');
