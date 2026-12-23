# API design rules

- **Author:** Software Architect
- **Status:** Accepted
- **Version:** 5.1.0
- **Date:** 2026-10-24

## 1. Purpose

This document states the rules that the API contract of a backend must
follow, whatever its language. The contract is an OpenAPI document that is
committed to the repository, in a file that the
[project profile](../README.md#3-project-profile) names. It's what the
consumers of the API and a reviewer read, so it must be complete,
consistent, and free of generated noise.

The API is a set of functions over HTTP, not a set of resources. A function
is a **command**, which changes the state, or a **query**, which reads it,
as the backend separates them (CQRS): `POST /commands/create-order` or
`POST /queries/list-orders`. Every input travels in the JSON body, so a
function is named once, by what it does, and its access rule, its errors,
and its tests follow that name.

The contract is extracted from the running backend. A rule is therefore
met in the backend code, with annotations and configuration, and never by
editing the contract.

This document is a reusable standard: it names no project. Its examples
use an order management domain. The standard or profile of a stack
names the components and the tests that this document leaves to the
stack.

### 1.1 How to read a rule

Every rule has a stable identifier, such as `API-20`. An identifier is never
reused. Each table has an **Enforced by** column:

- **Build: Spectral.** A rule of `.spectral.yaml`, at the root of the
  repository, checks it. The column names the Spectral rule. The rules that
  this standard adds to the ones of Spectral start with `api-`.
- **Review:** no tool can judge the rule. The reviewer checks it.

A Spectral rule has one of two severities:

| Severity | Meaning                                                | Effect                           |
| -------- | ------------------------------------------------------ | -------------------------------- |
| Error    | The contract breaks the rule.                          | The build fails.                 |
| Warning  | The rule is new, and the contract doesn't meet it yet. | The build passes and reports it. |

A warning is a temporary state. When a warning rule has no finding left,
it's promoted to an error, so that it can't come back. Every rule of this
version is an error.

### 1.2 Commands

The project profile gives the command that lints the contract, the one
that regenerates it, and the build command, which runs every check,
including the lint. It also names the workflow that describes how to
correct the findings.

### 1.3 Changing a rule

This document changes first, then `.spectral.yaml`. A rule is never turned
off, lowered to a warning, or given an exception to make a finding
disappear. Such a change needs the approval of the developer.

### 1.4 What the version 4 withdraws

The version 4 replaces the resources of a REST API with functions. The
rules on the collections and their items (`API-12` to `API-14`), on `PATCH`
and `PUT` (`API-26` to `API-29`, `API-57` to `API-59`), and on the
parameters of a path or of a query (`API-24`, `API-25`, `API-53`) are
withdrawn, and their identifiers aren't reused.

## 2. Document

| ID     | Rule                                                                                                                                                                                                                                                                                                                                           | Enforced by                                                                                                                                                                                                      |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| API-01 | The contract is a valid OpenAPI 3.1 document. Its examples match their schemas, every component is used, and descriptions contain no script.                                                                                                                                                                                                   | Build: Spectral (`oas3-schema`, `oas3-valid-schema-example`, `oas3-valid-media-example`, `oas3-unused-component`, `typed-enum`, `duplicated-entry-in-enum`, `no-eval-in-markdown`, `no-script-tags-in-markdown`) |
| API-02 | The document has a title, a version, and a description that says what the API is for.                                                                                                                                                                                                                                                          | Build: Spectral (`oas3-schema`, `info-description`)                                                                                                                                                              |
| API-03 | The contract names no environment. Its only server URL is relative.                                                                                                                                                                                                                                                                            | Build: Spectral (`oas3-api-servers`, `api-server-url-relative`)                                                                                                                                                  |
| API-05 | The API reads and writes JSON only. A request body is `application/json`, in UTF-8. A success response with a body is `application/json`, and an error response is `application/problem+json` (API-41). No function declares another media type, such as XML, YAML, a form, or a multipart body: a file travels in a JSON document, in Base64. | Build: Spectral (`api-request-json-only`, `api-success-json-only`); an application test, for what the backend really accepts                                                                                     |
| API-06 | A controller declares no media type of its own. One component of `shared` sets the format for every function, so that a new controller can't open another one by omission.                                                                                                                                                                     | Review                                                                                                                                                                                                           |
| API-04 | Everything in the contract is written in English ([engineering rules](../common/engineering-rules.md), section 2).                                                                                                                                                                                                                             | Review                                                                                                                                                                                                           |

## 3. Functions

| ID     | Rule                                                                                                                                                                                                                                                                                                                     | Enforced by                                                               |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| API-60 | A function is a command or a query. A command changes the state, and is `POST /commands/{name}`; a query reads it, and is `POST /queries/{name}`. A query may record what it observed, such as the text of a search, as long as no other query reads that record. The contract holds no other path, and no other method. | Build: Spectral (`api-function-path`, `api-function-post-only`)           |
| API-61 | The name of a function is a verb, then what it acts on, in lowercase kebab-case: `create-order`, `cancel-order`, `list-orders`, `get-order`. It says what the function does in the words of the domain, never how it does it.                                                                                            | Build: Spectral (`api-function-path`); Review, for the words              |
| API-62 | A function has no path parameter and no query parameter: every input, an identifier included, is a property of its JSON body. A function without input takes no body.                                                                                                                                                    | Build: Spectral (`api-function-no-parameter`)                             |
| API-63 | A function does one thing. Two functions that would do the same thing are one function, and a function whose result changes its shape with an input is two functions, such as `list-orders` and `search-orders`.                                                                                                         | Review                                                                    |
| API-64 | The API is minimal: a function exists because a client needs it. A function that no client calls is removed.                                                                                                                                                                                                             | Review                                                                    |
| API-11 | A path has no trailing slash and no query string.                                                                                                                                                                                                                                                                        | Build: Spectral (`path-keys-no-trailing-slash`, `path-not-include-query`) |
| API-10 | A path segment is lowercase kebab-case.                                                                                                                                                                                                                                                                                  | Build: Spectral (`api-function-path`)                                     |

## 4. Operations

| ID     | Rule                                                                                                                                                                                                                                   | Enforced by                                                                                                                                                             |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| API-20 | A function has an explicit `operationId`, unique in the contract: its name in `lowerCamelCase`, such as `createOrder` for `create-order`. An identifier that a generator derived from a method name, such as `list_1`, isn't accepted. | Build: Spectral (`operation-operationId`, `operation-operationId-unique`, `api-operation-id-camel-case`); Review, for the match with the name                           |
| API-21 | A function has a summary: one short sentence that starts with a verb.                                                                                                                                                                  | Build: Spectral (`api-operation-summary`)                                                                                                                               |
| API-22 | A function has a description that states what a caller must know: the required authority, the ordering of a list, and the side effects.                                                                                                | Build: Spectral (`operation-description`)                                                                                                                               |
| API-23 | A function has exactly one tag: `commands` for a command, and `queries` for a query. Both tags are declared once at the top of the document, with a description.                                                                       | Build: Spectral (`operation-tags`, `operation-singular-tag`, `operation-tag-defined`, `openapi-tags-uniqueness`, `tag-description`, `api-command-tag`, `api-query-tag`) |

## 5. Security

The [security specification](backend-security-specification.md)
holds the requirements. These rules make the contract show them.

| ID     | Rule                                                                                                                                                                 | Enforced by                                                                    |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| API-30 | A function requires a token unless it's in the allowlist of AUTHZ-01. A command is never public.                                                                     | Build: Spectral (`api-public-command`); Review, for the allowlist              |
| API-31 | A function that requires a token documents the `401` and `403` responses.                                                                                            | Build: Spectral (`api-protected-operation-401`, `api-protected-operation-403`) |
| API-32 | The description of a function names the scope or the role that it requires (section 4.2 of the security specification, and the table of authorities of the project). | Review                                                                         |

## 6. Responses

The architecture of the project lists the status codes of its API and the
format of each response. These rules make every function document the
ones that apply to it.

| ID     | Rule                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Enforced by                                                                                                                 |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| API-40 | A function documents its success response: `200` with a body, or `204` without one when it has nothing to return, such as a deletion. No function answers another success status, such as `201` or `202`: a function that starts a work that ends later returns `200` with what lets the caller follow it.                                                                                                                                                                        | Build: Spectral (`operation-success-response`, `api-success-status`)                                                        |
| API-41 | An error response has a body, and this body is the `Problem` schema in `application/problem+json` and nothing else (OUT-03). The `401` and `403` responses are the exception: they have no body.                                                                                                                                                                                                                                                                                  | Build: Spectral (`api-error-problem-body`, `api-error-problem-json`, `api-error-problem-schema`, `api-token-error-no-body`) |
| API-42 | A function that takes a body documents the `400` response.                                                                                                                                                                                                                                                                                                                                                                                                                        | Build: Spectral (`api-validated-operation-400`)                                                                             |
| API-43 | A function documents the errors that its kind implies: `409` for a command, and `500` in every case. A function whose input names an item documents `404`.                                                                                                                                                                                                                                                                                                                        | Build: Spectral (`api-command-409`, `api-operation-500`); Review, for `404`                                                 |
| API-44 | A response is built from a DTO, never from an entity (OUT-01).                                                                                                                                                                                                                                                                                                                                                                                                                    | Build: an architecture test, which keeps entities out of the controllers                                                    |
| API-45 | A function documents the errors that are its own, such as `429` when it's bound by a business limit (the business limits of the project).                                                                                                                                                                                                                                                                                                                                         | Review                                                                                                                      |
| API-47 | A problem of an error of the application carries a `code` and its `parameters`, and a violation too; a problem of the protocol, such as an unknown path or a server error, carries its status only (backend architecture rules, section 4). The code is stable and identifies the kind of error, and the parameters are the values that a message needs. `detail` and the `message` of a violation are in English: a client writes its own text from the code and the parameters. | Build: an application test of the error responses                                                                           |
| API-48 | The error catalog lists every code with its status, its message, and its parameters. It's a file of the contract, next to the OpenAPI document, which the project profile names. It's generated from the backend, and never edited by hand. A code is never renamed and never reused.                                                                                                                                                                                             | Build: a test that compares the catalog with the codes of the backend                                                       |
| API-46 | The errors that every function shares are documented once, by one component of `shared`, and not on each controller method. A controller method only declares its own errors, with a status code and a description.                                                                                                                                                                                                                                                               | Review                                                                                                                      |

## 7. Schemas

| ID     | Rule                                                                                                                                                                                                                                                                                                                                | Enforced by                                                                                      |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| API-50 | A JSON property is `lowerCamelCase`.                                                                                                                                                                                                                                                                                                | Build: Spectral (`api-property-camel-case`)                                                      |
| API-51 | A schema name is `UpperCamelCase`.                                                                                                                                                                                                                                                                                                  | Build: Spectral (`api-schema-name-pascal-case`)                                                  |
| API-52 | A string of a request body has a `maxLength`, unless an `enum` or a `uuid`, `date`, or `date-time` format bounds it (INPUT-04). The length of a Base64 string is given in characters, not in bytes.                                                                                                                                 | Build: Spectral (`api-request-string-max-length`); one component of `shared` converts the bounds |
| API-65 | An integer of a request body, such as the number of a page, has a `minimum` and a `maximum` (INPUT-04, INPUT-10). A 64-bit integer, such as a version, needs no `maximum`: its format bounds it.                                                                                                                                    | Build: Spectral (`api-request-integer-minimum`, `api-request-integer-maximum`)                   |
| API-54 | A request body schema lists its required properties. A body whose properties are alternatives, such as the identifier or the slug of an item, states instead how many of them it needs, with `minProperties` and `maxProperties`.                                                                                                   | Build: Spectral (`api-request-required`)                                                         |
| API-55 | The bounds in the contract are the ones that the backend enforces. They come from the validation constraints that the controller validates on entry (INPUT-13), on the DTO that the service receives (INPUT-01).                                                                                                                    | Review                                                                                           |
| API-56 | The body of a function is the input type of its command or of its query, named after the function, such as `PlaceOrderCommand` for `place-order` or `ListOrdersQuery` for `list-orders` (backend architecture rules, section 3). The lint finds request bodies through the `requestBody` of the functions, not through their names. | Review                                                                                           |
| API-66 | A command that changes an item that the caller read carries the expected version of that item (INPUT-05), and the backend refuses a stale one with `409`.                                                                                                                                                                           | Review; one test per command                                                                     |

## References

- [Engineering rules](../common/engineering-rules.md)
- [Backend security specification](backend-security-specification.md)
- [Spectral OpenAPI rules](https://docs.stoplight.io/docs/spectral/4dec24461f3af-open-api-rules)
