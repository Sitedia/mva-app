# Next.js coding rules

- **Author:** Software Architect
- **Status:** Accepted
- **Version:** 1.1.0
- **Date:** 2026-10-24

## 1. Purpose

This document is the day-to-day reference for writing a web application
with the App Router of Next.js. It says where the code runs, how a page
reads its data and renders, and how the application meets the
[web security rules](../web/web-security-rules.md) with Next.js.

It doesn't explain why a rule exists. A project that applies this document
records the reasons in its own decision log, and its
[project profile](../README.md#3-project-profile) links to
it.

This document is a reusable standard: it names no project. Its examples
use an order management domain.

### 1.1 How to read a rule

Every rule has a stable identifier, such as `NEXT-03`. An identifier is
never reused. Each table has an **Enforced by** column:

- **Build:** the build of the project fails when the rule is broken. The
  column names the tool.
- **Review:** no tool can judge the rule. The reviewer checks it.

### 1.2 Scope

The rules apply to a Next.js application that uses the App Router. They
add to the [TypeScript coding rules](../typescript/typescript-coding-rules.md),
and to the documents of the [`web`](../web/) group.

The documentation of Next.js changes between versions. The reference is
the documentation of the installed version, in
`node_modules/next/dist/docs/`, and not what a contributor or an agent
remembers.

### 1.3 What the project states

| Subject                | What the project states                                                                                  | Rules   |
| ---------------------- | -------------------------------------------------------------------------------------------------------- | ------- |
| Client Components      | The components that run in the browser, and the interaction that each one needs.                         | NEXT-04 |
| Freshness of each page | How old the content of each page may be: static, regenerated after a delay, or rendered at each request. | NEXT-02 |

## 2. Rendering

A page is rendered on the server by default: the HTML response holds its
content, and the browser only adds the interaction. The browser renders a
part of the page only when that part needs it.

| ID      | Rule                                                                                                                                                                                                                                                                                                                                                                                                                          | Enforced by                                                               |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| NEXT-01 | A page and a layout are Server Components. They read their data on the server, and the HTML response holds the content of the page: a page reads correctly before its JavaScript loads.                                                                                                                                                                                                                                       | Review; a test per page that reads its content with JavaScript turned off |
| NEXT-02 | A page is prerendered when its content allows it: static at build time, or regenerated after the delay that the project states for it. A page is rendered at each request only when its content depends on the request, such as a session, a cookie, or a search query.                                                                                                                                                       | Review                                                                    |
| NEXT-03 | The content of a page is never loaded by the browser after the page is shown: no `fetch` in a `useEffect`, and no Client Component that reads the data that the page shows. A Client Component receives its data from the Server Component that renders it.                                                                                                                                                                   | Review                                                                    |
| NEXT-04 | A Client Component (`'use client'`) exists only for what needs the browser: a state that the user changes, an event handler, or an API of the browser. It's as small as the interaction, at the leaves of the tree, and the project states the list. A component doesn't become a Client Component because one of its children is one: it passes the child its props, or the child receives its server content as `children`. | Review                                                                    |
| NEXT-05 | The props of a Client Component can be serialized: they hold data, never a function other than a Server Action, a class instance, or a secret.                                                                                                                                                                                                                                                                                | Build: `tsc` (Next.js plugin), Review                                     |
| NEXT-06 | A module that reads a secret, a setting of the server, a cookie, or calls the backend imports `server-only`, so that the build fails when a Client Component imports it.                                                                                                                                                                                                                                                      | Build: `next build`                                                       |
| NEXT-07 | A setting that the browser may read is the only one that starts with `NEXT_PUBLIC_`. A secret never does.                                                                                                                                                                                                                                                                                                                     | Review                                                                    |
| NEXT-08 | `loading.tsx` and `<Suspense>` show that a part is loading (UI-22) only around a part that waits for data. A page doesn't show a loading state for content that it could render at once.                                                                                                                                                                                                                                      | Review                                                                    |
| NEXT-09 | The metadata of a page, such as its title, its description, and its canonical URL, come from `metadata` or `generateMetadata`, rendered on the server.                                                                                                                                                                                                                                                                        | Review                                                                    |

## 3. Reads and writes

| ID      | Rule                                                                                                                                                                                                     | Enforced by                                          |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| NEXT-10 | Reads go through Server Components, and writes through Server Actions. A route handler exists only for a file convention or a callback, such as the sitemap, the manifest, or the callback of a sign-in. | Review                                               |
| NEXT-11 | Every Server Action is a public endpoint: it checks the session and the role when it needs them, and validates its input before it uses it, whatever the form that calls it.                             | Review; one test per Server Action that needs a role |
| NEXT-12 | A form works without JavaScript when its action allows it: it's a `<form>` with a Server Action, and the browser adds the validation and the states of UI-20 on top.                                     | Review; one test per form with JavaScript turned off |
| NEXT-13 | A write revalidates the pages whose content it changes, with `revalidatePath` or `revalidateTag`, before it answers.                                                                                     | Review                                               |

## 4. Navigation and redirections

The [web security rules](../web/web-security-rules.md), section 2, state
the rules of the redirections. This section says how Next.js meets them.

| ID      | Rule                                                                                                                                                                                                                                                                                                                                                               | Enforced by                               |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------- |
| NEXT-20 | A link inside the application is a `<Link>` with a path that the code builds. A path that comes from the request goes through the check of REDIR-02 first.                                                                                                                                                                                                         | Review                                    |
| NEXT-21 | The check of REDIR-02 is one function of a server module, which returns the path that it accepted, or the default destination (REDIR-04). `redirect()`, `permanentRedirect()`, `NextResponse.redirect()`, `router.push()`, and `router.replace()` receive either a constant path, a path that the code builds from checked values, or the result of this function. | Build: unit tests of the function; Review |
| NEXT-22 | The `redirects` of `next.config` and the redirections of the proxy only go to paths of the application, or to the addresses that the project states (REDIR-07). A destination there never copies a part of the request into another host.                                                                                                                          | Review                                    |
| NEXT-23 | A Server Action that redirects after a write calls `redirect()` with a path that it builds, never with a field of the form.                                                                                                                                                                                                                                        | Review                                    |

## 5. Checks in a browser

The tests check what they assert, and miss what nobody asserted: a page
that renders again and again, a request sent twice, or a warning of React.
After a change of the application, the contributor, or the AI coding
agent, opens the pages that the change touches in a browser, with its
developer tools, and checks them.

| ID      | Rule                                                                                                                                                                                                                                                                                                                                                                                        | Enforced by |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| NEXT-30 | After a change of a file of the application, each page that the change touches is opened in a browser, on the development server or on the production build, with its developer tools open, and the checks of NEXT-31 to NEXT-33 pass before the change is committed. An AI coding agent drives the browser with a tool, such as the Chrome DevTools protocol, and reports what it checked. | Review      |
| NEXT-31 | No loop: the page loads once, and doesn't reload, redirect, or render again by itself, and no request comes back at regular intervals unless the page means it.                                                                                                                                                                                                                             | Review      |
| NEXT-32 | The console holds no error and no warning, such as an error of hydration or a missing key, and no message repeats without an action of the user.                                                                                                                                                                                                                                            | Review      |
| NEXT-33 | The requests of the network panel hold no anomaly: no failed request, no status of 400 or more that the page doesn't expect, no request sent twice for one action, and no call to a host that the application doesn't name.                                                                                                                                                                 | Review      |

## References

- [TypeScript coding rules](../typescript/typescript-coding-rules.md)
- [Web security rules](../web/web-security-rules.md)
- [Web user interface rules](../web/web-user-interface-rules.md)
- [Web form rules](../web/web-form-rules.md)
- [Next.js documentation](https://nextjs.org/docs)
