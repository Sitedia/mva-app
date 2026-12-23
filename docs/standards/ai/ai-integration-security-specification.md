# AI integration security specification

- **Author:** Software Architect
- **Status:** Accepted
- **Version:** 2.0.0
- **Date:** 2026-10-14

## 1. Purpose and scope

This document specifies the security requirements of a backend that works
with large language models (LLMs) in one of three ways:

- It exposes its operations to LLM agents through a Model Context Protocol
  (MCP) server.
- It calls an LLM provider, for completions or for embeddings.
- It fetches web content that then reaches an LLM or a knowledge base.

It adds to the
[backend security specification](../backend/backend-security-specification.md),
which every entry point and every outbound call still follows.
Identifiers such as `AUTHN-07`, `INPUT-09`, and `OUT-04` refer to that
document.

This document is a reusable standard: it names no project. A project
applies the sections that match what it does.

### 1.1 Out of scope

- **The agent loop of a chat interface,** when it runs outside the
  backend. Section 6 lists what the backend assumes about it.
- **The choice of a model,** and the quality of its answers.
- **Infrastructure and DevOps,** as in the backend security specification.

### 1.2 Conventions

- **Must** and **must not** state a requirement. **Should** states a
  recommendation that can be set aside with a documented reason.
- Every requirement has a stable identifier, such as `MCP-01`. An
  identifier is never reused. Tests reference the identifiers they cover.
- Numeric limits are configurable defaults.

### 1.3 What the project states

| Subject             | What the project states                                                                | Requirements   |
| ------------------- | -------------------------------------------------------------------------------------- | -------------- |
| Tool list           | The MCP tools, and the scope that each one requires.                                   | MCP-01, MCP-03 |
| Excluded operations | The operations that are never a tool.                                                  | MCP-04         |
| Shared content      | Why no text of a user reaches another user, or the controls that apply when it does.   | MCP-17         |
| Source hosts        | The hosts from which web content is fetched, and the content types that are processed. | ING-02, ING-06 |
| Provider calls      | What each call to the LLM provider sends, and the adapter that makes it.               | LLM-04, LLM-05 |
| Degraded features   | The features that stop when the provider fails, and the ones that must not.            | LLM-06         |
| Models              | The model identifiers, per use.                                                        | LLM-09         |

## 2. Threats

The
[OWASP Top 10 for LLM Applications](https://genai.owasp.org/llm-top-10/)
is the list of threats of this document. The security specification of
the project maps each risk to its own exposure.

| Risk                                   | What this document does about it                                                      | Requirements           |
| -------------------------------------- | ------------------------------------------------------------------------------------- | ---------------------- |
| LLM01 Prompt injection                 | Untrusted content is passed as data, and a manipulated agent is bounded by its token. | MCP-14, MCP-15, LLM-01 |
| LLM02 Sensitive information disclosure | No personal data reaches the provider, and no text of a user reaches another user.    | MCP-17, LLM-04, LLM-05 |
| LLM03 Supply chain                     | The provider endpoint and the model versions are explicit and configured.             | LLM-09                 |
| LLM04 Data and model poisoning         | Content is fetched from an allowlist of hosts, validated, and removable by source.    | ING-02, LLM-02, LLM-11 |
| LLM05 Improper output handling         | LLM output is validated, stored as text, and never interpreted.                       | LLM-02, LLM-03         |
| LLM06 Excessive agency                 | Tools are an allowlist, and none is irreversible or administrative.                   | MCP-01, MCP-04, MCP-14 |
| LLM07 System prompt leakage            | Prompts hold no secret, and no control relies on them.                                | LLM-08                 |
| LLM08 Vector and embedding weaknesses  | Vectors of two models are never compared, and no vector is returned.                  | LLM-10                 |
| LLM09 Misinformation                   | Retrieved content shows its provenance and never decides anything.                    | MCP-16, MCP-18         |
| LLM10 Unbounded consumption            | Every provider call has a timeout, a retry bound, and a volume bound.                 | LLM-06, LLM-07         |

## 3. MCP server

The MCP endpoint is an entry point of the backend. It's protected by the
authentication, the authorization, the input validation, and the output
handling of the backend security specification. An MCP tool is an entry
adapter: it follows the rules of a REST controller. This section adds the
requirements that are specific to MCP and to LLM clients.

An LLM agent that drives an MCP client is untrusted: it can be manipulated
through the content that it reads. The client software itself is untrusted
as well.

### 3.1 Tool surface

| ID     | Requirement                                                                                                                                                                                                                       |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| MCP-01 | The tool list of the project is an allowlist. Adding or changing a tool requires a review against this specification.                                                                                                             |
| MCP-02 | Tool names, descriptions, and input schemas must be static and defined in code. They must not contain text that comes from the database, a user, or a knowledge base.                                                             |
| MCP-03 | Each tool must check its scope on every call (AUTHZ-04). Listing tools grants nothing.                                                                                                                                            |
| MCP-04 | Tools must not expose irreversible or account-level operations: no deletion of a resource that a user can't rebuild in one call, no account deletion, and no administrative operation. The project lists the excluded operations. |
| MCP-05 | Every write tool must require the expected version of the resource that it changes (INPUT-05), so that an agent that acts on a stale reading changes nothing.                                                                     |
| MCP-06 | Tool arguments follow the same validation as REST, with the same DTOs (INPUT-13). The input schema published to clients must match the validation constraints of the DTOs.                                                        |
| MCP-07 | Tool errors must be structured (a code and a short message) and follow OUT-04.                                                                                                                                                    |

### 3.2 Transport and protocol

| ID     | Requirement                                                                                                                                                                                                                                                                                                                                         |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| MCP-08 | Every HTTP request to the MCP endpoint must carry a valid token. An MCP session identifier must never be treated as proof of identity.                                                                                                                                                                                                              |
| MCP-09 | The MCP server should run in stateless mode. If sessions are used, a session must be bound to the `sub` that created it, and a request with another `sub` must be rejected. Session identifiers must be generated with a cryptographically secure random source.                                                                                    |
| MCP-10 | `/.well-known/oauth-protected-resource` (RFC 9728) must return the configured public URL of the resource and the configured issuer. Both values, and the `resource_metadata` URL of AUTHN-07, come from configuration and must never be derived from the `Host` or `X-Forwarded-*` request headers. The metadata is a public operation of AUTHZ-01. |
| MCP-11 | A request to the MCP endpoint that carries an `Origin` header must be rejected unless the origin is in a configured allowlist. The allowlist is empty by default.                                                                                                                                                                                   |
| MCP-12 | The stdio transport must be enabled only by a dedicated local profile. The backend must not start if stdio is enabled outside the local and test profiles. Over stdio, tools run as a fixed, configured development user. The stdio transport is a development convenience of CONF-09, and a startup with it is a security event of LOG-03.         |
| MCP-13 | The MCP server must not call an LLM and must not request sampling from the client.                                                                                                                                                                                                                                                                  |

### 3.3 Prompt injection and untrusted content

An LLM agent treats tool results as context. Text that an attacker placed in
a tool result can steer the agent into calling other tools.

| ID     | Requirement                                                                                                                                                                                                                                             |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| MCP-14 | The damage of a manipulated agent must be bounded by the token: the tools reach only the data that the user of the token owns (OWN-01 to OWN-04) and only reversible operations (MCP-04). No tool accepts a user identifier.                            |
| MCP-15 | Tool results must be structured data with typed fields. Free text that comes from a web source, an LLM, or a user must sit in clearly named fields, such as `content` and `sourceUrl`, and must never be merged into instructions or tool descriptions. |
| MCP-16 | A tool that returns retrieved content must include the source URL and the fetch date of every chunk, so that the client can show provenance.                                                                                                            |
| MCP-17 | No user-authored text may appear in another user's tool results or REST responses. The project states why this holds. A feature that shares user content between users requires a revision of its security specification.                               |
| MCP-18 | Retrieved content must never influence an authorization decision, or a verdict that the application computes from its own rules.                                                                                                                        |

## 4. Web content

A backend that fetches URLs does it from its own network position, which
makes the fetch a server-side request forgery (SSRF) vector. In this
document, **ingestion** is the pipeline that fetches web content, has an
LLM structure it, and stores the result.

| ID     | Requirement                                                                                                                                                                                                                   |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ING-01 | Only an administrator can start ingestion. No user-facing endpoint and no MCP tool accepts a URL to fetch.                                                                                                                    |
| ING-02 | A URL is fetched only if its scheme is `https` and its host is in a configured allowlist of source hosts.                                                                                                                     |
| ING-03 | Before connecting, the backend must resolve the host and reject loopback, private, link-local, unique-local, multicast, and unspecified addresses, for IPv4 and IPv6. The connection must use the address that was validated. |
| ING-04 | Redirects must not be followed automatically. Each redirect target goes through ING-02 and ING-03 again, with at most 5 redirects.                                                                                            |
| ING-05 | Each fetch must have a connection timeout (10 seconds), a total timeout (30 seconds), and a maximum response size (5 MiB), enforced while reading the stream.                                                                 |
| ING-06 | Only an allowlist of content types is processed. Other responses are discarded.                                                                                                                                               |
| ING-07 | Outbound requests must carry no credentials, no cookies, and no header that comes from the inbound request.                                                                                                                   |
| ING-08 | The stored source URL must be the URL that was actually fetched after redirects.                                                                                                                                              |
| ING-09 | A fetch failure must be reported to the administrator with a category (blocked, timeout, too large, bad content type), not with the response body or internal network details. A blocked fetch is a security event of LOG-03. |

## 5. LLM provider

The output of an LLM provider is untrusted data, whatever the prompt.

| ID     | Requirement                                                                                                                                                                                                                                                       |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| LLM-01 | Fetched web content is untrusted. It must be passed to the LLM as data, separated from the instructions, and the call that structures it must offer the model no tools.                                                                                           |
| LLM-02 | LLM output must be validated before it's stored: expected structure, maximum size, and values from their closed sets. Invalid output is discarded and reported, never stored partially. The free text that it holds is sanitized like any other (TEXT-08).        |
| LLM-03 | LLM output is stored and served as text. The backend must never interpret it as code, SQL, a template, a URL to fetch, or configuration.                                                                                                                          |
| LLM-04 | Requests to the LLM provider must contain no personal data and no data that a user owns. The project lists what each call sends.                                                                                                                                  |
| LLM-05 | The provider credential must be used only by one provider adapter, which the project names. It must not be logged or returned, including in error messages relayed from the provider.                                                                             |
| LLM-06 | Every provider call must have a timeout and a bounded number of retries. A provider failure must degrade only the features that need the provider.                                                                                                                |
| LLM-07 | The text sent for embedding is bounded (INPUT-09 for a search query). A batch must bound the number of provider calls per run.                                                                                                                                    |
| LLM-08 | The prompts that the backend sends are static and defined in code. They must contain no secret, no credential, no personal data, and no internal host name. No security control may rely on a prompt staying secret or on the model following it.                 |
| LLM-09 | The provider endpoint and the model identifiers come from configuration and name an explicit model version. A request or stored content must never select them. The backend must not start if one is missing, and it must not download or run model files itself. |
| LLM-10 | A search must compare the query vector only with chunks whose stored embedding model is the configured embedding model. Embedding vectors must never appear in a REST response or in a tool result.                                                               |
| LLM-11 | Knowledge chunks are written by the ingestion pipeline only. No endpoint and no tool accepts chunk text or a vector from a caller. An administrator must be able to remove every chunk that came from a given source.                                             |

## 6. Assumptions about out-of-scope components

| Component         | Assumption                                                                                                                                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Reverse proxy     | Applies rate limiting to the MCP endpoint, as it does to the API.                                                                                                                                |
| Identity provider | Lets MCP clients register, and adds the audience of AUTHN-04 to the tokens of a dynamically registered client. Never grants such a client a scope that the project reserves for its own clients. |
| Chat interface    | Runs the agent loop, keeps tokens on the server, and sanitizes retrieved content and LLM output at render time.                                                                                  |

## 7. Verification

Every requirement must be covered by an automated test or by a named review
step. The standard of the stack names the tool of each level.

| Requirements                              | Test                                                                                                                                                                                                                              | Level                              |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| AUTHN-01 to AUTHN-07, on the MCP endpoint | The cases of the backend security specification, with forged tokens.                                                                                                                                                              | Application test                   |
| MCP-01 to MCP-07                          | The tool list and schemas match a committed snapshot; each tool rejects a missing scope and invalid arguments.                                                                                                                    | Application test                   |
| MCP-08 to MCP-12                          | The MCP endpoint without a token returns `401` with `resource_metadata`; a forged `Host` header doesn't change the metadata; a request with an unlisted `Origin` is rejected; startup fails with stdio outside the local profile. | Application test; startup test     |
| ING-02 to ING-08                          | Fetches against a local test server: blocked scheme, host outside the allowlist, private address, redirect to a private address, oversized body, slow response.                                                                   | Unit test with a local test server |
| LLM-01 to LLM-03                          | Structuring with a stubbed provider that returns malformed or oversized output stores nothing.                                                                                                                                    | Unit test                          |
| LLM-09                                    | Startup tests with a missing provider endpoint or model identifier.                                                                                                                                                               | Application test                   |
| LLM-10                                    | A search ignores chunks stored with another embedding model; no response and no tool result contains a vector.                                                                                                                    | Test with a database container     |
| LLM-11                                    | Removing a source leaves no chunk with its source URL.                                                                                                                                                                            | Test with a database container     |
| MCP-15, LLM-04, LLM-08                    | Code review against this specification.                                                                                                                                                                                           | Review                             |

## References

- [Backend security specification](../backend/backend-security-specification.md)
- [OWASP Top 10 for LLM Applications (2025)](https://genai.owasp.org/llm-top-10/)
- [RFC 9728: OAuth 2.0 Protected Resource Metadata](https://www.rfc-editor.org/rfc/rfc9728)
