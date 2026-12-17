/**
 * Lesson 6 · Solution
 *
 * Run:  node exercises/006-type-aliases-vs-interfaces/solution.ts
 */
import { check, type Equal, type Expect } from '../_lib/assert.ts';

// ---------------------------------------------------------------------------
// Exercise 1: same shape, two spellings
// ---------------------------------------------------------------------------

// Object shapes: interfaces work (a type alias would too).
interface Address {
  line1: string;
  city: string;
  countryCode: string;
}

interface Customer {
  readonly id: string;
  name: string;
  address: Address;
}

// Not object shapes, so they MUST be type aliases:
type ContactMethod = 'email' | 'sms'; // a union of literals
type Phone = [countryCode: string, number: string]; // a tuple
type Greeter = (customer: Customer) => string; // a function type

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
// ---------------------------------------------------------------------------

interface CatalogItem {
  readonly sku: string;
  name: string;
  priceCents: number;
}

interface PhysicalProduct extends CatalogItem {
  weightGrams: number;
}

interface DigitalProduct extends CatalogItem {
  downloadUrl: string;
}

// "One of the two" is a union, so it is a type alias.
type Product = PhysicalProduct | DigitalProduct;

const keyboard: PhysicalProduct = { sku: 'KB-104', name: 'Keyboard', priceCents: 4999, weightGrams: 820 };
const mouse: PhysicalProduct = { sku: 'MS-201', name: 'Mouse', priceCents: 1999, weightGrams: 95 };
const ebook: DigitalProduct = {
  sku: 'EB-001',
  name: 'TS Field Guide',
  priceCents: 999,
  downloadUrl: 'https://example.com/ts.pdf',
};
const products: Product[] = [keyboard, mouse, ebook];

// Only reads priceCents, which every CatalogItem has: ask for the least you need.
function cheapest(items: readonly CatalogItem[]): CatalogItem | undefined {
  let best: CatalogItem | undefined;
  for (const item of items) {
    if (best === undefined || item.priceCents < best.priceCents) {
      best = item;
    }
  }
  return best;
}

// Only physical products have a weight.
function totalWeight(items: readonly PhysicalProduct[]): number {
  let total = 0;
  for (const item of items) {
    total += item.weightGrams;
  }
  return total;
}

check('cheapest', cheapest(products), ebook);
check('cheapest of nothing', cheapest([]), undefined);
check('total weight', totalWeight([keyboard, mouse]), 915);

// ---------------------------------------------------------------------------
// Exercise 3: states of an order
// ---------------------------------------------------------------------------

// c) 'refunded' added here, so RefundedOrder narrows a value the base allows.
type OrderStatus = 'pending' | 'paid' | 'shipped' | 'refunded';

interface Order {
  id: string;
  totalCents: number;
  status: OrderStatus;
}

interface PaidOrder extends Order {
  status: 'paid';
  paidAt: string;
}

interface ShippedOrder extends Order {
  status: 'shipped';
  trackingNumber: string;
}

interface RefundedOrder extends Order {
  status: 'refunded';
  refundedAt: string;
}

function shipOrder(order: PaidOrder, trackingNumber: string): ShippedOrder {
  return { id: order.id, totalCents: order.totalCents, status: 'shipped', trackingNumber };
}

const paid: PaidOrder = { id: 'A-1042', totalCents: 6998, status: 'paid', paidAt: '2026-12-17' };
const shipped = shipOrder(paid, 'TRK-778');
const refund: RefundedOrder = { id: 'A-0999', totalCents: 1999, status: 'refunded', refundedAt: '2026-12-16' };

type _e3 = [Expect<Equal<typeof shipped.status, 'shipped'>>, Expect<Equal<typeof paid.status, 'paid'>>];

check('shipped order', shipped, { id: 'A-1042', totalCents: 6998, status: 'shipped', trackingNumber: 'TRK-778' });
check('a refund is an order', refund.status, 'refunded');

// ---------------------------------------------------------------------------
// Exercise 4: merge or duplicate?
// ---------------------------------------------------------------------------

// Two interface declarations with the same name merge into one.
interface FeatureFlags {
  darkMode: boolean;
  newCheckout: boolean;
}

interface FeatureFlags {
  betaSearch: boolean;
  giftCards: boolean;
}

const flags: FeatureFlags = { darkMode: true, newCheckout: false, betaSearch: true, giftCards: false };

check('all four flags', Object.keys(flags).length, 4);

// ---------------------------------------------------------------------------
// Exercise 5 (stretch): pick the right tool
// ---------------------------------------------------------------------------

type Channel = 'email' | 'sms' | 'push'; // union: type

interface BaseDelivery {
  to: string;
  channel: Channel;
  sentAt: string;
}

interface EmailDelivery extends BaseDelivery {
  channel: 'email';
  subject: string;
}

interface SmsDelivery extends BaseDelivery {
  channel: 'sms';
  segments: number;
}

type Delivery = EmailDelivery | SmsDelivery; // union of shapes: type
type LogEntry = [sentAt: string, channel: Channel]; // tuple: type

const deliveries: readonly Delivery[] = [
  { channel: 'email', to: 'ada@example.com', sentAt: '2026-12-17T08:00', subject: 'Your order shipped' },
  { channel: 'sms', to: '+212600000000', sentAt: '2026-12-17T08:01', segments: 1 },
];

function recipients(list: readonly Delivery[]): string[] {
  return list.map((delivery) => delivery.to); // `to` is on every member
}

function toLogEntries(list: readonly Delivery[]): LogEntry[] {
  return list.map((delivery): LogEntry => [delivery.sentAt, delivery.channel]);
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
