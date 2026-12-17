/**
 * Lesson 6 · Type aliases vs interfaces
 *
 * Open this file in your editor. Red squiggles are your to-do list.
 * Run it once it type-checks:
 *
 *   node exercises/006-type-aliases-vs-interfaces/exercise.ts
 *
 * Note: the exercises use `noUncheckedIndexedAccess`, so reading `array[i]`
 * with a `number` index gives `T | undefined`.
 */
import { check, type Equal, type Expect } from '../_lib/assert.ts';

/** Placeholder: replace every TODO with the type you design. */
type TODO = 'replace me';

// ---------------------------------------------------------------------------
// Exercise 1: same shape, two spellings
// Fill in the types from this spec:
//   - Address: line1, city and countryCode, all strings
//   - Customer: a readonly id (string), a name (string) and an address
//   - ContactMethod: 'email' or 'sms'
//   - Phone: a labeled tuple [countryCode, number], both strings
//   - Greeter: a function that takes a Customer and returns a string
// Address and Customer are already interfaces. Could the other three be
// interfaces too? Write a one-line comment above each saying why (not).
// ---------------------------------------------------------------------------

interface Address {
  // TODO
}

interface Customer {
  // TODO
}

type ContactMethod = TODO;
type Phone = TODO;
type Greeter = TODO;

const ada: Customer = {
  id: 'C-1',
  name: 'Ada',
  address: { line1: '12 Rue Atlas', city: 'Casablanca', countryCode: 'MA' },
};
const preferred: ContactMethod = 'sms';
const phone: Phone = ['+212', '600000000'];
const greet: Greeter = (customer) => `Hello ${customer.name} from ${customer.address.city}`;

type _e1 = [
  Expect<Equal<ContactMethod, 'email' | 'sms'>>,
  Expect<Equal<Phone, [string, string]>>, // labels do not change the type
];

check('greeting', greet(ada), 'Hello Ada from Casablanca');
check('contact', `${preferred} ${phone.join(' ')}`, 'sms +212 600000000');

// ---------------------------------------------------------------------------
// Exercise 2: extend the catalogue
// a) PhysicalProduct is a CatalogItem plus weightGrams (number).
//    DigitalProduct is a CatalogItem plus downloadUrl (string).
//    Use `extends`: do not repeat the CatalogItem properties.
// b) Product is "a physical or a digital product".
// c) cheapest returns the item with the lowest price, or undefined for an
//    empty list. It only needs what EVERY catalogue item has: type it that way.
// d) totalWeight sums weightGrams. It must reject digital products.
// ---------------------------------------------------------------------------

interface CatalogItem {
  readonly sku: string;
  name: string;
  priceCents: number;
}

interface PhysicalProduct {
  // TODO
}

interface DigitalProduct {
  // TODO
}

type Product = TODO;

const keyboard: PhysicalProduct = { sku: 'KB-104', name: 'Keyboard', priceCents: 4999, weightGrams: 820 };
const mouse: PhysicalProduct = { sku: 'MS-201', name: 'Mouse', priceCents: 1999, weightGrams: 95 };
const ebook: DigitalProduct = {
  sku: 'EB-001',
  name: 'TS Field Guide',
  priceCents: 999,
  downloadUrl: 'https://example.com/ts.pdf',
};
const products: Product[] = [keyboard, mouse, ebook];

function cheapest(items: TODO): TODO {
  // TODO
}

function totalWeight(items: TODO): number {
  return 0; // TODO
}

check('cheapest', cheapest(products), ebook);
check('cheapest of nothing', cheapest([]), undefined);
check('total weight', totalWeight([keyboard, mouse]), 915);
// totalWeight([ebook]); // should be a compile error once you are done

// ---------------------------------------------------------------------------
// Exercise 3: states of an order
// a) PaidOrder is an Order whose status is exactly 'paid', plus paidAt (string).
// b) ShippedOrder is an Order whose status is exactly 'shipped', plus
//    trackingNumber (string).
// c) Implement shipOrder: keep id and totalCents, set the new status and the
//    tracking number (and nothing else).
// d) The business now issues refunds. RefundedOrder is rejected by the
//    compiler: read the error, then fix it WITHOUT deleting RefundedOrder or
//    changing its status.
// ---------------------------------------------------------------------------

type OrderStatus = 'pending' | 'paid' | 'shipped';

interface Order {
  id: string;
  totalCents: number;
  status: OrderStatus;
}

interface PaidOrder extends Order {
  // TODO
}

interface ShippedOrder extends Order {
  // TODO
}

interface RefundedOrder extends Order {
  status: 'refunded';
  refundedAt: string;
}

function shipOrder(order: PaidOrder, trackingNumber: string): ShippedOrder {
  throw new Error('TODO: implement shipOrder');
}

const paid: PaidOrder = { id: 'A-1042', totalCents: 6998, status: 'paid', paidAt: '2026-12-17' };
const shipped = shipOrder(paid, 'TRK-778');
const refund: RefundedOrder = { id: 'A-0999', totalCents: 1999, status: 'refunded', refundedAt: '2026-12-16' };

type _e3 = [Expect<Equal<typeof shipped.status, 'shipped'>>, Expect<Equal<typeof paid.status, 'paid'>>];

check('shipped order', shipped, { id: 'A-1042', totalCents: 6998, status: 'shipped', trackingNumber: 'TRK-778' });
check('a refund is an order', refund.status, 'refunded');

// ---------------------------------------------------------------------------
// Exercise 4: merge or duplicate?
// Two teams each declared their own feature flags under the same name.
// a) Read the error. Change the declarations so the two MERGE into one type.
// b) Then complete `flags` so it satisfies the merged type.
// ---------------------------------------------------------------------------

type FeatureFlags = {
  darkMode: boolean;
  newCheckout: boolean;
};

type FeatureFlags = {
  betaSearch: boolean;
  giftCards: boolean;
};

const flags: FeatureFlags = { darkMode: true, newCheckout: false };

check('all four flags', Object.keys(flags).length, 4);

// ---------------------------------------------------------------------------
// Exercise 5 (stretch): pick the right tool
// Design these types for a notification service. Decide for each one whether
// it should be a `type` or an `interface` (and rewrite the declaration if needed):
//   - Channel: one of 'email', 'sms' or 'push'
//   - BaseDelivery: to (string), channel (a Channel) and sentAt (string)
//   - EmailDelivery: a BaseDelivery whose channel is 'email', plus subject (string)
//   - SmsDelivery: a BaseDelivery whose channel is 'sms', plus segments (number)
//   - Delivery: an email delivery or an SMS delivery
//   - LogEntry: a labeled tuple [sentAt, channel]
// Then implement recipients (every `to`, in order) and toLogEntries.
// ---------------------------------------------------------------------------

type Channel = TODO;
type BaseDelivery = TODO;
type EmailDelivery = TODO;
type SmsDelivery = TODO;
type Delivery = TODO;
type LogEntry = TODO;

const deliveries: readonly Delivery[] = [
  { channel: 'email', to: 'ada@example.com', sentAt: '2026-12-17T08:00', subject: 'Your order shipped' },
  { channel: 'sms', to: '+212600000000', sentAt: '2026-12-17T08:01', segments: 1 },
];

function recipients(list: readonly Delivery[]): string[] {
  return []; // TODO
}

function toLogEntries(list: readonly Delivery[]): LogEntry[] {
  return []; // TODO
}

type _e5 = [
  Expect<Equal<Channel, 'email' | 'sms' | 'push'>>,
  Expect<Equal<LogEntry, [string, Channel]>>,
];

check('recipients', recipients(deliveries), ['ada@example.com', '+212600000000']);
check('log entries', toLogEntries(deliveries), [
  ['2026-12-17T08:00', 'email'],
  ['2026-12-17T08:01', 'sms'],
]);
