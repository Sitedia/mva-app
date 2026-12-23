# Web security rules

- **Author:** Software Architect
- **Status:** Accepted
- **Version:** 1.0.0
- **Date:** 2026-10-16

## 1. Purpose

This document states the security rules of a web application that the
[backend security specification](../backend/backend-security-specification.md)
doesn't cover, because they're about what the web application itself
does with the browser. Its first subject is the redirections: a web
application never sends a user to an address outside itself because a
request asked for it (an open redirect).

The identifiers that start with `INJ` are the ones of the backend security
specification.

This document is a reusable standard: it names no project. Its examples
use an order management domain.

### 1.1 How to read a rule

Every rule has a stable identifier, such as `REDIR-03`. An identifier is
never reused. Each table has an **Enforced by** column:

- **Build:** a test or a tool checks the rule. The column names it.
- **Review:** no tool can judge the rule. The reviewer checks it.

### 1.2 What the project states

| Subject             | What the project states                                                                                                              | Rules    |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | -------- |
| Outside addresses   | The addresses outside the application to which it may send a user, such as the identity provider, each with the code that builds it. | REDIR-07 |
| Default destination | The page where a user lands when a destination is missing or refused.                                                                | REDIR-04 |

## 2. Redirections

A redirection is every way in which the application sends the browser to
another address: a redirect response of the server, a navigation of a
script, a `<meta http-equiv="refresh">`, the target of a form, and a link
whose address comes from a request. Its destination is the address where
the browser goes.

| ID       | Rule                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Enforced by                                                              |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| REDIR-01 | The destination of a redirection is built by the application. A destination that comes from a request, such as a query parameter (`?returnTo=`), a field of a form, a cookie, a header, or the `state` of a sign-in, is an untrusted value (INJ-05), and goes through the check of REDIR-02 before it's used.                                                                                                                                                                                         | Review; one test per redirection that takes a destination from a request |
| REDIR-02 | The check of a destination is implemented once, and every redirection uses it. It accepts only a path of the application: `/` alone, or a value that starts with one `/` followed by a character other than `/` and `\`. It refuses an absolute URL, a scheme (`javascript:`, `data:`, `https:`), a protocol-relative address (`//`), a backslash, an encoded form of these characters, and a control character. It returns a path that it rebuilt from the parsed value, never the value as it came. | Build: unit tests of the check, with the cases of this rule              |
| REDIR-03 | The check parses the destination as a URL relative to the origin of the application, and accepts it only when the origin of the result is the one of the application. A comparison of the beginning of the text, such as `startsWith('https://shop.example')`, isn't a check.                                                                                                                                                                                                                         | Build: unit tests of the check, with `https://shop.example.evil.test`    |
| REDIR-04 | A destination that the check refuses isn't an error for the user: the application redirects to the default destination, which the project states, and logs the refusal as a warning, without the value.                                                                                                                                                                                                                                                                                               | Review; one test                                                         |
| REDIR-05 | After a sign-in, the application returns to the page that the user asked for. It keeps that destination on its own side, such as in the session or in an encrypted cookie bound to the `state` of the sign-in, and checks it again (REDIR-02) when the sign-in comes back. The identity provider never receives the destination as a URL to follow.                                                                                                                                                   | Review; one test of a sign-in with a destination outside the application |
| REDIR-06 | After a sign-out, the application redirects to a fixed page. A sign-out takes no destination from the request.                                                                                                                                                                                                                                                                                                                                                                                        | Review                                                                   |
| REDIR-07 | A redirection to an address outside the application, such as the sign-in page of the identity provider, goes only to an address that the project states. Its origin comes from the settings, never from the request, and the code that builds it is the only one that redirects outside the application.                                                                                                                                                                                              | Review                                                                   |
| REDIR-08 | A page or a script never assigns a value of the request to `location`, to `window.open`, to the `href` of a link, or to the `action` of a form without the check of REDIR-02.                                                                                                                                                                                                                                                                                                                         | Review                                                                   |
| REDIR-09 | A link that opens another site in a new tab carries `rel="noopener noreferrer"`.                                                                                                                                                                                                                                                                                                                                                                                                                      | Review                                                                   |

## References

- [Backend security specification](../backend/backend-security-specification.md)
- [Web user interface rules](web-user-interface-rules.md)
- [OWASP Unvalidated Redirects and Forwards Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html)
- [OAuth 2.0 Security Best Current Practice (RFC 9700)](https://www.rfc-editor.org/rfc/rfc9700)
