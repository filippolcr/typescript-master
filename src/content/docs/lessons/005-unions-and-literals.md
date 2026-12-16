---
title: Union and literal types
number: 5
module: foundations
description: Describe values that can be one of several types with unions, turn exact strings and numbers into types with literal unions, predict when TypeScript keeps or widens a literal, and lock values down with as const.
publishedAt: 2026-12-16
duration: 60
tags: [unions, literal-types, inference, as-const, widening]
tsVersion: '7.0'
---

## Why this matters

So far, every value you typed had exactly one shape: a `string`, a `number[]`, a `Product`. Real data is messier. An order ID might be the string `'A-1042'` from the web shop or the number `1043` from the old point-of-sale system. A price lookup returns a `number`, or `null` when the product is unknown. An order status is not "any string": it is `'pending'`, `'paid'`, `'shipped'`, `'delivered'` or `'cancelled'`, and nothing else.

You have already met the first piece of the answer: `string | null` in lesson 2 and `string | undefined` for optional properties in lesson 3 are **union types**. This lesson makes them a first-class tool, and combines them with **literal types** to get something JavaScript cannot express at all:

- A status typed as `'pending' | 'paid' | 'shipped'` turns the typo `'shiped'` into a compile error with a "Did you mean" suggestion, instead of an order stuck forever in a state no code handles.
- Your editor autocompletes the allowed values everywhere the type is used, so nobody has to go and look up whether it was `'canceled'` or `'cancelled'`.
- A function that accepts `string | number` documents, and enforces, that both kinds of ID are handled.
- `as const` keeps a configuration object exactly as you wrote it, so `'GET'` stays `'GET'` instead of quietly becoming `string`.

By the end of this lesson you will be able to:

- write union types and explain why you can only use the members they all share,
- model a fixed set of allowed values with string and number literal unions,
- predict when TypeScript infers a literal type and when it widens it, including in conditionals, objects and return types,
- fix the classic "Argument of type 'string' is not assignable to parameter of type ..." error in three different ways,
- use `as const` on values, objects and arrays, and know exactly what it changes.

## The concept

### Union types: "one of these"

A **union type** is written with `|` between its members, and means "a value of any one of these types":

```ts
let orderId: string | number = 'A-1042';
orderId = 1042;  // fine: number is one of the members
orderId = true;
// ~~~~ Type 'boolean' is not assignable to type 'string | number'.
```

Each member is called a **constituent** of the union. You can union any types, not just primitives: `string | null`, `Product | Service`, `number[] | null`. You have been doing it since lesson 2.

For long unions, a leading `|` is allowed so that every member lines up, which reads nicely with a `type` alias:

```ts
type PaymentMethod =
  | 'card'
  | 'paypal'
  | 'bank-transfer';
```

Unions work everywhere a type does: variables, parameters, return types, properties, array elements:

```ts
function findPriceCents(sku: string): number | null {
  return sku === 'KB-104' ? 4999 : null;
}

type CartLine = { sku: string; quantity: number; note: string | null };
const ids: (string | number)[] = ['A-1042', 1043]; // parentheses: see lesson 3
```

### You can only use what every member has

Here is the rule that explains almost every union error you will see: **on a value of a union type, TypeScript only lets you do what is valid for every member**. It cannot know which one you have, so it must assume the worst:

```ts
function formatId(id: string | number) {
  id.toUpperCase();
  // ~~~~~~~~~~~ Property 'toUpperCase' does not exist on type 'string | number'.
  //               Property 'toUpperCase' does not exist on type 'number'.

  id.toString();    // fine: both strings and numbers have toString()
  return `#${id}`;  // fine: template literals accept both
}
```

Read the error's second line: it names the member that is missing the property. That is the compiler telling you which case you forgot.

The same rule applies to unions of object types. Properties that **every** member has are available; properties that only some members have are not:

```ts
type Product = { kind: 'product'; sku: string; priceCents: number };
type Service = { kind: 'service'; name: string; priceCents: number; hours: number };

function lineTotal(item: Product | Service) {
  item.priceCents; // fine: number, both members have it
  item.kind;       // fine: 'product' | 'service'
  item.sku;
  //   ~~~ Property 'sku' does not exist on type 'Product | Service'.
  //         Property 'sku' does not exist on type 'Service'.
}
```

Notice `item.kind`: reading a property shared by every member gives you the union of their property types, here `'product' | 'service'`.

This might feel backwards at first. A union `A | B` accepts *more* values than `A` alone (it is wider), so you can do *fewer* things with them. The more values a type allows, the less you know about any particular one.

### Getting back to one member: a preview of narrowing

To use member-specific operations, you check which member you have. You already did this with `null` in lessons 2 to 4: inside `if (price !== null)`, TypeScript knows `price` is a `number`. The same works with JavaScript's `typeof` operator for primitives:

```ts
function formatId(id: string | number): string {
  if (typeof id === 'string') {
    return id.toUpperCase();     // id: string in here
  }
  return id.toString().padStart(6, '0'); // id: number here: the string case returned
}
```

This is called **narrowing**, and it gets a whole lesson (lesson 7). For now, two tools are enough: comparing with `===`/`!==`, and `typeof x === 'string'` (or `'number'`, `'boolean'` and the other names from the table in lesson 2).

### Literal types, revisited

Lesson 2 introduced **literal types**: `'EUR'` used as a type means "the string `'EUR'` and nothing else". On their own they look useless. In a union, they become one of the most useful tools in TypeScript, because a union of literals is a **closed set of allowed values**:

```ts
type OrderStatus = 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';

let status: OrderStatus = 'pending';
status = 'shiped';
// ~~~~ Type '"shiped"' is not assignable to type 'OrderStatus'. Did you mean '"shipped"'?

function setStatus(next: OrderStatus) { /* ... */ }
setStatus('Shipped');
//        ~~~~~~~~~ Argument of type '"Shipped"' is not assignable to parameter of type 'OrderStatus'.
```

Literal types are case-sensitive and exact: `'Shipped'` is a different string from `'shipped'`. In the editor, typing `setStatus('` pops up the five allowed values. And because `status` can only be one of five strings, comparisons are checked too (lesson 2's "no overlap" error):

```ts
const current: OrderStatus = 'paid';
if (current === 'pending') {}
//  ~~~~~~~~~~~~~~~~~~~~~ This comparison appears to be unintentional because the types '"paid"' and '"pending"' have no overlap.
```

Here TypeScript has narrowed `current` to `'paid'` (the value it was just given), which is why the error mentions `"paid"` and not `OrderStatus`.

:::note[Literal unions vs enums]
Many languages use an `enum` for a closed set of names. TypeScript has enums too, but string literal unions are the more common choice in modern TypeScript: they cost nothing at runtime (they are erased like every type), and the values are plain strings that come straight out of JSON. Lesson 11 compares the two in detail.
:::

### Number literal unions

Numbers work the same way. Use them when only a few specific numbers make sense:

```ts
type Rating = 1 | 2 | 3 | 4 | 5;
type HttpSuccess = 200 | 201 | 204;

let rating: Rating = 4;
rating = 6;
// ~~~~ Type '6' is not assignable to type 'Rating'.
```

Be aware that arithmetic always produces a plain `number`. TypeScript does not compute `4 + 1`, so the result is no longer a `Rating`:

```ts
function upgrade(current: Rating): Rating {
  return current + 1;
//~~~~~~ Type 'number' is not assignable to type 'Rating'.
}
```

That is the right answer, too: `5 + 1` is not a valid rating. The function must decide what happens at the top (see exercise 2).

### `boolean` is a union

There are only two booleans, so TypeScript defines `boolean` as exactly the union `true | false`. You can see it in hovers: an optional flag reads as `boolean | undefined`, which is really `true | false | undefined`. This also means you can use `true` or `false` on their own as literal types, as lesson 4 did in its overloads.

### Unions simplify themselves

TypeScript tidies unions automatically, which explains some hovers that look "wrong" at first:

- **Duplicates disappear.** `'EUR' | 'EUR'` is just `'EUR'`.
- **Order does not matter.** `'S' | 'M'` and `'M' | 'S'` are the same type. The compiler may print the members in a different order from the one you wrote (TypeScript 7 orders them its own way, for example `"L" | "M" | "S"`), so do not read meaning into it.
- **A wider member swallows its literals.** `string | 'EUR'` is simply `string`, because every `'EUR'` already is a `string`:

```ts
type Currency = 'EUR' | 'USD' | string;  // hover: string
```

That last one is a real trap. Someone adds `| string` "to allow other currencies", and the union collapses to `string`: autocomplete for `'EUR'` and `'USD'` vanishes, and typos are accepted again.

### Literal inference: when does TypeScript keep the literal?

When you write a literal like `'GET'` or `3`, TypeScript gives it a literal type, and then decides whether to **widen** it to `string` or `number`. Lesson 2 gave the basic rule: things that can change are widened, things that cannot are not. Here is the complete picture you need for unions:

```ts
const method = 'GET';                    // "GET": a const can never change
let current = 'GET';                     // string: a let can be reassigned

const order = { method: 'GET', retries: 3 };
// { method: string; retries: number }: properties can be reassigned

const sizes = ['S', 'M'];                // string[]: elements can be replaced
```

Conditionals with several literals produce a union, and the same `const`/`let` rule applies:

```ts
const direction = Math.random() > 0.5 ? 'up' : 'down'; // "up" | "down"
let mutableDirection = Math.random() > 0.5 ? 'up' : 'down'; // string
```

Return types follow a rule that surprises most people. A function returning a **single** literal has it widened (you saw `defaultCurrency` in lesson 2), but a function returning **different** literals from different branches keeps them as a union:

```ts
function defaultCurrency() {
  return 'EUR';
}                                        // () => string

function sign(n: number) {
  if (n >= 0) return 'positive';
  return 'negative';
}                                        // (n: number) => "positive" | "negative"
```

The reasoning: one literal returned everywhere is probably "a string that happens to be this one right now", while two or more distinct literals look like a deliberate set of outcomes. If you want a precise return type in either case, the lesson 4 rule applies: annotate it.

### Contextual typing keeps literals

Widening only happens when TypeScript has **nothing to compare against**. When a value is written straight into a place whose type is already known (an annotated variable, a parameter, a typed property), the literal is checked against that type and kept:

```ts
type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

function request(url: string, method: Method) { /* ... */ }

request('/api/orders', 'GET');  // fine: 'GET' is checked against Method directly

let next: Method = 'POST';      // fine, even with let: the annotation decides the type
```

### The most common literal error, and three fixes

Combine the last two sections and you get the error every TypeScript developer hits in their first week:

```ts
const options = { url: '/api/orders', method: 'GET' };

request(options.url, options.method);
//                   ~~~~~~~~~~~~~~ Argument of type 'string' is not assignable to parameter of type 'Method'.
```

When `options` was created, there was nothing to compare `'GET'` against, so the property widened to `string`. By the time it reaches `request`, the literal is long gone, and TypeScript is right to complain: `options.method = 'BREW'` would have been perfectly legal in between.

There are three good fixes:

```ts
// 1. Annotate the object, so the literal is checked when it is written.
const a: { url: string; method: Method } = { url: '/api/orders', method: 'GET' };

// 2. Mark just the one property with `as const` (next section).
const b = { url: '/api/orders', method: 'GET' as const }; // { url: string; method: "GET" }

// 3. Mark the whole object with `as const`.
const c = { url: '/api/orders', method: 'GET' } as const;

request(a.url, a.method); // all three now compile
request(b.url, b.method);
request(c.url, c.method);
```

Fix 1 is usually the best for data with a known shape: errors appear where the object is written, and a later `a.method = 'BREW'` is rejected. Fixes 2 and 3 are great for constants that will never change.

### `as const`: freeze the inferred type

`as const` is a **const assertion**. You write it after a literal expression, and it tells TypeScript: "infer the narrowest type you can, as if nothing here will ever change". It does three things:

1. **No widening.** Every string, number and boolean literal keeps its literal type.
2. **Object properties become `readonly`.**
3. **Array literals become `readonly` tuples**, with each element's literal type in its position.

All three apply all the way down, through nested objects and arrays:

```ts
const config = {
  currency: 'EUR',
  retries: 3,
  regions: ['EU', 'US'],
  api: { version: 2 },
} as const;
// {
//   readonly currency: "EUR";
//   readonly retries: 3;
//   readonly regions: readonly ["EU", "US"];
//   readonly api: { readonly version: 2 };
// }

config.retries = 4;
//     ~~~~~~~ Cannot assign to 'retries' because it is a read-only property.
```

On arrays, `as const` gives you the tuple that lesson 3 said is never inferred:

```ts
const SIZES = ['S', 'M', 'L'] as const;   // readonly ["S", "M", "L"]

SIZES.push('XL');
//    ~~~~ Property 'push' does not exist on type 'readonly ["S", "M", "L"]'.
SIZES[0] = 'XS';
//    ~ Cannot assign to '0' because it is a read-only property.

const smallest = SIZES[0];                // "S"
```

On a single primitive, `as const` keeps the literal even in a `let`:

```ts
let preferred = 'GET' as const;           // "GET"
```

(That `let` can now only ever hold `'GET'`, which is rarely what you want. An annotation like `let preferred: Method = 'GET'` is usually the better tool for variables.)

Two limits to remember:

- **It only works on literals.** You cannot apply it to an arbitrary variable or call result, because there is no literal left to keep:

  ```ts
  declare const input: string;
  const locked = input as const;
  //             ~~~~~ A 'const' assertion can only be applied to references to enum members, or string, number, boolean, array, or object literals.
  ```

  (`declare const` declares a variable's type without a value, as in lesson 4.)

- **It is erased.** Like `readonly` in lesson 3, `as const` is a compile-time instruction only. It does not freeze anything at runtime; use `Object.freeze` for that.

:::note[Why "assertion"?]
`as` is TypeScript's general *type assertion* syntax, which lets you override what the compiler inferred (lesson 13). `as const` is a special, completely safe form of it: it does not claim anything the compiler cannot check, it only asks for a narrower inference.
:::

### Preview: a union from a list

A common need is to have the allowed values **both** as a type (for the compiler) **and** as an array (for runtime: validating input, filling a dropdown). Writing them twice means they will drift apart. With `as const`, the array can be the single source of truth, and the type is derived from it:

```ts
const SIZES = ['S', 'M', 'L'] as const;
type Size = (typeof SIZES)[number];       // "S" | "M" | "L"
```

Read it as: "take the type of `SIZES` (`typeof` in a type position, which the exercises have been using in their `Expect` lines), and ask for the type of its elements at any `number` index". The two pieces get full lessons later (`typeof` in lesson 22, indexed access types like `T[number]` in lesson 21), so treat it as a recipe for now. You will use it in the tutorial.

## Tutorial: a typed shipment tracker

Let's build the order-tracking part of the shop: statuses, carriers and priorities as literal unions, safe parsing of untrusted input, and an `as const` defaults object. Create `src/tracker.ts` in your `ts-playground` project.

### Step 1: one list, one type

The status list is needed at runtime (to validate webhook payloads) and as a type. Write it once:

```ts title="src/tracker.ts"
const ORDER_STATUSES = ['pending', 'paid', 'shipped', 'delivered', 'cancelled'] as const;

type OrderStatus = (typeof ORDER_STATUSES)[number];
// "pending" | "paid" | "shipped" | "delivered" | "cancelled"
```

Hover `OrderStatus` to check. Remove the `as const` and hover again: `string`. Without it the array is a `string[]`, and its elements are just strings.

### Step 2: the other closed sets, and the record

Carriers and priorities do not need a runtime list, so plain unions are enough. The order ID can come from either system:

```ts title="src/tracker.ts"
type Carrier = 'dhl' | 'ups' | 'pickup';
type Priority = 1 | 2 | 3;

type Shipment = {
  orderId: string | number;
  status: OrderStatus;
  carrier: Carrier;
  priority: Priority;
};
```

### Step 3: a label for every status

An object with one key per status maps each value to a human-readable label:

```ts title="src/tracker.ts"
const STATUS_LABELS = {
  pending: 'Waiting for payment',
  paid: 'Paid, preparing your parcel',
  shipped: 'On its way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
} as const;

function statusLabel(status: OrderStatus): string {
  return STATUS_LABELS[status];
}
```

Indexing with a union key works because every member of `OrderStatus` is a key of `STATUS_LABELS`. Delete the `cancelled` line and the compiler objects, listing the key that is missing:

```text
Element implicitly has an 'any' type because expression of type '"cancelled" | "delivered" | "paid" | "pending" | "shipped"' can't be used to index type '{ readonly pending: "Waiting for payment"; ... }'.
  Property 'cancelled' does not exist on type '{ readonly pending: "Waiting for payment"; ... }'.
```

(The real message spells out the whole object type; it is shortened here. Because `OrderStatus` was derived rather than written by hand, the compiler prints its members instead of its name.) Add a sixth status to `ORDER_STATUSES` and you get the same error, reminding you to write its label. One list drives everything.

### Step 4: parse untrusted input into the union

A webhook sends the status as an arbitrary `string`. We must not just pretend it is an `OrderStatus`. Instead, look for it in the list, and return `null` if it is not there:

```ts title="src/tracker.ts"
function parseStatus(text: string): OrderStatus | null {
  const normalized = text.trim().toLowerCase();
  for (const status of ORDER_STATUSES) {
    if (status === normalized) {
      return status;
    }
  }
  return null;
}
```

Hover `status` in the loop: it is an `OrderStatus`, because it comes from the tuple. So `return status` is fine, and the function never returns a string that is not a valid status. Comparing an `OrderStatus` with a `string` is allowed because they overlap: some strings are statuses.

The return type `OrderStatus | null` forces every caller to handle the "unknown status" case, as lesson 2 promised.

### Step 5: use the union

Comparisons against literals are checked, so a typo like `'canceled'` here would be a "no overlap" error:

```ts title="src/tracker.ts"
function isFinal(status: OrderStatus): boolean {
  return status === 'delivered' || status === 'cancelled';
}

function trackingLine(shipment: Shipment): string {
  const urgent = shipment.priority === 1 ? ' [URGENT]' : '';
  return `#${shipment.orderId} via ${shipment.carrier.toUpperCase()}: ${statusLabel(shipment.status)}${urgent}`;
}
```

`shipment.orderId` is `string | number`, and a template literal accepts both, so no narrowing is needed. `shipment.carrier.toUpperCase()` is fine because every member of `Carrier` is a string.

### Step 6: defaults with `as const`

Most shipments go by DHL at normal priority. Put that in a defaults object and spread it in:

```ts title="src/tracker.ts"
const DEFAULTS = { carrier: 'dhl', priority: 2 } as const;

const shipments: Shipment[] = [
  { orderId: 'A-1042', status: 'shipped', ...DEFAULTS },
  { orderId: 1043, status: 'pending', carrier: 'pickup', priority: 1 },
];
```

Now remove `as const` from `DEFAULTS`. The first shipment breaks, because the defaults were widened when they were created:

```text
Type '{ carrier: string; priority: number; orderId: string; status: "shipped"; }' is not assignable to type 'Shipment'.
  Types of property 'carrier' are incompatible.
    Type 'string' is not assignable to type 'Carrier'.
```

This is the `options.method` problem from the concept section in a new disguise. Put `as const` back (or annotate `DEFAULTS` with `{ carrier: Carrier; priority: Priority }`).

### Step 7: run it

```ts title="src/tracker.ts"
for (const shipment of shipments) {
  console.log(trackingLine(shipment));
}

const fromWebhook = parseStatus(' Delivered ');
console.log(fromWebhook, fromWebhook === null ? 'unknown' : isFinal(fromWebhook));
console.log(parseStatus('lost'));
```

```bash
npx tsc --noEmit && node src/tracker.ts
```

```text
#A-1042 via DHL: On its way
#1043 via PICKUP: Waiting for payment [URGENT]
delivered true
null
```

Look at what the types guarantee now: no shipment can have a misspelled status or carrier, every status has a label, and text from outside can only become an `OrderStatus` by passing through `parseStatus`.

## Worked examples

### Example 1: a `let` that broke a call

```ts
type Theme = 'light' | 'dark';
function applyTheme(theme: Theme) { /* ... */ }

let theme = 'dark';
applyTheme(theme);
//         ~~~~~ Argument of type 'string' is not assignable to parameter of type 'Theme'.
```

`let theme = 'dark'` widens to `string`: the variable could be reassigned to anything before the call. Changing `let` to `const` fixes it (a `const` keeps `"dark"`), but if the variable really needs to change, the honest fix is to say what it may change to: `let theme: Theme = 'dark'`. Then `theme = 'blue'` is an error at the assignment, which is where the bug would be.

### Example 2: `includes` that rejects a string

```ts
const SIZES = ['S', 'M', 'L'] as const;

function isSize(text: string): boolean {
  return SIZES.includes(text);
  //                    ~~~~ Argument of type 'string' is not assignable to parameter of type '"L" | "M" | "S"'.
}
```

This one feels unfair: checking whether a string is in the list is exactly the point! But `SIZES` is a `readonly ["S", "M", "L"]`, so its `includes` method is typed to accept only `'S' | 'M' | 'L'`. TypeScript treats `includes` like any other function whose parameter type is the element type.

The fix is to look at the list through a wider type. Assigning a narrow type to a wider one is always safe (every `'S'` is a `string`, and readonly to readonly is fine):

```ts
function isSize(text: string): boolean {
  const allSizes: readonly string[] = SIZES;
  return allSizes.includes(text); // fine
}
```

Note that this returns a `boolean`, which does not tell the compiler that `text` is a `Size` afterwards. When you need the narrowed value, use the loop from the tutorial's `parseStatus`, or the type guards of lesson 7.

### Example 3: union of arrays vs array of union

```ts
declare const a: string[] | number[];
declare const b: (string | number)[];

a.push(1);
//     ~ Argument of type '1' is not assignable to parameter of type 'never'.
b.push(1); // fine
```

These look alike but mean different things. `b` is one array that may mix strings and numbers. `a` is either an all-strings array or an all-numbers array, and TypeScript does not know which. Pushing a `1` would corrupt it if it is the string array, and pushing a string would corrupt it if it is the number array, so there is nothing you can safely push. The parameter type `never` (a type with no values, lesson 8) is how the compiler says "no argument is acceptable here".

Reading is fine on both: `a.length` is a `number`, and `for (const x of a)` gives `x: string | number`. Choose `T[] | U[]` when an array is homogeneous but you do not know which kind, and `(T | U)[]` when items can be mixed.

### Example 4: the arithmetic that slipped through

You saw that `return current + 1` is rejected when the return type is `Rating`. Here is a case the compiler does **not** catch:

```ts
type Rating = 1 | 2 | 3 | 4 | 5;

let stars: Rating = 5;
stars += 1;           // no error!
const saved: Rating = stars;
//    ~~~~~ Type 'number' is not assignable to type 'Rating'.
```

Assigning the result of arithmetic back to a variable with a number literal union type (`+=`, `++`, `x = x + 1`) is not reported, and the variable's type silently becomes `number` afterwards. The error only appears later, when you use the value somewhere that needs a `Rating`, far from the real mistake. Avoid arithmetic on literal-union variables: compute into a new `const` and decide explicitly what happens at the limits, like `upgrade` in exercise 2.

## Common pitfalls

- **Using a member-specific method on a union.** `id.toUpperCase()` on a `string | number` is an error because numbers do not have it. Narrow first (`typeof id === 'string'`, lesson 7 for the full toolbox), or use an operation every member supports.
- **Expecting an object or `let` to keep a literal.** `{ method: 'GET' }` has `method: string`, and so does `let method = 'GET'`. Annotate with the union type, or use `as const` for true constants.
- **Adding `| string` to a literal union.** `'EUR' | 'USD' | string` collapses to `string`, losing autocomplete and typo checking. If you really need "known values or anything else", keep the known values in their own type and accept `string` explicitly where unknown values are allowed.
- **Confusing `(A | B)[]` and `A[] | B[]`.** One is a mixed array; the other is "one of two kinds of array", which you cannot safely push into.
- **Calling `includes` on an `as const` array with a `string`.** Widen the array to `readonly string[]` first, or loop and compare.
- **Thinking `as const` freezes data.** It changes the inferred type only. At runtime the object is as mutable as ever; use `Object.freeze` when you need runtime protection.
- **Doing arithmetic on literal unions.** The result is always `number`, and compound assignments (`+=`, `++`) on literal-union variables are not even reported.

## Exercises

The exercises live in [`exercises/005-unions-and-literals/`](https://github.com/filippolcr/typescript-master/tree/main/exercises/005-unions-and-literals). Open `exercise.ts` in your editor and work top to bottom. When it type-checks, run it:

```bash
node exercises/005-unions-and-literals/exercise.ts
```

Every `✓` line means a runtime check passed; a thrown `✗` tells you which one failed.

1. **Read the compiler's mind.** Predict ten inferred types: `const` vs `let`, conditionals, objects with and without `as const`, an `as const` array, two function return types, and a union that collapses. Replace each `TODO`, then hover to check yourself.
2. **Closed sets.** Define `Currency`, `PaymentStatus` and `Rating` as literal unions, then implement `formatPrice` (with a symbol per currency) and `upgrade` (which must never return 6).
3. **Fix the widened literals.** Three snippets fail because a literal was widened to `string`. Fix each one with a different technique from the lesson.
4. **Work with what they share.** Implement three functions that take unions (`string | number` IDs, `number | null` prices, and `Product | Service` items) using only what every member supports, plus a `typeof` check where you really need one.
5. **Stretch: one list, one type.** Turn a list of subscription plans into an `as const` tuple, derive the `Plan` type from it, and implement `parsePlan` and `nextPlan` without ever claiming a `string` is a `Plan`.

<details>
<summary>Hints</summary>

- Exercise 1: a `const` keeps a literal, a `let` and object properties widen it. A single returned literal widens; several distinct ones stay a union. `as const` makes everything `readonly`, all the way down.
- Exercise 2: an object with one key per currency (`{ EUR: '€', USD: '$', MAD: 'MAD ' }`) can be indexed with a `Currency`. In `upgrade`, `current + 1` is a `number`, so you need another way to produce a `Rating`: an `as const` lookup object with one key per rating (`{ 1: 2, 2: 3, ... }`) can be indexed with `current`.
- Exercise 3: annotate the object with its type; add `as const` to one property; add `as const` to the whole array literal. With `noUncheckedIndexedAccess`, indexing a tuple at a fixed position still gives a precise type.
- Exercise 4: template literals and `String(x)` accept both strings and numbers. `typeof id === 'number'` narrows. For `Product | Service`, only `kind`, `title` and `priceCents` exist on both.
- Exercise 5: `type Plan = (typeof PLANS)[number]`. Loop over `PLANS` and compare to parse. For `nextPlan`, find the current index with a loop (or `indexOf`), then `PLANS[index + 1]` is `Plan | undefined`: turn `undefined` into `null` with `??`.

</details>

<details>
<summary>Solution</summary>

See [`solution.ts`](https://github.com/filippolcr/typescript-master/blob/main/exercises/005-unions-and-literals/solution.ts). The key points:

1. `"GET"`, `string`, `"up" | "down"`, `string`, `{ method: string; retries: number }`, `{ readonly method: "GET"; readonly retries: 3 }`, `readonly ["S", "M", "L"]`, `string` (single literal returned), `"low" | "high"` (two literals), and `string` (the `| string` swallowed the literals).
2. `type Currency = 'EUR' | 'USD' | 'MAD'`, `type PaymentStatus = 'unpaid' | 'paid' | 'refunded'`, `type Rating = 1 | 2 | 3 | 4 | 5`. `formatPrice` reads a symbol from an `as const` object keyed by currency. `canRefund` is `status === 'paid'`. `upgrade` returns `NEXT_RATING[current]` from `const NEXT_RATING = { 1: 2, 2: 3, 3: 4, 4: 5, 5: 5 } as const`: every value is a `Rating` literal, so no arithmetic touches the union.
3. Annotate `checkoutOptions` as `{ url: string; method: HttpMethod }`; write `theme: 'dark' as const`; write `['EUR', 'USD'] as const` so `SUPPORTED[0]` is `"EUR"`.
4. `displayId` uses a template literal plus `typeof id === 'number'` for zero-padding; `priceLabel` checks `price === null` first; `itemSummary` uses only the shared `kind`, `title` and `priceCents`.
5. `const PLANS = ['free', 'pro', 'team', 'enterprise'] as const`, `type Plan = (typeof PLANS)[number]`. `parsePlan` returns the matching element from the loop (already a `Plan`) or `null`. `nextPlan` uses `PLANS.indexOf(plan)` and `PLANS[index + 1] ?? null`.

</details>

## Recap

- A union `A | B` accepts a value of any member, and on such a value you may only use what **every** member supports. Narrow with `===` or `typeof` (lesson 7) to use member-specific operations.
- Literal types plus unions give closed sets of allowed values (`'pending' | 'paid'`, `1 | 2 | 3`), with typo checking, "Did you mean" suggestions and autocomplete. `boolean` is just `true | false`.
- Unions simplify: duplicates and order do not matter, and a wider member swallows its literals (`'EUR' | string` is `string`).
- Literals are kept by `const`, by distinct literals returned from several branches, and by contextual typing; they are widened in `let` variables, object properties, array elements and single returned literals.
- `as const` stops widening, makes properties `readonly` and arrays `readonly` tuples, all the way down. It only applies to literals and is erased at runtime.
- `(typeof LIST)[number]` derives a union from an `as const` array, so one list serves both the compiler and your runtime checks.

## Further reading

- [TypeScript Handbook: Everyday Types (Union Types, Literal Types, Literal Inference)](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#union-types)
- [TypeScript Handbook: Narrowing (the `typeof` type guards)](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#typeof-type-guards)
- [TypeScript 3.4 release notes: const assertions](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-4.html#const-assertions)
- [TypeScript Handbook: Indexed Access Types (the `[number]` trick)](https://www.typescriptlang.org/docs/handbook/2/indexed-access-types.html)

**Next lesson:** *Type aliases vs interfaces*, where you compare the two ways to name a type, see how each one extends, and learn when to reach for which.
