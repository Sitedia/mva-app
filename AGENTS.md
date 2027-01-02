# MVA App

MVA App publishes the website **Ma Voiture Aménagée**
(`https://ma-voiture-amenagee.fr`), about sleeping and travelling in a car
in metropolitan France: the articles of a knowledge base, their search, and
a chat that answers from them. The knowledge is written in the corpus
repository `mva-documents` and published here by its scripts.

The site helps readers sleep and travel in their own car. It is funded by the
commissions of partner links to products: only Amazon is a partner today; a
link to another shop, such as Decathlon, earns nothing
([DEC-169](docs/project/decisions.md)). A product is put forward only when it
serves the question of the reader ([DEC-138](docs/project/decisions.md)).

This file is the entry point for AI coding agents and contributors. It
points to `docs/`, which is the source of truth.

## Golden rules

These two rules come before every other rule of this repository. When a
standard or a habit conflicts with them, they win, and the
[standards profile](docs/project/standards-profile.md) records the
adaptation.

### 1. Simplicity and minimalism

- Write the smallest code that meets the specification. No code for a
  future need, no option nobody asked for, no "just in case".
- No new layer, abstraction, wrapper, generic helper, or configuration
  until a second real use needs it. Three similar lines are better than a
  premature abstraction.
- No new dependency without the approval of the developer
  (standards profile, section 5). Prefer the platform and the libraries
  already listed.
- Delete what is no longer used, in the same change: dead code, unused
  exports, stale comments, obsolete documents.
- Before adding, look for what exists: reuse a function, a schema, or a
  component instead of writing a second one.

### 2. Readable and maintainable by a junior developer

- A junior developer reads any file and understands what it does, without
  knowing the history of the project.
- Plain functions and plain objects. No class except an error type, no
  dependency injection, no decorator, no clever generic, no metaprogramming.
- One file does one thing, and is named after it (`publish-articles.ts`).
  A function fits on one screen; split it when it doesn't.
- Names are whole words of the domain (`request`, not `req`;
  `configuration`, not `config`).
- Flat code: return early, no `else` after a `return`, at most two levels of
  nesting.
- A comment explains _why_, never _what_ the code already says. A file
  starts with a short TSDoc that says what it holds.
- Explicit over implicit: the data flows through parameters and return
  values, never through hidden state.

## Layout

| Path              | Content                                                                                                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/web/`       | Next.js site on Firebase App Hosting: renders pages, forwards to the function `site`, serves the images through its proxy. No secret, no access to Firestore. |
| `apps/functions/` | Cloud Functions `admin` (corpus interface and MCP, administrator key) and `site` (articles, search, chat, accounts; private to the web).                      |
| `libs/shared/`    | The contract: Zod schemas, types, error codes.                                                                                                                |
| `infra/`          | OpenTofu, one directory per environment ([guide](infra/README.md)).                                                                                           |
| `docs/project/`   | Specifications, architecture, decisions, profile, troubleshooting.                                                                                            |
| `docs/standards/` | The rules of the code that name no product.                                                                                                                   |

## Commands

Run from the root with Node.js 22 and pnpm:

| Command                                | Action                                           |
| -------------------------------------- | ------------------------------------------------ |
| `pnpm install`                         | Install the dependencies.                        |
| `pnpm nx run-many -t format`           | Format with Prettier.                            |
| `pnpm nx run-many -t lint`             | ESLint.                                          |
| `pnpm nx run-many -t test`             | Tests (Vitest, with the Firebase emulators).     |
| `pnpm nx run <project>:test -- <file>` | One test file.                                   |
| `pnpm nx run-many -t build`            | Type-check and build every project.              |
| `pnpm nx run web:dev`                  | The site on `http://localhost:3000`.             |
| `pnpm nx run web:lighthouse`           | Lighthouse CI on the production build (PERF-01). |
| `pnpm nx run functions:serve`          | The functions locally, on the DEV resources.     |

Nx runs without its daemon (`"useDaemonProcess": false` in `nx.json`, rule 12).

## Rules for every change

1. **Read the specification first.** Each feature has its specification in
   `docs/project/functional/`; a requirement has a stable identifier
   (`PUB-02`) that its test cites.
2. **Documentation and code change together.** A change of behavior, of an
   interface, of the infrastructure, or of a setting updates its
   specification in the same commit. A drift between the code and the
   documentation is a defect.
3. **The interface with `mva-documents` is fixed.** The paths, bodies,
   answers, and error codes of the function `admin` are those that the
   corpus scripts send and read
   ([MCP specification](docs/project/functional/mcp-specification.md),
   section 6). A change of them is a decision, made in both repositories.
4. **The backend hard-codes no knowledge.** Categories, types, and
   relations come from the corpus with the data.
5. **English everywhere,** except the text shown to visitors: French, in the
   message files of `apps/web`.
6. **The checks pass before a merge.** Format, lint, tests, and builds run
   on every pull request (`.github/workflows/ci.yml`), and SonarQube asks for
   80 % of coverage on the new code, components excepted; run them before asking
   for a review. A working branch may be pushed at any time, even broken, to
   save the work: there is no Git hook.
7. **An error already met is in [troubleshooting](docs/project/troubleshooting.md).**
   Search it first; add an entry when you solve a new one.
8. **Conventional Commits** with a scope: `feat(functions): …`,
   `docs(project): …`.
9. **Fetch the remote before a branch or a merge.** Run `git fetch origin`
   before creating a branch and before merging into `main`; start the branch
   from `origin/main`, and bring `main` up to date with `origin/main` before
   the merge, so that no work starts from or lands on a stale `main`.
10. **A page of the site tested by an agent carries `?cf=claude`** (ANA-12,
    DEC-286): Claude opens the first page of every test of the site on DEV
    or production with that code, so that its visits never count in the
    measure of the audience nor in PostHog. Not on the workstation
    (`localhost`, `pnpm nx run web:dev`), which measures nothing and never
    starts PostHog (ANA-06, ANA-09): there the code would only close what an
    agent is not shown, such as the cookie dialog (decision of the author of
    2026-12-18).
11. **No call to a paid model without the approval of the developer.** Ask
    before any command that calls Vertex AI or the ranking API (Gemini,
    embeddings, semantic ranker) on DEV or PROD: `functions:integration`, a
    question to the chat or the search of `functions:serve` or `web:dev`, a
    script or a benchmark that runs the retrieval or the chat. Say what it
    calls and how many times. Each call is billed, and an agent that repeats
    it makes a cost leak.
12. **Nx runs without its daemon, and an agent never waits on a frozen
    command.** The Nx daemon hung on Windows: a lint or a build finished its
    work, then the command never returned, even after `pnpm nx daemon` had
    answered (2026-12-08, see
    [troubleshooting](docs/project/troubleshooting.md)). So `nx.json` turns
    it off for everyone (`"useDaemonProcess": false`); keep it off. An agent
    still gives every Nx command a timeout. Usual durations on the
    workstation: lint of `web` about 25 s, tests of `web` under 10 s, build of
    `web` under 2 minutes (more on a fresh worktree). Past twice that, it
    reads the output (`apps/web/.next/BUILD_ID` for a build, the report of
    ESLint), stops any daemon left (`pnpm nx daemon --stop`), and runs the
    tool directly if needed (`npx eslint <files>`, `npx vitest run` in
    `apps/web`).

## Branches, commits, and pull requests

- **One branch per change,** started from `origin/main` and named
  `<type>/<subject>`: `feat/contact-form`, `fix/…`, `docs/…`, `chore/…`.
- **One pull request per branch,** with a Conventional Commits title and the
  sections of the template: why, what changes, how it was checked.
- **The developer is the author of every commit,** and answers for it, even
  when an agent wrote it. The agent is named in a `Co-Authored-By:` line,
  never as the author.
- **Merge by squash,** then delete the branch: one pull request is one commit
  of `main`.
- **A merge into `main` deploys DEV, and a tag `v<major>.<minor>.<patch>`
  deploys the production** (DEC-393), once the owner approves it on GitHub (DEC-394). An agent merges or sets a tag only when
  the developer asks for it, and a tag only on a commit already seen on DEV.
  A pull request adds the section of the version to `CHANGELOG.md` first,
  written for a reader. Before a tag, `site` has no peak of requests; after it, Léo answers and `site`
  is still calm (section 6 of `infra/README.md`).

## Frontend rules that are easy to miss

The [frontend specification](docs/project/functional/frontend-specification.md)
states them in full:

- **No cache in the service worker** (PWA-02). `sw.js` exists for the
  installation only: no `fetch` listener, no Cache API, and it deletes the
  caches of the origin. A cache of a service worker can't be removed from
  the server.
- **MUI, mobile first, light and dark** (DS-01 to DS-07, DEC-220). The theme
  is `src/theme/theme.tsx`; the spacing comes from `Stack`, the styles from
  `sx`; one `ListPage` for every list, one `DetailPage` for every detail, one
  `ContentCard` for every card. No CSS Module, no Tailwind, no animation
  library besides the transitions of MUI; the rest of the motion is CSS
  springs, and stops under `prefers-reduced-motion`.
- **SEO on every page** (SEO-01 to SEO-06): rendered on the server, one
  `<h1>`, unique title and description, an absolute canonical URL on
  `https://ma-voiture-amenagee.fr` (no `www`) without query parameters,
  JSON-LD, links that work without JavaScript, `robots.txt` and
  `sitemap.xml` kept up to date with every new route.
- **The measure of the audience is the site's own** (ANA-01 to ANA-07,
  DEC-188), and PostHog runs in full on consent only (ANA-08 to ANA-10,
  DEC-219): cookies, identifier, and the recording of the sessions start only
  once the visitor accepts « Statistiques des visites » in the cookie dialog;
  before that, or after a refusal, PostHog counts the visitor in its cookieless
  mode, without storage nor recording (DEC-306), and stays off wherever the
  measure of the site is off; a copy of a measure for PostHog never carries
  the identifiers of the measure of the site. No Google tag before the consent (ANA-14), and no other script of another
  site than the one of AdSense, its ads paused (ADS-04). The measure of the
  site stays exempt from consent only within its limits: a visitor identifier
  of 13 months never extended, no IP address, user agent, full referrer,
  query parameter other than UTM and the code of a campaign `cf`, or text of the visitor, no link to the
  account, 25 months of retention, the refusal of `/confidentialite` and
  Global Privacy Control honoured. A new section of a page carries
  `data-mva-section`; a new link to a product goes through `PartnerLink`.

## Security rules that never bend

The [security specification](docs/project/security/backend-security-specification.md)
states them in full. These are checked in every review:

- Firestore and Storage stay closed to every client (`allow read, write: if false`).
  The browser never calls Firestore, Storage, or the functions; the images
  are served by the proxy of the site.
- No secret in `apps/web`, in the code, in a committed file, or in a log.
- Every operation validates its body with its Zod schema before use.
- The text of a visitor, of the corpus, or of a model is data: between tags
  in a prompt, rendered as text, never as HTML or an instruction.
- The MCP server reads and writes, for the administrator only. Every write is
  built and validated by the corpus scripts, which call its write tools; the
  text of a visitor never becomes the argument of a write (SEC-24).
- A log never holds a key, a cookie, an email, an IP address, or a
  question.

## Documentation

| Document                                                                          | Content                                                                  |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| [Standards profile](docs/project/standards-profile.md)                            | Which standards apply, what is adapted, values, dependencies, commands.  |
| [Technical architecture](docs/project/architecture/technical-architecture.md)     | Components, flows, data, code layout, IAM, environments.                 |
| [Decision log](docs/project/decisions.md)                                         | Why each choice was made.                                                |
| [Security specification](docs/project/security/backend-security-specification.md) | Threats, callers, secrets, models, logs, cost.                           |
| [Publication](docs/project/functional/publication-specification.md)               | Articles and images from the corpus.                                     |
| [Knowledge](docs/project/functional/knowledge-specification.md)                   | Graph, communities, retrieval.                                           |
| [Events](docs/project/functional/event-specification.md)                          | The journal and `list-events`.                                           |
| [MCP](docs/project/functional/mcp-specification.md)                               | The tools of the agent, and the compatibility with `mva-documents`.      |
| [Watch](docs/project/functional/watch-specification.md)                           | The checks of the site every hour and every night, and their MCP server. |
| [Conversation](docs/project/functional/conversation-specification.md)             | Search, chat, readers, quotas.                                           |
| [Frontend](docs/project/functional/frontend-specification.md)                     | The pages of the site.                                                   |
