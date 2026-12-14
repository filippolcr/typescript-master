---
title: Arrays, tuples and object types
number: 3
module: foundations
description: Type lists with T[] and Array<T>, fixed-position data with (labeled) tuples, protect data with readonly arrays, and describe records with object type literals and optional properties.
publishedAt: 2026-12-14
duration: 60
tags: [arrays, tuples, readonly, object-types, optional-properties]
tsVersion: '7.0'
---

## Why this matters

Lesson 2 was about single values: one string, one number, one `bigint`. Real programs almost never pass single values around. They pass **collections** (a cart full of items, a list of orders) and **records** (a product with a name, a price and maybe a discount). Most of the type annotations you will ever write describe one of these two shapes.

Getting them precise pays off immediately:

- A cart typed as "a list of items, each with a `sku` and a `quantity`" means a typo like `item.quantiy` is caught as you type, in every file that touches the cart.
- A function typed as "returns exactly two numbers, a min and a max" stops callers from reading a third value that does not exist.
- A list typed as **read-only** stops a helper function from quietly sorting your caller's data in place, one of the most common "who changed my array?" bugs in JavaScript.
- An **optional** property forces every reader to handle the "not there" case, instead of crashing on `undefined` in production.

By the end of this lesson you will be able to:

- type arrays with both `T[]` and `Array<T>`, and know when the difference matters,
- use tuples (including optional and rest elements) for fixed-position data, and label them so they document themselves,
- make arrays and tuples `readonly`, and explain why that is a property of the *type*, not of the value,
- describe objects with object type literals, and read the errors for missing and unknown properties,
- choose between an optional property (`email?: string`) and a required one that can be empty (`email: string | undefined` or `string | null`).

## The concept

### Array types: `T[]`

An array type is written as the element type followed by `[]`:

```ts
const prices: number[] = [9.99, 19.5, 4.25];
const skus: string[] = ['KB-104', 'MS-201'];

prices.push(12);      // fine
prices.push('12');
//          ~~~~ Argument of type 'string' is not assignable to parameter of type 'number'.
```

Every array method knows the element type. `prices.map(p => ...)` gives `p` the type `number` (the *contextual typing* from lesson 2), `skus.join(', ')` returns a `string`, and `prices.find(...)` returns `number | undefined` because it may find nothing.

As always, you rarely need to annotate an initialized array. TypeScript infers `number[]` from `[9.99, 19.5]`. Like `let` variables and object properties, **array elements widen**, because arrays are mutable:

```ts
const tags = ['sale', 'new'];       // string[], not ('sale' | 'new')[]
const mixed = ['KB-104', 3];        // (string | number)[]
```

### `Array<T>`: the same type, spelled differently

`Array<number>` means exactly the same as `number[]`. The angle brackets are *generic* syntax: `Array` is a type that takes another type as a parameter. Generics get a whole module later (lesson 17 onwards); for now, read `Array<T>` as "array of T".

```ts
const a: number[] = [1, 2];
const b: Array<number> = a; // identical types, freely interchangeable
```

So which should you write? Pick one style and stay consistent. Most codebases use `T[]` because it is shorter. The one place the bracket style needs care is with **unions** (lesson 5), because `[]` binds tighter than `|`:

```ts
const ok: (string | number)[] = ['KB-104', 3]; // array of strings-or-numbers
const wrong: string | number[] = ['KB-104', 3];
//    ~~~~~ Type '(string | number)[]' is not assignable to type 'string | number[]'.
//            Type '(string | number)[]' is not assignable to type 'number[]'.
//              Type 'string | number' is not assignable to type 'number'.
//                Type 'string' is not assignable to type 'number'.
```

`string | number[]` means "a string, **or** an array of numbers". You need the parentheses, or `Array<string | number>`, which cannot be misread. Some teams use `Array<...>` only for complex element types for exactly this reason.

### Arrays of objects

Element types can be anything, including object types (covered in detail below):

```ts
const cart: { sku: string; quantity: number }[] = [
  { sku: 'KB-104', quantity: 1 },
  { sku: 'MS-201', quantity: 2 },
];

cart.push({ sku: 'HS-310' });
//        ~~~~~~~~~~~~~~~~~ Property 'quantity' is missing in type '{ sku: string; }' but required in type '{ sku: string; quantity: number; }'.
```

Writing the object type inline gets noisy quickly; you will see below how a `type` alias tidies it up.

### Empty arrays need an annotation

An empty array literal gives TypeScript nothing to infer from. With a `let` (or `const`) that you then `push` into, TypeScript *evolves* the type as you go, like the uninitialized `let` from lesson 2:

```ts
let shipped = [];        // any[] for now
shipped.push('KB-104');
const s1 = shipped;      // string[]
```

But if it cannot see how the array is filled before you use it, you get an implicit `any`:

```ts
const queue = [];
//    ~~~~~ Variable 'queue' implicitly has type 'any[]' in some locations where its type cannot be determined.
function next() {
  return queue;
  //     ~~~~~ Variable 'queue' implicitly has an 'any[]' type.
}
```

The fix is the rule from lesson 2: when there is no value to infer from, **annotate**. `const queue: string[] = [];`

### Reading by index

Indexing an array gives you the element type:

```ts
const prices = [9.99, 19.5];
const third = prices[2]; // number... but at runtime it is undefined!
```

By default TypeScript trusts you that the index exists, because it cannot know the array's length. That is a real hole, and there is a compiler option that closes it.

:::note[Preview: noUncheckedIndexedAccess]
The exercises in this course use `"noUncheckedIndexedAccess": true` (lesson 10 explains it in full). With it, `prices[2]` has type `number | undefined`, and the compiler makes you check it before use, exactly like the `null` checks from lesson 2:

```ts
const first = prices[0];   // number | undefined
first.toFixed(2);
// ~~~ 'first' is possibly 'undefined'.

if (first !== undefined) {
  first.toFixed(2); // fine
}
```

Looping with `for (const price of prices)` still gives you a plain `number`, because a loop only visits elements that exist. Tuples (next section) also stay precise, because their length is known.
:::

### Tuples: fixed length, fixed positions

Sometimes a list is not "any number of the same thing" but "exactly these things, in this order". A coordinate is two numbers; a CSV row might be a name and a quantity. That is a **tuple**:

```ts
const stock: [string, number] = ['KB-104', 12];

const sku = stock[0];   // string
const count = stock[1]; // number
```

Each position has its own type, and the length is part of the type. The compiler checks both:

```ts
const missing: [string, number] = ['KB-104'];
//    ~~~~~~~ Type '[string]' is not assignable to type '[string, number]'.
//              Source has 1 element(s) but target requires 2.

const extra: [string, number] = ['KB-104', 12, 3];
//    ~~~~~ Type '[string, number, number]' is not assignable to type '[string, number]'.
//            Source has 3 element(s) but target allows only 2.

stock[2];
//    ~ Tuple type '[string, number]' of length '2' has no element at index '2'.
```

Even `stock.length` has a precise type: the literal `2`.

At runtime a tuple is just an ordinary array. The "tuple-ness" exists only in the type, and is erased like every other type (lesson 1).

### Tuples are never inferred

This is the most important rule about tuples. **An array literal is always inferred as an array, never as a tuple**, because TypeScript cannot know whether you plan to push more elements:

```ts
const entry = ['KB-104', 12]; // (string | number)[], not [string, number]
```

This bites hardest with functions that return two values:

```ts
function splitSku(sku: string) {
  const [prefix, id] = sku.split('-');
  return [prefix, Number(id)]; // inferred as (string | number)[]
}

const [prefix, id] = splitSku('KB-104');
id.toFixed(0);
// ~~~~~~~ Property 'toFixed' does not exist on type 'string | number'.
```

Both destructured variables are `string | number`, because the array type has forgotten which position holds what. The fix is to annotate the **return type** as a tuple. Then the `return` is checked against it, and callers get precise types:

```ts
function splitSku(sku: string): [string, number] {
  const [prefix, id] = sku.split('-');
  return [String(prefix), Number(id)];
}

const [prefix, id] = splitSku('KB-104');
id.toFixed(0); // fine: id is a number
```

(Lessons 5 and 13 add `as const`, another way to get a tuple from a literal.)

### Labeled tuples

`[string, number]` says nothing about what the string and the number *mean*. You can give each position a label:

```ts
function parseCoordinates(text: string): [lat: number, lng: number] {
  const [lat, lng] = text.split(',');
  return [Number(lat), Number(lng)];
}
```

Labels are **documentation only**: `[lat: number, lng: number]` is exactly the same type as `[number, number]`, and destructuring can use any names you like. But your editor shows the labels in hovers and signature help, which makes the difference between `[lat, lng]` and `[lng, lat]` (a classic map bug) visible where it matters.

You can mix labeled and unlabeled elements, but labeling all of them is clearer.

### Optional and rest elements

A tuple element can be optional, marked with `?`. Optional elements must come after required ones, and the element's type includes `undefined`:

```ts
type PriceRange = [min: number, max?: number]; // "from 10" or "10 to 50"

const from10: PriceRange = [10];
const tenToFifty: PriceRange = [10, 50];

const max = tenToFifty[1];     // number | undefined
const length = from10.length;  // 1 | 2
```

A **rest element** `...T[]` means "any number of `T` here". It turns a tuple into "these fixed things, then a list":

```ts
type SalesRow = [product: string, ...monthlySales: number[]];

const keyboard: SalesRow = ['Keyboard', 12, 30, 7];
const webcam: SalesRow = ['Webcam'];          // zero sales entries is fine
const broken: SalesRow = [12, 30];
//                        ~~ Type 'number' is not assignable to type 'string'.
```

A neat use: `[number, ...number[]]` means "**at least one** number". A function that needs a non-empty list can say so in its parameter type, and the first element is then guaranteed to exist:

```ts
function highest(values: [number, ...number[]]): number {
  let max = values[0]; // number, even with noUncheckedIndexedAccess
  for (const value of values) {
    if (value > max) max = value;
  }
  return max;
}

highest([3, 9, 4]); // 9
highest([]);
//      ~~ Argument of type '[]' is not assignable to parameter of type '[number, ...number[]]'.
```

### Readonly arrays

By default, arrays are mutable: anyone holding a reference can `push`, `pop`, `sort` or overwrite elements. When a value should not change, say so in the type with the `readonly` modifier:

```ts
const categories: readonly string[] = ['audio', 'input', 'video'];

categories.push('storage');
//         ~~~~ Property 'push' does not exist on type 'readonly string[]'.
categories[0] = 'sound';
// ~~~~~~~~~~~~ Index signature in type 'readonly string[]' only permits reading.
categories.sort();
//         ~~~~ Property 'sort' does not exist on type 'readonly string[]'.
```

A `readonly string[]` simply does not have the mutating methods (`push`, `pop`, `shift`, `unshift`, `splice`, `sort`, `reverse`, `fill`, `copyWithin`). All the non-mutating ones are still there: `map`, `filter`, `slice`, `find`, `includes`, `join`, and the ES2023 copying methods `toSorted`, `toReversed`, `toSpliced` and `with`, which return a **new** mutable array:

```ts
const alphabetical = categories.toSorted(); // string[], a new array
```

`ReadonlyArray<string>` is the generic spelling of `readonly string[]`, just like `Array<string>` and `string[]`.

Tuples can be readonly too, which is the only way to stop `push` on them (see Common pitfalls):

```ts
const origin: readonly [x: number, y: number] = [0, 0];
origin[0] = 5;
//     ~ Cannot assign to '0' because it is a read-only property.
```

### Readonly in function parameters: a promise to the caller

The most useful place for `readonly` is in **parameter types**. It is a promise: "this function only reads your array". Mutable arrays can be passed where a readonly one is expected, because giving away *fewer* permissions is always safe:

```ts
function averagePrice(prices: readonly number[]): number {
  let sum = 0;
  for (const price of prices) sum += price;
  return sum / prices.length;
}

const todaysPrices: number[] = [10, 20, 30];
averagePrice(todaysPrices); // fine: mutable -> readonly
```

The opposite direction is an error, because the receiver could mutate something you promised would never change:

```ts
const frozenCategories: readonly string[] = ['audio', 'input'];
const editable: string[] = frozenCategories;
//    ~~~~~~~~ The type 'readonly string[]' is 'readonly' and cannot be assigned to the mutable type 'string[]'.
```

Rule of thumb: **make array parameters `readonly` unless the function's job is to mutate them**. It costs nothing, documents intent, and (as the exercises show) catches real bugs.

### `readonly` is compile-time only, and shallow

Two things to keep in mind:

1. **It is erased.** Like every type, `readonly` disappears at runtime. Plain JavaScript (or an `any`) can still push into the array. If you need runtime protection, `Object.freeze` really freezes the array, and TypeScript gives the result a readonly type:

   ```ts
   const frozen = Object.freeze(['audio', 'input']); // readonly string[]
   ```

2. **It is shallow.** `readonly` protects the array itself, not the objects inside it:

   ```ts
   const lines: readonly { sku: string; quantity: number }[] = [{ sku: 'KB-104', quantity: 1 }];
   lines[0].quantity = 99; // allowed (without noUncheckedIndexedAccess): the object is not readonly
   ```

   To protect the objects too, mark their properties `readonly` (next section).

### Object type literals

An **object type literal** describes the shape of an object: its property names and the type of each:

```ts
const keyboard: { sku: string; name: string; priceCents: number } = {
  sku: 'KB-104',
  name: 'Keyboard',
  priceCents: 4999,
};
```

Members are separated by `;` or `,` (both are valid; `;` is the usual style, and a line break works too). You already know inference does this for you when you write an object literal, and that its properties are widened (lesson 2). You write the type yourself for parameters, for empty-then-filled data, and when you want a precise property type such as a literal.

The compiler checks the shape in both directions. Every required property must be present:

```ts
const mouse: { sku: string; name: string; priceCents: number } = {
//    ~~~~~ Property 'priceCents' is missing in type '{ sku: string; name: string; }' but required in type '{ sku: string; name: string; priceCents: number; }'.
  sku: 'MS-201',
  name: 'Mouse',
};
```

And an object literal may not contain properties the type does not know about, which catches typos:

```ts
const headset: { sku: string; name: string; priceCents: number } = {
  sku: 'HS-310',
  name: 'Headset',
  priceCents: 8900,
  colour: 'black',
//~~~~~~ Object literal may only specify known properties, and 'colour' does not exist in type '{ sku: string; name: string; priceCents: number; }'.
};
```

Reading a property that does not exist is an error too:

```ts
keyboard.price;
//       ~~~~~ Property 'price' does not exist on type '{ sku: string; name: string; priceCents: number; }'.
```

The "unknown property" check on object literals has subtle rules (it applies to *fresh* literals only); lesson 9 explains them in detail.

### Naming object types with `type`

Repeating `{ sku: string; name: string; priceCents: number }` everywhere is unreadable. You have already seen the fix in lessons 1 and 2: give it a name with a `type` alias.

```ts
type Product = {
  sku: string;
  name: string;
  priceCents: number;
};

const cart: Product[] = [];
function label(product: Product): string {
  return `${product.name} (${product.sku})`;
}
```

A type alias is just a name for a type; the object type literal on the right is the real content. (Lesson 6 compares `type` with `interface`, the other way to name object shapes.) Error messages now say `Product` instead of spelling out the whole shape.

Object types nest naturally, and combine with everything in this lesson:

```ts
type Order = {
  id: string;
  customer: { name: string; email: string };   // nested object type
  lines: { sku: string; quantity: number }[];  // array of objects
  deliveryWindow: [from: string, to: string];  // tuple
};
```

### `readonly` properties

The `readonly` modifier also works on object properties. The property can be set when the object is created, but never reassigned:

```ts
type Customer = {
  readonly id: string;
  name: string;
};

const ada: Customer = { id: 'C-1', name: 'Ada' };
ada.name = 'Ada Lovelace'; // fine
ada.id = 'C-2';
//  ~~ Cannot assign to 'id' because it is a read-only property.
```

Like `readonly` arrays, it is checked at compile time only, and it is shallow: `readonly tags: string[]` stops you from *reassigning* `tags`, but not from `push`ing into it. For a fully locked list, combine both: `readonly tags: readonly string[]`. (Lesson 10 goes deeper on immutable data.)

### Optional properties

A property marked with `?` may be **left out**:

```ts
type Customer = {
  name: string;
  email?: string;  // optional
};

const ada: Customer = { name: 'Ada', email: 'ada@example.com' };
const alan: Customer = { name: 'Alan' }; // fine: email is optional
```

When you read an optional property, its type includes `undefined`, because that is what JavaScript gives you for a missing key. The compiler makes you handle it, just like `null` in lesson 2:

```ts
function emailDomain(customer: Customer): string {
  return customer.email.split('@')[1];
  //     ~~~~~~~~~~~~~~ 'customer.email' is possibly 'undefined'.
}

function emailDomainSafe(customer: Customer): string {
  if (customer.email === undefined) {
    return 'unknown';
  }
  return customer.email.split('@')[1] ?? 'unknown'; // the ?? handles the indexed access
}
```

(`??` is JavaScript's *nullish coalescing* operator: "use the right side if the left side is `null` or `undefined`". It is needed here only because `split(...)[1]` is `string | undefined` under `noUncheckedIndexedAccess`.)

### Optional vs "required, but maybe empty"

`email?: string` and `email: string | undefined` look similar, but they are different contracts:

```ts
type WithOptional = { name: string; email?: string };
type WithUndefined = { name: string; email: string | undefined };

const a: WithOptional = { name: 'Ada' };   // fine: key can be omitted
const b: WithUndefined = { name: 'Ada' };
//    ~ Property 'email' is missing in type '{ name: string; }' but required in type 'WithUndefined'.
const c: WithUndefined = { name: 'Ada', email: undefined }; // fine: key present, value empty
```

- Use `?` when leaving the property out is normal: optional settings, filters, partial updates.
- Use a required `| undefined` or `| null` when every producer **must think about** the value, even if the answer is "none". Forgetting it then becomes a compile error. Following lesson 2's convention, `null` usually reads best here: `description: string | null` means "we checked, and there is no description".

:::tip[Preview: exactOptionalPropertyTypes]
By default, `email?: string` also accepts an explicit `email: undefined`. The exercises enable `exactOptionalPropertyTypes` (lesson 10), which forbids that: an optional property may be *missing*, but if present it must be a `string`. You will see errors like `Type 'undefined' is not assignable to type 'string'` mentioning that option if you try.
:::

### Choosing the right shape

| You have... | Use | Example |
| --- | --- | --- |
| Any number of the same kind of thing | array `T[]` | `Product[]` |
| A list you will only read | readonly array | `readonly Product[]` |
| A fixed number of values where position has meaning | (labeled) tuple | `[lat: number, lng: number]` |
| A fixed start, then a list | tuple with rest | `[name: string, ...scores: number[]]` |
| Named fields | object type | `{ sku: string; priceCents: number }` |

A good test for tuple vs object: if you would have to look up "what was the third element again?", use an object with named properties. Tuples shine for short, conventional pairs (coordinates, `[min, max]`, `[key, value]`) and for returning two values from a function.

## Tutorial: a typed packing slip

Let's model an order for the shop from lesson 2 and print a packing slip. Create `src/order.ts` in your `ts-playground` project, and hover over values as you go.

### Step 1: describe the records

Start with the shapes, not the code. An address has an optional second line; an order line has a price and a quantity:

```ts title="src/order.ts"
type Address = {
  name: string;
  line1: string;
  line2?: string;
  city: string;
  countryCode: string;
};

type OrderLine = {
  sku: string;
  title: string;
  unitPriceCents: number;
  quantity: number;
};
```

### Step 2: compose them into an order

The order ID never changes after creation, and nothing in our code should add or remove lines once the order exists. A coupon may or may not have been used:

```ts title="src/order.ts"
type Order = {
  readonly id: string;
  shipTo: Address;
  lines: readonly OrderLine[];
  couponCode?: string;
};
```

### Step 3: create an order, and let the compiler check it

```ts title="src/order.ts"
const order: Order = {
  id: 'A-1042',
  shipTo: { name: 'Ada Lovelace', line1: '12 Rue Atlas', city: 'Casablanca', countryCode: 'MA' },
  lines: [
    { sku: 'KB-104', title: 'Keyboard', unitPriceCents: 4999, quantity: 1 },
    { sku: 'MS-201', title: 'Mouse', unitPriceCents: 1999, quantity: 2 },
  ],
};
```

Try a few mistakes and read the errors: delete `city`, misspell `quantity` as `qty`, or add `order.lines.push(...)` after it (`Property 'push' does not exist on type 'readonly OrderLine[]'.`). Leaving out `line2` and `couponCode` is fine: they are optional.

### Step 4: return two values with a labeled tuple

The slip needs the subtotal and the number of items. Return both, with a labeled tuple so callers know which is which:

```ts title="src/order.ts"
function orderTotals(order: Order): [subtotalCents: number, itemCount: number] {
  let subtotalCents = 0;
  let itemCount = 0;
  for (const line of order.lines) {
    subtotalCents += line.unitPriceCents * line.quantity;
    itemCount += line.quantity;
  }
  return [subtotalCents, itemCount];
}
```

Remove the return type annotation and hover over a call: you get `number[]`, and the labels are gone. With it, hovering `orderTotals` shows `[subtotalCents: number, itemCount: number]`.

### Step 5: handle the optional pieces

```ts title="src/order.ts"
function addressLines(address: Address): string[] {
  const lines = [address.name, address.line1]; // string[]
  if (address.line2 !== undefined) {
    lines.push(address.line2); // string here, thanks to the check
  }
  lines.push(`${address.city}, ${address.countryCode}`);
  return lines;
}

function packingSlip(order: Order): string {
  const [subtotalCents, itemCount] = orderTotals(order);
  const header = `Order ${order.id} (${itemCount} items, ${(subtotalCents / 100).toFixed(2)} EUR)`;
  const coupon = order.couponCode === undefined ? [] : [`Coupon: ${order.couponCode}`];
  return [header, ...addressLines(order.shipTo), ...coupon].join('\n');
}

console.log(packingSlip(order));
```

Delete the `!== undefined` check and the compiler reports `Argument of type 'string | undefined' is not assignable to parameter of type 'string'.` on the `push`: the optional property is doing its job.

### Step 6: sort without mutating

The warehouse wants the most expensive line first. `order.lines.sort(...)` is not allowed (the lines are readonly, and sorting in place would change the order for everyone else). Use the copying version:

```ts title="src/order.ts"
const byPrice = order.lines.toSorted((a, b) => b.unitPriceCents - a.unitPriceCents);
console.log(byPrice.map((line) => line.title)); // [ 'Keyboard', 'Mouse' ]
```

### Step 7: run it

```bash
npx tsc --noEmit && node src/order.ts
```

```text
Order A-1042 (3 items, 89.97 EUR)
Ada Lovelace
12 Rue Atlas
Casablanca, MA
[ 'Keyboard', 'Mouse' ]
```

Every shape in this file says something true about the data: what is a list, what has a fixed position, what can be missing, and what must never change.

## Worked examples

### Example 1: the `[]` that became `never[]`

```ts
const lowStock = { threshold: 5, skus: [] };
// { threshold: number; skus: never[]; }

lowStock.skus.push('KB-104');
//                 ~~~~~~~~ Argument of type '"KB-104"' is not assignable to parameter of type 'never'.
```

Unlike a standalone `let`, an empty array **inside an object literal** cannot evolve: TypeScript infers `never[]`, an array that can hold nothing (lesson 8 explains `never`). The fix is the same as always when there is nothing to infer from: annotate.

```ts
const lowStock: { threshold: number; skus: string[] } = { threshold: 5, skus: [] };
lowStock.skus.push('KB-104'); // fine
```

### Example 2: a tuple that should have been an object

```ts
type Shipment = [string, string, number, boolean];

const s: Shipment = ['A-1042', 'MA', 2, true];
// What is s[3]? Express? Insured? Delivered?
```

The compiler is perfectly happy, but the type communicates nothing, and swapping two `string` positions (`['MA', 'A-1042', ...]`) is not an error. Labels would help a little; an object type helps a lot, because names travel with the data:

```ts
type Shipment = { orderId: string; countryCode: string; parcels: number; insured: boolean };
```

Keep tuples for short pairs where the order is conventional.

### Example 3: `readonly` catches a bug in a function you did not write

```ts
function cheapestFirst(prices: number[]): number[] {
  return prices.sort((a, b) => a - b);
}

const catalogue = [4999, 1999, 8900];
const sorted = cheapestFirst(catalogue);
console.log(catalogue); // [1999, 4999, 8900]: the caller's array changed!
```

`sort` sorts **in place** and returns the same array. Change the parameter to `readonly number[]` and the compiler immediately points at the problem: `Property 'sort' does not exist on type 'readonly number[]'.` Switch to `prices.toSorted(...)`, which returns a sorted copy, and the caller's data is safe.

### Example 4: optional element vs optional property

```ts
type RangeTuple = [min: number, max?: number];
type RangeObject = { min: number; max?: number };

const t: RangeTuple = [10];
const o: RangeObject = { min: 10 };

const tMax = t[1];  // number | undefined
const oMax = o.max; // number | undefined
```

Both say "the max may be missing", and both give `number | undefined` on read. The object version scales better: adding a third optional field to a tuple (`[min, max?, currency?]`) means you cannot set the currency without also setting the max, while an object lets each field be optional independently.

## Common pitfalls

- **Expecting a tuple from an array literal.** `return [total, count]` is inferred as `number[]`, and `['KB', 3]` as `(string | number)[]`. Annotate the return type (or variable) as a tuple.
- **Writing `string | number[]` for a mixed array.** `[]` binds tighter than `|`. Write `(string | number)[]` or `Array<string | number>`.
- **Pushing into tuples.** Mutable tuples still have `push`: `stock.push(5)` compiles on a `[string, number]`, and the tuple now has 3 elements at runtime while its type says 2. Use a `readonly` tuple when the shape must hold.
- **Thinking `readonly` freezes data.** It is a compile-time check and it is shallow. The objects inside a `readonly Product[]` are still mutable unless their properties are `readonly` too. Use `Object.freeze` when you need runtime protection.
- **Mutating parameters by accident.** `sort`, `reverse` and `splice` change the array they are called on. Type read-only inputs as `readonly T[]` and use `toSorted`, `toReversed` and `toSpliced`.
- **Using `?` for data that must always be decided.** If forgetting a field is a bug, make it required (`string | null`), so the compiler tells every producer about it.
- **Leaving empty arrays unannotated.** `[]` inside an object literal becomes `never[]`; a standalone `const queue = []` can become an implicit `any[]`. Annotate.

## Exercises

The exercises live in [`exercises/003-arrays-tuples-objects/`](https://github.com/filippolcr/typescript-master/tree/main/exercises/003-arrays-tuples-objects). Open `exercise.ts` in your editor and work top to bottom. When it type-checks, run it:

```bash
node exercises/003-arrays-tuples-objects/exercise.ts
```

Every `✓` line means a runtime check passed; a thrown `✗` tells you which one failed.

1. **Read the compiler's mind.** Predict the types of an array literal, a mixed "row", two tuple lengths, a frozen array and an optional property. Replace each `TODO`, then hover to check yourself.
2. **Type the cart.** Write the `CartItem` object type (with an optional `giftWrap`), annotate the cart, and implement `cartTotalCents` with a parameter type that promises not to mutate.
3. **Tuples.** Give `minMax` a labeled tuple return type and a parameter type that rejects empty arrays, make `parseCoordinates` return `[lat, lng]`, and define a `SalesRow` tuple with a rest element.
4. **Stop the accidental mutation.** `topSellers` scrambles the caller's array. Let `readonly` find the bug, then fix it.
5. **Stretch: optional or maybe-empty?** Turn a list of plain-English rules into a `Product` type (readonly, optional and nullable properties, a locked tag list), then implement two functions on it.

<details>
<summary>Hints</summary>

- Exercise 1: array literals are never tuples, and array elements widen like `let`. An optional tuple element gives two possible lengths.
- Exercise 2: `readonly CartItem[]` accepts a mutable `CartItem[]`. Check `giftWrap === true` so a missing flag counts as no wrap.
- Exercise 3: "at least one number" is `[number, ...number[]]`. Make it `readonly` too, since `minMax` only reads it. Destructuring with a leading comma (`const [, ...rest] = row`) skips the first element.
- Exercise 4: after adding `readonly`, the compiler flags `.sort`. Which ES2023 method returns a sorted copy?
- Exercise 5: `readonly sku`, `discountPercent?: number`, `description: string | null`, `readonly tags: readonly string[]`. With `noUncheckedIndexedAccess`, `tags[0]` is `string | undefined`.

</details>

<details>
<summary>Solution</summary>

See [`solution.ts`](https://github.com/filippolcr/typescript-master/blob/main/exercises/003-arrays-tuples-objects/solution.ts). The key points:

1. `string[]`, `(string | number)[]` (not a tuple!), `2`, `1 | 2`, `readonly string[]`, and `string | undefined`.
2. `type CartItem = { sku: string; name: string; unitPriceCents: number; quantity: number; giftWrap?: boolean }`, `const cart: CartItem[] = [...]`, and `cartTotalCents(items: readonly CartItem[])` looping with `for...of`.
3. `minMax(values: readonly [number, ...number[]]): [min: number, max: number]`, starting both `min` and `max` at `values[0]` (a `number`, because the tuple guarantees it). `parseCoordinates(text: string): [lat: number, lng: number]` destructures `split(',')`. `type SalesRow = [product: string, ...monthlySales: number[]]`, and `rowTotal` sums the rest elements.
4. With `sales: readonly Sale[]`, `.sort` no longer exists. `toSorted` returns a sorted copy, so the caller's order is kept.
5. `type Product = { readonly sku: string; name: string; priceCents: number; discountPercent?: number; description: string | null; readonly tags: readonly string[] }`. Check `discountPercent === undefined` before applying it, and check both `description === null` and `tags[0] === undefined` when building the label.

</details>

## Recap

- `T[]` and `Array<T>` are the same type; use parentheses (`(A | B)[]`) when the element type is a union. Annotate empty arrays.
- Tuples fix the length and the type of each position. They are **never inferred** from array literals, so annotate return types like `[min: number, max: number]`.
- Labels document tuple positions without changing the type; `?` makes an element optional and `...T[]` adds a rest of any length. `[T, ...T[]]` means "at least one".
- `readonly T[]` removes every mutating method. Mutable arrays can be passed where readonly ones are expected, not the reverse, so make read-only parameters `readonly`. It is compile-time only and shallow.
- Object type literals describe records; the compiler reports missing properties, unknown properties in literals, and reads of properties that do not exist. Name them with `type`.
- `prop?: T` means "may be left out" and reads as `T | undefined`; a required `T | null` forces every producer to decide.

## Further reading

- [TypeScript Handbook: Everyday Types (Arrays, Object Types, Optional Properties)](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html)
- [TypeScript Handbook: Object Types (readonly, the Array type, Tuple types)](https://www.typescriptlang.org/docs/handbook/2/objects.html)
- [TypeScript 4.0 release notes: Labeled tuple elements](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-0.html#labeled-tuple-elements)
- [TSConfig reference: noUncheckedIndexedAccess](https://www.typescriptlang.org/tsconfig/#noUncheckedIndexedAccess)
- [MDN: Array.prototype.toSorted](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/toSorted)

**Next lesson:** *Typing functions*, where you type parameters, return values, callbacks and overloads, including optional, default and rest parameters.
