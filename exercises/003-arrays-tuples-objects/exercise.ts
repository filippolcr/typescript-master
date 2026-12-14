/**
 * Lesson 3 · Arrays, tuples and object types
 *
 * Open this file in your editor. Red squiggles are your to-do list.
 * Run it once it type-checks:
 *
 *   node exercises/003-arrays-tuples-objects/exercise.ts
 *
 * Note: the exercises use `noUncheckedIndexedAccess`, so reading `array[i]`
 * gives `T | undefined` (see the note in the lesson).
 */
import { check, type Equal, type Expect } from '../_lib/assert.ts';

/** Placeholder: replace every TODO with the type you predict. */
type TODO = 'replace me';

// ---------------------------------------------------------------------------
// Exercise 1: read the compiler's mind
// Predict each type WITHOUT hovering, replace each TODO, then hover to check.
// ---------------------------------------------------------------------------

const tags = ['sale', 'new'];
const row = ['KB-104', 3];
const position: [x: number, y: number] = [10, 20];
const range: [number, number?] = [5];
const frozenTags = Object.freeze(['sale', 'new']);
const product: { name: string; color?: string } = { name: 'Keyboard' };
const color = product.color;
const positionLength = position.length;
const rangeLength = range.length;

type _e1 = [
  Expect<Equal<typeof tags, TODO>>,
  Expect<Equal<typeof row, TODO>>, // is it a tuple?
  Expect<Equal<typeof positionLength, TODO>>,
  Expect<Equal<typeof rangeLength, TODO>>,
  Expect<Equal<typeof frozenTags, TODO>>,
  Expect<Equal<typeof color, TODO>>,
];

// ---------------------------------------------------------------------------
// Exercise 2: type the cart
// a) Replace the TODO in CartItem with an object type: sku, name,
//    unitPriceCents, quantity, and an OPTIONAL giftWrap flag.
// b) Annotate `cart` as an array of CartItem.
// c) Implement cartTotalCents: price x quantity per line, plus 250 cents for
//    each gift-wrapped line. It only reads the cart: say so in its type.
// ---------------------------------------------------------------------------

type CartItem = TODO;

const cart = [
  { sku: 'KB-104', name: 'Keyboard', unitPriceCents: 4999, quantity: 1 },
  { sku: 'MS-201', name: 'Mouse', unitPriceCents: 1999, quantity: 2, giftWrap: true },
];

function cartTotalCents(items: CartItem[]): number {
  return 0;
}

check('cart total', cartTotalCents(cart), 4999 + 1999 * 2 + 250);
check('empty cart', cartTotalCents([]), 0);

// ---------------------------------------------------------------------------
// Exercise 3: tuples
// a) minMax returns [min, max]. Give it a labeled tuple return type, and a
//    parameter type that REJECTS empty arrays at compile time (then the last
//    commented check below should be an error: uncomment it to see, then
//    comment it again).
// b) parseCoordinates returns a labeled tuple [lat, lng].
// c) Define SalesRow: a product name followed by any number of monthly sales,
//    and implement rowTotal.
// ---------------------------------------------------------------------------

function minMax(values: number[]) {
  return [0, 0];
}

const [cheapest, mostExpensive] = minMax([4999, 1999, 12900]);
check('cheapest', cheapest, 1999);
check('most expensive', mostExpensive, 12900);
check('single value', minMax([42]), [42, 42]);
// minMax([]);

function parseCoordinates(text: string) {
  return text.split(',').map(Number);
}

check('coordinates', parseCoordinates('33.5731,-7.5898'), [33.5731, -7.5898]);

type SalesRow = TODO;

function rowTotal(row: SalesRow): number {
  return 0;
}

const keyboardSales: SalesRow = ['Keyboard', 12, 30, 7];
check('row total', rowTotal(keyboardSales), 49);
check('row without sales', rowTotal(['Webcam']), 0);

// ---------------------------------------------------------------------------
// Exercise 4: stop the accidental mutation
// The first check passes, but the second fails: topSellers scrambles the
// caller's data. Make the parameter readonly (the compiler will then point at
// the bug), and fix it.
// ---------------------------------------------------------------------------

type Sale = { sku: string; units: number };

function topSellers(sales: Sale[], count: number): string[] {
  return sales
    .sort((a, b) => b.units - a.units)
    .slice(0, count)
    .map((sale) => sale.sku);
}

const weeklySales: Sale[] = [
  { sku: 'KB-104', units: 12 },
  { sku: 'MS-201', units: 40 },
  { sku: 'HS-310', units: 25 },
];

check('top two', topSellers(weeklySales, 2), ['MS-201', 'HS-310']);
check('original order kept', weeklySales.map((sale) => sale.sku), ['KB-104', 'MS-201', 'HS-310']);

// ---------------------------------------------------------------------------
// Exercise 5 (stretch): optional or maybe-undefined?
// Write the Product type from these rules, then implement both functions.
// - sku: string that can never be reassigned
// - name: string; priceCents: number
// - discountPercent: a number, but products that are not on sale simply leave
//   the key out
// - description: every product MUST state it; a string, or null when we
//   deliberately have none
// - tags: strings, and nobody may push to or reassign the list
// ---------------------------------------------------------------------------

type Product = TODO;

function finalPriceCents(product: Product): number {
  // Apply the discount (rounded to whole cents) if there is one.
  return 0;
}

function productLabel(product: Product): string {
  // "<name>: <description or 'No description'>" plus " [<first tag>]" if any.
  return '';
}

const headset: Product = {
  sku: 'HS-310',
  name: 'Headset',
  priceCents: 8900,
  discountPercent: 20,
  description: 'Wireless, 30h battery',
  tags: ['audio', 'wireless'],
};

const webcam: Product = {
  sku: 'WC-050',
  name: 'Webcam',
  priceCents: 5900,
  description: null,
  tags: [],
};

check('discounted price', finalPriceCents(headset), 7120);
check('full price', finalPriceCents(webcam), 5900);
check('label with tag', productLabel(headset), 'Headset: Wireless, 30h battery [audio]');
check('label without description', productLabel(webcam), 'Webcam: No description');

// These lines must become errors once Product is right. Uncomment to verify:
// headset.sku = 'HS-311';
// headset.tags.push('sale');
// const noDescription: Product = { sku: 'X', name: 'X', priceCents: 1, tags: [] };
