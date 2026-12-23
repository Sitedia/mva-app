# Standards

This directory holds the reusable standards: the rules and the
specifications that don't depend on the product. The project
profile says how this repository applies them.

The documentation of a product is under `docs/project/`, and its decisions
are in its decision log. Neither is part of the standards.

## 1. Groups

A project applies `common`, and the groups that match its stack.

| Group                        | Applies to                                                                                                   | Documents                                                                                                                                                                                               |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`common/`](common/)         | Every repository.                                                                                            | [Engineering rules](common/engineering-rules.md), [Supportability rules](common/supportability-rules.md)                                                                                                |
| [`backend/`](backend/)       | A backend with a REST API or Server Actions / Cloud Functions, in any language.                              | [API design rules](backend/api-design-rules.md), [Backend security specification](backend/backend-security-specification.md), [Backend logging specification](backend/backend-logging-specification.md) |
| [`web/`](web/)               | A web application that calls the backend operations, in any language.                                        | [Web form rules](web/web-form-rules.md), [Web user interface rules](web/web-user-interface-rules.md), [Web security rules](web/web-security-rules.md)                                                   |
| [`typescript/`](typescript/) | The code written in TypeScript, whatever the framework.                                                      | [TypeScript coding rules](typescript/typescript-coding-rules.md)                                                                                                                                        |
| [`nextjs/`](nextjs/)         | A web application of the `web` group, written with the App Router of Next.js. It builds on `typescript`.     | [Next.js coding rules](nextjs/nextjs-coding-rules.md)                                                                                                                                                   |
| [`ai/`](ai/)                 | A backend that exposes an MCP server, calls an LLM provider, or fetches web content. It builds on `backend`. | [AI integration security specification](ai/ai-integration-security-specification.md)                                                                                                                    |

### 1.1 Requirement and implementation

A group of a language or a framework never states a requirement of its own on what the backend does. The `backend` group states the requirement without a language, and the group of the stack says how it's met:

- **`backend`** states what the backend must do, the level of each test, and the components that `shared` must hold, without naming a class, an annotation, a library, or a tool of one language.
- **The group of the stack** gives the rules of its language, the mechanism of the framework that meets each requirement, and the tool of each level of test.

Another stack, such as a backend in TypeScript, adds a group of its own
with the same two documents, and applies `backend` as it is.

## 2. Rules of a standard

These rules keep a standard portable.

1. **A standard names no project.** It holds no product name, no business
   term, and no value that only one product has.
1. **A standard of `backend` names no language,** no framework, and no
   tool of one language. A Spectral rule is the exception: it lints the
   OpenAPI contract, whatever the language of the backend. A standard of
   `common` may list a rule per language, such as the style guide of each
   one.
1. **A standard links to nothing outside this directory,** except public
   references on the web. It never links to the decision log, to the architecture, or
   to a specification of the product.
1. **Examples use an order management domain:** an order, its lines, and a
   customer. The base package of the examples is `com.example.shop`.
1. **A value that depends on the product is left open.** The standard says
   that "the project states" it, and lists these values in a section named
   "What the project states" when it has several.
1. **A requirement keeps its identifier.** An identifier such as `AUTHN-04`
   has the same meaning in every repository that applies the standard, and
   is never reused.
1. **A standard doesn't explain a decision.** The reasons and the rejected
   options are in the decision log of the project that made the decision.
1. **Each standard has its own version,** in its header. A change that
   removes or weakens a requirement is a major version.

## 3. Project profile

A project that applies the standards has a project profile: one document
that says which standards apply, gives the values that they leave open, and
links to the decision log of the project. By
convention, it's `docs/project/standards-profile.md`.

The profile holds:

| Subject   | Content                                                                                                                                               |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Standards | The groups that the project applies, and what it sets aside, with the reason.                                                                         |
| Commands  | The commands that format the code, run the build, run the fast tests, and lint and regenerate the REST contract.                                      |
| Layout    | The directory of the backend, the base package of the application, the file of the REST contract, and the files of the tools that enforce the rules.  |
| Decisions | The decision log of the project, which holds the reasons of its choices.                                                                              |
| Values    | The values that the standards leave open. The security values and the audit values are in the specifications of the project, which the profile links. |

## 4. Changing a standard

1. Change the standard, and its version.
1. When the change is a decision, record it in the decision log of the
   project. The standard itself doesn't link to it.
1. Change the tool that enforces the rule, in the same commit.
1. Check that the profile and the specifications of the product still give
   every value that the standard leaves open.
