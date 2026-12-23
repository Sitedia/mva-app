# Supportability rules

- **Author:** Software Architect
- **Status:** Accepted
- **Version:** 1.2.0
- **Date:** 2026-10-16

## 1. Purpose

This document holds the rules that keep the support of an application
small: fewer requests from users, and a short diagnosis for the ones that
remain. A request to the support has three sources, and each rule works on
one of them:

- **A defect.** The rule prevents it, or makes it fail early and loudly.
- **A user who doesn't understand** what happened or what to do. The rule
  makes the application say it.
- **A diagnosis that takes long.** The rule puts the answer where the
  support looks first.

Most of these rules are already stated in another standard. Section 2
lists them, so that this document is the one place to read with support in
mind. The other sections add the rules that no other standard holds.

This document is a reusable standard: it names no project. Its examples
use an order management domain.

### 1.1 How to read a rule

A rule of this document has a stable identifier, such as `SUP-12`. An
identifier is never reused. Each table has an **Enforced by** column:

- **Build:** the build of the project fails when the rule is broken.
- **Review:** no tool can judge the rule. The reviewer checks it.

### 1.2 What the project states

| Subject            | What the project states                                                                      | Rules          |
| ------------------ | -------------------------------------------------------------------------------------------- | -------------- |
| Retention          | How long each kind of data is kept, and what removes it.                                     | SUP-01, SUP-02 |
| Technical debt     | Where a known shortcut is recorded.                                                          | SUP-13         |
| Dependency updates | How often the dependencies are updated.                                                      | SUP-14         |
| Alerts             | Who receives the alert of a server error, through which channel, and within which delay.     | SUP-23         |
| Timeouts           | The timeout of each outbound call, when it differs from the default.                         | SUP-24         |
| Error guide        | Where the guide of the error codes is kept.                                                  | SUP-31         |
| Support requests   | Where the requests to the support are recorded.                                              | SUP-32         |
| Environments       | Its environments, and the differences between them that it accepts, with the reason of each. | SUP-40, SUP-43 |

## 2. Rules stated in another standard

| Subject                   | Rule                                                                                                                      | Where                                                                                                                                                                                          |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Coding and security rules | The code follows the rules of its stack, and the build enforces most of them.                                             | [Backend security specification](../backend/backend-security-specification.md); the coding rules of the stack, such as the [TypeScript coding rules](../typescript/typescript-coding-rules.md) |
| Exceptions                | A failure is handled, propagated, or logged, and logged once. A client error is told apart from a server error.           | The architecture of the project                                                                                                                                                                |
| Error messages            | An error carries a stable code, its parameters, and a message written for the caller. The error catalog lists every code. | [API design rules](../backend/api-design-rules.md), API-47 and API-48                                                                                                                          |
| Correlation of the logs   | Every request has a request identifier, which is in every log entry, in the response header, and in the error response.   | [Backend logging specification](../backend/backend-logging-specification.md), CTX-01 to CTX-05                                                                                                 |
| Log of a server error     | A server error is logged at `ERROR`, once, with its stack trace and the context of the request.                           | Backend logging specification, LVL-05, FMT-06, and VOL-03                                                                                                                                      |
| What a log must not hold  | No secret, no personal data, and no body of a request.                                                                    | Backend logging specification, section 5                                                                                                                                                       |
| Noise in the logs         | Normal activity isn't logged, and a repeated event is throttled, so that an error stays visible.                          | Backend logging specification, LVL-06 and section 6                                                                                                                                            |
| Who did what              | Every change is recorded in the audit log, with its actor and its channel.                                                | The event specification of the project                                                                                                                                                         |
| Concurrent changes        | A write carries the expected version, and a stale version changes nothing.                                                | Backend security specification, INPUT-05                                                                                                                                                       |
| Whitespace in a text      | A free text is normalized on entry, in the backend and in the frontend.                                                   | Backend security specification, TEXT-02; [web form rules](../web/web-form-rules.md), FORM-02                                                                                                   |
| Settings                  | The backend doesn't start with an invalid setting, and the error names it.                                                | Backend security specification, CONF-15 to CONF-18                                                                                                                                             |
| Tests                     | A change of behavior comes with its test.                                                                                 | [Engineering rules](engineering-rules.md), section 7                                                                                                                                           |
| Dependencies              | A dependency is widely known, stable, and pinned.                                                                         | Engineering rules, section 6                                                                                                                                                                   |
| Errors shown to the user  | The user interface shows every error, with what the user can do.                                                          | [Web user interface rules](../web/web-user-interface-rules.md)                                                                                                                                 |

## 3. Specification

| ID     | Rule                                                                                                                                                                                  | Enforced by                                  |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| SUP-01 | A functional specification covers the whole life of a resource: how it's created, how it changes, how it ends, and how long it's kept after that.                                     | Review                                       |
| SUP-02 | The specification says what removes each kind of stored data, including the data that depends on a resource, such as a file or a draft. No data is kept without a stated use.         | Review                                       |
| SUP-03 | The specification states each business rule that a user can run into, with the text that explains it in the user interface (UI-30).                                                   | Review                                       |
| SUP-04 | The specification says what makes a creation unique, so that a request sent twice doesn't create two items: a business key, or an identifier that the client chooses for the request. | Review; a test that sends the creation twice |

## 4. Code

| ID     | Rule                                                                                                                                                                                                     | Enforced by |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| SUP-10 | The code holds what a current need requires, and nothing else. Code that nothing uses is removed, not kept for later.                                                                                    | Review      |
| SUP-11 | Less code never means denser code. The rules of readability of the stack still apply, and a junior developer must be able to maintain the code ([engineering rules](engineering-rules.md), section 1.2). | Review      |
| SUP-12 | A rule is implemented once. Code that needs it calls it, and doesn't copy it.                                                                                                                            | Review      |
| SUP-13 | A known shortcut is recorded where the project states, with what it costs and what would remove it.                                                                                                      | Review      |
| SUP-14 | The dependencies are updated on the schedule that the project states, within the dependency rules of the [engineering rules](engineering-rules.md), section 6.                                           | Review      |
| SUP-15 | The correction of a defect comes with a test that fails without the correction.                                                                                                                          | Review      |

## 5. Operation and diagnosis

| ID     | Rule                                                                                                                                                                                             | Enforced by |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------- |
| SUP-20 | The log entry of a failure carries the identifiers that locate it: the resource, the operation, and the step. They're parameters of the entry, within section 5 of the logging specification.    | Review      |
| SUP-21 | A process of several steps, such as an import or a batch run, logs its start, its end with its counts and its duration, and each step that fails.                                                | Review      |
| SUP-22 | The application logs its version when it starts, and the user interface shows it (UI-40).                                                                                                        | Review      |
| SUP-23 | A server error must reach a person. The backend writes the entry and counts the error. The project states who receives the alert, through which channel, and within which delay.                 | Review      |
| SUP-24 | Every outbound call has a connection timeout and a total timeout. The default is 10 seconds and 30 seconds.                                                                                      | Review      |
| SUP-25 | When a dependency fails, the log entry names it. The response doesn't (OUT-04).                                                                                                                  | Review      |
| SUP-26 | An instant is stored in UTC, and travels in the ISO 8601 format with its offset. Only the user interface formats it for a time zone and a locale (UI-31).                                        | Review      |
| SUP-27 | A deployment can be rolled back. A schema migration keeps the previous version of the application working, and a change of the REST interface keeps the previous version of its clients working. | Review      |
| SUP-28 | An error of the user interface that nothing handled is reported (UI-41). It appears in no log of the backend.                                                                                    | Review      |

## 6. Support

| ID     | Rule                                                                                                                                                                                                                                              | Enforced by |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| SUP-30 | The support reads the audit log without a developer and without an access to the database, through the reading operation of the audit specification, section 4.3. A person of the support who reads it has the role of an administrator (AUD-10). | Review      |
| SUP-31 | The error guide gives, for each code of the error catalog, its likely cause and what the support does. A code is added to the guide with the change that adds it.                                                                                 | Review      |
| SUP-32 | A request that the support receives for the third time leads to a change: a correction, a clearer message, or an entry of the error guide. A prepared answer isn't a change.                                                                      | Review      |

## 7. Environments

A difference between an environment and production is a defect that only
production reveals: at the deployment, or at runtime. These rules keep
every environment, from the workstation of a developer and the tests to the
shared environments and production, as close to production as possible.

Keeping them identical isn't always possible, so SUP-40 is a general
practice, not an absolute rule: a difference is accepted when sameness is
impossible or costs more than it protects, and it's then stated (SUP-43).

| ID     | Rule                                                                                                                                                                                                                                                                                                                                                                                                 | Enforced by |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| SUP-40 | Every environment should be as close to production as possible: the same components, the same configuration, and the same features.                                                                                                                                                                                                                                                                  | Review      |
| SUP-41 | An environment should use the components of production, in the same versions: the database engine and its extensions, the identity provider, and the schema migrations. A test doesn't replace the database with an in-memory database or with another engine. A container image is pinned to the same version in every environment.                                                                 | Review      |
| SUP-42 | A feature should work the same way in every environment. A feature isn't turned off in one environment only to make it simpler, such as a security check, a validation, a limit, or an asynchronous processing. An environment differs by its values, such as a host, an account, or a secret, and may add a development convenience that production doesn't have (CONF-09), never remove a feature. | Review      |
| SUP-43 | A difference that remains is stated where the project states, with its reason.                                                                                                                                                                                                                                                                                                                       | Review      |

## References

- [Engineering rules](engineering-rules.md)
- [TypeScript coding rules](../typescript/typescript-coding-rules.md)
- [API design rules](../backend/api-design-rules.md)
- [Backend security specification](../backend/backend-security-specification.md)
- [Backend logging specification](../backend/backend-logging-specification.md)
- [Web form rules](../web/web-form-rules.md)
- [Web user interface rules](../web/web-user-interface-rules.md)
