# TypeScript coding rules

- **Author:** Software Architect
- **Status:** Accepted
- **Version:** 1.1.0
- **Date:** 2026-10-24

## 1. Purpose

This document is the day-to-day reference for writing TypeScript. It
gathers the rules of the language, of its compiler, and of its linter that
a contributor follows and that a reviewer checks, whatever the framework.

It doesn't explain why a rule exists. A project that applies this document
records the reasons in its own decision log, and its
[project profile](../README.md#3-project-profile) links to
it.

This document is a reusable standard: it names no project. Its examples
use an order management domain.

### 1.1 How to read a rule

Every rule has a stable identifier, such as `TS-03`. An identifier is
never reused. Each table has an **Enforced by** column:

- **Build:** the build of the project fails when the rule is broken. The
  column names the tool.
- **Review:** no tool can judge the rule. The reviewer checks it.

### 1.2 Scope

The rules apply to the TypeScript and TSX files of a project, production
code and tests alike unless a rule says otherwise. They add to the
[engineering rules](../common/engineering-rules.md), which hold the rules
that don't depend on the stack. A framework adds its own document, such as
the [Next.js coding rules](../nextjs/nextjs-coding-rules.md).

### 1.3 What the project states

| Subject                                                        | What the project states                                                                               | Rules |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ----- |
| Names that a framework fixes                                   | The names that `unicorn/prevent-abbreviations` allows, because a framework or a library imposes them. | TS-22 |
| Exceptions to the recommended rules of `eslint-plugin-unicorn` | Each rule that the project turns off, with its reason.                                                | TS-20 |

## 2. Compiler

The compiler is the first reviewer. Its settings make every value that can
be missing visible in its type, so that the code checks it before it uses
it.

| ID    | Rule                                                                                                                                                                                                                                                           | Enforced by                                                 |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| TS-01 | The compiler runs with `strict`, and none of the options that `strict` turns on is turned off.                                                                                                                                                                 | Build: `tsc --noEmit`, and a test of the `tsconfig.json`    |
| TS-02 | The compiler also runs with `exactOptionalPropertyTypes`: an optional property is left out, and can't hold `undefined` unless its type says so.                                                                                                                | Build: `tsc`, and a test of the `tsconfig.json`             |
| TS-03 | The compiler also runs with `noUncheckedIndexedAccess`: a value read by an index or a key of a record may be `undefined`, and the code checks it.                                                                                                              | Build: `tsc`, and a test of the `tsconfig.json`             |
| TS-04 | The compiler also runs with `noPropertyAccessFromIndexSignature`, `noImplicitOverride`, `noImplicitReturns`, `noFallthroughCasesInSwitch`, `noUnusedLocals`, and `noUnusedParameters`, and with `allowUnreachableCode` and `allowUnusedLabels` set to `false`. | Build: `tsc`, and a test of the `tsconfig.json`             |
| TS-05 | The compiler checks every file of the project: no JavaScript file is part of the code, apart from the configuration files that a tool requires in JavaScript. No file carries `// @ts-nocheck`.                                                                | Build: ESLint (`@typescript-eslint/ban-ts-comment`), Review |
| TS-06 | No `// @ts-ignore`. A `// @ts-expect-error` is allowed in a test only, with a description of the error that the test expects.                                                                                                                                  | Build: ESLint (`@typescript-eslint/ban-ts-comment`)         |

## 3. Absent values

A value that can be missing says so in its type, and the code decides what
to do when it's missing. `undefined` is what the language gives for what
isn't there; the code never produces it on purpose.

| ID    | Rule                                                                                                                                                                                                                                                                                                                                                         | Enforced by                                                                                                   |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| TS-10 | The code never writes `undefined` as a value: it doesn't assign it, return it, pass it as an argument, or put it in an object. A property or an argument without a value is left out. The `undefined` keyword appears only in a type, and in a comparison that checks for it.                                                                                | Build: ESLint (`unicorn/no-useless-undefined`), `tsc` (TS-02)                                                 |
| TS-11 | A value that the code returns or stores as missing is `null`, and its type says `T \| null`. A property of an object that may be missing is optional (`property?: T`), and is left out when it's missing. With an order that has no delivery note, `deliveryNote` is left out of the object, and a function that looks for an order returns `Order \| null`. | Review                                                                                                        |
| TS-12 | The non-null assertion `!` isn't used. The code checks the value, or the type is corrected.                                                                                                                                                                                                                                                                  | Build: ESLint (`@typescript-eslint/no-non-null-assertion`)                                                    |
| TS-13 | A value that may be missing is checked before it's used, with a comparison or an optional chain. A default is given with `??`, never with `\|\|`, so that `0` and `''` stay values.                                                                                                                                                                          | Build: ESLint (`@typescript-eslint/prefer-nullish-coalescing`, `@typescript-eslint/no-unnecessary-condition`) |
| TS-14 | No `any`. A value of unknown type, such as a parsed JSON body or a caught error, is `unknown`, and the code narrows it before it uses it.                                                                                                                                                                                                                    | Build: ESLint (`@typescript-eslint/no-explicit-any`, `@typescript-eslint/no-unsafe-*`)                        |
| TS-15 | A type assertion with `as` is used only to narrow a value that a check already narrowed and that the compiler can't follow, with a comment that names the check. Data that comes from outside the code, such as a response, a form, or a setting, is validated, never asserted.                                                                              | Review                                                                                                        |

## 4. Linter

| ID    | Rule                                                                                                                                                                                                                                                        | Enforced by                                     |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| TS-20 | The code passes the Google TypeScript style of `gts`, and the recommended rules of `eslint-plugin-unicorn`. The project profile lists each recommended rule that the project turns off, with its reason.                                                    | Build: ESLint                                   |
| TS-21 | `unicorn/no-null` is turned off, because `null` is the value of a missing value (TS-11), and the one of JSON.                                                                                                                                               | Build: ESLint                                   |
| TS-22 | Names are made of whole words (engineering rules, section 5). `unicorn/prevent-abbreviations` checks them, with the names that a framework or a library fixes as its only exceptions, which the project states.                                             | Build: ESLint (`unicorn/prevent-abbreviations`) |
| TS-23 | The linter runs with type information, so that the rules that need the types, such as `@typescript-eslint/no-floating-promises`, check every file.                                                                                                          | Build: ESLint                                   |
| TS-24 | A rule is turned off for a line only with a comment that gives the reason, on the same line as the directive. A rule isn't turned off for a whole file in the code: it's turned off in the configuration of ESLint, for a pattern of files, with a comment. | Review                                          |
| TS-25 | A function fails fast ([engineering rules](../common/engineering-rules.md), section 1.2): no `else` after a branch that returns or throws, and no block deeper than two levels, such as a condition inside a loop.                                          | Build: ESLint (`no-else-return`, `max-depth`)   |

## 5. Files and modules

The [engineering rules](../common/engineering-rules.md), section 4, give
the names of the files and of the directories.

| ID    | Rule                                                                                                                                                                                                             | Enforced by                                               |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| TS-30 | A TypeScript or TSX file, and a directory, are named in lowercase with hyphens: `order-summary.tsx`. A file that a framework names, such as a route file, keeps the name that the framework fixes, in lowercase. | Build: ESLint (`unicorn/filename-case`, with `kebabCase`) |
| TS-31 | A file is named after what it holds: the component, the function, or the type that it exports first. `order-summary.tsx` exports `OrderSummary`.                                                                 | Review                                                    |
| TS-32 | The test of a module sits next to it, with the same name and the suffix `.test.ts`: `order-total.test.ts` tests `order-total.ts`.                                                                                | Review                                                    |
| TS-33 | A module is imported from its own file. No file only re-exports other modules, such as an `index.ts` that gathers a directory.                                                                                   | Review                                                    |
| TS-34 | Imports use the alias of the root of the sources, such as `@/orders/order-total`, rather than a path that climbs more than one directory.                                                                        | Review                                                    |
| TS-35 | A module that only exports types imports the types of other modules with `import type`.                                                                                                                          | Build: `tsc` (`verbatimModuleSyntax`)                     |

## 6. Documentation

| ID    | Rule                                                                                                                                                                                   | Enforced by |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| TS-40 | The teaching documentation of the engineering rules, section 1.3, is written in TSDoc comments (`/** ... */`), on the file, or on each exported declaration.                           | Review      |
| TS-41 | A TSDoc comment gives no type: the signature gives it. It describes each parameter whose meaning the name doesn't give, with `@param`, and what the function returns, with `@returns`. | Review      |

## References

- [Engineering rules](../common/engineering-rules.md)
- [Next.js coding rules](../nextjs/nextjs-coding-rules.md)
- [TypeScript compiler options](https://www.typescriptlang.org/tsconfig/)
- [Google TypeScript Style Guide](https://google.github.io/styleguide/tsguide.html)
- [eslint-plugin-unicorn](https://github.com/sindresorhus/eslint-plugin-unicorn)
- [typescript-eslint rules](https://typescript-eslint.io/rules/)
