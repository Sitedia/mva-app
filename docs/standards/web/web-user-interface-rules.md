# Web user interface rules

- **Author:** Software Architect
- **Status:** Accepted
- **Version:** 1.2.0
- **Date:** 2026-10-24

## 1. Purpose

This document states the rules that the user interface of a web
application must follow, so that a user understands what happened and what
to do, without asking the support. They cover the errors, the end of a
session, the actions of the user, what the support needs from the user
interface, and the sizes of the window.

The backend follows the
[API design rules](../backend/api-design-rules.md) and the
[backend logging specification](../backend/backend-logging-specification.md).
The identifiers that start with `API` and `CTX` are theirs. The
[web form rules](web-form-rules.md) cover what a form sends, and the
[supportability rules](../common/supportability-rules.md) give the whole
picture.

This document is a reusable standard: it names no project. Its examples
use an order management domain.

### 1.1 How to read a rule

Every rule has a stable identifier, such as `UI-03`. An identifier is never
reused. Each table has an **Enforced by** column:

- **Build:** a test or a tool checks the rule. The column names it.
- **Review:** no tool can judge the rule. The reviewer checks it.

### 1.2 What the project states

| Subject       | What the project states                              | Rules |
| ------------- | ---------------------------------------------------- | ----- |
| Error reports | Where the errors of the user interface are reported. | UI-41 |

## 2. Errors

| ID    | Rule                                                                                                                                                                                                                               | Enforced by                                                    |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| UI-01 | Every error of a request is shown to the user. No request fails silently.                                                                                                                                                          | Review                                                         |
| UI-02 | A client error (`4xx`) is shown with the text that the user interface holds for its code, filled with its parameters (API-47). The English `detail` of the response is shown only for a code that the user interface doesn't know. | Build: a test fails if a code of the error catalog has no text |
| UI-03 | A violation is shown next to its field. A violation of a field that the form doesn't show is shown with the form.                                                                                                                  | Review                                                         |
| UI-04 | A server error (`5xx`) is shown with a generic text and the request identifier of the response (CTX-02), with a control that copies it.                                                                                            | Review; one test of the error display                          |
| UI-05 | A request that got no response is shown as a problem of the connection, apart from a server error, and without a request identifier.                                                                                               | Review                                                         |
| UI-06 | A `409` on a stale version says that the item changed in the meantime, and offers to reload it. The user interface never sends the request again with the new version on its own.                                                  | Review                                                         |
| UI-07 | A `403` says that the user lacks the right for this action. The user interface doesn't send the request again.                                                                                                                     | Review                                                         |
| UI-08 | After an error, a form keeps everything that the user typed.                                                                                                                                                                       | Review; one test per form                                      |

## 3. End of a session

A session can end while the user fills in a form. These rules bring the
user back without leaving the page.

| ID    | Rule                                                                                                                                                                                                                                                                        | Enforced by                                    |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| UI-10 | On a `401`, the user interface first tries to renew the session without the user. When it succeeds, it sends the request again, and the user sees nothing.                                                                                                                  | Review                                         |
| UI-11 | When the session can't be renewed, the user interface shows a dialog above the page, which says that the session ended. The page stays as it is: it isn't reloaded, and the browser isn't sent to another address.                                                          | Review; one test with a form that is filled in |
| UI-12 | The dialog has a control that opens the sign-in page of the identity provider in a separate window. The window opens from the action of the user, because a browser blocks the ones that a script opens on its own. The sign-in page is never shown in a frame of the page. | Review                                         |
| UI-13 | When the sign-in succeeds, the window closes, the dialog closes, and the request that failed is sent again, once.                                                                                                                                                           | Review                                         |
| UI-14 | When the user who signed in isn't the one of the page, the user interface discards the page and its data, and starts again for the new user.                                                                                                                                | Review; one test with two users                |
| UI-15 | When the window can't open, or the user closes it, the dialog stays and says so. It offers to copy what the user typed before a full sign-in, which leaves the page.                                                                                                        | Review                                         |

## 4. Actions

| ID    | Rule                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Enforced by                                         |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| UI-20 | A control that sends a request is disabled until the response comes, so that the request isn't sent twice.                                                                                                                                                                                                                                                                                                                                                                                     | Review                                              |
| UI-21 | An action that destroys data asks for a confirmation that names what is destroyed, or can be undone.                                                                                                                                                                                                                                                                                                                                                                                           | Review                                              |
| UI-22 | A view shows that it's loading, and says when it has nothing to show. An empty view is never a blank one.                                                                                                                                                                                                                                                                                                                                                                                      | Review                                              |
| UI-23 | A list shows one page at a time, with the links to the other pages, and asks the server for that page only: never for every item, and never for more than the bound of the server (INPUT-10 of the [backend security specification](../backend/backend-security-specification.md)), so that no request reads a whole table (denial of service). A short view of a list, such as the last changes of an item, shows its first page and links to the whole list. A search follows the same rule. | Review; the validation of the server, for the bound |

## 5. Explanations

| ID    | Rule                                                                                                                                                                                                                                                                                                                                           | Enforced by |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| UI-30 | A business rule is explained where it applies, before the user acts: a limit next to the field that it bounds, the effect of an action next to its control, and the reason next to a control that is disabled. With an order that was shipped, the control that changes it is disabled, and a text says that a shipped order can't be changed. | Review      |
| UI-31 | An instant is shown in the time zone and the locale of the user. The user interface sends it in the ISO 8601 format with its offset.                                                                                                                                                                                                           | Review      |

## 6. What the support needs

| ID    | Rule                                                                                                                                                                                                                             | Enforced by |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| UI-40 | The user interface shows the version of the application, in a place that the user can reach from every page.                                                                                                                     | Review      |
| UI-41 | An error that nothing handled is reported where the project states, with the version, the route, and the request identifier of the last request that failed. The report holds nothing that the user typed, and no personal data. | Review      |
| UI-42 | The view that follows an error that nothing handled offers to reload the page, and shows what UI-04 shows.                                                                                                                       | Review      |

## 7. Sizes of the window

A narrow window holds less at once, but it offers the same things. When a
page doesn't fit, its design changes, not its content.

| ID    | Rule                                                                                                                                                                                                                                                                                                                        | Enforced by                                                                            |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| UI-50 | Every content, control, and piece of information of a page is available in every size of the window. A narrow window never hides an element because it lacks room: a text, a column of a table, a filter, an action, a link, or a state such as an error or a count.                                                        | Review; one test per page at the narrowest size, which reaches each action of the page |
| UI-51 | When a page doesn't fit a narrow window, its layout is designed again for that size: the elements are stacked, a table becomes a list of items that keep every value, the secondary actions move to a menu, and a long form is split into steps or sections. A control in a menu stays one action away, and keeps its name. | Review                                                                                 |
| UI-52 | A narrow window may change how an element is shown: a label next to an icon may become the accessible name of the icon, and a text may be shortened when the whole text stays one action away. It never removes what the element does or says.                                                                              | Review                                                                                 |
| UI-53 | A design is drawn for the narrowest size first, then for the wider ones, which add room, never content.                                                                                                                                                                                                                     | Review                                                                                 |
| UI-54 | An element that a wide window shows only as a convenience, such as a second copy of a control that the page already holds, may be left out of a narrow window. The other copy stays in every size.                                                                                                                          | Review                                                                                 |

## References

- [Supportability rules](../common/supportability-rules.md)
- [Web form rules](web-form-rules.md)
- [API design rules](../backend/api-design-rules.md)
- [Backend logging specification](../backend/backend-logging-specification.md)
