/**
 * Lesson 1 · Why TypeScript, and your first compile
 *
 * This cart module was written in "JavaScript style": no parameter types.
 * With `strict` on, every parameter below is an implicit `any` error.
 *
 * TODO 1: Add type annotations to every function parameter (use the types below).
 * TODO 2: Once typed, the compiler reveals three bugs. Fix them.
 * TODO 3 (stretch): Make applyDiscount throw if percent is outside 0..100.
 *
 * Run when it type-checks:  node exercises/001-why-typescript/exercise.ts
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

function subtotal(items) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function applyDiscount(total, discount) {
  return total - (total * discount.percent) / 100;
}

function giftLabel(item) {
  return `${item.name}: ${item.giftNote.trim()}`;
}

function itemCount(items) {
  return items.reduce((n, item) => n + item.quantitty, 0);
}

// TODO: annotate these too, so the compiler can check them against CartItem.
const keyboard = { name: 'Keyboard', price: 50, quantity: 1, giftNote: ' Happy birthday! ' };
const mouse = { name: 'Mouse', price: '20', quantity: 2 };
const cart = [keyboard, mouse];

check('subtotal', subtotal(cart), 90);
check('discounted', applyDiscount(subtotal(cart), { code: 'WELCOME10', percent: 10 }), 81);
check('item count', itemCount(cart), 3);
check('gift label (with note)', giftLabel(keyboard), 'Keyboard: Happy birthday!');
check('gift label (no note)', giftLabel(mouse), 'Mouse: (no note)');
