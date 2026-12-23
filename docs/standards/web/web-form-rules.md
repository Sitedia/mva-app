# Web form rules

- **Author:** Software Architect
- **Status:** Accepted
- **Version:** 2.0.0
- **Date:** 2026-10-23

## 1. Purpose

This document states the rules that a form of a web application must
follow when it changes an item through a command of the API of a backend.
They make the form send what the user decided, and nothing else.

The backend follows the
[API design rules](../backend/api-design-rules.md) and the
[backend security specification](../backend/backend-security-specification.md).
The identifiers that start with `API` and `TEXT` are theirs.

This document is a reusable standard: it names no project. Its examples
use an order management domain.

### 1.1 How to read a rule

Every rule has a stable identifier, such as `FORM-03`. An identifier is
never reused. Each table has an **Enforced by** column:

- **Build:** a test or a tool checks the rule. The column names it.
- **Review:** no tool can judge the rule. The reviewer checks it.

### 1.2 What the version 2 withdraws

The version 2 follows the API design rules into commands: an item is no
longer changed with a `PATCH`. The rules on the deletion flags (`FORM-12`
and `FORM-20`) are withdrawn, and their identifiers aren't reused.

## 2. Values of a form

| ID      | Rule                                                                                                                                                                                                                                                                                             | Enforced by                            |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------- |
| FORM-01 | A form that edits an item keeps the values that it loaded, and the version of the item. It compares what the user typed with these values, field by field.                                                                                                                                       | Review                                 |
| FORM-02 | A free text is normalized before it's compared and before it's sent, in the same way as the backend does (TEXT-02): it's converted to the Unicode NFC form, its line endings become `\n`, and its leading and trailing whitespace is removed. A text that is empty afterwards is an empty field. | Build: unit tests of the normalization |
| FORM-03 | The normalization is implemented once, and every form uses it. A form doesn't normalize a field with code of its own.                                                                                                                                                                            | Review                                 |
| FORM-04 | A formatted value, such as an identifier or a date, isn't repaired. A value that breaks its format is an error of the form.                                                                                                                                                                      | Review                                 |

## 3. Request

| ID      | Rule                                                                                                                                                                                     | Enforced by               |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| FORM-10 | A form sends one command (API-60). Its body carries the identifier of the item, the version that the form loaded (API-66), and the values that the command takes, and no other property. | Review; one test per form |
| FORM-11 | A form in which nothing changed sends no request.                                                                                                                                        | Review                    |
| FORM-13 | A field that the item always has can't be sent empty. The form reports the error and sends nothing.                                                                                      | Review                    |
| FORM-14 | The constraints of a form are the ones of the contract. The form applies them to help the user, and the backend still decides: the form shows a `400` that it didn't foresee.            | Review                    |

## 4. User interface

| ID      | Rule                                                                                                                                                          | Enforced by |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| FORM-21 | A field that has no empty state of its own, such as a file, shows a control that removes its value. While the control is on, the field is disabled or hidden. | Review      |
| FORM-22 | After a success, the form takes its values and its version from the response of the command, and not from what the user typed.                                | Review      |

## References

- [API design rules](../backend/api-design-rules.md)
- [Backend security specification](../backend/backend-security-specification.md)
- [Engineering rules](../common/engineering-rules.md)
