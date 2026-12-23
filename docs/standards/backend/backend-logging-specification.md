# Backend logging specification

- **Author:** Software Architect
- **Status:** Accepted
- **Version:** 3.1.0
- **Date:** 2026-10-24

## 1. Purpose and scope

This document specifies how a backend writes application logs, whatever
its language: what is logged, at which level, in which format, and how the code
writes a log statement.

Three concerns drive it:

- **Confidentiality:** a log never holds sensitive data.
- **Readable code:** logging doesn't clutter the code it sits in.
- **Bounded volume:** a caller, a loop, or a repeated failure can't flood
  the logs. Flooding hides real events, which is a security problem, and it
  costs storage and ingestion, which is a FinOps problem.

This document is a reusable standard: it names no project. Its examples
use an order management domain. The
[project profile](../README.md#3-project-profile) states the values that
it leaves open. The standard or profile of a stack
names the logging API and the components that this document leaves to the
stack.

### 1.1 In scope

- Application logs of the backend application.
- The request context attached to each log entry.
- The coding rules for log statements.

### 1.2 Out of scope

- **The audit log.** The project specifies it.
  Application logs aren't an audit trail and aren't a substitute for it.
- **Metrics and traces.** Section 6 only says when a metric replaces a log.
- **Log collection:** shipping, indexing, retention, alerting, and access
  to the logs. Section 9 lists what the backend assumes about them.
- **The frontend.**

### 1.3 Relation to the security specification

Section 7 of the
[security specification](backend-security-specification.md) holds
requirements `LOG-01` to `LOG-09`. This document details how the backend meets
`LOG-03` to `LOG-07`, and adds the requirements that aren't about security.
Where the two documents overlap, the stricter rule applies.

### 1.4 Conventions

- **Must** and **must not** state a requirement. **Should** states a
  recommendation that can be set aside with a documented reason.
- Every requirement has a stable identifier, such as `VOL-01`. An
  identifier is never reused. Tests reference the identifiers they cover.
- Numeric limits are configurable defaults.

## 2. Levels

A level says who must react, not how important the developer feels the
line is.

| Level   | Meaning                                                                                | Examples                                                                                             |
| ------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `ERROR` | The backend failed to do what it was asked. Someone must look.                         | An unexpected exception (`5xx`), a failed asynchronous listener, a dependency that can't be reached. |
| `WARN`  | Something abnormal happened and the backend dealt with it. Worth a look if it repeats. | A security event, a retry that succeeded, a limit that was reached, a degraded mode.                 |
| `INFO`  | A rare event in the life of the application.                                           | Startup and shutdown, a change of mode, the start and the end of a batch run.                        |
| `DEBUG` | A detail that helps a developer follow the code.                                       | The branch that a service takes, an intermediate result.                                             |

| ID     | Requirement                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| LVL-01 | Each log statement must use the level of the table above. `TRACE` isn't used.                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| LVL-02 | The default level is `INFO` for the application and `WARN` for third-party libraries. `DEBUG` must be off with the default configuration.                                                                                                                                                                                                                                                                                                                                                                         |
| LVL-03 | A level must be changeable per logger through configuration, without a new build.                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| LVL-04 | A client error (`4xx`) must not be logged at `ERROR`, and must not be logged with a stack trace. It's the caller's mistake, not a failure of the backend.                                                                                                                                                                                                                                                                                                                                                         |
| LVL-05 | A server error (`5xx`) must be logged at `ERROR`, with its stack trace.                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| LVL-06 | A successful request produces no entry of its own: the access log and the metrics record it (section 6). The backend logs at `INFO` what it does instead: one entry at the start of each command and of each query that a client or a scheduled task runs, with the name of the operation and identifiers and numbers only, never a text that a caller wrote (SENS-03); and one entry per event appended, once its transaction commits. A step that another operation runs logs no entry of its own at its start. |

## 3. Format and destination

| ID     | Requirement                                                                                                                                                                                                                                                                        |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FMT-01 | Logs must be written to the standard output only. The backend writes no log file and ships no logs itself.                                                                                                                                                                         |
| FMT-02 | With the default configuration, each entry must be one JSON object on one line, written in the Elastic Common Schema (ECS) format by the structured logging support of the stack. This meets `LOG-06`: control characters in a value are encoded, so input can't forge a log line. |
| FMT-03 | The `local` and `test` profiles may use the human-readable console format.                                                                                                                                                                                                         |
| FMT-04 | Each entry must contain the timestamp in UTC, the level, the logger name, the message, the application name, and the context fields of section 4 when they're known.                                                                                                               |
| FMT-05 | Messages must be written in English, as a constant sentence followed by its parameters. The variable parts are parameters, never pieces of the sentence.                                                                                                                           |
| FMT-06 | A stack trace must be part of the entry it belongs to, in a dedicated field, never spread over several entries.                                                                                                                                                                    |

## 4. Request context

| ID     | Requirement                                                                                                                                                                                                                                                        |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| CTX-01 | Every request must get a request identifier, a UUID that the backend generates. An identifier supplied by the caller in the `X-Request-Id` header is accepted only if it's a UUID; otherwise the backend generates its own (`LOG-07`).                             |
| CTX-02 | The request identifier must be returned in the `X-Request-Id` response header and in the problem details of an error response (`OUT-03`).                                                                                                                          |
| CTX-03 | Every entry written while a request is handled must carry the request identifier, the user identifier (`sub`) when the token is valid, the client (`azp`) when known, and the channel through which the request came, among those that the project profile lists.  |
| CTX-04 | The context must be set in one place, at the entry of the request, and cleared when the request ends. Code that logs must not add these fields itself.                                                                                                             |
| CTX-05 | An asynchronous listener must restore the context from the event it handles: the identifier of the event, in the `event.id` field, the actor, and the channel. It does so through one component of `shared`, which also clears the context when the handling ends. |
| CTX-06 | A value placed in the context must be an identifier. The context must not hold a name, an email address, or free text.                                                                                                                                             |

## 5. Sensitive data

| ID      | Requirement                                                                                                                                                                                                                 |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SENS-01 | A log must never contain a token, an `Authorization` header, a cookie, a password, a client secret, an API key, or a database URL with credentials (`LOG-05`).                                                              |
| SENS-02 | A log must never contain personal data. A user is identified by its `sub` only: no email address, no name, and no IP address (`PRIV-02`).                                                                                   |
| SENS-03 | A log must never contain a request body, a response body, a query string, a search query, a prompt, a completion of the LLM provider, or content fetched from the web.                                                      |
| SENS-04 | A log statement must take identifiers and enumerated values as parameters: an order identifier, a product reference, a status, a count, a duration. Free text that a user or an external system supplied isn't a parameter. |
| SENS-05 | An object must not be passed to a log statement unless its text form is known to be safe. A type that holds a secret or personal data must not expose it through `toString` (`CONF-07`).                                    |
| SENS-06 | The message of an exception raised by an external system may contain data. It's logged with the stack trace of a server error and never copied into another message.                                                        |
| SENS-07 | SQL statements and their bound values must not be logged with the default configuration.                                                                                                                                    |
| SENS-08 | The startup log may state the version and the active profiles. It must not print configuration values.                                                                                                                      |

## 6. Volume

Metrics count; logs explain. An event that happens often is counted by a
metric, and a log entry is kept for what is rare or abnormal.

| ID     | Requirement                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| VOL-01 | Request throughput, latency, and outcome must be recorded as metrics, not as log entries (`LVL-06`).                                                                                                                                                                                                                                                                                                                                |
| VOL-02 | A log statement must not sit in a loop over a collection. The code logs one summary after the loop, with counts.                                                                                                                                                                                                                                                                                                                    |
| VOL-03 | A failure must be logged once, where it's handled. Code that rethrows an exception must not log it as well.                                                                                                                                                                                                                                                                                                                         |
| VOL-04 | An event that a caller can trigger at will must be throttled. This covers the start of an operation that anyone can call, such as a public search (LVL-06), the security events of `LOG-03`, and client errors: rejected tokens, missing scope, validation failures, access to a resource that isn't owned, and exceeded limits. Past the threshold, the entries are dropped and one summary entry states how many were suppressed. |
| VOL-05 | Every event that VOL-04 throttles must also be counted by a metric, which is never throttled. The metric gives the exact number; the log gives examples.                                                                                                                                                                                                                                                                            |
| VOL-06 | A repeated identical server error must be throttled in the same way, so that an unreachable dependency doesn't produce one stack trace per request. The first occurrences are always logged in full.                                                                                                                                                                                                                                |
| VOL-07 | The throttling threshold defaults to 10 entries per minute for each kind of event, and is configurable.                                                                                                                                                                                                                                                                                                                             |
| VOL-08 | A logged value must be bounded in size. A value longer than 200 characters is truncated, with a marker that says so.                                                                                                                                                                                                                                                                                                                |
| VOL-09 | Health checks must produce no log entry.                                                                                                                                                                                                                                                                                                                                                                                            |
| VOL-10 | Enabling `DEBUG` must be possible for one logger at a time, so that a diagnosis doesn't turn on the whole application.                                                                                                                                                                                                                                                                                                              |
| VOL-11 | An exception that no component handled must be recorded once by the outermost filter, under VOL-06, and must not reach the servlet container, which would log it without any limit.                                                                                                                                                                                                                                                 |

## 7. Coding rules

| ID      | Requirement                                                                                                                                                                                                                                                                                                     |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CODE-01 | Code must log through one logging API only, which the standard of the stack names. Code must not write to the standard output or error streams directly, and must not use another logging API.                                                                                                                  |
| CODE-02 | A class gets its logger once, from the logging API, named after the class. The standard of the stack gives the declaration.                                                                                                                                                                                     |
| CODE-03 | A message must use the placeholders of the logging API, such as `Order {} has no owner` with the order identifier as its parameter. String concatenation and string formatting must not build a log message.                                                                                                    |
| CODE-04 | A log statement must not be wrapped in a level check, such as a test of whether `DEBUG` is enabled. Placeholders already make a disabled statement cheap, and the check clutters the code.                                                                                                                      |
| CODE-05 | The only exception to CODE-04 is a parameter that is expensive to compute. Such a statement should pass the value through a supplier, which the logging API calls only when the level is enabled, and which needs no level check. A level check is acceptable when several expensive values feed one statement. |
| CODE-06 | An exception must be passed as the last argument of the log statement, so that its stack trace is recorded. It must not be turned into text, such as its message alone.                                                                                                                                         |
| CODE-07 | A log statement must have no side effect, and must not be able to throw.                                                                                                                                                                                                                                        |
| CODE-08 | Tests may assert on log output only to verify a requirement of this document.                                                                                                                                                                                                                                   |

## 8. Security events

`LOG-03` and `LOG-04` of the security specification list the security
events and their fields. This section says how they're written.

| ID     | Requirement                                                                                                                                                                                   |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| EVT-01 | A security event must be logged at `WARN`, without a stack trace.                                                                                                                             |
| EVT-02 | A security event must name its kind with a stable code, such as `token_rejected` or `scope_missing`, in a dedicated field. The throttling of VOL-04 and the metric of VOL-05 use this code.   |
| EVT-03 | A security event must state the outcome and the operation, and take the rest from the request context (section 4). It must not state why a token was rejected beyond the standard error code. |
| EVT-04 | Security events must be written through one component, so that their format, their throttling, and their metric are the same everywhere.                                                      |

## 9. Assumptions about out-of-scope components

| Component         | Assumption                                                                                        |
| ----------------- | ------------------------------------------------------------------------------------------------- |
| Container runtime | Collects the standard output of the backend.                                                      |
| Log platform      | Parses one JSON object per line, restricts who can read the logs, and applies a retention period. |
| Reverse proxy     | Writes the access log, and limits the request rate before a request reaches the backend.          |
| Monitoring        | Alerts on `ERROR` entries and on the metrics of section 6.                                        |

A project decides two points with its hosting, and records them in its
profile:

1. **Retention period** of the log platform, which sets the cost.
1. **Access log.** LVL-06 and VOL-01 rely on the access log of the reverse
   proxy and on metrics. If the hosting has no access log, one `INFO` entry
   per request may be needed, with VOL-04 applied to it.

## 10. Verification

Every requirement must be covered by an automated test or by a named review
step.

| Requirements                                         | Test type                                                                                                                                                                                                   | Tool                                                                    |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| LVL-04, LVL-05                                       | A client error produces no `ERROR` entry and no stack trace; a server error produces exactly one `ERROR` entry with its stack trace.                                                                        | Application test with captured output                                   |
| LVL-06, VOL-09                                       | A successful request outside an operation and a health check produce no entry; the start of an operation produces one entry at `INFO`, and the starts of a public operation past the threshold are dropped. | Application test with captured output; unit test of the throttled start |
| FMT-02, FMT-04, FMT-06                               | With the default configuration, each line is a JSON object with the required fields; a value that contains a line break stays on one line.                                                                  | Application test with captured output                                   |
| CTX-01, CTX-02                                       | A response carries a generated identifier; a malformed inbound identifier is replaced.                                                                                                                      | Application test                                                        |
| CTX-03, CTX-04                                       | An entry written during a request carries the context; an entry written after it doesn't.                                                                                                                   | Application test with captured output                                   |
| SENS-01 to SENS-03                                   | A request with a token, a body, and a query string that then fails leaves none of them in the output.                                                                                                       | Application test with captured output                                   |
| VOL-04 to VOL-07                                     | Past the threshold, entries are replaced by one summary, and the metric still counts every event.                                                                                                           | Unit test                                                               |
| VOL-08                                               | A long value is truncated.                                                                                                                                                                                  | Unit test                                                               |
| VOL-11                                               | A request whose token can't be validated because the issuer is unreachable gets a generic `500`, and its token isn't in the output.                                                                         | Application test with captured output                                   |
| CODE-01                                              | No class writes to the standard streams or uses another logging API.                                                                                                                                        | Architecture test                                                       |
| CODE-03 to CODE-06, VOL-02, VOL-03, SENS-04, SENS-05 | Review of every new log statement.                                                                                                                                                                          | Review                                                                  |

## References

- [Backend security specification](backend-security-specification.md),
  sections 6 and 7
- [Engineering rules](../common/engineering-rules.md), section 7
