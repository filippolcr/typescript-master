/**
 * Lesson 1 · Solution
 *
 * Run:  node exercises/001-why-typescript/solution.ts
 */
import { check } from '../_lib/assert.ts';

type CartItem = {
  name: string;
  price: number;
  quantity: number;
  /** Optional gift message. */
  giftNote?: string;
};

type Discount = {
  code: string;
  percent: number;
};

function subtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function applyDiscount(total: number, discount: Discount): number {
  // Stretch: `number` says nothing about the *range* of a value, and types are
  // erased at runtime, so a range rule has to be a real runtime check.
  if (discount.percent < 0 || discount.percent > 100) {
    throw new RangeError(`Invalid discount percent: ${discount.percent}`);
  }
  return total - (total * discount.percent) / 100;
}

// Bug 1: giftNote is optional, so it may be undefined.
function giftLabel(item: CartItem): string {
  return `${item.name}: ${item.giftNote?.trim() ?? '(no note)'}`;
}

// Bug 3: typo `quantitty` only becomes an error once `item` has a type.
function itemCount(items: CartItem[]): number {
  return items.reduce((n, item) => n + item.quantity, 0);
}

// Bug 2: price was the string '20'. Annotating the items as CartItem makes
// the compiler reject it. In plain JS, '20' * 2 happens to coerce to 40, but
// any `+` on that price (e.g. price + shipping) would silently concatenate strings.
const keyboard: CartItem = { name: 'Keyboard', price: 50, quantity: 1, giftNote: ' Happy birthday! ' };
const mouse: CartItem = { name: 'Mouse', price: 20, quantity: 2 };
const cart: CartItem[] = [keyboard, mouse];

check('subtotal', subtotal(cart), 90);
check('discounted', applyDiscount(subtotal(cart), { code: 'WELCOME10', percent: 10 }), 81);
check('item count', itemCount(cart), 3);
check('gift label (with note)', giftLabel(keyboard), 'Keyboard: Happy birthday!');
check('gift label (no note)', giftLabel(mouse), 'Mouse: (no note)');
