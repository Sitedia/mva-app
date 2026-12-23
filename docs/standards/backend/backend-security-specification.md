# Backend security specification

- **Author:** Software Architect
- **Status:** Accepted
- **Version:** 3.1.0
- **Date:** 2026-10-24

## 1. Purpose and scope

This document specifies the security requirements that the code of a
backend must meet, when this backend is a REST API protected by OAuth 2.1
access tokens. The requirements are numbered and testable, and depend on
no language and no framework.

This document is a reusable standard: it names no project. Its examples
use an order management domain. The standard or profile of a stack
says how the backend meets each requirement, and which tool tests it.

### 1.1 In scope

Software security of the backend application:

- Token validation, authorization, and data ownership.
- Input validation, data access, and output handling.
- Security logging and the audit log.
- Security-relevant application configuration.
- Security tests.

### 1.2 Out of scope

- **Infrastructure:** the reverse proxy, TLS, rate limiting, network
  filtering, hosting, and the hardening of the database and of the
  identity provider.
- **DevOps:** the CI/CD pipeline, vulnerability scanning, container image
  builds, secret storage and rotation, backups, monitoring, and alerting.
- **The frontend.**
- **AI integration:** an MCP server, calls to an LLM provider, and the
  fetch of web content. The
  [AI integration security specification](../ai/ai-integration-security-specification.md)
  adds their requirements to this document.
- **The business of the project:** its assets, its actors, its
  authorities, its business limits, and the personal data that it holds.
  The security specification of the project states them (section 1.4).

Section 9 lists what the backend assumes about the components that are out
of scope.

### 1.3 Conventions

- **Must** and **must not** state a requirement. **Should** states a
  recommendation that can be set aside with a documented reason.
- Every requirement has a stable identifier, such as `AUTHN-01`. An
  identifier is never reused. Tests reference the identifiers they cover.
- Numeric limits are configurable defaults.
- An **entry adapter** is a class through which a request enters the
  backend: a REST controller, or another entry point such as an MCP tool.

### 1.4 What the project states

A project that applies this document has a security specification of its
own. It keeps the identifiers of this document, never reuses one for a
requirement of its own, and states:

| Subject                           | What the project states                                                           | Requirements           |
| --------------------------------- | --------------------------------------------------------------------------------- | ---------------------- |
| Security model                    | Its assets, its actors and their trust level, and the threats that it covers.     | Section 2              |
| Audience                          | The audience that an access token must carry.                                     | AUTHN-04               |
| Public operations                 | The operations that need no token.                                                | AUTHZ-01               |
| Authorities                       | The scopes and the roles, and the authority that each operation requires.         | AUTHZ-04, AUTHZ-08     |
| Owned data                        | The data that belongs to a user, and the column that holds its owner.             | OWN-02, OWN-04, OWN-05 |
| Server-controlled values          | The values that a client can never set.                                           | INPUT-02               |
| Bounds                            | The bounds that differ from the defaults of section 5.2, and the ones of its own. | INPUT-08 to INPUT-12   |
| Stored JSON                       | The columns that hold a JSON document.                                            | DATA-06                |
| Shared reference data             | The data that every user can read.                                                | OUT-02                 |
| Channels                          | The channels that the audit log and the logs record.                              | LOG-01, LOG-04         |
| Administrative operations         | The operations that only an administrator can call.                               | LOG-02                 |
| Business limits and personal data | Their requirements, with identifiers of the project.                              | None                   |

## 2. Security model

The security specification of the project lists the assets to protect, the
actors and their trust level, and the threats that it covers, mapped to
the sections of this document. The
[OWASP API Security Top 10](https://owasp.org/API-Security/editions/2023/en/0x11-t10/)
is the main list of threats, because the backend is an API. The
[OWASP Top 10](https://top10.owasp.org/2025) adds the risks that it doesn't
name.

### 2.1 Trust

| Actor                                  | Trust level                                                                                |
| -------------------------------------- | ------------------------------------------------------------------------------------------ |
| Anonymous caller                       | Untrusted. Reaches only the public operations of AUTHZ-01.                                 |
| Authenticated user                     | Identity is trusted once the token is validated. Every input is untrusted.                 |
| Client software that holds the token   | Untrusted, unless the project states otherwise for a client that it controls.              |
| Administrator                          | Trusted for the administrative operations. Still bound by validation and by the audit log. |
| Identity provider                      | Trusted as the token issuer.                                                               |
| External system that the backend calls | Its responses are untrusted data.                                                          |

### 2.2 Trust boundaries

1. **Entry points.** Everything that crosses them is untrusted until the
   token is validated and the input is validated.
1. **The services.** A DTO that reaches a service was validated by its
   entry adapter, and the service receives a verified actor.
1. **Outbound calls.** Responses are untrusted data.
1. **The database.** The backend trusts what it wrote, except text that
   originally came from a user or from an external system.

## 3. Authentication

The backend is a stateless OAuth 2.1 resource server. It never
authenticates a user itself and stores no credentials.

| ID       | Requirement                                                                                                                                                                                                                                                                                                                          |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| AUTHN-01 | Every request to a protected endpoint must carry an access token in the `Authorization: Bearer` header. Tokens in query parameters, form bodies, or cookies must be rejected.                                                                                                                                                        |
| AUTHN-02 | The backend must validate the token signature against the JWKS of the configured issuer. Only the configured asymmetric algorithm (`RS256` by default) is accepted. Tokens with `alg: none` or with a symmetric algorithm must be rejected.                                                                                          |
| AUTHN-03 | The backend must validate `iss` (exact match with the configured issuer), `exp`, and `nbf` when present. The accepted clock skew must not exceed 60 seconds.                                                                                                                                                                         |
| AUTHN-04 | The backend must validate that `aud` contains the audience of the API, which the project names. A token issued for another audience, including an ID token, must be rejected.                                                                                                                                                        |
| AUTHN-05 | A token without a `sub` claim must be rejected. The `sub` claim is the only user identifier that the backend uses.                                                                                                                                                                                                                   |
| AUTHN-06 | The backend must be stateless: it creates no HTTP session, sets no cookie, and enables neither form login nor HTTP Basic authentication.                                                                                                                                                                                             |
| AUTHN-07 | A request without a token, or with an invalid one, must receive `401` with a `WWW-Authenticate: Bearer` header. An entry point that publishes its protected resource metadata (RFC 9728) must add the `resource_metadata` parameter to the header. The response must not say why validation failed beyond the standard `error` code. |
| AUTHN-08 | The backend must not start if the issuer or the audience isn't configured. Outside the local and test profiles, it must not start if the issuer URI doesn't use `https`.                                                                                                                                                             |
| AUTHN-09 | Authorization decisions must not depend on the client that obtained the token (`azp`). When clients can register dynamically, a client identity proves nothing. The `azp` claim is used for logging only.                                                                                                                            |
| AUTHN-10 | The backend must not forward the token it received to any other system, and must not log it or persist it.                                                                                                                                                                                                                           |

### 3.1 Order of the checks

A request goes through four steps, in this order. Each step fails closed
(OUT-08), and no step uses an input that a later step validates. The order
limits what an unauthenticated caller can reach: before step 2 succeeds,
the backend has only read the request line and one header.

1. **Validate the authentication inputs:** the method, the path, and the
   `Authorization` header (section 3.2).
1. **Authenticate:** verify the token (AUTHN-02 to AUTHN-05).
1. **Authorize:** check the required authority (section 4).
1. **Validate the other inputs:** the body, the path and query parameters,
   and the other headers (section 5).

| ID       | Requirement                                                                                                                                                                                                                                                                     |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AUTHN-11 | The backend must apply the four steps above in this order. A request that fails a step is answered by that step: `400` for a path that step 1 rejects, `401` for steps 1 and 2 otherwise, `403` for step 3, and `400` for step 4.                                               |
| AUTHN-12 | Before step 2 succeeds, the backend must not read the request body, and must not bind, validate, or log a path parameter, a query parameter, or a header other than `Authorization`. A public operation of AUTHZ-01 has no step 2 and no step 3: it goes from step 1 to step 4. |
| AUTHN-13 | The result of steps 2 and 3 must never depend on an input of step 4. An invalid, oversized, or malformed body or parameter must not change who the caller is or what the caller may do.                                                                                         |

### 3.2 Authentication inputs

These requirements keep a malformed input from bypassing authentication, or
from reaching the code that verifies a token.

| ID       | Requirement                                                                                                                                                                                                                                                                                                                                                                                          |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AUTHN-14 | The method, the path, and the `Authorization` header are the only inputs of authentication and of the choice between a public and a protected operation. No other header, cookie, parameter, or body field takes part in it. In particular, the backend must ignore headers that claim an identity, a method, or a path, such as `X-Forwarded-User`, `X-HTTP-Method-Override`, and `X-Original-URL`. |
| AUTHN-15 | The path must be normalized once, before any security decision, and the same normalized path must be used to match the allowlist of AUTHZ-01 and to route the request. A path that contains an encoded slash, a backslash, a `.` or `..` segment, an empty segment, a semicolon, or a control character must be rejected with `400`.                                                                 |
| AUTHN-16 | The allowlist of AUTHZ-01 must match the method and the whole normalized path. A prefix, a suffix, a file extension, or a trailing slash must never make a protected path public.                                                                                                                                                                                                                    |
| AUTHN-17 | The form of the `Authorization` header must be validated before any cryptographic operation and before any network call: exactly one header, the `Bearer` scheme, and one token that follows the `b64token` syntax of RFC 6750 and has the three parts of a signed JWT. A header that fails this check is answered with `401` (AUTHN-07), and the token isn't parsed further.                        |
| AUTHN-18 | The size of the request line and of the headers must be bounded (default 8 KiB in total). A larger request is rejected before authentication.                                                                                                                                                                                                                                                        |
| AUTHN-19 | From the header of the token, the backend must only use `alg` (AUTHN-02) and `kid`, which selects a key among those of the configured issuer. It must never use or fetch a key that the token supplies or points to (`jwk`, `jku`, `x5c`, `x5u`), and it must reject a token whose header has a `crit` parameter.                                                                                    |

## 4. Authorization

### 4.1 Default deny

| ID       | Requirement                                                                                                                                                                                                                                  |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AUTHZ-01 | Every HTTP endpoint must require authentication, except an explicit allowlist: the health check of the backend, and the public operations that the project lists. A request that matches no rule must be denied.                             |
| AUTHZ-02 | A test must list every request mapping of the application and fail if one is reachable without a token and isn't in the allowlist.                                                                                                           |
| AUTHZ-03 | The entry adapters are the only entry points. They must reach the domain through a service or an application class only, and never through a repository or an entity, so that no data is read or changed without the checks of this section. |

### 4.2 Scopes and roles

Scopes come from the `scope` claim. A role comes from the claim in which
the identity provider puts it. The project lists its scopes and its roles,
and the authority that each operation requires.

| ID       | Requirement                                                                                                                                                                                                                                          |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AUTHZ-04 | Each entry adapter must check its required authority before it calls a service. A missing scope or role returns `403` on REST, and a structured authorization error on another entry point.                                                          |
| AUTHZ-05 | The check must be declared next to the endpoint that it protects, not in a central path-pattern list, so that a new endpoint without a check is visible in review.                                                                                   |
| AUTHZ-06 | An administrative role must not bypass data ownership. An administrator can't read or change the data that another user owns through the API.                                                                                                        |
| AUTHZ-08 | Scope and role names must be defined once, as constants in `shared`, and reused by every entry adapter and by the tests.                                                                                                                             |
| AUTHZ-11 | On REST, the required authority must be checked before the body and the parameters are read and validated (AUTHN-11, steps 3 and 4). A caller without the authority gets `403` whatever it sent, and learns nothing about the validity of its input. |

This document doesn't use the identifiers `AUTHZ-07`, `AUTHZ-09`, and
`AUTHZ-10`. They belong to requirements that are specific to a project, and
an identifier is never reused.

### 4.3 Data ownership

Owned data is the data that belongs to one user, such as an order and its
lines. The project lists it.

| ID     | Requirement                                                                                                                                                                                                                                                                  |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| OWN-01 | Every service method that targets owned data must receive an `Actor` value (user identifier and channel) as a parameter. The entry adapter builds it from the validated token. It must never come from a DTO, a request body, a path, a query parameter, or a tool argument. |
| OWN-02 | Every SQL statement that reads or changes owned data must filter on the owner, `owner_id = actor.userId`, in the statement itself. Loading a row and comparing the owner afterward in the code of the application isn't sufficient.                                          |
| OWN-03 | Access to a resource that doesn't exist and access to a resource that belongs to another user must be indistinguishable: same `404` status, same body, and no measurable difference in the code path.                                                                        |
| OWN-04 | A child identifier, such as the identifier of an order line, must be resolved within the resource that the actor owns. A child identifier alone must never select a row.                                                                                                     |
| OWN-05 | The owner is set at creation from the actor and is immutable. No operation changes it.                                                                                                                                                                                       |
| OWN-06 | Services must not read the identity from a thread-bound security context. Asynchronous listeners have none, and the actor that the service receives is the single source.                                                                                                    |
| OWN-07 | An asynchronous listener that changes data on behalf of the system must use an explicit system actor that is distinguishable from any user in the audit log.                                                                                                                 |
| OWN-08 | Identifiers are random UUIDs. Authorization must never rely on an identifier being hard to guess.                                                                                                                                                                            |

## 5. Input validation and data access

### 5.1 Validation on entry

Input is validated by the entry adapter, as early as possible, so that an
invalid request never reaches a service. The constraints are declared on
the DTO that the service receives. Every entry adapter binds to the same
DTOs, so every entry point applies the same constraints.

| ID       | Requirement                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| INPUT-13 | A REST controller must validate its input on entry, before it calls a service: the request body, and every path and query parameter, against declared constraints. Another entry adapter validates its arguments on entry in the same way, with the same DTOs.                                                                                                                                                                                             |
| INPUT-01 | Every DTO that a service receives must declare validation constraints on every field. Every entry point gets identical validation, because the entry adapters bind to the same DTOs. A service that builds a DTO for another service is responsible for its validity.                                                                                                                                                                                      |
| INPUT-02 | Request bodies and tool arguments must bind to dedicated DTOs, never to entities. Server-controlled values, such as the owner, the identifiers of new objects, the timestamps, and the version of a resource, must not be bindable. The project lists the others.                                                                                                                                                                                          |
| INPUT-03 | Unknown JSON properties in a request body or in tool arguments must be rejected with a validation error.                                                                                                                                                                                                                                                                                                                                                   |
| INPUT-04 | Every string must have a maximum length, every number a range, and every collection a maximum size. Closed sets, such as a category, must be enums or validated against the reference data.                                                                                                                                                                                                                                                                |
| INPUT-05 | A write on a versioned resource must carry the expected version. A stale version returns `409` and changes nothing.                                                                                                                                                                                                                                                                                                                                        |
| INPUT-06 | A validation failure returns `400` on REST, and a structured validation error on another entry point. The error names the invalid field and the violated constraint, and doesn't echo the rejected value.                                                                                                                                                                                                                                                  |
| INPUT-14 | JSON is the only format that the backend reads and writes. A request body must be declared as `application/json`, with no encoding or with UTF-8. Any other media type, including XML, YAML, a form, a multipart body, and a `+json` variant, is answered with `415`, and a response in another format is answered with `406`. The backend must register no reader or writer of another format, even when a dependency brings its parser to the classpath. |
| INPUT-07 | JSON deserialization must not enable polymorphic default typing. The backend must not use the native serialization of its language for any data that crosses a trust boundary or is stored.                                                                                                                                                                                                                                                                |

### 5.2 Size and volume bounds

These bounds protect the application itself. They don't replace the rate
limiting of the reverse proxy. The project states the bounds that differ
from these defaults.

| ID       | Requirement                                                                                                                    | Default          |
| -------- | ------------------------------------------------------------------------------------------------------------------------------ | ---------------- |
| INPUT-08 | Maximum size of a request body, on every entry point. The project may give a larger bound to an operation that carries a file. | 64 KiB           |
| INPUT-09 | Maximum length of a search query.                                                                                              | 256 characters   |
| INPUT-10 | Maximum page size of any list or search. A request without a page size gets the default, never the full set.                   | 100 (default 20) |
| INPUT-11 | Maximum number of children in one owned resource, such as the lines of an order. The project names the resource.               | 500              |
| INPUT-12 | Maximum length of a free-text field, such as a name.                                                                           | 100 characters   |

### 5.3 Data access

| ID      | Requirement                                                                                                                                                                                                                         |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| DATA-01 | Every SQL statement must use bind parameters for values. Building SQL by concatenating or formatting input is forbidden, including for JSONB paths and vector literals.                                                             |
| DATA-02 | Dynamic parts that can't be bound, such as a sort column or direction, must be selected from an allowlist in code.                                                                                                                  |
| DATA-03 | Full-text search must build the query with a function that accepts free text, such as `websearch_to_tsquery` or `plainto_tsquery`. Raw input must not reach `to_tsquery`.                                                           |
| DATA-04 | `LIKE` patterns built from input must escape `%`, `_`, and the escape character.                                                                                                                                                    |
| DATA-05 | The backend must work with a database account that can only read and write data. The code must not issue DDL, and must not need the schema owner account.                                                                           |
| DATA-06 | A column that holds a JSON document, such as the payload of an audit row, is written from server-side objects only. A client-supplied JSON fragment must never be stored as is.                                                     |
| DATA-07 | The code must expose no path that deletes a row of the audit log, and none that updates one. The project states the only exception that it accepts, if it has one, such as the replacement of the actor when an account is deleted. |

### 5.4 Other interpreters

SQL isn't the only interpreter that input can reach. In this section,
"untrusted text" means request input, text read from the database that
originally came from a user, and content that comes from an external
system.

| ID     | Requirement                                                                                                                                                                                          |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| INJ-01 | The backend must not start an operating system process.                                                                                                                                              |
| INJ-02 | Untrusted text must never be evaluated as an expression, a script, or a template (for example the expression language of a framework), and must never select a class, a bean, or a resource to load. |
| INJ-03 | A file path must never be built from untrusted text. Where the backend writes files, the server generates the name and resolves it inside a configured directory.                                    |
| INJ-04 | A parser that reads XML or HTML from across a trust boundary must not resolve external entities or DTDs, must not fetch linked resources, and must not run scripts.                                  |
| INJ-05 | A response header value or a redirect target must never be built from untrusted text. The only exception is the request identifier that passed the format check of LOG-07.                           |

### 5.5 Free text

A free-text field is a string that a person or a program writes freely,
such as a title, a description, a Markdown body, or a name. A slug, an
identifier, and a value of a closed set aren't free text: section 5.1
already constrains them.

Free text is sanitized on entry, in two ways. A harmless difference of form
is normalized silently. Content that has no legitimate use is rejected, so
that the caller knows, instead of being removed silently.

Sanitization is one layer of defense. It doesn't replace bind parameters
(DATA-01), nor the encoding of text by the consumer that renders it
(OUT-06).

| ID      | Requirement                                                                                                                                                                                                                                                                                                                                    |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TEXT-01 | Every free-text field must be sanitized on entry, by the entry adapter (INPUT-13), before its length is validated and before it reaches a service. The stored value is the sanitized value.                                                                                                                                                    |
| TEXT-02 | Normalization: the text is converted to the Unicode NFC form, its line endings become `\n`, and its leading and trailing whitespace is removed. An optional field that is empty after normalization is treated as absent.                                                                                                                      |
| TEXT-03 | A text that contains one of these characters must be rejected with a validation error (INPUT-06): a control character other than the line feed and the tab, including the null character; a bidirectional override or isolate character (U+202A to U+202E, U+2066 to U+2069); an unpaired surrogate; or a Unicode noncharacter.                |
| TEXT-04 | A single-line field, such as a title, a text alternative, or a name, must contain neither a line feed nor a tab.                                                                                                                                                                                                                               |
| TEXT-05 | A plain-text field, which is every free-text field that isn't Markdown, must contain no markup. A text that contains an HTML tag, a comment, or a character reference must be rejected with a validation error. The `<`, `>`, and `&` characters stay allowed on their own, as in "weight < 500 kg".                                           |
| TEXT-06 | A Markdown field is stored as text and is never rendered or interpreted by the backend. TEXT-02 and TEXT-03 apply to it. The consumer that renders it sanitizes the result (section 9).                                                                                                                                                        |
| TEXT-07 | Sanitization must be implemented once, in `shared`, and declared on the field next to its other constraints. A field must not be sanitized by code of its own. Every entry point uses the same implementation. Every text field of a DTO that a service receives must be declared either as free text, with its kind, or as a formatted value. |
| TEXT-10 | The validation of a DTO must reject a free text that isn't normalized or that breaks TEXT-03 to TEXT-05, so that a text that the sanitizer didn't process is checked like the others. A blank text is the absence of a value, and is left to the constraint that requires one.                                                                 |
| TEXT-08 | The same rules apply whatever the author of the text: a user, an administrator, a program, or an LLM whose output the backend stores.                                                                                                                                                                                                          |
| TEXT-09 | A search query (INPUT-09) is normalized and checked like a single-line plain-text field.                                                                                                                                                                                                                                                       |

## 6. Output and error handling

### 6.1 Responses

| ID     | Requirement                                                                                                                                                                                                                           |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| OUT-01 | Responses must be built from dedicated DTOs. Entities must not be serialized, and must not leave a service, so that a new column isn't exposed by accident.                                                                           |
| OUT-02 | A response must contain only data that the actor owns, or shared reference data, which the project lists. The owner of a resource and other users' identifiers must not appear in responses.                                          |
| OUT-03 | REST errors must use the problem details format (`application/problem+json`, RFC 9457) with a stable `type` and the request identifier.                                                                                               |
| OUT-04 | An error response must not contain a stack trace, an exception class name, an SQL fragment, a file path, a hostname, or a library version. An unexpected exception returns a generic `500` and is logged with the request identifier. |
| OUT-05 | The backend returns JSON only and must send `X-Content-Type-Options: nosniff` and `Cache-Control: no-store` on authenticated responses. A public read may be cached for a short time.                                                 |
| OUT-06 | The backend stores and returns the sanitized text of section 5.5 and doesn't HTML-encode it. Consumers are responsible for encoding at render time (section 9).                                                                       |
| OUT-07 | The backend must not configure CORS. A cross-origin preflight request receives no `Access-Control-Allow-*` header.                                                                                                                    |

### 6.2 Failures

A failure must never leave the backend in a state that is less safe than
before the request.

| ID     | Requirement                                                                                                                                                                                                                                                                                           |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| OUT-08 | Security checks must fail closed. When token validation, an authority check, an ownership check, input validation, or a limit check can't complete, for example because the issuer or the database can't be reached, the request must not be processed. No error path grants access or skips a check. |
| OUT-09 | A write that fails must leave no partial change. Every change of the write and the records of its domain events commit or roll back together.                                                                                                                                                         |
| OUT-10 | An exception must never be dropped: a `catch` block handles it, propagates it, or logs it. A `catch` block must not turn the failure of a security check into a success or into a default value.                                                                                                      |
| OUT-11 | Connections, streams, and files must be released on every failure path, so that repeated failures can't exhaust a resource.                                                                                                                                                                           |

## 7. Logging and audit

The [logging specification](backend-logging-specification.md) details how
the backend meets LOG-03 to LOG-07, and adds the logging requirements that
aren't about security. The project states
how it meets LOG-01, LOG-02, LOG-08, and LOG-09.

| ID     | Requirement                                                                                                                                                                                                                                           |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| LOG-01 | Every domain change must produce a domain event that the `audit` module records with the actor and the channel, among those that the project lists. The channel is set by the entry adapter, never by the client.                                     |
| LOG-02 | Administrative operations must be recorded in the audit log with the administrator's identifier.                                                                                                                                                      |
| LOG-03 | The backend must log these security events: rejected tokens, missing scope or role, access to a resource that isn't owned, validation failures, and exceeded limits. Another standard or the project may add events to this list.                     |
| LOG-04 | A security log entry contains the time, the request identifier, the user identifier when known, the client (`azp`) when known, the channel, the operation, and the outcome.                                                                           |
| LOG-05 | Logs must never contain tokens, `Authorization` headers, credentials, email addresses, request or response bodies, or search queries.                                                                                                                 |
| LOG-06 | Logs must use a structured format that encodes control characters, so that input can't forge log lines.                                                                                                                                               |
| LOG-07 | Every request gets a request identifier that is generated by the backend, returned in a response header and in problem details, and attached to every log entry. An identifier supplied by the caller is accepted only if it matches a strict format. |
| LOG-08 | Audit payloads are built from domain events, never from raw requests, and contain no email address.                                                                                                                                                   |
| LOG-09 | Payloads stored in the event publication registry must contain no token and no credential.                                                                                                                                                            |

## 8. Secure configuration

| ID      | Requirement                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CONF-01 | Secrets are read from the environment. No secret may have a default value in the code or in a committed configuration file, except the local development values that match the versioned local configuration of the identity provider.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| CONF-02 | Only the health check of the management endpoints is exposed over HTTP, without details and without components. The other management endpoints aren't exposed on the application port.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| CONF-03 | The endpoint that serves the generated API description must be disabled by default, and enabled only by the local and test profiles. The interactive documentation of the API is served by the local profile only. A test with the default configuration must get `404` from both.                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| CONF-04 | Error responses must never include the message, the stack trace, the binding errors, or the exception name of the framework's default error handler. A client error (4xx) returns a message written for the caller. A server error (5xx) returns a generic message only.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| CONF-05 | The backend must not use the client IP address for any security decision. Forwarded headers are trusted only when the configuration says the backend runs behind the reverse proxy.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| CONF-06 | CSRF protection is disabled, which is safe only because AUTHN-01 and AUTHN-06 hold. If cookie authentication is ever introduced, this requirement must be revised first.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| CONF-07 | Configuration classes that hold secrets must not expose them through their text form, the management endpoints, or logs.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| CONF-08 | The backend implements no cryptography of its own. Token verification relies on the security framework of the stack, and random values rely on the secure random source of the platform.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| CONF-09 | Development conveniences, such as the API description, verbose errors, and test accounts, must be tied to named profiles, and none of them is active with the default configuration.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| CONF-10 | Dependencies follow the dependency policy of the [engineering rules](../common/engineering-rules.md), section 6. A security feature must use the platform or an approved dependency before a new one is proposed.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| CONF-11 | Every outbound connection, such as the one to the token issuer, must use TLS and validate the certificate and the host name against the default trust store of the platform. The code must not install a trust manager or a host name verifier that weakens this validation. The only exception is the `http` issuer of the local and test profiles (AUTHN-08).                                                                                                                                                                                                                                                                                                                                                                                               |
| CONF-12 | A random value that has a security purpose must come from a cryptographically secure random source, and a hash that has a security purpose must be SHA-256 or stronger. A random generator that isn't cryptographically secure, MD5, and SHA-1 must not be used for a security purpose.                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| CONF-13 | The backend must run only the code that its build packaged. It must not download code, load a plugin, or load a class from a location that configuration or input supplies.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| CONF-14 | The build must resolve dependencies from the central registry of its ecosystem only, with exact versions: no other repository, no version range, and no snapshot.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| CONF-15 | A setting that the code of the application reads must be bound by a settings class, which declares a validation constraint on every property and is validated at startup. The code must not read a setting by its name anywhere else.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| CONF-16 | The backend must not start when a text setting is blank, or starts or ends with whitespace, including a line ending. This applies to every element of a list, and to the settings that the framework reads, such as the password of the database and the URI of the issuer. A setting that isn't given is another case: it takes its default, or fails as a missing setting.                                                                                                                                                                                                                                                                                                                                                                                  |
| CONF-17 | The backend must never trim or otherwise repair a setting. Whitespace can be part of a secret, and a repaired value hides the mistake from the person who made it.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| CONF-18 | When a setting is invalid, the startup error must name the property and the rule that it breaks, and must not contain its value (CONF-07).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| CONF-19 | The telemetry, the usage statistics, the crash and error reports, and the anonymous reports for the improvement of a product must be turned off, for every framework, library, and tool that the project runs: in the application, its build, its tests, and its local infrastructure. Each one is turned off by its documented switch, in a file of the repository, so that the setting doesn't depend on a machine; the project lists them. A tool whose telemetry can't be turned off needs a decision of the project. A check for a newer version should be turned off too, since it tells a vendor which version runs where. The audience measurement of a product, decided by the project with the consent of its users, isn't telemetry in this sense. |

## 9. Assumptions about out-of-scope components

The backend relies on the following. A change to one of them requires a
review of this specification. The project adds the assumptions of its own.

| Component                  | Assumption                                                                                                                                                                                  |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reverse proxy              | Terminates TLS, applies rate limiting to the API, is the only network path to the backend, and overwrites client-supplied `X-Forwarded-*` headers.                                          |
| Identity provider          | Adds the audience of AUTHN-04 to the access tokens. Grants each scope and each role to the clients and the users that the project lists, and to no other. Issues short-lived access tokens. |
| Consumer that renders text | Encodes user text and sanitizes Markdown at render time.                                                                                                                                    |
| Database                   | The backend account has no DDL rights. Grants on the audit log match DATA-07.                                                                                                               |
| Deployment                 | Supplies secrets through the environment and never activates the local or test profiles in production.                                                                                      |
| CI/CD pipeline             | Scans the dependencies for known vulnerabilities and reports them, so that an upgrade can be scheduled.                                                                                     |
| Monitoring                 | Raises alerts from the security log entries of LOG-03. The backend writes the entries and sends no alert itself.                                                                            |

## 10. Verification

Every requirement must be covered by an automated test or by a named review
step. A test that verifies a requirement carries its identifier as a tag.
The project adds the rows of its own requirements. The standard of the
stack names the tool of each level.

| Requirements                                                                   | Test                                                                                                                                                                                                                                                                                            | Level                                                    |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| AUTHN-01 to AUTHN-07                                                           | Controller tests with forged tokens: missing, expired, wrong issuer, wrong audience, missing `sub`, token in a query parameter.                                                                                                                                                                 | Application test                                         |
| AUTHN-02, AUTHN-08                                                             | A few end-to-end tests with a real token of the identity provider; startup tests with missing or non-HTTPS issuer configuration.                                                                                                                                                                | End-to-end test with the identity provider; startup test |
| AUTHZ-01, AUTHZ-02                                                             | Enumeration of all request mappings against the allowlist.                                                                                                                                                                                                                                      | Application test                                         |
| AUTHZ-03                                                                       | Layer verification: the entry adapters depend on services, application classes, and DTOs only.                                                                                                                                                                                                  | Architecture test                                        |
| AUTHN-11 to AUTHN-13, AUTHZ-11                                                 | Without a token, an invalid body and an invalid parameter are answered with `401`. Without the authority, they're answered with `403`. A controller that fails when it runs proves that it didn't.                                                                                              | Application test                                         |
| AUTHN-14 to AUTHN-16                                                           | Without a token, a protected path stays refused with an identity header, a method override header, a path parameter, an encoded slash, a `..` segment, a double slash, a trailing slash, and a file extension.                                                                                  | Application test                                         |
| AUTHN-17, AUTHN-19                                                             | Two `Authorization` headers, another scheme, a token with illegal characters, and a token with two parts are refused, and the issuer stub receives no request for them. A token with a `jku`, a `jwk`, or a `crit` header parameter is refused, and the URL that it points to is never fetched. | Application test with an issuer stub                     |
| AUTHN-18                                                                       | The configured bound of the request headers is at most 8 KiB. The server itself enforces it, which a test with a mock server can't exercise.                                                                                                                                                    | Application test                                         |
| TEXT-01 to TEXT-10                                                             | Unit tests of the sanitizer: each normalization and each rejected character. One test per entry point shows that the stored value is the sanitized one. A test fails if a text field of a DTO that a service receives declares neither its kind of free text nor a format.                      | Unit test; application test; architecture test           |
| INPUT-14                                                                       | A body in each other media type, in a `+json` variant, in another encoding, and without a media type is answered with `415`. A response asked in another format is answered with `406`.                                                                                                         | Application test                                         |
| INPUT-13                                                                       | An invalid query parameter is answered with `400` and its violation, and the controller method doesn't run.                                                                                                                                                                                     | Application test                                         |
| AUTHZ-04 to AUTHZ-06                                                           | One test per endpoint with a missing scope or role; an administrator who reads the data of another user gets `404`.                                                                                                                                                                             | Application test                                         |
| OWN-01 to OWN-05                                                               | Two-user tests on every operation on owned data: user B gets `404` on the resource of user A and on its children, with a body identical to a nonexistent identifier.                                                                                                                            | Test with a database container                           |
| INPUT-01 to INPUT-12                                                           | Boundary tests per DTO: oversized, out of range, unknown property, stale version. A test fails if a field of a DTO that a service receives has no constraint.                                                                                                                                   | Unit test                                                |
| DATA-01 to DATA-04                                                             | Searches with SQL metacharacters, `tsquery` operators, and `LIKE` wildcards return results or nothing, never an error.                                                                                                                                                                          | Test with a database container                           |
| OUT-03, OUT-04, CONF-04                                                        | A forced unexpected exception returns a generic problem document without internals.                                                                                                                                                                                                             | Application test                                         |
| LOG-05                                                                         | Log capture during the security tests contains no token and no email address.                                                                                                                                                                                                                   | Unit test                                                |
| LOG-01, LOG-02, LOG-08, DATA-07                                                | Every write leaves one audit row with its actor, its channel, and a payload built from the event; the backend account is refused an update and a delete on the audit log.                                                                                                                       | Test with a database container                           |
| CONF-02, CONF-03, CONF-09                                                      | With the default configuration, the management endpoints other than the health check, the API description, and the interactive documentation return `404`.                                                                                                                                      | Application test                                         |
| CONF-15                                                                        | A test fails if a class of the application reads a setting outside a settings class, or if a settings class isn't validated or lacks a constraint on a property.                                                                                                                                | Architecture test                                        |
| CONF-16 to CONF-18                                                             | Startup tests: with a setting of the application, then one of the framework, that is blank, starts with a space, ends with a space, or ends with a line ending, the backend doesn't start, and the error names the property without its value.                                                  | Application test                                         |
| OUT-08                                                                         | With an issuer that can't be reached, a protected request gets the generic `500` and no service runs.                                                                                                                                                                                           | Application test                                         |
| CONF-19                                                                        | Where the switch is in the code, a test checks it. The others are reviewed against the list of the project, when a dependency is added.                                                                                                                                                         | Unit test; Review                                        |
| OUT-09                                                                         | A service method that fails after its first write leaves no row and no event record.                                                                                                                                                                                                            | Test with a database container                           |
| DATA-05, DATA-06, OUT-01, OUT-10, OUT-11, INJ-01 to INJ-05, CONF-11 to CONF-14 | Code review against this specification.                                                                                                                                                                                                                                                         | Review                                                   |

## References

- [Engineering rules](../common/engineering-rules.md)
- [Backend logging specification](backend-logging-specification.md)
- [AI integration security specification](../ai/ai-integration-security-specification.md)
- [OWASP API Security Top 10 (2023)](https://owasp.org/API-Security/editions/2023/en/0x11-t10/)
- [OWASP Top 10 (2025)](https://top10.owasp.org/2025)
- [RFC 6750: Bearer Token Usage](https://www.rfc-editor.org/rfc/rfc6750)
- [RFC 9728: OAuth 2.0 Protected Resource Metadata](https://www.rfc-editor.org/rfc/rfc9728)
- [RFC 9457: Problem Details for HTTP APIs](https://www.rfc-editor.org/rfc/rfc9457)
