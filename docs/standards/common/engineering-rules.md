# Engineering rules

- **Author:** Software Architect
- **Status:** Accepted
- **Version:** 2.0.0
- **Date:** 2026-10-24

## 1. Purpose

This document holds the rules that apply to every change of a repository,
whatever its language and its framework: the language of the content, the
style, the names, the dependencies, the tests, the documentation, the
work of AI coding agents, and the commands of the project. A contributor follows them, and a reviewer checks
them.

It doesn't explain why a rule exists. A project that applies this document
records the reasons in its own decision log (section 8), and
its [project profile](../README.md#3-project-profile) links to
it.

This document is a reusable standard: it names no project. The standards
of a stack
add the rules of their language and say which tool enforces each of them.

### 1.1 How to read a rule

Each table has an **Enforced by** column:

- **Build:** the build of the project fails when the rule is broken.
- **Hook:** a hook of the AI coding agents applies or checks the rule
  (section 9).
- **Review:** no tool can judge the rule. The reviewer checks it.

### 1.2 The reader of the code

The code is written for a junior developer who joins the project: that
developer reads it, changes it, and maintains it. The plain construct wins
over the clever one. The elegance, the brevity, or the originality of the
code isn't a goal.

| Rule                                                                                                                                                                                                                                                      | Enforced by                                                  |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| A junior developer understands a method after one reading, without running it in their head. A method that needs more is split, or rewritten with plainer constructs.                                                                                     | Review                                                       |
| A method fails fast: it checks its conditions first, and returns or throws as soon as one fails, so that its main path stays at the first level of indentation. No condition nests inside another, and no `else` follows a branch that returns or throws. | Build, where the standard of the stack names a check; Review |
| A feature of the language is used because it makes the code plainer, never only because it makes it shorter. The standard of the stack lists the constructs that it limits.                                                                               | Review; Build, for the limits that a tool checks             |
| An abstraction exists for a second use, not for a possible one: no interface, abstract type, generic type, or design pattern for a single case, unless a framework, a library, or a test requires it.                                                     | Review                                                       |
| No code reads or writes the code: no reflection, no code generated at run time, and no custom annotation processing, unless a framework does it.                                                                                                          | Review                                                       |
| The project follows the patterns that its documentation names. A new pattern needs a decision of the decision log that says why the existing ones aren't enough.                                                                                          | Review                                                       |
| A reviewer who has to read a change twice to understand it asks for a plainer version.                                                                                                                                                                    | Review                                                       |

### 1.3 Teaching documentation

The code teaches what it implements. A junior developer learns from the
type that they open which pattern it applies, why, and where it sits,
without leaving the code.

| Rule                                                                                                                                                                                                                                                     | Enforced by                                        |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Every source file carries its documentation, in the form of its language: the documentation comments of the language for the code, and comments for a schema migration. The standard of the stack names the form, and the tool that checks its presence. | Build, for the presence that a tool checks; Review |
| The documentation of a type teaches its role: its kind, its place in the flow of a request or of an event, the pattern that it applies and why, with a link to the decision or to the requirement, and what to watch when changing it.                   | Review                                             |
| A concept is explained once, in the type that embodies it. Every other type links to that type, and says only what it adds.                                                                                                                              | Review                                             |
| The documentation teaches the project, not the language: it explains how and why the project uses a feature, and links to the official documentation for the rest. It never restates the code line by line.                                              | Review                                             |
| A change of the code changes its documentation in the same commit. A documentation that is wrong is a defect.                                                                                                                                            | Review                                             |
| The author of the code writes its documentation. An AI coding agent does it for the code that it writes, without being asked.                                                                                                                            | Review                                             |

## 2. Language

| Rule                                                                                                                                                                                                                                               | Enforced by |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| All repository content is written in English: code, identifiers, comments, commit messages, documentation, the decision log, configuration, database objects, API payloads, and the names and descriptions of the tools that an AI agent can call. | Review      |
| The only exception is the text that the application shows to end users. This text lives in message files, not in the code of a component.                                                                                                          | Review      |
| A term of the domain that has no exact English equivalent keeps its original name, and is explained on first use.                                                                                                                                  | Review      |

## 3. Style guides

The repository follows the Google style guides. A tool applies each guide
in the build wherever one exists, so that formatting is never discussed in
review.

| Area                  | Standard                                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------------------------------- |
| TypeScript and TSX    | [Google TypeScript Style Guide](https://google.github.io/styleguide/tsguide.html)                                   |
| JSON payloads         | [Google JSON Style Guide](https://google.github.io/styleguide/jsoncstyleguide.xml): `lowerCamelCase` property names |
| Markdown              | [Google Markdown style guide](https://google.github.io/styleguide/docguide/style.html)                              |
| Documentation wording | [Google developer documentation style guide](https://developers.google.com/style)                                   |

| Rule                                                                                                                                                                           | Enforced by |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------- |
| Code follows the Google style guide of its language. The standard of the stack names the exceptions, such as the layout of the code.                                           | Build       |
| An area that no Google guide covers follows the convention of its ecosystem: `lower_snake_case` for PostgreSQL identifiers, and `lower_snake_case` for the names of MCP tools. | Review      |
| A formatter decides the layout of the code. Formatting is never done by hand.                                                                                                  | Build; Hook |

## 4. File and directory naming

| Kind                        | Rule                                       | Example                     |
| --------------------------- | ------------------------------------------ | --------------------------- |
| TypeScript and TSX file     | All lowercase, words separated by hyphens. | `order-summary.tsx`         |
| Documentation file          | All lowercase, words separated by hyphens. | `technical-architecture.md` |
| Directory                   | All lowercase, words separated by hyphens. | `docs/workflows/`           |
| Configuration and data file | All lowercase, words separated by hyphens. | `local-realm.json`          |

A file name that a tool or a widespread convention fixes keeps its expected
name: `README.md`, `AGENTS.md`, `Dockerfile`, `docker-compose.yml`,
the route files of a framework, and the schema migrations.

## 5. Names

| Rule                                                                                                                                                                                                                                    | Enforced by                                                               |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| A name is made of whole words: `exception`, not `e` or `ex`; `request`, not `req`; `configuration`, not `config`; `index`, not `i`.                                                                                                     | Review; Build, for the minimum length that the standard of the stack sets |
| The rule covers every name that a contributor chooses: types, methods, fields, parameters, local variables, packages, configuration properties, and database objects.                                                                   | Review                                                                    |
| An abbreviation is kept in three cases only: it's better known than its long form (`id`, `URL`, `URI`, `HTTP`, `JSON`, `JWT`, `API`, `MCP`), it's a term of the domain, or a library, a framework, or a specification imposes the name. | Review                                                                    |
| A long name isn't a goal. A name states what the thing is, in the words of the domain, and no more.                                                                                                                                     | Review                                                                    |

## 6. Dependencies

A dependency is a library, a build plugin, or a container image.

| Rule                                                                                                                                                                                                         | Enforced by                                               |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------- |
| No dependency is added without the approval of the developer. This applies to people and to AI coding agents.                                                                                                | Review                                                    |
| A dependency is widely known: broadly adopted and actively maintained. A package that a single person maintains, or that has little adoption, isn't allowed.                                                 | Review                                                    |
| A version is adopted only if it was published at least seven days earlier. The publication date is checked against the registry, not recalled from memory.                                                   | Review; the package manager, where it can enforce the age |
| Only stable releases are adopted: no milestone, no release candidate, no beta, and no canary build.                                                                                                          | Review                                                    |
| A version is pinned exactly, without a range. A lockfile is committed, and a container image is pinned by digest.                                                                                            | Review                                                    |
| A dependency sends nothing to its vendor: its telemetry and its reports are turned off before its first use (CONF-19 of the [backend security specification](../backend/backend-security-specification.md)). | Review                                                    |
| Before a dependency is proposed, check whether the platform or an approved dependency already covers the need.                                                                                               | Review                                                    |
| An urgent security fix that is less than seven days old needs an explicit, documented exception, approved by the developer.                                                                                  | Review                                                    |

After the first build, the build files are the source of truth for the
versions.

## 7. Tests

| Rule                                                                                                                                                                                       | Enforced by |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------- |
| A change of behavior comes with its test, in the same commit.                                                                                                                              | Review      |
| The build passes before a commit. It runs the tests and every check.                                                                                                                       | Review      |
| There is no coverage threshold. Instead, the project lists what must have at least one test, such as every endpoint and every business rule.                                               | Review      |
| A test uses the lowest level that proves the behavior: a unit test first, then a test that starts the application, then a test that needs other services, then an end-to-end test.         | Review      |
| A test doesn't depend on the environment: no local infrastructure that someone started, no external network, and no order of execution. A test that needs infrastructure starts it itself. | Review      |
| Only external boundaries are replaced by test doubles, such as a billed provider or a website. The code of the project runs for real.                                                      | Review      |
| The name of a test states the expected behavior, as a sentence.                                                                                                                            | Review      |
| A test that verifies a numbered requirement of a specification carries its identifier, so that a search for the identifier shows whether the requirement is covered.                       | Review      |
| A fixture that only one test needs stays inside that test.                                                                                                                                 | Review      |
| The slow tests, which start the application or a container, run apart from the others, so that the fast tests stay fast.                                                                   | Build       |
| A flaky test is fixed or removed. It's never disabled, and never retried automatically.                                                                                                    | Review      |

## 8. Documentation and decisions

| Rule                                                                                                                                                                                                                                                          | Enforced by |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| The documentation under `docs/` is the source of truth. A rule or a procedure is written once, there.                                                                                                                                                         | Review      |
| The decisions in force are listed in one document, the decision log, which the profile names: one row per decision, with its identifier, the decision, its reason in one sentence, and the document that states its rules. A decision has no file of its own. | Review      |
| A decision that changes is rewritten in its row, with the date of the change, and a decision that is withdrawn loses its row: the version control keeps the history. A row says why, and the rules stay in the specifications.                                | Review      |
| A specification numbers its requirements. An identifier, such as `AUTHN-01`, is stable and never reused.                                                                                                                                                      | Review      |
| In a specification, **must** and **must not** state a requirement, and **should** states a recommendation that can be set aside with a documented reason.                                                                                                     | Review      |
| Reusable standards and the documentation of the project are kept apart: a standard names no project, and the project states the values that a standard leaves open ([standards](../README.md)).                                                               | Review      |
| A file that is generated, such as an interface contract extracted from the running application, is never edited by hand.                                                                                                                                      | Review      |

## 9. AI coding agents

These rules give every AI coding agent the same instructions, whatever the
tool, and keep the quality checks independent of what an agent remembers.

### 9.1 Instructions

| Rule                                                                                                                                                                                                                | Enforced by |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `AGENTS.md`, at the root, is the entry point for agents. It follows the [AGENTS.md](https://agents.md) format, and lists the layout, the commands, the rules that apply to every change, and the workflows.         | Review      |
| `AGENTS.md` points, and `docs/` holds the content. It repeats only what an agent must know before it reads anything else, so that it stays short.                                                                   | Review      |
| A procedure for a recurring task is a workflow: a document under `docs/workflows/`, with its rules, its steps, its stop conditions, and the report that it ends with. A workflow names no AI tool.                  | Review      |
| A skill follows the [Agent Skills](https://agentskills.io/specification) format and lives under `.agents/skills/`. It gives the trigger and the limits, and points to a workflow. It holds no procedure of its own. | Review      |
| A tool-specific directory holds adapters only. An adapter repeats the name and the description of a skill, points to it, and holds nothing else.                                                                    | Review      |
| The repository has no instruction file of one tool, such as `CLAUDE.md`, when the tool reads `AGENTS.md`.                                                                                                           | Review      |
| What an agent must remember goes in the repository. A rule that only exists in the memory of one tool is moved to `docs/` and linked from `AGENTS.md`.                                                              | Review      |

A rule that must always apply is never left to a skill alone: an agent
loads a skill only when it judges that the task matches. Such a rule is
stated in `AGENTS.md`, which loads in every session, and enforced by the
build or by a hook wherever a tool can check it.

### 9.2 Hooks

| Rule                                                                                                                                                                                                | Enforced by |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| One script of the repository holds the logic of the hooks. The hook file of a tool is an adapter that maps the events of the tool to the script.                                                    | Review      |
| After an agent writes a source file, the script formats it. This step never fails, because a file can be invalid in the middle of a task.                                                           | Hook        |
| When an agent ends its turn, the script checks what changed: the format, the style, and the lint of a generated contract. Nothing runs when nothing changed, or when the same files already passed. | Hook        |
| On a finding, the script asks the agent to continue and gives it the findings. It asks at most twice in a row, so that an agent that can't correct a finding still ends its turn.                   | Hook        |
| The hook runs no test. The build stays the reference, and the agent runs it before a push.                                                                                                          | Review      |

### 9.3 Troubleshooting

An agent that meets an error already solved in the repository finds the
solution instead of searching for it again.

| Rule                                                                                                                                                                                                 | Enforced by |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| The project keeps a troubleshooting guide: one document, which its profile names. It's written for contributors and agents, not for the support of the application.                                  | Review      |
| Before investigating an error of a command, of a tool, or of the environment, an agent searches the guide for the message of the error.                                                              | Review      |
| When an agent resolves such an error, and the error can happen again, it adds an entry to the guide in the same change: the symptom with the exact message, the cause, the resolution, and the date. | Review      |
| An entry records what was verified: a resolution that didn't make the error disappear isn't recorded.                                                                                                | Review      |
| An error that a change of the code, of the build, or of a script can prevent is prevented instead, and needs no entry.                                                                               | Review      |
| An entry that no longer applies is removed. An entry that became a rule moves to the document of the rule.                                                                                           | Review      |

## 10. Commits and pushes

| Rule                                                                                                                                                                                                                                                                                                     | Enforced by                                                        |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| A developer or an agent commits freely, without waiting to be asked: one commit per whole change.                                                                                                                                                                                                        | Review                                                             |
| Before a commit, the code is reformatted.                                                                                                                                                                                                                                                                | Review                                                             |
| Before a push to the branch of a pull request, the build passes on the commit that is pushed. A failure is corrected by a new commit before the push.                                                                                                                                                    | Review                                                             |
| A work in progress can be committed and pushed without the build, even if it doesn't compile, to a branch of its own whose name the project profile gives. No pull request is opened from such a branch.                                                                                                 | Review                                                             |
| Nobody pushes to the main branch. On the hosting platform, it changes only through the merge of a pull request. A local copy of the main branch may receive local merges freely; they are never pushed, and a branch of a pull request starts from the remote main branch, so that it never brings them. | Review; the protection of the branch, where the platform offers it |
| A pull request is merged with a merge commit: never fast-forwarded, squashed, or rebased by the platform. The merge commit names the pull request and its branch.                                                                                                                                        | The settings of the repository                                     |
| Before its merge, the commits of a branch are squashed into one commit per whole change. A commit is kept apart only when it's clearly a change of its own that a reader would want to see alone, such as a decision and its implementation.                                                             | Review                                                             |
| A merged branch is deleted on the remote. Its local copy is never deleted automatically: its author deletes it.                                                                                                                                                                                          | The settings of the repository; review                             |

## 11. Commands

| Rule                                                                                                                                                                                                                                                                | Enforced by |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| Every step of the life cycle of the project runs from the command line: installing the dependencies, formatting, building, testing, starting the local infrastructure and the application, migrating the database, regenerating the generated files, and releasing. | Review      |
| No step depends on an IDE: no run configuration, no plugin or generator of one IDE, and no action that is only a click. An IDE may call the same commands.                                                                                                          | Review      |
| The settings of a formatter or of a check live in the files of the build, which an IDE can read. The settings of an IDE are never the source of a rule.                                                                                                             | Review      |
| The pipeline runs the same commands as a contributor.                                                                                                                                                                                                               | Review      |
| `AGENTS.md` and the project profile list the commands.                                                                                                                                                                                                              | Review      |

## References

- [Standards](../README.md)
- [AGENTS.md](https://agents.md)
- [Agent Skills specification](https://agentskills.io/specification)
