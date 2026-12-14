/**
 * Lesson 3 · Solution
 *
 * Run:  node exercises/003-arrays-tuples-objects/solution.ts
 */
import { check, type Equal, type Expect } from '../_lib/assert.ts';

// ---------------------------------------------------------------------------
// Exercise 1: read the compiler's mind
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
  // An array literal is inferred as an array, and each string literal widens.
  Expect<Equal<typeof tags, string[]>>,
  // Array literals are NEVER inferred as tuples: you get one element type for all.
  Expect<Equal<typeof row, (string | number)[]>>,
  // A tuple's length is a literal type.
  Expect<Equal<typeof positionLength, 2>>,
  // An optional element makes the length one of two values.
  Expect<Equal<typeof rangeLength, 1 | 2>>,
  // Object.freeze returns a readonly array type.
  Expect<Equal<typeof frozenTags, readonly string[]>>,
  // Reading an optional property gives you `| undefined`.
  Expect<Equal<typeof color, string | undefined>>,
];

// ---------------------------------------------------------------------------
// Exercise 2: type the cart
// ---------------------------------------------------------------------------

type CartItem = {
  sku: string;
  name: string;
  unitPriceCents: number;
  quantity: number;
  giftWrap?: boolean;
};

const cart: CartItem[] = [
  { sku: 'KB-104', name: 'Keyboard', unitPriceCents: 4999, quantity: 1 },
  { sku: 'MS-201', name: 'Mouse', unitPriceCents: 1999, quantity: 2, giftWrap: true },
];

// `readonly` because this function only reads the cart. Callers can still pass
// a mutable CartItem[] (mutable -> readonly is always allowed).
function cartTotalCents(items: readonly CartItem[]): number {
  let total = 0;
  for (const item of items) {
    total += item.unitPriceCents * item.quantity;
    if (item.giftWrap === true) {
      total += 250;
    }
  }
  return total;
}

check('cart total', cartTotalCents(cart), 4999 + 1999 * 2 + 250);
check('empty cart', cartTotalCents([]), 0);

// ---------------------------------------------------------------------------
// Exercise 3: tuples
// ---------------------------------------------------------------------------

// The parameter type `readonly [number, ...number[]]` means "at least one number",
// so `values[0]` is a `number`, not `number | undefined`, and empty arrays are
// rejected at compile time.
function minMax(values: readonly [number, ...number[]]): [min: number, max: number] {
  let min = values[0];
  let max = values[0];
  for (const value of values) {
    if (value < min) min = value;
    if (value > max) max = value;
  }
  return [min, max];
}

const [cheapest, mostExpensive] = minMax([4999, 1999, 12900]);
check('cheapest', cheapest, 1999);
check('most expensive', mostExpensive, 12900);
check('single value', minMax([42]), [42, 42]);

// Labeled tuple: the labels show up in your editor and document the order.
function parseCoordinates(text: string): [lat: number, lng: number] {
  const [lat, lng] = text.split(',');
  return [Number(lat), Number(lng)];
}

check('coordinates', parseCoordinates('33.5731,-7.5898'), [33.5731, -7.5898]);

// A row is a label followed by any number of monthly amounts.
type SalesRow = [product: string, ...monthlySales: number[]];

function rowTotal(row: SalesRow): number {
  const [, ...amounts] = row;
  let total = 0;
  for (const amount of amounts) {
    total += amount;
  }
  return total;
}

const keyboardSales: SalesRow = ['Keyboard', 12, 30, 7];
check('row total', rowTotal(keyboardSales), 49);
check('row without sales', rowTotal(['Webcam']), 0);

// ---------------------------------------------------------------------------
// Exercise 4: stop the accidental mutation
// ---------------------------------------------------------------------------

type Sale = { sku: string; units: number };

// Making the parameter readonly is what revealed the bug: `.sort()` does not
// exist on a readonly array. `toSorted()` returns a sorted COPY.
function topSellers(sales: readonly Sale[], count: number): string[] {
  return sales
    .toSorted((a, b) => b.units - a.units)
    .slice(0, count)
    .map((sale) => sale.sku);
}

const weeklySales: readonly Sale[] = [
  { sku: 'KB-104', units: 12 },
  { sku: 'MS-201', units: 40 },
  { sku: 'HS-310', units: 25 },
];

check('top two', topSellers(weeklySales, 2), ['MS-201', 'HS-310']);
check('original order kept', weeklySales.map((sale) => sale.sku), ['KB-104', 'MS-201', 'HS-310']);

// ---------------------------------------------------------------------------
// Exercise 5 (stretch): optional or maybe undefined?
// ---------------------------------------------------------------------------

type Product = {
  readonly sku: string;
  name: string;
  priceCents: number;
  /** Missing = not on sale. */
  discountPercent?: number;
  /** Always present: null = we deliberately have no description. */
  description: string | null;
  readonly tags: readonly string[];
};

function finalPriceCents(product: Product): number {
  if (product.discountPercent === undefined) {
    return product.priceCents;
  }
  return Math.round(product.priceCents * (1 - product.discountPercent / 100));
}

function productLabel(product: Product): string {
  const description = product.description === null ? 'No description' : product.description;
  const firstTag = product.tags[0];
  const tagText = firstTag === undefined ? '' : ` [${firstTag}]`;
  return `${product.name}: ${description}${tagText}`;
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

// `discountPercent?: number` lets you leave the key out; `description: string | null`
// forces every product to say something, even if that something is null.
const headsetDiscount = headset.discountPercent;
const webcamTags = webcam.tags;

type _e5 = [
  Expect<Equal<typeof headsetDiscount, number | undefined>>,
  Expect<Equal<typeof webcamTags, readonly string[]>>,
];
