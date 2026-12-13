/**
 * The TypeScript Mastery curriculum.
 *
 * This file is the single source of truth for the roadmap. The site renders it,
 * and the daily lesson job reads it to decide which lesson to write next:
 * the next lesson is the lowest-numbered entry that has no file in
 * `src/content/docs/lessons/`.
 *
 * Lesson files are named `<NNN>-<slug>.md`, e.g. `001-why-typescript.md`.
 */

export type Level = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export interface PlannedLesson {
  /** 1-based, unique, contiguous across the whole curriculum. */
  readonly number: number;
  readonly slug: string;
  readonly title: string;
  /** One sentence: what you can do after this lesson. */
  readonly goal: string;
  /** Concepts the lesson must cover. */
  readonly topics: readonly string[];
}

export interface Module {
  readonly id: string;
  readonly title: string;
  readonly level: Level;
  readonly description: string;
  readonly lessons: readonly PlannedLesson[];
}

export const curriculum = [
  {
    id: 'foundations',
    title: 'Foundations',
    level: 'beginner',
    description: 'The compiler, the core types, and how TypeScript thinks about your JavaScript.',
    lessons: [
      { number: 1, slug: 'why-typescript', title: 'Why TypeScript, and your first compile', goal: 'Explain what TypeScript adds to JavaScript and compile and run a typed program.', topics: ['static vs dynamic typing', 'type erasure', 'tsc and tsconfig.json', 'playground', 'running TS with Node type stripping'] },
      { number: 2, slug: 'primitives-and-inference', title: 'Primitive types and type inference', goal: 'Know when to write annotations and when to let the compiler infer.', topics: ['string, number, boolean, bigint, symbol', 'null and undefined', 'inference', 'widening', 'let vs const literal types'] },
      { number: 3, slug: 'arrays-tuples-objects', title: 'Arrays, tuples and object types', goal: 'Model collections and records precisely.', topics: ['T[] vs Array<T>', 'tuples and labeled tuples', 'readonly arrays', 'object type literals', 'optional properties'] },
      { number: 4, slug: 'functions', title: 'Typing functions', goal: 'Type parameters, returns, callbacks and overloads.', topics: ['parameter and return types', 'optional and default parameters', 'rest parameters', 'function type expressions', 'overloads'] },
      { number: 5, slug: 'unions-and-literals', title: 'Union and literal types', goal: 'Describe values that can be one of several shapes.', topics: ['union types', 'string/number literal types', 'literal inference', 'as const'] },
      { number: 6, slug: 'type-aliases-vs-interfaces', title: 'Type aliases vs interfaces', goal: 'Pick the right tool and understand how each extends.', topics: ['type aliases', 'interfaces', 'extends', 'declaration merging preview', 'when to use which'] },
      { number: 7, slug: 'narrowing', title: 'Narrowing and control-flow analysis', goal: 'Let the compiler refine types through your code paths.', topics: ['typeof, instanceof, in', 'truthiness and equality narrowing', 'user-defined type guards', 'assertion functions', 'inferred type predicates'] },
      { number: 8, slug: 'any-unknown-never-void', title: 'any, unknown, never and void', goal: 'Use the top and bottom types safely.', topics: ['why any is contagious', 'unknown as the safe top type', 'never and impossible states', 'void vs undefined'] },
    ],
  },
  {
    id: 'type-system-core',
    title: 'The type system in depth',
    level: 'intermediate',
    description: 'Structural typing, modelling domains, and the tools you reach for every day.',
    lessons: [
      { number: 9, slug: 'structural-typing', title: 'Structural typing and assignability', goal: 'Predict when one type is assignable to another.', topics: ['structural vs nominal', 'excess property checks', 'freshness', 'subtype relationships'] },
      { number: 10, slug: 'optional-readonly-index-signatures', title: 'Optional, readonly and index signatures', goal: 'Describe dictionaries and immutable data correctly.', topics: ['readonly modifier', 'index signatures', 'Record', 'noUncheckedIndexedAccess', 'exactOptionalPropertyTypes'] },
      { number: 11, slug: 'enums-and-alternatives', title: 'Enums and their alternatives', goal: 'Choose between enums, const objects and literal unions.', topics: ['numeric and string enums', 'const enums', 'erasableSyntaxOnly', 'as const objects', 'deriving unions from objects'] },
      { number: 12, slug: 'discriminated-unions', title: 'Discriminated unions and exhaustiveness', goal: 'Model state machines that the compiler checks for you.', topics: ['discriminant properties', 'switch narrowing', 'exhaustive checks with never', 'making illegal states unrepresentable'] },
      { number: 13, slug: 'assertions-and-satisfies', title: 'Type assertions, non-null and satisfies', goal: 'Override or validate inference without lying to the compiler.', topics: ['as assertions', 'double assertions', 'non-null operator', 'satisfies', 'const assertions'] },
      { number: 14, slug: 'intersections-and-composition', title: 'Intersection types and composition', goal: 'Combine types and understand when intersections collapse to never.', topics: ['& intersections', 'intersection vs extends', 'conflicting members', 'mixins'] },
      { number: 15, slug: 'classes', title: 'Classes in TypeScript', goal: 'Write typed classes and know what is erased at runtime.', topics: ['access modifiers vs #private', 'parameter properties', 'abstract classes', 'implements', 'this types', 'override'] },
      { number: 16, slug: 'modules-and-declarations', title: 'Modules and declaration files', goal: 'Organise code in modules and read .d.ts files.', topics: ['ES modules', 'import type', 'verbatimModuleSyntax', 'reading .d.ts', '@types packages'] },
    ],
  },
  {
    id: 'generics',
    title: 'Generics',
    level: 'intermediate',
    description: 'Write code that is reusable without giving up type safety.',
    lessons: [
      { number: 17, slug: 'generics-intro', title: 'Introduction to generics', goal: 'Write generic functions and understand type parameters.', topics: ['type parameters', 'explicit vs inferred type arguments', 'generic identity and wrappers'] },
      { number: 18, slug: 'generic-constraints', title: 'Generic constraints and defaults', goal: 'Restrict and default type parameters.', topics: ['extends constraints', 'default type parameters', 'constraints referencing other parameters'] },
      { number: 19, slug: 'generic-inference', title: 'How generic inference works', goal: 'Steer inference with const type parameters and NoInfer.', topics: ['inference sites and candidates', 'const type parameters', 'NoInfer', 'contextual typing'] },
      { number: 20, slug: 'generic-types-and-classes', title: 'Generic interfaces, types and classes', goal: 'Build reusable generic data structures.', topics: ['generic interfaces', 'generic classes', 'generic type aliases', 'a typed Stack and Result'] },
      { number: 21, slug: 'keyof-and-indexed-access', title: 'keyof and indexed access types', goal: 'Derive types from other types by key.', topics: ['keyof', 'T[K]', 'T[number]', 'type-safe getters and setters'] },
      { number: 22, slug: 'typeof-type-queries', title: 'typeof and deriving types from values', goal: 'Keep values as the source of truth.', topics: ['typeof in type position', 'ReturnType and Parameters', 'deriving types from config objects'] },
      { number: 23, slug: 'utility-types', title: 'Built-in utility types', goal: 'Use every built-in utility type fluently.', topics: ['Partial, Required, Readonly', 'Pick, Omit, Record', 'Exclude, Extract, NonNullable', 'Awaited', 'ReturnType, Parameters, InstanceType'] },
    ],
  },
  {
    id: 'type-level-programming',
    title: 'Type-level programming',
    level: 'advanced',
    description: 'Treat the type system as a programming language: transform, compute and validate types.',
    lessons: [
      { number: 24, slug: 'mapped-types', title: 'Mapped types', goal: 'Transform every property of a type.', topics: ['in keyof', 'modifiers + and -', 'homomorphic mapped types', 'rebuilding Partial and Readonly'] },
      { number: 25, slug: 'key-remapping', title: 'Key remapping with as', goal: 'Rename and filter keys in mapped types.', topics: ['as clauses', 'filtering keys with never', 'getters/setters generation'] },
      { number: 26, slug: 'conditional-types', title: 'Conditional types', goal: 'Branch at the type level.', topics: ['T extends U ? X : Y', 'conditional types with generics', 'nested conditionals'] },
      { number: 27, slug: 'infer', title: 'The infer keyword', goal: 'Extract types from inside other types.', topics: ['infer in conditional types', 'infer with constraints', 'rebuilding ReturnType and Awaited'] },
      { number: 28, slug: 'distributive-conditional-types', title: 'Distributive conditional types', goal: 'Control how conditional types act on unions.', topics: ['distribution over naked type parameters', 'preventing distribution with tuples', 'never in distribution'] },
      { number: 29, slug: 'template-literal-types', title: 'Template literal types', goal: 'Compute and parse string types.', topics: ['template literal types', 'Uppercase/Lowercase/Capitalize', 'pattern matching strings with infer'] },
      { number: 30, slug: 'recursive-types', title: 'Recursive types', goal: 'Write types that recurse over structures.', topics: ['recursive type aliases', 'DeepPartial and DeepReadonly', 'JSON types', 'tail-recursion limits'] },
      { number: 31, slug: 'variance', title: 'Variance and assignability', goal: 'Understand covariance, contravariance and the in/out annotations.', topics: ['covariance', 'contravariance', 'bivariance and strictFunctionTypes', 'in/out variance annotations'] },
      { number: 32, slug: 'tuple-manipulation', title: 'Type-level tuple manipulation', goal: 'Compute with tuples: head, tail, concat, length arithmetic.', topics: ['variadic tuple types', 'spread in tuple types', 'length-based arithmetic', 'type-level counters'] },
      { number: 33, slug: 'building-utility-types', title: 'Building your own utility types', goal: 'Design and test a personal type toolkit.', topics: ['Equal and Expect helpers', 'Prettify/Simplify', 'UnionToIntersection', 'testing types'] },
      { number: 34, slug: 'type-challenges-workshop', title: 'Type challenges workshop', goal: 'Solve medium and hard type puzzles systematically.', topics: ['problem decomposition', 'debugging types', 'reading compiler errors', 'performance pitfalls'] },
    ],
  },
  {
    id: 'real-world-patterns',
    title: 'Real-world patterns',
    level: 'advanced',
    description: 'Patterns that make production TypeScript codebases safe and pleasant.',
    lessons: [
      { number: 35, slug: 'strict-tsconfig', title: 'Mastering tsconfig strictness', goal: 'Know what every strict flag protects you from.', topics: ['strict family', 'noUncheckedIndexedAccess', 'exactOptionalPropertyTypes', 'noImplicitOverride', 'isolatedDeclarations'] },
      { number: 36, slug: 'error-handling', title: 'Typed error handling', goal: 'Make failure explicit with Result types.', topics: ['unknown in catch', 'Result/Either types', 'error unions', 'assertNever'] },
      { number: 37, slug: 'branded-types', title: 'Branded and nominal types', goal: 'Stop mixing up values that share a primitive type.', topics: ['brands', 'unique symbol', 'smart constructors', 'opaque types'] },
      { number: 38, slug: 'fluent-apis', title: 'Type-safe builders and fluent APIs', goal: 'Track state through method chains in the type system.', topics: ['builder pattern', 'accumulating generics', 'this-returning methods'] },
      { number: 39, slug: 'async-typescript', title: 'Typing asynchronous code', goal: 'Type promises, async iterators and concurrency helpers.', topics: ['Promise<T>', 'Awaited', 'async generators', 'Promise.all tuples', 'AbortSignal'] },
      { number: 40, slug: 'runtime-validation', title: 'Runtime validation and inferred types', goal: 'Validate untrusted data and infer static types from schemas.', topics: ['trust boundaries', 'Zod / Standard Schema', 'z.infer', 'parse do not validate'] },
      { number: 41, slug: 'typed-events', title: 'Typed events and emitters', goal: 'Build event systems where names and payloads are checked.', topics: ['event maps', 'generic emitters', 'DOM event typing'] },
      { number: 42, slug: 'decorators', title: 'Decorators', goal: 'Use standard (TC39) decorators with types.', topics: ['class/method/field decorators', 'decorator context', 'legacy experimentalDecorators'] },
      { number: 43, slug: 'declaration-merging', title: 'Declaration merging and module augmentation', goal: 'Extend third-party and global types safely.', topics: ['interface merging', 'namespace merging', 'declare module', 'declare global'] },
      { number: 44, slug: 'writing-declaration-files', title: 'Writing declaration files', goal: 'Type an untyped JavaScript library.', topics: ['.d.ts authoring', 'overloads in declarations', 'export =', 'publishing types'] },
    ],
  },
  {
    id: 'ecosystem-and-tooling',
    title: 'Ecosystem and tooling',
    level: 'advanced',
    description: 'TypeScript in real projects: builds, runtimes, frameworks and the compiler itself.',
    lessons: [
      { number: 45, slug: 'module-resolution', title: 'ESM, CommonJS and module resolution', goal: 'Configure module and moduleResolution for any target.', topics: ['nodenext vs bundler', 'package.json exports', 'dual packages', 'type: module'] },
      { number: 46, slug: 'project-references', title: 'Project references and monorepos', goal: 'Scale TypeScript across many packages.', topics: ['composite projects', 'tsc --build', 'workspace setups', 'incremental builds'] },
      { number: 47, slug: 'testing-types', title: 'Testing your types', goal: 'Write tests that fail when types regress.', topics: ['expectTypeOf in Vitest', '@ts-expect-error', 'tsd / attw'] },
      { number: 48, slug: 'typescript-with-react', title: 'TypeScript with React', goal: 'Type components, hooks and polymorphic props.', topics: ['props and children', 'generic components', 'hooks typing', 'polymorphic as props'] },
      { number: 49, slug: 'end-to-end-type-safety', title: 'End-to-end type safety on the backend', goal: 'Share types from database to API to client.', topics: ['typed routes', 'shared contracts', 'inferring client types from server'] },
      { number: 50, slug: 'typescript-7-native-compiler', title: 'TypeScript 7 and the native compiler', goal: 'Understand the Go-based compiler and migrate a project.', topics: ['tsgo', 'performance differences', 'API changes', 'migration checklist'] },
      { number: 51, slug: 'type-checker-performance', title: 'Type-checker performance and debugging', goal: 'Diagnose slow types and confusing errors.', topics: ['--extendedDiagnostics', '--generateTrace', 'expensive type patterns', 'interfaces vs intersections'] },
    ],
  },
  {
    id: 'mastery',
    title: 'Mastery projects',
    level: 'expert',
    description: 'Put everything together in ambitious, type-heavy projects.',
    lessons: [
      { number: 52, slug: 'type-safe-router', title: 'Project: a type-safe router', goal: 'Parse route params from path strings at the type level.', topics: ['template literal parsing', 'inferred params', 'typed links'] },
      { number: 53, slug: 'type-safe-query-builder', title: 'Project: a type-safe query builder', goal: 'Build a SQL builder whose results are typed from the schema.', topics: ['schema types', 'accumulating selects', 'joins at the type level'] },
      { number: 54, slug: 'type-level-parser', title: 'Project: a type-level parser', goal: 'Parse a small language entirely in the type system.', topics: ['tokenizing strings', 'recursive descent with types', 'recursion limits'] },
      { number: 55, slug: 'compiler-api', title: 'The TypeScript compiler API', goal: 'Read and transform code with the compiler API.', topics: ['AST and nodes', 'the type checker API', 'writing a codemod'] },
      { number: 56, slug: 'capstone-library', title: 'Capstone: design and publish a typed library', goal: 'Ship a library with excellent types, tests and docs.', topics: ['API design for inference', 'type tests', 'declaration output', 'publishing'] },
    ],
  },
] as const satisfies readonly Module[];

export type LessonSlug = (typeof curriculum)[number]['lessons'][number]['slug'];

export const allLessons: readonly (PlannedLesson & { moduleId: string })[] = curriculum.flatMap((m) =>
  m.lessons.map((l) => ({ ...l, moduleId: m.id })),
);

/** File id used by the content collection, e.g. "001-why-typescript". */
export const lessonId = (l: Pick<PlannedLesson, 'number' | 'slug'>): string =>
  `${String(l.number).padStart(3, '0')}-${l.slug}`;
