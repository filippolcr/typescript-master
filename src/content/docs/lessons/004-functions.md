---
title: Typing functions
number: 4
module: foundations
description: Type parameters and return values, make parameters optional, defaulted or rest, describe callbacks with function type expressions, and offer several call shapes with overloads.
publishedAt: 2026-12-15
duration: 60
tags: [functions, parameters, callbacks, function-types, overloads]
tsVersion: '7.0'
---

## Why this matters

Functions are the seams of a program. Data flows in through parameters and out through return values, and almost every bug that crosses a file boundary crosses it at a function call: an argument in the wrong order, a forgotten argument, a callback that returns the wrong thing, a caller that assumes a result is never empty.

A function's type is its **contract**. Once it is written down:

- every call site is checked, in every file, so adding a required parameter shows you exactly which callers to update,
- the body is checked against the promised return type, so a missing `return` in one branch is caught before it ships,
- callbacks get their parameter types for free (contextual typing), so `cart.map((line) => ...)` knows what `line` is,
- your editor's signature help shows the contract as you type the call, which is better documentation than any comment.

By the end of this lesson you will be able to:

- annotate parameters and return types, and decide when a return type annotation is worth writing,
- make parameters optional (`?`), give them defaults, and collect the rest with `...rest`,
- spread arrays and tuples into calls, and type destructured parameters,
- describe functions as values with function type expressions such as `(cents: number) => number`, and use them for callbacks and functions that return functions,
- write overloads for functions with several distinct call shapes, and know when *not* to.

## The concept

### Parameter types: the one place inference cannot help

In lesson 2 you learned to let TypeScript infer whenever there is a value to infer from. A function parameter has no value yet: it gets one only when someone calls the function. So parameters are the one place where you (almost) always write the type:

```ts
function lineTotal(unitPriceCents: number, quantity: number) {
  return unitPriceCents * quantity;
}
```

Leave the type out and, under `strict`, the compiler refuses to guess:

```ts
function shippingCents(weight) {
//                     ~~~~~~ Parameter 'weight' implicitly has an 'any' type.
  return weight * 10;
}
```

That error comes from `noImplicitAny`, part of `strict`. Without it, `weight` would silently be `any`, and every use of it would go unchecked (lesson 8 explains why `any` is so dangerous).

### Every call is checked

With the parameters typed, the compiler checks the **number** and the **types** of the arguments at every call:

```ts
lineTotal(4999);
// ~~~~~~~~~~~~ Expected 2 arguments, but got 1.
lineTotal(4999, 2, 'EUR');
//                 ~~~~~ Expected 2 arguments, but got 3.
lineTotal('4999', 2);
//        ~~~~~~ Argument of type 'string' is not assignable to parameter of type 'number'.
```

Notice the second one. Plain JavaScript happily ignores extra arguments, so a call with three arguments to a two-parameter function is legal JS. TypeScript treats it as a bug, because it almost always is one: the caller thinks the function uses that argument, and it doesn't.

### Return types: inferred, or promised

The return type is inferred from the `return` statements, just like a variable's type is inferred from its initializer. Hover `lineTotal` and you see:

```ts
function lineTotal(unitPriceCents: number, quantity: number): number
```

If there are several `return`s, the inferred type combines them. If nothing is returned, the return type is `void` (lesson 8 covers `void` in depth):

```ts
function findSku(skus: readonly string[], prefix: string) {
  for (const sku of skus) {
    if (sku.startsWith(prefix)) return sku;
  }
  return null;
} // (skus: readonly string[], prefix: string) => string | null

function logLine(message: string) {
  console.log(message);
} // (message: string) => void
```

You can also **annotate** the return type, after the parameter list. Then it is no longer a description of what the body happens to return; it is a promise that the body is checked against:

```ts
function vatCents(cents: number): number {
  return `${cents * 0.2}`;
//~~~~~~ Type 'string' is not assignable to type 'number'.
}
```

The compiler also checks that **every path** returns something:

```ts
function discountPercent(code: string): number {
//                                      ~~~~~~ Function lacks ending return statement and return type does not include 'undefined'.
  if (code === 'WELCOME10') {
    return 10;
  }
}
```

Without the annotation, that function would be inferred as returning `number | undefined`, and the mistake would only show up later, at some caller far away.

### When to annotate the return type

There is no single rule, but here is a good default:

- **Annotate** functions that other code depends on: exported functions, anything with more than a couple of `return`s, and functions whose return type is a tuple or a specific shape (lesson 3 showed that `[a, b]` is never inferred as a tuple). The error then appears *inside* the function, where the bug is.
- **Let it infer** for small local helpers and for callbacks (`prices.map((p) => p * 2)`), where an annotation is just noise.

The annotation also makes the function's contract readable without reading its body, which is exactly what a teammate (or you, in six months) wants.

### Function expressions and arrow functions

Everything above works the same for function expressions and arrow functions:

```ts
const double = (n: number) => n * 2;                      // (n: number) => number
const vat = function (cents: number): number {
  return Math.round(cents * 0.2);
};
const toEuros = (cents: number): string => (cents / 100).toFixed(2);
```

For an arrow function, the return type annotation goes after the parameter list and before the `=>`.

### Contextual typing: callbacks get their types for free

You already met *contextual typing* in lesson 2: when a function is passed somewhere that expects a specific function type, its parameters are typed from that context, and you don't annotate them:

```ts
const prices = [4999, 1999];
prices.map((p) => p.toFixed(2)); // p: number, from number[]
```

Without a context, there is nothing to infer from, so the usual rule applies:

```ts
const handler = function (p) { return p; };
//                        ~ Parameter 'p' implicitly has an 'any' type.
```

A good habit: **annotate parameters when you declare a function, never when you pass one**.

### Optional parameters

Add `?` after a parameter name to make it optional. Callers may leave it out, and inside the function its type includes `undefined`, exactly like an optional property in lesson 3:

```ts
function greet(name: string, title?: string): string {
  if (title !== undefined) {
    return `Hello, ${title} ${name}`; // title: string here
  }
  return `Hello, ${name}`;
}

greet('Ada');            // fine
greet('Ada', 'Dr.');     // fine
greet('Ada', undefined); // also fine: leaving it out and passing undefined are the same
```

Forget the check and the compiler reminds you:

```ts
function shout(title?: string) {
  return title.toUpperCase();
  //     ~~~~~ 'title' is possibly 'undefined'.
}
```

Optional parameters must come **after** all required ones, because arguments are matched by position:

```ts
function label(title?: string, name: string) {
//                             ~~~~ A required parameter cannot follow an optional parameter.
  return name;
}
```

### Default parameters

Very often "optional" really means "optional, and if you leave it out use this value". That is a **default parameter**:

```ts
function formatPrice(cents: number, currency = 'EUR'): string {
  return `${(cents / 100).toFixed(2)} ${currency}`;
}

formatPrice(4999);            // '49.99 EUR'
formatPrice(4999, 'MAD');     // '49.99 MAD'
formatPrice(4999, undefined); // '49.99 EUR': undefined triggers the default
formatPrice(4999, 42);
//                ~~ Argument of type 'number' is not assignable to parameter of type 'string'.
```

Three things to notice:

1. **No annotation is needed.** `currency` is inferred as `string` from the default, the same way `let currency = 'EUR'` would be (widened, lesson 2).
2. **Inside the function, `currency` is a plain `string`**, never `undefined`. No check needed. That is why a default is usually nicer than `?` plus a check.
3. **For callers, it is optional.** Hover `formatPrice` and you see `(cents: number, currency?: string) => string`.

You can't have both: `currency?: string = 'EUR'` is an error (`Parameter cannot have question mark and initializer.`), because the default already makes it optional.

A default parameter *can* come before a required one, but then it is only skipped by passing `undefined` explicitly, which is awkward. Put defaulted parameters last.

### Rest parameters

A **rest parameter** collects any number of arguments into an array. Its type is an array type:

```ts
function sumCents(...amounts: number[]): number {
  let total = 0;
  for (const amount of amounts) total += amount;
  return total;
}

sumCents();              // 0
sumCents(100, 200, 300); // 600
sumCents(100, '200');
//            ~~~~~ Argument of type 'string' is not assignable to parameter of type 'number'.
```

A rest parameter must be last, and must have an array (or tuple) type:

```ts
function bad(...amounts: number[], currency: string) {}
//           ~~~ A rest parameter must be last in a parameter list.
function bad2(...amounts: number) {}
//            ~~~~~~~~~~~~~~~~~~ A rest parameter must be of an array type.
```

Combine fixed parameters with a rest to require "at least one":

```ts
function tagList(primary: string, ...others: string[]): string {
  return [primary, ...others].join(', ');
}
```

Since the rest is just an array, `readonly` works too (`...amounts: readonly number[]`) if you want to promise not to touch it, though with a rest parameter the array is freshly created for every call, so it matters less than for a normal array parameter.

### Spreading arguments: arrays vs tuples

The spread syntax `...` also works at the **call** site. Spreading into a rest parameter is always fine:

```ts
const cartPrices = [4999, 1999, 8900];
sumCents(...cartPrices); // 15898
```

Spreading into **fixed** parameters is where lesson 3 pays off. A `number[]` could have any length, so the compiler cannot promise it fills exactly two parameters:

```ts
const pair = [4999, 2]; // number[]
lineTotal(...pair);
//        ~~~~~~~ A spread argument must either have a tuple type or be passed to a rest parameter.
```

Make it a tuple, and the length is known:

```ts
const keyboardLine: [unitPriceCents: number, quantity: number] = [4999, 2];
lineTotal(...keyboardLine); // 9998
```

The connection goes deeper: a rest parameter can have a **tuple** type, and then it means a fixed list of parameters. `(...args: [sku: string, quantity: number])` is the same contract as `(sku: string, quantity: number)`. You won't write that often by hand, but it is how the advanced lessons (generic functions, module 3) describe "the parameters of some other function".

### Destructured parameters

When a function takes an object, you often destructure it right in the parameter list. The type annotation goes **after the whole pattern**:

```ts
function shipLabel({ sku, quantity }: { sku: string; quantity: number }): string {
  return `${quantity} x ${sku}`;
}
```

Do not try to annotate inside the pattern. In a destructuring pattern, `:` means *rename*, not *type*:

```ts
function shipLabel2({ sku: string, quantity: number }) {
//                         ~~~~~~ Binding element 'string' implicitly has an 'any' type.
//                                           ~~~~~~ Binding element 'number' implicitly has an 'any' type.
}
```

That code destructures `sku` into a variable named `string`, and `quantity` into one named `number`. Both are untyped.

An "options object" with defaults combines destructuring, optional properties and a default for the whole parameter:

```ts
type PageOptions = { page?: number; pageSize?: number };

function paginate({ page = 1, pageSize = 20 }: PageOptions = {}): string {
  return `items ${(page - 1) * pageSize + 1} to ${page * pageSize}`;
}

paginate();               // 'items 1 to 20'
paginate({ page: 2 });    // 'items 21 to 40'
```

Options objects are the usual fix when a function has grown three or four optional parameters: callers name what they pass, and the order no longer matters.

### Function type expressions

Functions are values: you store them in variables, pass them as arguments, return them from other functions. So you need a way to write the **type** of a function. That is a *function type expression*:

```ts
type PriceRule = (cents: number) => number;
```

Read it as "a function that takes a `number` called `cents` and returns a `number`". It looks like an arrow function, but it is a type: there is no body, and the return type comes after `=>`.

Use it to annotate a variable, and the function on the right is contextually typed by it (no annotation on `cents` needed):

```ts
const tenOff: PriceRule = (cents) => cents - 1000;

const broken: PriceRule = (cents) => `${cents}`;
//                                   ~~~~~~~~~~ Type 'string' is not assignable to type 'number'.
```

Two details about function types:

- **Parameter names are documentation.** `(cents: number) => number` and `(price: number) => number` are the same type. Only the parameter *types* and their *positions* matter.
- **But the names are required.** `(number) => void` declares a parameter *named* `number` with an implicit `any` type:

  ```ts
  type Bad = (string) => void;
  //          ~~~~~~ Parameter has a name but no type. Did you mean 'arg0: string'?
  ```

### Callbacks: functions as parameters

A function type expression in a parameter position describes a **callback**:

```ts
function applyRules(cents: number, rules: readonly PriceRule[]): number {
  let result = cents;
  for (const rule of rules) {
    result = rule(result);
  }
  return result;
}

applyRules(5000, [(cents) => cents - 500, (cents) => Math.round(cents * 0.9)]); // 4050
```

You can write the function type inline too, which is common for one-off callbacks:

```ts
function countWhere(items: readonly number[], predicate: (item: number, index: number) => boolean): number {
  let count = 0;
  items.forEach((item, index) => {
    if (predicate(item, index)) count += 1;
  });
  return count;
}

countWhere([4999, 1999, 8900], (price) => price > 2000); // 2
```

Notice the call passes a callback with **one** parameter, while the type says it receives two. That is allowed: a function that ignores some of the arguments it is given is perfectly safe, which is why you can write `items.forEach((item) => ...)` without declaring `index` and the array. The reverse is an error, because the caller would never supply the extra argument:

```ts
const tooMany: PriceRule = (cents: number, currency: string) => cents;
//    ~~~~~~~ Type '(cents: number, currency: string) => number' is not assignable to type 'PriceRule'.
//              Target signature provides too few arguments. Expected 2 or more, but got 1.
```

Callback **parameter types** are checked too. Here the caller promises to pass `string | null` as the error, so a callback that only handles `string` is rejected:

```ts
function fetchStock(sku: string, done: (error: string | null, count: number) => void) {
  // ...
}

fetchStock('KB-104', (error: string, count) => {});
//                   ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ Argument of type '(error: string, count: number) => void' is not assignable to parameter of type '(error: string | null, count: number) => void'.
//                                                   Types of parameters 'error' and 'error' are incompatible.
//                                                     Type 'string | null' is not assignable to type 'string'.
//                                                       Type 'null' is not assignable to type 'string'.
```

Leave the annotation off (`(error, count) => {}`) and contextual typing gives you the right types automatically.

:::note[Preview: callbacks that return void]
A callback type that returns `void` means "I will ignore whatever you return", so a callback that *does* return a value is still accepted: `['KB-104'].forEach((sku) => skus.push(sku))` compiles even though `push` returns a number. Lesson 8 explains this rule and how it differs from `undefined`.
:::

### Functions that return functions

A function type can also be a **return** type. This is how you build configurable behaviour:

```ts
function percentOff(percent: number): PriceRule {
  return (cents) => Math.round(cents * (1 - percent / 100)); // cents: number, from PriceRule
}

const tenPercent = percentOff(10); // PriceRule
applyRules(5000, [tenPercent, percentOff(5)]); // 4275
```

The returned arrow function is contextually typed by the return type annotation, so `cents` needs no annotation. Without the `PriceRule` annotation, you would have to write `(cents: number) => ...` yourself.

:::tip[Call signatures]
If a function also carries properties, a function type expression cannot express that. Use an object type with a *call signature*: `type Formatter = { (cents: number): string; currency: string }`. Note the `:` instead of `=>`. You will meet these again when reading library `.d.ts` files (lesson 16).
:::

### Overloads: several call shapes, one implementation

Some functions can be called in genuinely different ways. A date helper might take either a timestamp, or a year, month and day. With one signature you would write:

```ts
function makeDate(yearOrTimestamp: number, month?: number, day?: number): Date
```

But that also accepts `makeDate(2026, 12)`, which means nothing. **Overloads** list the legal call shapes explicitly. You write several *overload signatures* (no body), followed by one *implementation*:

```ts
function makeDate(timestamp: number): Date;
function makeDate(year: number, month: number, day: number): Date;
function makeDate(yearOrTimestamp: number, month?: number, day?: number): Date {
  if (month !== undefined && day !== undefined) {
    return new Date(yearOrTimestamp, month - 1, day);
  }
  return new Date(yearOrTimestamp);
}

makeDate(1765843200000); // fine: overload 1
makeDate(2026, 12, 15);  // fine: overload 2
makeDate(2026, 12);
// ~~~~~~~~~~~~~~~~~~ No overload expects 2 arguments, but overloads do exist that expect either 1 or 3 arguments.
```

The rules:

1. **Callers only see the overload signatures.** The implementation signature (the last one, with the body) is invisible from outside. Hover `makeDate` and your editor shows "+1 overload".
2. **The implementation must be compatible with every overload.** It usually has wider types and more optional parameters, because it has to handle all the shapes. If an overload asks for something the implementation can't accept, you get `This overload signature is not compatible with its implementation signature.`
3. **The signatures must be next to each other**, with the implementation immediately after. Otherwise: `Function implementation is missing or not immediately following the declaration.`
4. **Overloads are checked top to bottom**, and the first one that matches wins. Put the most specific ones first.

Overloads are a compile-time feature only. At runtime there is exactly one function (the implementation), and its body has to work out which shape it was called with, here by checking `month !== undefined`.

### Overloads can return different types

The killer feature of overloads is that **each shape can have its own return type**:

```ts
function parsePrices(text: string): number;
function parsePrices(text: string, asList: true): number[];
function parsePrices(text: string, asList?: boolean): number | number[] {
  return asList === true ? text.split(',').map(Number) : Number(text);
}

const one = parsePrices('42');          // number
const many = parsePrices('1,2,3', true); // number[]
```

(`true` as a type means "only the value `true`": a *literal type* from lesson 2. Lesson 5 explores literal types and unions properly.)

### Prefer optional parameters to overloads

Overloads are powerful, but heavier to read and maintain, and they have a subtle limitation: a call must match **one** overload as a whole. If the overloads differ only in a parameter's type, a caller who has a value that could be either can't call the function at all:

```ts
function size(text: string): number;
function size(items: number[]): number;
function size(value: string | number[]): number {
  return value.length;
}

declare const input: string | number[];
size(input);
// ~~~~~~~~ No overload matches this call.
//            The last overload gave the following error.
//              Argument of type 'string | number[]' is not assignable to parameter of type 'number[]'.
//                Type 'string' is not assignable to type 'number[]'.
```

(`declare const` declares a variable's type without a value, handy for examples like this one.) A single signature `size(value: string | number[]): number` accepts all three cases. So the rule of thumb from the Handbook is: **use optional parameters or union types when you can, and overloads only when the shapes really differ**: a different number of parameters that must go together, or a return type that depends on the arguments.

## Tutorial: a typed checkout calculator

Let's build the price pipeline for the shop's checkout. Create `src/checkout.ts` in your `ts-playground` project and hover as you go.

### Step 1: the data and a simple function

```ts title="src/checkout.ts"
type CartLine = { sku: string; title: string; unitPriceCents: number; quantity: number };

function lineTotal(line: CartLine): number {
  return line.unitPriceCents * line.quantity;
}

function subtotal(lines: readonly CartLine[]): number {
  let total = 0;
  for (const line of lines) total += lineTotal(line);
  return total;
}
```

Both parameters are annotated (there is nothing to infer from), and so are the return types, because the rest of the file depends on them.

### Step 2: price rules as values

Discounts are not hard-coded: marketing changes them every week. Model a discount as a function that takes a price and returns a new price:

```ts title="src/checkout.ts"
type PriceRule = (cents: number) => number;

function percentOff(percent: number): PriceRule {
  return (cents) => Math.round(cents * (1 - percent / 100));
}

function flatOff(amountCents: number): PriceRule {
  return (cents) => Math.max(0, cents - amountCents);
}
```

`percentOff(10)` is not a price: it is a *rule*, which you can store in a list and apply later. Hover it: `PriceRule`.

### Step 3: apply any number of rules with a rest parameter

```ts title="src/checkout.ts"
function applyRules(cents: number, ...rules: PriceRule[]): number {
  let result = cents;
  for (const rule of rules) result = rule(result);
  return result;
}
```

Callers can pass zero, one or many rules: `applyRules(5000)`, `applyRules(5000, percentOff(10), flatOff(500))`. Try `applyRules(5000, 10)` and read the error: a `number` is not a `PriceRule`.

### Step 4: shipping with an optional parameter and a default

```ts title="src/checkout.ts"
function shippingCents(subtotalCents: number, freeFromCents = 5000, express?: boolean): number {
  if (subtotalCents >= freeFromCents && express !== true) return 0;
  return express === true ? 1500 : 590;
}
```

`freeFromCents` is a `number` inside the function, never `undefined`. `express` is `boolean | undefined`, so we compare with `true`, which treats "left out" as "not express".

### Step 5: format money, with overloads

The receipt prints amounts either in one currency, or as a converted amount. Two shapes, one function:

```ts title="src/checkout.ts"
function formatMoney(cents: number): string;
function formatMoney(cents: number, currency: string, rate: number): string;
function formatMoney(cents: number, currency?: string, rate?: number): string {
  if (currency !== undefined && rate !== undefined) {
    return `${((cents / 100) * rate).toFixed(2)} ${currency}`;
  }
  return `${(cents / 100).toFixed(2)} EUR`;
}
```

A currency without a rate would be a bug, and `formatMoney(4999, 'MAD')` is now rejected: `No overload expects 2 arguments, but overloads do exist that expect either 1 or 3 arguments.`

### Step 6: put it together

```ts title="src/checkout.ts"
const cart: CartLine[] = [
  { sku: 'KB-104', title: 'Keyboard', unitPriceCents: 4999, quantity: 1 },
  { sku: 'MS-201', title: 'Mouse', unitPriceCents: 1999, quantity: 2 },
];

const weeklyRules: PriceRule[] = [percentOff(10), flatOff(500)];

const sub = subtotal(cart);
const discounted = applyRules(sub, ...weeklyRules);
const shipping = shippingCents(discounted);

console.log(`Subtotal: ${formatMoney(sub)}`);
console.log(`After discounts: ${formatMoney(discounted)}`);
console.log(`Shipping: ${formatMoney(shipping)}`);
console.log(`Total: ${formatMoney(discounted + shipping)} (${formatMoney(discounted + shipping, 'MAD', 10.8)})`);
```

`...weeklyRules` spreads an array into the rest parameter, which is always allowed.

### Step 7: run it

```bash
npx tsc --noEmit && node src/checkout.ts
```

```text
Subtotal: 89.97 EUR
After discounts: 75.97 EUR
Shipping: 0.00 EUR
Total: 75.97 EUR (820.48 MAD)
```

Now break things on purpose: call `subtotal()` with no argument, change `percentOff` to return a number, move `express?` before `freeFromCents`. Every mistake is reported at the line where it happens.

## Worked examples

### Example 1: the default that changed the type

```ts
function repeatSku(sku: string, times = 1) {
  return Array(times).fill(sku);
}

repeatSku('KB-104', '3');
//                  ~~~ Argument of type 'string' is not assignable to parameter of type 'number'.
```

There is no annotation on `times`, yet passing a string is an error. The default `1` gave `times` the type `number`, and callers see it as `times?: number`. A default value is both an implementation detail (what happens when the argument is missing) and a type annotation in disguise. If the default should accept more than its own type, annotate explicitly: `times: number | string = 1`.

### Example 2: `map(parseInt)` compiles, and is still wrong

```ts
const quantities = ['10', '10', '10'].map(parseInt);
console.log(quantities); // [10, NaN, 2]
```

No error, and a wrong result. `map` calls its callback with `(value, index, array)`, and `parseInt`'s signature is `(string: string, radix?: number) => number`. The index fits the optional `radix` parameter perfectly, so the types line up: `parseInt('10', 0)`, `parseInt('10', 1)`, `parseInt('10', 2)`. The compiler checks that the *types* are compatible, not that the *meaning* of each position matches. The fix is to say what you mean:

```ts
const quantities = ['10', '10', '10'].map((text) => parseInt(text, 10)); // [10, 10, 10]
// or: .map(Number)
```

Passing a function by name is safe when its parameters were designed for that callback; otherwise, wrap it in an arrow function.

### Example 3: a callback whose return type was too loose

```ts
type Validator = (value: string) => boolean;

const notEmpty: Validator = (value) => value.length;
//                                     ~~~~~~~~~~~~ Type 'number' is not assignable to type 'boolean'.
```

JavaScript developers often rely on truthiness: `0` is falsy, so "returning the length" would work in an `if`. The function type makes the contract explicit, so the compiler insists on a real `boolean`: `value.length > 0`. That matters when someone later writes `validators.every((v) => v(input) === true)`.

### Example 4: an options object instead of a row of optionals

```ts
function searchProducts(query: string, limit?: number, inStockOnly?: boolean, sortBy?: string) {
  // ...
}

searchProducts('keyboard', undefined, true); // what was the undefined for?
```

Three optional parameters in a row force callers to pad with `undefined` and remember positions. An options object fixes both:

```ts
type SearchOptions = { limit?: number; inStockOnly?: boolean; sortBy?: string };

function searchProducts(query: string, { limit = 20, inStockOnly = false, sortBy = 'relevance' }: SearchOptions = {}) {
  return `${query}: ${limit} results, in stock only: ${inStockOnly}, sorted by ${sortBy}`;
}

searchProducts('keyboard', { inStockOnly: true });
```

Inside the function every option is a plain value with a default. Callers name only what they care about, and a typo such as `{ inStock: true }` is caught as an unknown property (lesson 3).

## Common pitfalls

- **Annotating inside a destructuring pattern.** `({ sku: string })` renames `sku` to `string`. The type goes after the pattern: `({ sku }: { sku: string })`.
- **Writing `(number) => void` in a function type.** Parameter names are required in function types; this declares a parameter *named* `number` of type `any`. Write `(value: number) => void`.
- **Optional parameter, then forgetting it can be `undefined`.** Inside the function, `title?: string` is `string | undefined`. If a fallback exists, use a default parameter instead and the check disappears.
- **Spreading an array into fixed parameters.** `fn(...arr)` needs a tuple type for `arr` unless `fn` takes a rest parameter. Annotate the tuple (lesson 3).
- **Passing functions by name without checking their parameters.** `map(parseInt)` passes the index as the radix. Wrap in an arrow function when the callback's extra arguments mean something else.
- **Reaching for overloads too early.** If the shapes differ only by optional trailing parameters, or the parameter can just be a union, one signature is clearer and accepts more callers. Use overloads when parameters must go together or the return type depends on the call.
- **Relying on an inferred return type for exported functions.** A missing `return` in one branch silently widens the type to `... | undefined`, and the error shows up at the callers. Annotate the return type, and the error appears in the function.

## Exercises

The exercises live in [`exercises/004-functions/`](https://github.com/filippolcr/typescript-master/tree/main/exercises/004-functions). Open `exercise.ts` in your editor and work top to bottom. When it type-checks, run it:

```bash
node exercises/004-functions/exercise.ts
```

Every `✓` line means a runtime check passed; a thrown `✗` tells you which one failed.

1. **Read the compiler's mind.** Predict the full type of five functions (a default parameter, two different returns, a rest parameter, an arrow function and a function with no `return`) and write each as a function type expression.
2. **Annotate the contracts.** Add parameter and return types to three functions so that the calls compile: an optional flag, a default greeting, and an optional middle name that is in the wrong position.
3. **Rest and spread.** Turn an array parameter into a rest parameter, make a spread into fixed parameters compile by fixing the *data*, and write a function that requires at least one tag.
4. **Rules as values.** Define `PriceRule`, write two functions that return rules, apply any number of them with a rest parameter, and type a callback that receives an item and its index.
5. **Stretch: overloads.** Add two overload signatures to `range` so that `range(end)` and `range(start, end, step?)` are allowed and `range(10, undefined, 2)` is not. A `@ts-expect-error` comment (it marks the next line as *supposed* to fail, and becomes an error itself if the line compiles) tells you when you are done.

<details>
<summary>Hints</summary>

- Exercise 1: a defaulted parameter is optional for callers. Parameter names in the type don't have to match. A function with no `return` returns `void`.
- Exercise 2: `express?: boolean`, `greeting = 'Welcome back'` (no annotation needed), and move `middle` to the end of the list because the checks call `fullName(first, last, middle?)`.
- Exercise 3: `...amounts: number[]`. Annotate `keyboardLine` as a labeled tuple `[unitPriceCents: number, quantity: number]`. For `tagList`, combine a normal parameter with a rest.
- Exercise 4: `type PriceRule = (cents: number) => number`. The returned arrow functions get `cents` typed from the `PriceRule` return type. The predicate is `(item: number, index: number) => boolean`.
- Exercise 5: two signatures ending in `;` with no body, directly above the implementation: one with just `end`, one with `start`, `end` and an optional `step`. Leave the implementation as it is.

</details>

<details>
<summary>Solution</summary>

See [`solution.ts`](https://github.com/filippolcr/typescript-master/blob/main/exercises/004-functions/solution.ts). The key points:

1. `(cents: number, currency?: string) => string`, `(skus: readonly string[], prefix: string) => string | null`, `(label: string, ...skus: string[]) => string[]`, `(value: number) => number` (any parameter name works), and `(message: string, level?: string) => void`.
2. `shippingCents(weightGrams: number, express?: boolean): number`, `welcomeMessage(name: string, greeting = 'Welcome back'): string`, and `fullName(first: string, last: string, middle?: string): string`.
3. `sumCents(...amounts: number[])`; `const keyboardLine: [unitPriceCents: number, quantity: number] = [4999, 2]`; `tagList(primary: string, ...others: string[])` returning `[primary, ...others].join(', ')`.
4. `percentOff` returns `(cents) => Math.round(cents * (1 - percent / 100))`, `flatOff` returns `(cents) => Math.max(0, cents - amountCents)`, `applyRules(cents: number, ...rules: PriceRule[])` loops over the rules, and `predicate: (item: number, index: number) => boolean`.
5. `function range(end: number): number[];` and `function range(start: number, end: number, step?: number): number[];` above the unchanged implementation. `range(10, undefined, 2)` now matches neither overload, because the second one requires `end` to be a `number`.

</details>

## Recap

- Annotate parameters (there is nothing to infer from); let callbacks get their parameter types from context. Every call is checked for argument count and types.
- Return types are inferred from `return` statements. Annotate them on functions others depend on, so mistakes like a missing `return` are reported inside the function.
- `param?: T` is optional and reads as `T | undefined`; `param = value` is optional for callers but always defined inside. Both go after required parameters. `...rest: T[]` collects any number of arguments.
- Spreading into fixed parameters needs a tuple; spreading into a rest parameter always works. Destructured parameters are typed after the pattern.
- `(cents: number) => number` is a function type expression: use it for callbacks, stored functions and functions that return functions. Names are documentation; fewer callback parameters are fine, more are not.
- Overloads list the legal call shapes above one implementation that callers never see. Prefer optional parameters or unions unless the shapes genuinely differ.

## Further reading

- [TypeScript Handbook: More on Functions](https://www.typescriptlang.org/docs/handbook/2/functions.html) (function type expressions, optional parameters, overloads, rest parameters)
- [TypeScript Handbook: Everyday Types, Functions](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#functions)
- [TypeScript Handbook: Do's and Don'ts (overloads and callbacks)](https://www.typescriptlang.org/docs/handbook/declaration-files/do-s-and-don-ts.html)
- [TSConfig reference: noImplicitAny](https://www.typescriptlang.org/tsconfig/#noImplicitAny)
- [MDN: Default parameters](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Default_parameters) and [rest parameters](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/rest_parameters)

**Next lesson:** *Union and literal types*, where a value can be one of several shapes, string and number literals become types, and `as const` keeps your literals precise.
