---
title: Primitive types and type inference
number: 2
module: foundations
description: The seven primitive types, how null and undefined work under strict mode, and exactly when TypeScript infers a wide type like string versus a literal type like "EUR".
publishedAt: 2026-12-13
duration: 55
tags: [primitives, inference, widening, literal-types, bigint, null-undefined]
tsVersion: '7.0'
---

## Why this matters

In lesson 1 you saw that TypeScript infers types for you: `let count = 0` is a `number` without you writing it. That raises two practical questions you will face in every file you write:

1. **What types are there to infer?** Everything in TypeScript is built on top of JavaScript's *primitive* values: strings, numbers, booleans, and a few less famous ones. Knowing them exactly (including the odd ones like `bigint`, `symbol`, `null` and `undefined`) is the foundation for everything else.
2. **When should I write a type myself?** Annotate too little and you get mysterious errors far from the real mistake. Annotate too much and your code is noisy and harder to change. The answer depends on understanding *how* inference picks a type, and in particular **widening**: why `let currency = 'EUR'` is a `string`, but `const currency = 'EUR'` is the type `"EUR"`.

That second point causes a surprising number of real-world errors like `Argument of type 'string' is not assignable to parameter of type '"EUR"'`. After this lesson you will know exactly why they happen and how to fix them properly.

By the end of this lesson you will be able to:

- name the seven primitive types and pick the right one for a value (including when `bigint` is necessary),
- explain how `null` and `undefined` behave with `strictNullChecks`, and when to use each,
- predict the type TypeScript infers for a variable, an expression and a function's return,
- explain *widening*, and why `let` and `const` give different types for the same value,
- decide when an annotation adds value and when it is just noise.

## The concept

### The seven primitive types

JavaScript has seven primitive types, and TypeScript has a type for each. You can see them at runtime with the `typeof` operator:

| Type | Example values | `typeof` at runtime |
| --- | --- | --- |
| `string` | `'Ada'`, `"EUR"`, `` `Total: ${n}` `` | `"string"` |
| `number` | `42`, `3.14`, `-0`, `NaN`, `Infinity` | `"number"` |
| `boolean` | `true`, `false` | `"boolean"` |
| `bigint` | `10n`, `9007199254740993n` | `"bigint"` |
| `symbol` | `Symbol('id')` | `"symbol"` |
| `null` | `null` | `"object"` (a famous historical bug) |
| `undefined` | `undefined` | `"undefined"` |

You annotate a variable with a colon after its name:

```ts
let title: string = 'Keyboard';
let price: number = 49.9;
let inStock: boolean = true;

price = '49.90';
// ~~~ Type 'string' is not assignable to type 'number'.
inStock = 'yes';
// ~~~ Type 'string' is not assignable to type 'boolean'.
```

Always use the **lowercase** names. `String`, `Number` and `Boolean` (capitalized) are the types of JavaScript's rarely used *wrapper objects* (`new String('x')`), not of ordinary values. The compiler even tells you so:

```ts
let fromApi: String = 'Ada';
let name: string = fromApi;
//  ~~~~ Type 'String' is not assignable to type 'string'.
//         'string' is a primitive, but 'String' is a wrapper object. Prefer using 'string' when possible.
```

### `number`: one type for every number

There is no separate integer or float type. `number` is a 64-bit floating-point value, so it has the well-known floating-point quirks, and it includes the special values `NaN` and `Infinity`:

```ts
const ratio: number = 0.1 + 0.2;   // 0.30000000000000004
const broken: number = Number('abc'); // NaN, still a number as far as types go
```

TypeScript cannot protect you from `NaN` or from rounding: those are *values* of type `number`, not type errors. For money, a common approach is to store integer **cents** instead of fractional euros. That works well until the numbers get very large, which is where `bigint` comes in.

### `bigint`: integers of any size

A `number` can only represent integers exactly up to `Number.MAX_SAFE_INTEGER` (2^53 - 1, about 9 quadrillion). Past that, it silently rounds:

```ts
console.log(9007199254740993);   // 9007199254740992 (wrong!)
console.log(9007199254740993n);  // 9007199254740993n (exact)
```

A `bigint` literal is an integer followed by `n`. Bigints are exact at any size, which makes them right for large IDs, ledger totals or cryptography. They have two strict rules.

**Rule 1: no fractions.** A bigint is always an integer, and division truncates:

```ts
const half = 1.5n;
//           ~~~~ A bigint literal must be an integer.

const share = 7n / 2n; // 3n, not 3.5n
```

**Rule 2: bigint and number never mix implicitly.** JavaScript throws a `TypeError` at runtime if you try, and TypeScript catches it before you get there:

```ts
const unitPriceCents = 100n;
const quantity = 3;

const total = unitPriceCents * quantity;
//            ~~~~~~~~~~~~~~~~~~~~~~~~~ Operator '*' cannot be applied to types 'bigint' and 'number'.

const fixed = unitPriceCents * BigInt(quantity); // 300n: convert explicitly
const asNumber = Number(unitPriceCents) * quantity; // 300: or go the other way (may lose precision)
```

Bigint literals need `"target": "es2020"` or later in your `tsconfig.json`. With an older target you get `BigInt literals are not available when targeting lower than ES2020.` Any modern setup (like the `es2023` target from lesson 1) is fine.

### `symbol`: values that are guaranteed unique

`Symbol(description)` creates a new value that is **not equal to any other value**, even another symbol with the same description:

```ts
let a = Symbol('vip');
let b = Symbol('vip');
console.log(a === b); // false, always
```

Symbols are mostly used as object keys that cannot collide with other keys (the language itself uses them, for example `Symbol.iterator`). You will rarely create your own in application code, but you need to recognize them. TypeScript tracks their uniqueness in a special way, which we will see when we get to `const` below.

### `null` and `undefined`

Both mean "no value", and both are their own types with exactly one value each.

With `strict: true` (which turns on `strictNullChecks`), `null` and `undefined` are **not** part of other types. A `string` is always a real string:

```ts
let nickname: string = null;
//  ~~~~~~~~ Type 'null' is not assignable to type 'string'.
```

To allow "no value", you say so explicitly with `|` ("or"). Unions get a whole lesson of their own (lesson 5); for now read `string | null` as "a string, or null":

```ts
function formatMiddleName(middleName: string | null) {
  middleName.toUpperCase();
  // ~~~~~~~~ 'middleName' is possibly 'null'.

  if (middleName !== null) {
    middleName.toUpperCase(); // fine: inside this block it must be a string
  }
}
```

That `if` check is called **narrowing**, and lesson 7 is all about it. The important point now: the compiler forces you to handle the missing case, which removes the most common JavaScript crash, `Cannot read properties of null`.

You have already seen where `undefined` comes from automatically: optional properties (`nickname?: string`) and optional parameters. An optional parameter's type includes `undefined` even though you never wrote it:

```ts
function greet(name: string, title?: string) {
  return title; // title: string | undefined
}
```

**Which one should you use?** A widely used convention, and the one this course follows:

- `undefined` means *"not set / not provided"*. It is what JavaScript gives you for missing properties, missing arguments and uninitialized variables, so lean into it.
- `null` means *"deliberately empty"*: we checked, and there is no value. JSON APIs and databases use it this way (`"phone": null`).

Do not compare one against the other by mistake. `x === null` is `false` when `x` is `undefined`, and the compiler will not warn you because both comparisons are legal.

### Inference: types from values

When you initialize a variable, TypeScript infers its type from the value. You do not need annotations here:

```ts
let count = 0;            // number
let total = count * 2;    // number (number * number is a number)
let greeting = `Hi ${count}`; // string
```

Inference also flows **out of functions**. The return type is inferred from the `return` statements:

```ts
function lineTotal(unitPrice: number, quantity: number) {
  return unitPrice * quantity;
}

const subtotal = lineTotal(19.5, 2); // number
```

And it flows **into callbacks**. This is called *contextual typing*: the parameter `p` has no annotation, but TypeScript knows `map` is called on a `number[]`, so `p` must be a `number`:

```ts
const prices = [9.99, 19.5];   // number[]

prices.map(p => p.toFixed(2)); // p: number
prices.map(p => p.toUpperCase());
//                ~~~~~~~~~~~ Property 'toUpperCase' does not exist on type 'number'.
```

### Variables declared without a value

If you declare a `let` without a value or annotation, TypeScript starts it as `any` and then follows your assignments. Its type at each point is whatever you last assigned:

```ts
let status;          // any, for now
status = 'open';
const s1 = status;   // string
status = 42;
const s2 = status;   // number
```

This works, but it hides intent. If you know the type up front, annotate it. An annotated variable also gets a useful check: you cannot read it before giving it a value.

```ts
let shippingCents: number;
console.log(shippingCents);
//          ~~~~~~~~~~~~~ Variable 'shippingCents' is used before being assigned.
```

### Literal types

So far we used *wide* types like `string` and `number`. TypeScript also has **literal types**: a type that contains exactly one value. `'EUR'` used as a type means "the string `'EUR'` and nothing else":

```ts
let currency: 'EUR' = 'EUR';
currency = 'USD';
// ~~~~~~ Type '"USD"' is not assignable to type '"EUR"'.
```

On its own, a single literal type looks pointless. It becomes powerful when combined with unions (`'EUR' | 'USD'`, lesson 5), and it is the key to understanding the next section. String, number, boolean and bigint values all have literal types: `'EUR'`, `42`, `true`, `10n`.

### `let` vs `const`: widening

Here is the central idea of this lesson. Compare:

```ts
let currency = 'EUR';    // string
const fixedCurrency = 'EUR'; // "EUR"
```

Same value, two different types. Why?

- A `const` can never be reassigned, so its value will be `'EUR'` forever. TypeScript gives it the most precise type: the literal `"EUR"`.
- A `let` *can* be reassigned. If TypeScript inferred `"EUR"`, then `currency = 'USD'` on the next line would be an error, which is almost never what you want. So it **widens** the literal type to its general type, `string`.

The same rule applies to every literal:

```ts
const answer = 42;   // 42
let counter = 42;    // number
const ready = true;  // true
let active = true;   // boolean
const id = 10n;      // 10n
let next = 10n;      // bigint
const vip = Symbol('vip');     // typeof vip   (a "unique symbol")
let anySymbol = Symbol('vip'); // symbol
```

That last line is the symbol version of the same rule: a `const` symbol keeps its identity in its type (written `typeof vip`, a `unique symbol` type), so TypeScript can even tell that two different ones never match:

```ts
const a = Symbol('vip');
const b = Symbol('vip');

if (a === b) {}
//  ~~~~~~~ This comparison appears to be unintentional because the types 'typeof a' and 'typeof b' have no overlap.
```

### Widening in objects

Object properties are mutable, even when the object is a `const`: `const` only stops you from reassigning the *variable*. So every property is widened:

```ts
const settings = { currency: 'EUR', retries: 3 };
// { currency: string; retries: number; }

settings.currency = 'USD'; // allowed: properties can change
settings.retries = '5';
// ~~~~~~~~~~~~~~ Type 'string' is not assignable to type 'number'.
```

This is the source of a classic error. Imagine a function that only accepts the literal `'EUR'`:

```ts
function charge(amountCents: number, currency: 'EUR') { /* ... */ }

charge(1000, settings.currency);
//           ~~~~~~~~~~~~~~~~~ Argument of type 'string' is not assignable to parameter of type '"EUR"'.
```

`settings.currency` holds `'EUR'` at runtime, but its *type* is `string`, and a `string` could be anything. The fix is to tell TypeScript what you mean with an annotation:

```ts
const settings: { currency: 'EUR'; retries: number } = { currency: 'EUR', retries: 3 };

charge(1000, settings.currency); // fine
```

Lessons 5 and 13 add two more tools for this (`as const` and `satisfies`), but an annotation is always a correct fix.

### A literal type you annotated does not widen

Widening only happens to types that were *inferred* from a literal. A type you wrote yourself is kept:

```ts
const inferred = 'EUR';       // "EUR", inferred
let copyA = inferred;         // string: the inferred literal widens when copied into a let

const declared: 'EUR' = 'EUR'; // "EUR", annotated
let copyB = declared;          // "EUR": you asked for this type, so it stays
```

You rarely need this detail, but it explains the occasional "why is this one not widened?" moment.

### Expressions with several literals

A ternary between two literals produces both possibilities. With `const` you keep them; with `let` they widen:

```ts
const side = Math.random() > 0.5 ? 'buy' : 'sell'; // "buy" | "sell"
let side2 = Math.random() > 0.5 ? 'buy' : 'sell';  // string
```

And an array with mixed element types gets a type that covers all of them (another union preview):

```ts
const mixed = [1, 'two']; // (string | number)[]
```

### Literal types catch impossible comparisons

Because a `const` keeps its literal type, TypeScript can spot comparisons that can never be true. This catches real typos:

```ts
const region = 'EU';

if (region === 'US') {}
//  ~~~~~~~~~~~~~~~ This comparison appears to be unintentional because the types '"EU"' and '"US"' have no overlap.
```

### When to annotate

Putting it all together, here is the rule of thumb from lesson 1, refined:

| Situation | Annotate? | Why |
| --- | --- | --- |
| Function parameters | **Yes** | Nothing to infer from; without it you get an implicit `any` error under `strict`. |
| Variables initialized with a value | No | The inferred type is correct and stays in sync with the value. |
| `let` declared without a value | Yes | Otherwise it starts as `any`, and you lose the "used before assigned" check. |
| Function return types | Optional | Inference is right, but an annotation on exported/public functions documents intent and catches a wrong `return` inside the function instead of at the call site. |
| Values that must be a specific literal | Yes | Otherwise widening gives you `string`/`number`. |
| Data from outside (`JSON.parse`, APIs) | Needs validation | Annotations only *describe*; lesson 1 showed they cannot check runtime data. |

## Tutorial: typing a checkout configuration

Let's apply this to something realistic: the config and helpers for a small shop's checkout. Create `src/checkout.ts` in your `ts-playground` project from lesson 1, and hover over every variable as you go.

### Step 1: start with plain values

```ts
const shopName = 'Atlas Supplies';
let orderCount = 0;
const freeShippingFromCents = 5000;
const currency = 'EUR';
```

Hover each one. `shopName` is `"Atlas Supplies"`, `orderCount` is `number`, `freeShippingFromCents` is `5000`, `currency` is `"EUR"`. No annotations needed: the inferred types are exactly right.

### Step 2: add a function, annotate its parameters

```ts
function formatPrice(amountCents: number, currency: 'EUR'): string {
  return `${(amountCents / 100).toFixed(2)} ${currency}`;
}

console.log(formatPrice(1999, currency)); // 19.99 EUR
```

Parameters must be annotated. We also annotate the return type because `formatPrice` is the kind of function other modules will use.

### Step 3: group the config into an object, and hit widening

Now refactor the loose constants into one object:

```ts
const config = {
  shopName: 'Atlas Supplies',
  currency: 'EUR',
  freeShippingFromCents: 5000,
};

console.log(formatPrice(1999, config.currency));
//                            ~~~~~~~~~~~~~~~ Argument of type 'string' is not assignable to parameter of type '"EUR"'.
```

The value did not change, but the type did: object properties widen. Do not reach for `as 'EUR'` here; describe the shape instead:

```ts
const config: {
  shopName: string;
  currency: 'EUR';
  freeShippingFromCents: number;
} = {
  shopName: 'Atlas Supplies',
  currency: 'EUR',
  freeShippingFromCents: 5000,
};

console.log(formatPrice(1999, config.currency)); // fine
```

### Step 4: model "no value" honestly

Customers may have a coupon (or not), and a delivery note that we explicitly cleared:

```ts
let couponCode: string | undefined;          // not entered yet
let deliveryNote: string | null = null;      // we asked; there is none

function couponLabel(code: string | undefined): string {
  return code === undefined ? 'No coupon' : `Coupon: ${code.toUpperCase()}`;
}

console.log(couponLabel(couponCode)); // No coupon
couponCode = 'welcome10';
console.log(couponLabel(couponCode)); // Coupon: WELCOME10
```

Try deleting the `code === undefined` check: the compiler immediately reports `'code' is possibly 'undefined'.`

### Step 5: use `bigint` where `number` is not enough

The payment provider sends order IDs that exceed `Number.MAX_SAFE_INTEGER`. If you parse them as numbers, two different orders can end up with the same ID. Use `bigint`:

```ts
const orderId = BigInt('9007199254740993'); // bigint, exact
const nextOrderId = orderId + 1n;            // 9007199254740994n

console.log(`Order #${nextOrderId}`);        // Order #9007199254740994
console.log(Number('9007199254740993'));    // 9007199254740992: the wrong order!
```

### Step 6: run it

```bash
npx tsc --noEmit && node src/checkout.ts
```

You now have a module where every annotation earns its place: parameters, a public return type, a literal type that must not widen, and honest "no value" types. Everything else is inferred.

## Worked examples

### Example 1: the inferred return type that leaked a literal

```ts
function defaultCurrency() {
  return 'EUR';
}

let current = defaultCurrency(); // string
```

You might expect `"EUR"`. The function's inferred return type is `string`, because a returned literal is widened just like a `let` (the function could be changed to return anything). If callers need the literal, annotate the return type: `function defaultCurrency(): 'EUR'`. This is the "annotate public boundaries" rule paying off.

### Example 2: `null` inside an inferred object

```ts
const user = { name: 'Ada', middleName: null };
// { name: string; middleName: null; }

user.middleName = 'Lovelace';
// ~~~~~~~~~~~~ Type '"Lovelace"' is not assignable to type 'null'.
```

`null` does not widen to anything useful: the property's type is just `null`, so it can never hold a name. When a property starts empty but will be filled later, the inferred type is too narrow and you must annotate:

```ts
const user: { name: string; middleName: string | null } = { name: 'Ada', middleName: null };
user.middleName = 'Lovelace'; // fine
```

### Example 3: precision bugs that types cannot see, and how bigint fixes them

```ts
const balanceCents = 9007199254740993; // number
console.log(balanceCents + 1);          // 9007199254740992 (!)
```

This compiles without errors, because the code is type-correct: it is just using the wrong type. (Your editor does show a hint on the literal: *Numeric literals with absolute values equal to 2^53 or greater are too large to be represented accurately as integers.*) Choosing `bigint` makes the arithmetic exact, and the compiler then enforces that you never accidentally mix in a lossy `number`:

```ts
const exactCents = 9007199254740993n;
console.log(exactCents + 1n); // 9007199254740994n
console.log(exactCents + 1);
//          ~~~~~~~~~~~~~~ Operator '+' cannot be applied to types '9007199254740993n' and '1'.
```

(The error names the literal types `9007199254740993n` and `1` because both operands are literals: it is the same bigint-plus-number rule.) The lesson: types guard against *mixing* representations, but choosing the right representation is your job.

### Example 4: the `let` copy that widened

```ts
const PLAN = 'pro';                  // "pro"
function activate(plan: 'pro') { /* ... */ }

let selected = PLAN;                 // string (widened when copied into a let)
activate(selected);
//       ~~~~~~~~ Argument of type 'string' is not assignable to parameter of type '"pro"'.
```

Copying an inferred literal into a `let` widens it. Use `const selected = PLAN`, or annotate `let selected: 'pro' = PLAN` if you truly need a `let`.

## Common pitfalls

- **Using `String`, `Number`, `Boolean`.** These are wrapper-object types. Always write `string`, `number`, `boolean`.
- **Annotating initialized variables with a wider type.** `const currency: string = 'EUR'` throws away the literal type you got for free, and then `charge(1000, currency)` fails. Let `const` infer.
- **Expecting `const` to make objects immutable.** `const` freezes the variable, not the properties. Properties widen and can be reassigned. (`readonly` and `as const` come in lessons 3, 5 and 10.)
- **Silencing widening with `as`.** `config.currency as 'EUR'` compiles even if someone later changes the value to `'USD'`. An annotation is checked; an assertion is not.
- **Mixing up `null` and `undefined` checks.** `if (x === null)` misses `undefined`. Check for the one your type actually contains; for optional properties that is `undefined`.
- **Using `number` for huge integers.** IDs from databases and payment providers can exceed 2^53. Parse them as `bigint` (or keep them as `string` if you never do arithmetic on them).
- **Leaving `let` uninitialized and unannotated.** `let total;` starts as `any`. Give it a value or an annotation.

## Exercises

The exercises live in [`exercises/002-primitives-and-inference/`](https://github.com/filippolcr/typescript-master/tree/main/exercises/002-primitives-and-inference). Open `exercise.ts` in your editor and work top to bottom. When it type-checks, run it:

```bash
node exercises/002-primitives-and-inference/exercise.ts
```

Every `✓` line means a runtime check passed; a thrown `✗` tells you which one failed.

1. **Read the compiler's mind.** Six values are declared. Predict each inferred type *without hovering*, replace each `TODO` in the `Expect<Equal<...>>` tests, then hover to check yourself. At least one of them should surprise you.
2. **Stop the widening.** `formatPrice` only accepts `'EUR'`. Make both calls compile without changing `formatPrice` and without using `as`.
3. **`null` vs `undefined`.** Fix `contactLine` (the compiler shows you why) and `referralDiscountPercent` (the compiler is silent, but a runtime check fails: why?).
4. **Big money with `bigint`.** Convert the ledger to `bigint`, then implement `formatCents` and `addShippingFee` so every check passes.
5. **Stretch: unique symbols.** Explain the compiler error on `sameTier`, fix the runtime bug in `isVip`, and predict the three symbol types.

<details>
<summary>Hints</summary>

- Exercise 1: an object literal's properties are always widened, even if the values came from `const` variables.
- Exercise 2: there are two different fixes, one for the `let` and one for the object.
- Exercise 3: `referralCode` is optional. What value does a *missing* property have? What does `=== null` return for it?
- Exercise 4: start the sum at `0n`, and use `/ 100n` and `% 100n` for the formatting. `String.prototype.padStart` keeps `5n` cents as `"0.05"`.
- Exercise 5: a `let` widens, a `const` keeps the `unique symbol`. And `Symbol('vip')` creates a *new* symbol every time it runs.

</details>

<details>
<summary>Solution</summary>

See [`solution.ts`](https://github.com/filippolcr/typescript-master/blob/main/exercises/002-primitives-and-inference/solution.ts). The key points:

1. `'KB-104'`, `number`, `false`, `42n`, `{ sku: string; quantity: number; isGift: boolean }` (the surprise: `sku` widened inside the object), and `'items' | 'item'`.
2. Change `let currency` to `const currency`, and annotate the settings object: `const shopSettings: { currency: 'EUR'; freeShippingFromCents: number } = { ... }`.
3. Check `customer.phone === null` before calling `replaceAll`. In `referralDiscountPercent`, a missing optional property is `undefined`, never `null`, so `=== null` was always false and every customer got 10%. Compare with `=== undefined`.
4. Use `bigint[]` with `n` literals, `let total = 0n`, `whole = cents / 100n`, `fraction = cents % 100n`, and `totalCents + BigInt(feeCents)`.
5. Each `Symbol()` call is unique, so two `const` symbols have types with no overlap. `isVip` must compare against the shared `VIP` constant. The types are `symbol`, `symbol` (the `let` widened), and `false` (`typeof VIP` is narrower than `symbol`).

</details>

## Recap

- The seven primitives are `string`, `number`, `boolean`, `bigint`, `symbol`, `null` and `undefined`. Always use the lowercase names.
- `number` is one floating-point type; use `bigint` for exact integers beyond 2^53, and convert explicitly because the two never mix.
- With `strict`, `null` and `undefined` must be allowed explicitly (`string | null`), and the compiler makes you handle them. Use `undefined` for "not set", `null` for "deliberately empty".
- TypeScript infers types from initializers, from `return` statements, and into callbacks (contextual typing). Initialized variables rarely need annotations.
- `const` keeps literal types (`"EUR"`, `42`, `true`); `let`, object properties and returned values **widen** them (`string`, `number`, `boolean`).
- Annotate parameters, public return types, uninitialized `let`s and anything that must stay a specific literal.

## Further reading

- [TypeScript Handbook: Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html)
- [TypeScript Handbook: Type Inference](https://www.typescriptlang.org/docs/handbook/type-inference.html)
- [TypeScript Handbook: Literal Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#literal-types)
- [TSConfig reference: strictNullChecks](https://www.typescriptlang.org/tsconfig/#strictNullChecks)
- [MDN: BigInt](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt)

**Next lesson:** *Arrays, tuples and object types*, where you learn to model collections and records precisely, including fixed-length tuples and read-only arrays.
