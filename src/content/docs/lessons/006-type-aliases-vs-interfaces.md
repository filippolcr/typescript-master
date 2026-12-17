---
title: Type aliases vs interfaces
number: 6
module: foundations
description: Name types with type aliases and interfaces, build bigger shapes from smaller ones with extends, see what declaration merging does, and learn a simple rule for choosing between the two.
publishedAt: 2026-12-17
duration: 50
tags: [type-aliases, interfaces, extends, declaration-merging, object-types]
tsVersion: '7.0'
---

## Why this matters

Since lesson 1 you have been writing `type Product = { ... }` to give object shapes a name. Open almost any real TypeScript codebase, though, and you will also see this:

```ts
interface Product {
  sku: string;
  name: string;
  priceCents: number;
}
```

Two keywords that seem to do the same job is confusing, and the internet is full of strong opinions about which one is "right". The truth is calmer: for plain object shapes they are almost interchangeable, and the differences that remain are small, specific and easy to learn. Knowing them pays off quickly:

- You can read any codebase or library typing without wondering whether `interface` means something deeper than `type`.
- You can grow a domain model by **extending** small shapes (`CatalogItem` into `PhysicalProduct` and `DigitalProduct`) instead of copy-pasting properties, so a new field is added in one place.
- You get a clearer compiler error when an extension contradicts its base, instead of a type that silently becomes useless.
- You know why two declarations with the same name are sometimes an error and sometimes quietly **merge**, a behavior that is great for extending library types and surprising everywhere else.

By the end of this lesson you will be able to:

- explain what a type alias is, and name any type with one (objects, unions, tuples, functions),
- declare interfaces, and know that they can only describe object shapes,
- extend interfaces with `extends` (including from several bases and from type aliases), and read the error when an extension is incompatible,
- combine type aliases with `&` as a preview of intersections, and see how they fail differently from `extends`,
- recognize declaration merging and when it happens,
- choose between `type` and `interface` with a simple, defensible rule.

## The concept

### A type alias is a name, nothing more

A **type alias** gives a name to a type. The part on the right of the `=` can be *any* type you have seen so far:

```ts
type Sku = string;                                         // a primitive
type Currency = 'EUR' | 'USD' | 'MAD';                     // a literal union (lesson 5)
type Coordinates = [lat: number, lng: number];             // a tuple (lesson 3)
type PriceRule = (cents: number) => number;                // a function type (lesson 4)
type Product = { sku: Sku; name: string; priceCents: number }; // an object type
```

The important word is **name**. An alias does not create a new, separate type; it is just a shorter way to write the type on the right. `Sku` and `string` are completely interchangeable:

```ts
type Sku = string;

const sku: Sku = 'KB-104';
const plain: string = sku; // fine: Sku *is* string
const another: Sku = plain; // fine in the other direction too
```

So a `Sku` alias documents intent, but it will not stop you from passing a customer name where a SKU is expected. (Making types that really are distinct, called *branded* types, comes much later in the course.)

### An interface describes an object shape

An **interface** is a second way to name an object shape. There is no `=`, and the body is a list of members, exactly like an object type literal:

```ts
interface Product {
  readonly sku: string;
  name: string;
  priceCents: number;
  discountPercent?: number;
}
```

Everything you learned about object types in lesson 3 works inside an interface: `readonly` and optional (`?`) properties, nested objects, arrays and tuples as property types, union property types. Members can be separated by `;`, `,` or line breaks, just like in an object type literal.

Interfaces can also describe **methods**. Both of these spellings are allowed:

```ts
interface PriceFormatter {
  currency: string;
  format(cents: number): string;            // method syntax
  formatRange: (from: number, to: number) => string; // property holding a function
}
```

The two spellings behave the same for everyday use. (There is one subtle difference in how strictly their parameters are checked; lesson 9 covers assignability and the bigger picture.)

### For object shapes, they are interchangeable

Here is the key fact: TypeScript compares object types **by their structure**, not by their name. An interface and a type alias with the same members describe exactly the same values, and you can assign one to the other freely:

```ts
interface ProductInterface {
  sku: string;
  name: string;
  priceCents: number;
}

type ProductAlias = {
  sku: string;
  name: string;
  priceCents: number;
};

const fromInterface: ProductInterface = { sku: 'KB-104', name: 'Keyboard', priceCents: 4999 };
const asAlias: ProductAlias = fromInterface;   // fine
const backAgain: ProductInterface = asAlias;   // fine
```

Errors read the same way too. A missing property is reported against the name you used:

```ts
interface Customer {
  id: string;
  name: string;
}

const ada: Customer = { id: 'C-1' };
//    ~~~ Property 'name' is missing in type '{ id: string; }' but required in type 'Customer'.
```

So for "an object with these properties", either keyword works. The differences are all at the edges, and the rest of this section walks through them.

### What only a type alias can do

An interface **must** be an object shape. You cannot write an interface for a union, a primitive, a literal or a tuple:

```ts
interface Currency = 'EUR' | 'USD';
//                 ~ '{' expected.
```

That is a syntax error, not a type error: the grammar of `interface` simply has no `=`. Whenever the thing you want to name is *not* a plain object shape, `type` is your only option:

```ts
type Currency = 'EUR' | 'USD' | 'MAD';
type Coordinates = [lat: number, lng: number];
type PriceRule = (cents: number) => number;
type ProductOrNull = Product | null;
```

Later in the course you will build types *out of* other types (mapped types, conditional types). Those are type-alias-only too.

:::note[Interfaces can describe callable objects]
Lesson 4 previewed *call signatures*: `type Formatter = { (cents: number): string; currency: string }`. Because that is an object shape, it can be written as an interface as well: `interface Formatter { (cents: number): string; currency: string }`. For a plain function type, though, `type PriceRule = (cents: number) => number` is far more readable.
:::

### Extending an interface

The main reason interfaces exist is **extension**. `interface B extends A` means "B has everything A has, plus these members":

```ts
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

const keyboard: PhysicalProduct = {
  sku: 'KB-104',
  name: 'Keyboard',
  priceCents: 4999,
  weightGrams: 820,
};
```

`PhysicalProduct` has four properties: three inherited, one of its own. Leave one out and the error names the extended interface:

```ts
const mouse: PhysicalProduct = { sku: 'MS-201', name: 'Mouse', priceCents: 1999 };
//    ~~~~~ Property 'weightGrams' is missing in type '{ sku: string; name: string; priceCents: number; }' but required in type 'PhysicalProduct'.
```

Because typing is structural, a `PhysicalProduct` can be passed anywhere a `CatalogItem` is expected: it has every property a `CatalogItem` needs (and a few more). That is how you write one function that works for every kind of product:

```ts
function priceLabel(item: CatalogItem): string {
  return `${item.name}: ${(item.priceCents / 100).toFixed(2)} EUR`;
}

priceLabel(keyboard); // fine: a PhysicalProduct is a CatalogItem
```

### Extending several bases, and extending type aliases

An interface can extend **several** bases at once, separated by commas:

```ts
interface Timestamped {
  createdAt: string;
}

interface Review extends CatalogItem, Timestamped {
  rating: 1 | 2 | 3 | 4 | 5;
}
```

And it can extend a **type alias**, as long as that alias is an object type:

```ts
type Entity = { readonly id: string };

interface Customer extends Entity {
  name: string;
}

const ada: Customer = { id: 'C-1', name: 'Ada' }; // id comes from Entity
```

What it cannot extend is a union. An interface needs to know its exact list of members, and a union says "one of several lists":

```ts
type Status = 'pending' | 'paid';
interface StatusBox extends Status {}
//                          ~~~~~~ An interface can only extend an object type or intersection of object types with statically known members.

type Shipping = { method: 'standard' } | { method: 'express'; deadline: string };
interface Parcel extends Shipping {}
//                       ~~~~~~~~ An interface can only extend an object type or intersection of object types with statically known members.
```

### Overriding a property: narrower is fine, incompatible is an error

An extending interface may **redeclare** an inherited property, as long as the new type fits inside the old one. This is a neat way to describe a specific state of a record:

```ts
interface Order {
  id: string;
  status: 'pending' | 'paid' | 'shipped';
}

interface ShippedOrder extends Order {
  status: 'shipped';        // narrower than the base: allowed
  trackingNumber: string;
}
```

Every `ShippedOrder` is still a valid `Order` (its status is one of the three allowed values), so the extension is sound. If the new type does *not* fit, the compiler stops you right at the declaration:

```ts
interface RefundedOrder extends Order {
//        ~~~~~~~~~~~~~ Interface 'RefundedOrder' incorrectly extends interface 'Order'.
//                        Types of property 'status' are incompatible.
//                          Type '"refunded"' is not assignable to type '"paid" | "pending" | "shipped"'.
  status: 'refunded';
}
```

This early, precise error is one of the real advantages of `extends`, as you will see next.

### Extending type aliases with `&` (a preview of intersections)

Type aliases have no `extends` keyword. To build on an object type alias, you use an **intersection**, written with `&`: "a value that is both this *and* that". Intersections get a whole lesson (lesson 14); for now, read `A & { ... }` as "A plus these properties":

```ts
type CatalogItem = {
  readonly sku: string;
  name: string;
  priceCents: number;
};

type DigitalProduct = CatalogItem & { downloadUrl: string };

const ebook: DigitalProduct = { sku: 'EB-001', name: 'TS Field Guide', priceCents: 999 };
//    ~~~~~ Type '{ sku: string; name: string; priceCents: number; }' is not assignable to type 'DigitalProduct'.
//            Property 'downloadUrl' is missing in type '{ sku: string; name: string; priceCents: number; }' but required in type '{ downloadUrl: string; }'.
```

For the happy path this is equivalent to `interface DigitalProduct extends CatalogItem { downloadUrl: string }`. The difference shows up when the two sides **disagree**. Remember how `extends` reported the incompatible `status` immediately? An intersection does not complain at the declaration. It quietly produces an impossible type instead:

```ts
type Order = { id: string; status: 'pending' | 'paid' | 'shipped' };
type RefundedOrder = Order & { status: 'refunded' }; // no error here...

const refund: RefundedOrder = { id: 'A-1042', status: 'refunded' };
//                              ~~            ~~~~~~
//    Type 'string' is not assignable to type 'never'.
```

A status cannot be both `'pending' | 'paid' | 'shipped'` *and* `'refunded'`, so the whole `RefundedOrder` type collapses to `never` (lesson 8), and you only find out later, when you try to create one, with an error far away from the real mistake. That is the most practical reason to prefer `interface ... extends` when you are building object hierarchies.

### Declaration merging (a preview)

Declare a type alias twice and you get an error, as you would expect from any name:

```ts
type Customer = { name: string };
//   ~~~~~~~~ Duplicate identifier 'Customer'.
type Customer = { email: string };
//   ~~~~~~~~ Duplicate identifier 'Customer'.
```

Declare an **interface** twice in the same scope and there is no error. Instead, the two declarations **merge** into one interface with the members of both:

```ts
interface StoreSettings {
  theme: 'light' | 'dark';
}

interface StoreSettings {
  language: string;
}

// StoreSettings now has BOTH properties:
const settings: StoreSettings = { theme: 'dark' };
//    ~~~~~~~~ Property 'language' is missing in type '{ theme: "dark"; }' but required in type 'StoreSettings'.
```

If both declarations mention the same property, the types must be identical:

```ts
interface StoreSettings {
  theme: string;
//~~~~~ Subsequent property declarations must have the same type.  Property 'theme' must be of type '"dark" | "light"', but here has type 'string'.
}
```

Why would anyone want this? Because it lets code **add members to an interface it does not own**. The DOM's `Window` and many library types are interfaces, so an application can tell TypeScript "my `window` also has an `analytics` property" without editing the library. That is called *module augmentation* and gets its own lesson (lesson 43).

In your own code, merging is almost never what you want: it is usually an accident, two interfaces that happened to get the same name. Treat this section as a preview: know that it exists, so a mysterious extra property does not confuse you.

### Choosing between them

Both are fine for object shapes, and teams are split. Here is a rule that holds up well, and that this course follows from now on:

| You are naming... | Use | Why |
| --- | --- | --- |
| A union, literal, primitive, tuple or function type | `type` | Interfaces cannot express it |
| A type computed from other types (later modules) | `type` | Interfaces cannot express it |
| An object shape that others extend, or that is part of a public API | `interface` | `extends` reports conflicts early; clear names in errors |
| A one-off object shape (a function's options, a local record) | either; be consistent | No practical difference |

The official TypeScript Handbook suggests "use `interface` until you need features from `type`". Many teams do the opposite and use `type` everywhere except where they need `extends` or merging. Both are reasonable. What matters more is that a codebase picks one convention and sticks to it, ideally enforced by a linter rule, so readers do not have to wonder why two similar shapes are written differently.

:::tip[Performance, for large codebases]
The TypeScript team's performance guidance notes that `interface ... extends` is cheaper for the compiler than deep chains of `&` intersections, because an interface is a single flat shape whose relationships are cached. In a small project you will never notice; in a huge monorepo, prefer `extends` for object hierarchies.
:::

## Tutorial: a product catalogue

Let's model the catalogue of the shop from earlier lessons, with physical products, digital products and bundles. Create `src/catalogue.ts` in your `ts-playground` project and hover as you go.

### Step 1: the base shape

Everything in the catalogue has a SKU (that never changes), a name, a price and some tags:

```ts title="src/catalogue.ts"
type Sku = string;
type Currency = 'EUR' | 'USD' | 'MAD';

interface CatalogItem {
  readonly sku: Sku;
  name: string;
  priceCents: number;
  currency: Currency;
  tags: readonly string[];
}
```

`Sku` and `Currency` are type aliases: one documents intent, the other is a union, which only `type` can name. `CatalogItem` is an object shape that other shapes will build on, so it is an interface.

### Step 2: extend it for each kind of product

```ts title="src/catalogue.ts"
interface PhysicalProduct extends CatalogItem {
  kind: 'physical';
  weightGrams: number;
}

interface DigitalProduct extends CatalogItem {
  kind: 'digital';
  downloadUrl: string;
  fileSizeMb: number;
}

interface Bundle extends CatalogItem {
  kind: 'bundle';
  contents: readonly Sku[];
}
```

Hover over `PhysicalProduct` and add a quick test object: your editor suggests all six properties, three of them inherited.

### Step 3: name the union with a type alias

A product in the catalogue is *one of* the three kinds. That is a union, so it is a job for `type`:

```ts title="src/catalogue.ts"
type Product = PhysicalProduct | DigitalProduct | Bundle;
```

This "interfaces for the shapes, a type alias for the union" pattern is the most common way to combine the two keywords, and you will use it constantly.

### Step 4: create the data

```ts title="src/catalogue.ts"
const catalogue: readonly Product[] = [
  { kind: 'physical', sku: 'KB-104', name: 'Keyboard', priceCents: 4999, currency: 'EUR', tags: ['input'], weightGrams: 820 },
  { kind: 'physical', sku: 'MS-201', name: 'Mouse', priceCents: 1999, currency: 'EUR', tags: ['input'], weightGrams: 95 },
  { kind: 'digital', sku: 'EB-001', name: 'TS Field Guide', priceCents: 999, currency: 'EUR', tags: ['book'], downloadUrl: 'https://example.com/ts.pdf', fileSizeMb: 12 },
  { kind: 'bundle', sku: 'BN-010', name: 'Desk Starter Kit', priceCents: 6499, currency: 'EUR', tags: ['input'], contents: ['KB-104', 'MS-201'] },
];
```

Try a mistake: give the e-book a `weightGrams`, or leave out the bundle's `contents`. Each object is checked against the member of the union its `kind` selects.

### Step 5: functions that only need the base

A price label works for every product, because every member of the union extends `CatalogItem`. Ask for the *least* you need:

```ts title="src/catalogue.ts"
function priceLabel(item: CatalogItem): string {
  return `${item.name}: ${(item.priceCents / 100).toFixed(2)} ${item.currency}`;
}

for (const product of catalogue) {
  console.log(priceLabel(product)); // a Product is a CatalogItem
}
```

Accepting `CatalogItem` rather than `Product` means this function will keep working when you add a fourth kind of product next month.

### Step 6: functions for one kind

Shipping only concerns physical products, so the parameter says exactly that:

```ts title="src/catalogue.ts"
function parcelWeightGrams(items: readonly PhysicalProduct[]): number {
  let total = 0;
  for (const item of items) {
    total += item.weightGrams;
  }
  return total;
}

const keyboard: PhysicalProduct = { kind: 'physical', sku: 'KB-104', name: 'Keyboard', priceCents: 4999, currency: 'EUR', tags: ['input'], weightGrams: 820 };
const mouse: PhysicalProduct = { kind: 'physical', sku: 'MS-201', name: 'Mouse', priceCents: 1999, currency: 'EUR', tags: ['input'], weightGrams: 95 };

console.log(parcelWeightGrams([keyboard, mouse])); // 915
```

Passing the whole `catalogue` here is an error, because a `DigitalProduct` has no `weightGrams`. (Picking only the physical products *out of* a mixed list needs narrowing on the `kind` property; lessons 7 and 12 show how.)

### Step 7: run it

```bash
npx tsc --noEmit && node src/catalogue.ts
```

```text
Keyboard: 49.99 EUR
Mouse: 19.99 EUR
TS Field Guide: 9.99 EUR
Desk Starter Kit: 64.99 EUR
915
```

The model reads like a description of the business: a base shape, three kinds that extend it, and one name for "any product".

## Worked examples

### Example 1: an alias does not protect you from mix-ups

```ts
type CustomerId = string;
type OrderId = string;

function cancelOrder(orderId: OrderId): void {
  console.log(`Cancelling ${orderId}`);
}

const customerId: CustomerId = 'C-1';
cancelOrder(customerId); // compiles!
```

Both aliases are just `string`, so they are interchangeable, and the compiler accepts a customer ID where an order ID is expected. Aliases improve readability (hover over `orderId` and you see the intent), but they do not create new types. Branded types, covered much later, fix exactly this.

### Example 2: `extends` catches what `&` hides

```ts
interface Base {
  priceCents: number;
}

interface Badge extends Base {
//        ~~~~~ Interface 'Badge' incorrectly extends interface 'Base'.
//                Types of property 'priceCents' are incompatible.
//                  Type 'string' is not assignable to type 'number'.
  priceCents: string;
}

type BadgeAlias = Base & { priceCents: string; label: string };
const badge: BadgeAlias = { priceCents: 500, label: 'Sale' };
//                          ~~~~~~~~~~ Type 'number' is not assignable to type 'never'.
```

Same mistake, two outcomes. The interface reports the conflict at its source, in words. The intersection accepts the declaration, makes `priceCents` a `number & string` (which is `never`), and leaves you to discover it at a use site. When building on a shape you own, `extends` gives you the better feedback.

### Example 3: one base, many functions

```ts
interface Timestamped {
  createdAt: string;
  updatedAt: string;
}

interface Customer extends Timestamped {
  name: string;
}

interface Invoice extends Timestamped {
  totalCents: number;
}

function lastTouched(record: Timestamped): string {
  return record.updatedAt;
}

const ada: Customer = { name: 'Ada', createdAt: '2026-01-04', updatedAt: '2026-12-01' };
const invoice: Invoice = { totalCents: 4999, createdAt: '2026-12-01', updatedAt: '2026-12-02' };

lastTouched(ada);      // '2026-12-01'
lastTouched(invoice);  // '2026-12-02'
```

A small shared interface lets one function serve every record that extends it. Thanks to structural typing, it would also accept any object with those two properties, even one that never mentions `Timestamped`.

### Example 4: the interface that merged with the DOM

```ts
// comments.ts: a file with no import or export
interface Comment {
  author: string;
  body: string;
}

const first: Comment = { author: 'Ada', body: 'Great keyboard' };
//    ~~~~~ Type '{ author: string; body: string; }' is missing the following properties from type 'Comment': data, length, ownerDocument, appendData, and 59 more.
```

The DOM already has a global `Comment` interface (an HTML comment node). In a file that TypeScript treats as a global *script* (no `import` or `export`, in a project not configured to treat every file as a module), this declaration merges with it, and suddenly a comment needs 63 more properties. Adding any `import` or `export` makes the file a module, so `Comment` becomes a local name and the problem disappears. The exercises in this course (and modern Node projects with `"type": "module"`) are always modules, so you are unlikely to hit this there, but you will meet it in older code.

## Common pitfalls

- **Expecting an alias to create a new type.** `type Email = string` is still `string`. Use aliases for readability, not for safety between look-alike strings.
- **Trying to write a union as an interface.** `interface Status = ...` is a syntax error. Unions, tuples, primitives and function types need `type`.
- **Building hierarchies with `&` and getting `never`.** Conflicting properties in an intersection do not error at the declaration; they collapse to `never`. Prefer `interface ... extends` for object hierarchies, and read `Type '...' is not assignable to type 'never'` as "check your intersection".
- **Widening a property in an extension.** An extending interface may only narrow inherited property types (`'shipped'` from a status union), never change them to something incompatible. If the base really needs a new value, change the base.
- **Accidental declaration merging.** Two interfaces with the same name in the same scope merge silently. Give your types distinct names, and be careful with names the DOM already uses (`Comment`, `Event`, `Request`, `Response`, `Node`) in script files.
- **Mixing styles with no rule.** A codebase where half the object shapes are `type` and half are `interface`, for no reason, makes readers look for a meaning that is not there. Pick a convention.

## Exercises

The exercises live in [`exercises/006-type-aliases-vs-interfaces/`](https://github.com/filippolcr/typescript-master/tree/main/exercises/006-type-aliases-vs-interfaces). Open `exercise.ts` in your editor and work top to bottom. When it type-checks, run it:

```bash
node exercises/006-type-aliases-vs-interfaces/exercise.ts
```

Every `✓` line means a runtime check passed; a thrown `✗` tells you which one failed.

1. **Same shape, two spellings.** Fill in two interfaces and three type aliases from a short spec, and explain in a comment why the last three cannot be interfaces.
2. **Extend the catalogue.** Build `PhysicalProduct` and `DigitalProduct` on top of a `CatalogItem` interface, name the union of both, and implement two functions: one that takes any catalogue item and one that only accepts physical products.
3. **States of an order.** Use property narrowing in `extends` to describe a paid and a shipped order, implement `shipOrder`, and fix an extension the compiler rejects (without deleting it).
4. **Merge or duplicate?** Two declarations of `FeatureFlags` clash. Make them merge, then fill in the settings object so it satisfies the merged shape.
5. **Stretch: pick the right tool.** Design the types for a notification service from a plain-English spec, choosing `type` or `interface` for each, and implement two functions on them.

<details>
<summary>Hints</summary>

- Exercise 1: an interface body is a list of members, like an object type literal. Only object shapes can be interfaces; a union of strings, a tuple and a function type cannot.
- Exercise 2: `interface PhysicalProduct extends CatalogItem { ... }`. The union is `type Product = PhysicalProduct | DigitalProduct`. `cheapest` only reads `priceCents`, so its parameter can be `readonly CatalogItem[]` (a `Product[]` satisfies it) and it returns `CatalogItem | undefined`. Keep a `best: CatalogItem | undefined` variable while looping.
- Exercise 3: redeclare `status` with a single literal in each extension. The rejected extension needs `'refunded'` added to the base `OrderStatus` union.
- Exercise 4: type aliases cannot be declared twice; interfaces can. The merged interface has the properties of both declarations, all required.
- Exercise 5: the channel list and the log entry tuple must be type aliases. The base delivery and the two delivery shapes are object shapes that extend each other, so use interfaces, and name their union with `type`. `recipients` only uses the property every delivery has.

</details>

<details>
<summary>Solution</summary>

See [`solution.ts`](https://github.com/filippolcr/typescript-master/blob/main/exercises/006-type-aliases-vs-interfaces/solution.ts). The key points:

1. `interface Address { line1: string; city: string; countryCode: string }` and `interface Customer { readonly id: string; name: string; address: Address }`. `ContactMethod` (a union), `Phone` (a tuple) and `Greeter` (a function type) must stay type aliases.
2. `interface PhysicalProduct extends CatalogItem { weightGrams: number }`, `interface DigitalProduct extends CatalogItem { downloadUrl: string }`, `type Product = PhysicalProduct | DigitalProduct`. `cheapest(items: readonly CatalogItem[]): CatalogItem | undefined` keeps the best item so far in a `CatalogItem | undefined` variable; `totalWeight(items: readonly PhysicalProduct[])` sums `weightGrams`.
3. `interface PaidOrder extends Order { status: 'paid'; paidAt: string }` and `interface ShippedOrder extends Order { status: 'shipped'; trackingNumber: string }`. `shipOrder` returns `{ id, totalCents, status: 'shipped', trackingNumber }`. Add `'refunded'` to `OrderStatus` so `RefundedOrder` narrows a value the base allows.
4. Change both `type FeatureFlags = { ... }` declarations into `interface FeatureFlags { ... }`. The object then needs all four flags.
5. `type Channel = 'email' | 'sms' | 'push'`, `interface BaseDelivery { to: string; channel: Channel; sentAt: string }`, `interface EmailDelivery extends BaseDelivery { channel: 'email'; subject: string }`, `interface SmsDelivery extends BaseDelivery { channel: 'sms'; segments: number }`, `type Delivery = EmailDelivery | SmsDelivery`, `type LogEntry = [sentAt: string, channel: Channel]`. `recipients` maps `delivery.to`; `toLogEntries` returns `[delivery.sentAt, delivery.channel]` tuples.

</details>

## Recap

- A **type alias** (`type X = ...`) names *any* type: objects, unions, literals, tuples, functions. It is only a name; `type Sku = string` is still `string`.
- An **interface** (`interface X { ... }`) names an *object shape* only. For plain object shapes, interfaces and aliases are interchangeable, because TypeScript compares structure, not names.
- `interface B extends A, C { ... }` builds on one or more object types (interfaces or object type aliases, never unions). Redeclared properties may narrow, and an incompatible one is reported right at the declaration.
- Type aliases build on each other with `&` intersections (lesson 14). Conflicting properties there collapse to `never` silently, which is why `extends` is better for hierarchies.
- Two interfaces with the same name **merge**; two type aliases with the same name are a `Duplicate identifier` error. Merging is a tool for extending library and global types (lesson 43), and a trap otherwise.
- Use `type` for unions, tuples, functions and computed types; use `interface` for object shapes that are extended or public; for the rest, pick one convention and keep it.

## Further reading

- [TypeScript Handbook: Everyday Types (Type Aliases, Interfaces, Differences Between Type Aliases and Interfaces)](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#type-aliases)
- [TypeScript Handbook: Object Types (Extending Types, Intersection Types, Interfaces vs. Intersections)](https://www.typescriptlang.org/docs/handbook/2/objects.html#extending-types)
- [TypeScript Handbook: Declaration Merging](https://www.typescriptlang.org/docs/handbook/declaration-merging.html)
- [TypeScript Wiki: Performance (Preferring Interfaces Over Intersections)](https://github.com/microsoft/TypeScript/wiki/Performance#preferring-interfaces-over-intersections)
- [TypeScript Playground: Types vs Interfaces](https://www.typescriptlang.org/play/typescript/language-extensions/types-vs-interfaces.ts.html)

**Next lesson:** *Narrowing and control-flow analysis*, where `typeof`, `instanceof`, `in`, equality checks and your own type guards let the compiler refine a union as your code runs.
