---
title: Why TypeScript, and your first compile
number: 1
module: foundations
description: What TypeScript actually adds to JavaScript, what happens to your types at runtime, and how to compile and run your first typed program.
publishedAt: 2026-12-13
duration: 45
tags: [tsc, tsconfig, type-erasure, node]
tsVersion: '7.0'
---

## Why this matters

TypeScript is JavaScript with a **static type checker** bolted on in front. Before your code runs, the checker reads it, builds a model of what every value can be, and refuses code that would misuse a value. You get a large class of bugs caught while you type, instead of in production at 3 AM.

Everything else you will learn in this course (generics, conditional types, type-level parsers) is just ways of describing your program to that checker more precisely. So the very first mental model to get right is: **what does TypeScript check, and what does it leave alone?**

By the end of this lesson you will be able to:

- explain the difference between static and dynamic typing with an example,
- describe *type erasure* and predict what JavaScript a `.ts` file compiles to,
- create a project with `tsc` and a `tsconfig.json`,
- run a TypeScript file directly with Node.js.

## The concept

### Dynamic vs static typing

JavaScript is *dynamically typed*: types belong to **values**, and are only checked when an operation actually runs.

```js
function total(price, quantity) {
  return price * quantity;
}

total(9.99, '3');   // 29.97  (the string is silently coerced)
total(9.99);        // NaN    (quantity is undefined)
total('9.99', 'x'); // NaN
```

Nothing stops you from writing these calls. You find out when a customer sees `NaN` on their invoice.

TypeScript is *statically typed*: types also belong to **variables, parameters and expressions**, and are checked **before** the program runs, by reading the source code.

```ts
function total(price: number, quantity: number): number {
  return price * quantity;
}

total(9.99, '3');
//          ~~~ Argument of type 'string' is not assignable to parameter of type 'number'.
total(9.99);
// ~~~~~~~~ Expected 2 arguments, but got 1.
```

The `: number` parts are **type annotations**. They are a promise you make about a value, and the checker holds every caller to it.

> **Key idea.** TypeScript does not make JavaScript a different language at runtime. It is a *design-time* tool that rejects programs it can prove are inconsistent.

### Type erasure: types disappear at runtime

When TypeScript compiles your code, it **removes every type** and outputs plain JavaScript. This is called *type erasure*.

```ts
// input: greet.ts
interface User {
  name: string;
  age: number;
}

function greet(user: User): string {
  return `Hello, ${user.name}!`;
}
```

```js
// output: greet.js
function greet(user) {
  return `Hello, ${user.name}!`;
}
```

The `interface` is gone. The annotations are gone. Three consequences follow, and they explain many beginner surprises:

1. **You cannot check a type at runtime.** `if (x instanceof User)` does not work for an interface, because `User` does not exist in the output.
2. **Types do not validate external data.** If you `JSON.parse` an API response and annotate it as `User`, TypeScript *trusts you*. If the server sends `{ "nme": 42 }`, your types are lying. (We will fix this properly in the runtime validation lesson.)
3. **Type errors do not change the output.** By default `tsc` still emits JavaScript even if there are type errors. The checker reports; it does not alter behavior.

### Static checking is more than types

The checker also catches things that are not "wrong types" in the narrow sense:

```ts
const user = { name: 'Ada', role: 'admin' };

user.nmae;
//   ~~~~ Property 'nmae' does not exist on type '{ name: string; role: string; }'.
//        Did you mean 'name'?

if (user.role === 'admn') {}  // fine for now; later lessons make this an error too

Math.round(4.6).toUppercase();
//              ~~~~~~~~~~~ Property 'toUppercase' does not exist on type 'number'.
```

Typos, wrong method names, missing arguments, forgetting to handle `undefined`: the checker sees them all, and your editor shows them instantly.

### Inference: you write fewer types than you think

You rarely annotate everything. TypeScript **infers** types from values:

```ts
let count = 0;        // inferred: number
const name = 'Ada';   // inferred: "Ada" (a literal type, because const never changes)
const nums = [1, 2];  // inferred: number[]

count = 'zero';
// ~~~ Type 'string' is not assignable to type 'number'.
```

A good rule of thumb that you will refine in lesson 2: **annotate function parameters and public boundaries; let inference handle the rest.**

## Tutorial: your first TypeScript project

Let's set up a real project from an empty folder. You need Node.js 22.18 or newer (`node --version`).

### Step 1: create the project

```bash
mkdir ts-playground && cd ts-playground
npm init -y
npm install --save-dev typescript
npx tsc --version
```

Since TypeScript 7, the `tsc` you just installed is the **native compiler** (rewritten in Go), roughly ten times faster than the old JavaScript one. The language is the same; we will look at what changed in the TypeScript 7 lesson.

### Step 2: create a `tsconfig.json`

```bash
npx tsc --init
```

This writes a `tsconfig.json` with sensible modern defaults. Replace it with this minimal version so you understand every line:

```jsonc
{
  "compilerOptions": {
    "target": "es2023",         // which JavaScript version to output
    "module": "nodenext",       // how imports/exports work (Node's rules)
    "strict": true,             // turn on all strict checks. Always do this.
    "outDir": "dist",           // where compiled .js files go
    "rootDir": "src",           // where your .ts files live
    "sourceMap": true           // map errors in .js back to your .ts lines
  },
  "include": ["src"]
}
```

`strict: true` is non-negotiable for learning. Without it, TypeScript lets many unsafe things slide (for example, parameters silently become `any`).

### Step 3: write some code

Create `src/invoice.ts`:

```ts
type LineItem = {
  description: string;
  unitPrice: number;
  quantity: number;
};

function lineTotal(item: LineItem): number {
  return item.unitPrice * item.quantity;
}

function invoiceTotal(items: LineItem[]): number {
  return items.reduce((sum, item) => sum + lineTotal(item), 0);
}

const items: LineItem[] = [
  { description: 'Keyboard', unitPrice: 49.9, quantity: 1 },
  { description: 'Mouse', unitPrice: 19.5, quantity: 2 },
];

console.log(`Total: ${invoiceTotal(items).toFixed(2)}`);
```

### Step 4: type-check and compile

```bash
npx tsc            # check + emit JavaScript into dist/
node dist/invoice.js
# Total: 88.90
```

Open `dist/invoice.js`. Notice that `type LineItem` and every `: number` are gone. That is type erasure in action.

Now introduce a bug: change `quantity: 2` to `quantity: '2'` and run `npx tsc` again.

```text
src/invoice.ts:16:52 - error TS2322: Type 'string' is not assignable to type 'number'.
```

Read the error carefully: file, line, column, an error code (`TS2322`), and a message. Error codes are searchable, and learning to read these messages is half of becoming fluent.

### Step 5: useful compiler modes

| Command | What it does |
| --- | --- |
| `npx tsc` | Type-check and emit JavaScript |
| `npx tsc --noEmit` | Type-check only (what most projects run in CI) |
| `npx tsc --watch` | Re-check on every save |
| `npx tsc --noEmitOnError` | Refuse to emit if there are errors |

### Step 6: run TypeScript directly with Node

Modern Node.js can run `.ts` files directly by **stripping** the types (erasure again, done on the fly):

```bash
node src/invoice.ts
# Total: 88.90
```

Important: Node **does not type-check**. It only deletes the annotations. A file full of type errors still runs. That is why real projects pair it with `tsc --noEmit` in the editor and in CI. Node's type stripping also only supports *erasable* syntax: features like `enum` that generate runtime code are rejected (lesson 11 covers why that matters).

### Step 7: the Playground

For quick experiments, use the [TypeScript Playground](https://www.typescriptlang.org/play). Hover over any variable to see its inferred type, and open the **.JS** tab to see the erased output. Use it constantly during this course.

## Worked examples

### Example 1: catching a real-world bug

```ts
type User = { id: number; email: string; nickname?: string };

function displayName(user: User): string {
  return user.nickname.toUpperCase();
  //     ~~~~~~~~~~~~~ 'user.nickname' is possibly 'undefined'.
}
```

The `?` makes `nickname` optional, so its type is `string | undefined`. The checker forces you to handle the missing case:

```ts
function displayName(user: User): string {
  return (user.nickname ?? user.email).toUpperCase();
}
```

In plain JavaScript this is a `TypeError: Cannot read properties of undefined` waiting to happen.

### Example 2: types as documentation

Compare these two signatures:

```js
function schedule(task, when, opts) { /* ... */ }
```

```ts
function schedule(
  task: () => Promise<void>,
  when: Date,
  opts?: { retries?: number; timeoutMs?: number },
): { cancel(): void } {
  /* ... */
}
```

Without reading the body, you know exactly what to pass and what you get back. Your editor autocompletes `opts.` with `retries` and `timeoutMs`. Types are documentation that can never go stale, because the compiler verifies them.

### Example 3: what TypeScript cannot know

```ts
type Product = { id: number; price: number };

const data = JSON.parse('{"id": 1, "price": "free"}') as Product;
//                                                      ^^ we *told* TS it's a Product
data.price.toFixed(2); // compiles fine... and crashes at runtime: toFixed is not a function
```

`JSON.parse` returns `any`, and `as Product` is an assertion: you overruled the checker. At a trust boundary (network, files, user input), types are only as good as your validation. Remember this example; we will come back to it.

## Common pitfalls

- **Thinking types exist at runtime.** They do not. Anything you need at runtime (checking a value's shape, listing allowed options) must be a real JavaScript value.
- **Forgetting `strict: true`.** Non-strict TypeScript hides exactly the bugs you want to catch.
- **Using `as` to silence errors.** An assertion tells the checker "trust me". Prefer fixing the types; reach for `as` only when you genuinely know more than the compiler.
- **Assuming `node file.ts` checks types.** It does not. Run `tsc --noEmit`.
- **Annotating everything.** `const x: number = 5` is noise. Let inference work and annotate boundaries.

## Exercises

The exercises live in [`exercises/001-why-typescript/`](https://github.com/filippolcr/typescript-master/tree/main/exercises/001-why-typescript). Open `exercise.ts` in your editor: every red squiggle is something to fix. Run it with `node exercises/001-why-typescript/exercise.ts` once it type-checks.

1. **Find the bugs.** `exercise.ts` contains a small shopping-cart module written in "JavaScript style". Add type annotations to every function parameter so that the three hidden bugs become compile errors, then fix them.
2. **Predict the output.** Before compiling, write down the JavaScript that `tsc` will emit for the `Discount` type and the `applyDiscount` function. Then check in the Playground's `.JS` tab.
3. **Strict mode.** Set `"strict": false` in your playground project and re-compile the `displayName` example above. What happens to the error? Why is that dangerous?
4. **Stretch.** Make `applyDiscount` reject percentages outside 0 to 100 at *runtime*, and explain in a comment why the type `number` alone cannot do this.

<details>
<summary>Hints</summary>

- Bug 1 is about a value that might be missing.
- Bug 2 is about a string sneaking into arithmetic.
- Bug 3 is a typo the checker can only see once the parameter has a type.
- For exercise 2: remember that *all* type-only syntax is erased.

</details>

<details>
<summary>Solution</summary>

See [`solution.ts`](https://github.com/filippolcr/typescript-master/blob/main/exercises/001-why-typescript/solution.ts). For exercise 2, the `Discount` type disappears completely, and `applyDiscount` keeps only its parameter names:

```js
function applyDiscount(total, discount) {
  return total - (total * discount.percent) / 100;
}
```

For exercise 3, with `strict: false` the `strictNullChecks` flag is off, so `nickname` is treated as plain `string` and the crash is no longer reported.

</details>

## Recap

- TypeScript = JavaScript + a static checker that runs **before** your code.
- Types are **erased**: the output is plain JavaScript, and nothing about types exists at runtime.
- `tsc` checks and compiles; `tsconfig.json` configures it; always use `strict: true`.
- Node.js can run `.ts` files by stripping types, but it does **not** type-check.
- Annotate boundaries, let inference do the rest, and be suspicious of `as` and of external data.

## Further reading

- [TypeScript Handbook: The Basics](https://www.typescriptlang.org/docs/handbook/2/basic-types.html)
- [TSConfig reference](https://www.typescriptlang.org/tsconfig/)
- [Node.js: Running TypeScript natively](https://nodejs.org/en/learn/typescript/run-natively)

**Next lesson:** *Primitive types and type inference*, where you learn exactly when TypeScript infers `string` vs `"hello"`, and when you should write annotations yourself.
