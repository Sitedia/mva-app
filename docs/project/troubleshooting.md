# MVA App troubleshooting guide

- **Status:** Accepted
- **Version:** 2.0.0
- **Date:** 2026-11-05

## 1. Purpose

This guide records the errors of a command, of a tool, or of the
environment that a contributor or an AI coding agent already solved, so that
the next one finds the solution instead of searching for it again
(engineering rules, section 9.3).

Before investigating such an error, search this guide for its message.
When you solve an error that can happen again, add an entry in the same
change. Record only a resolution that made the error disappear. An error
that a change of the code, of the build, or of a script can prevent is
prevented instead, and needs no entry.

## 2. Format of an entry

```markdown
### <exact error message>

- **Date:** YYYY-MM-DD
- **Symptom:** the command that failed, and what it printed.
- **Cause:** what was verified.
- **Resolution:** the steps that made the error disappear.
```

## 3. Entries

### Invalid project directory provided, no such directory: …\apps\web\lint

- **Date:** 2026-11-05
- **Symptom:** `npx nx run web:lint` runs `next lint` and fails.
- **Cause:** Next.js 16 removed the command `next lint`: the argument `lint`
  is read as a project directory.
- **Resolution:** run ESLint directly (`eslint .`) in the target `lint` of
  `apps/web/project.json`, with the root `eslint.config.mjs`.

### Key "rules": Key "unicorn/prevent-abbreviations": Value [...] should NOT have more than 0 items.

- **Date:** 2026-11-05
- **Symptom:** `pnpm nx run functions:lint` stops before linting any file.
- **Cause:** `eslint-plugin-unicorn` 79 renamed the rule `prevent-abbreviations`
  to `name-replacements`; the old name remains as a deprecated rule without
  options.
- **Resolution:** name the rule `unicorn/name-replacements` in
  `eslint.config.mjs`, with the same options.

### typescript-eslint does not support TypeScript 7

- **Date:** 2026-11-19
- **Symptom:** with `typescript@7`, the install fails on the peer range of
  `typescript-eslint` (`<6.1.0`), and ESLint cannot load the compiler.
- **Cause:** TypeScript 7, the native compiler, has no JavaScript API yet;
  `typescript-eslint`, through `gts`, imports `typescript` and needs it.
- **Resolution:** each package declares
  `"typescript": "npm:@typescript/typescript6@6.0.2"` (the API of
  TypeScript 6, whose binary is `tsc6`) and
  `"@typescript/native": "npm:typescript@7.0.2"`, whose binary `tsc` is
  TypeScript 7; `next build` runs the local `tsc` (`useTypeScriptCli`, its
  default). Drop the alias once `typescript-eslint` admits TypeScript 7.

### Parsing error: "parserOptions.project" has been provided for @typescript-eslint/parser. The file was not found in any of the provided project(s)

- **Date:** 2026-11-05
- **Symptom:** ESLint fails on every TypeScript file of `apps/functions`.
- **Cause:** the configuration of `gts` sets `parserOptions.project` to the
  root `tsconfig.json`, which includes no file.
- **Resolution:** in the block of the TypeScript files of
  `eslint.config.mjs`, set `parserOptions` to
  `{ project: null, projectService: true, tsconfigRootDir: import.meta.dirname }`,
  so that each file is typed by the `tsconfig.json` of its project.

### Cannot sign data without `client_email`.

- **Date:** 2026-11-05
- **Symptom:** the local function `admin` (`functions:serve`) answers `500`
  to `publish-articles` when an image of the request isn't in the bucket yet.
- **Cause:** the local function runs with the Application Default
  Credentials of the developer, a user account, which can't sign a V4 URL.
- **Resolution:** publish the corpus to the deployed function `admin` of DEV,
  which signs with its service account (`RAG_PUBLISH_URL` of the
  [MCP specification](functional/mcp-specification.md), section 6).

### Could not start Authentication Emulator, port taken.

- **Date:** 2026-11-05
- **Symptom:** `pnpm nx run functions:test` fails before the tests.
- **Cause:** emulators started earlier still run: stopping the Nx task leaves
  the Firebase CLI and the Java process of Firestore alive.
- **Resolution:** stop that Firebase CLI (`emulators:start` or
  `emulators:exec`) and its `cloud-firestore-emulator` Java process, then run
  the tests again.

### A revoked session cookie is still accepted

- **Date:** 2026-11-05
- **Symptom:** in a test, `verifySessionCookie(cookie, true)` accepts a
  session revoked right after the sign-in.
- **Cause:** Firebase compares the time of the revocation and the time of
  the sign-in in seconds: a revocation in the same second doesn't revoke.
- **Resolution:** the test waits more than one second between the sign-in
  and the revocation (`test/readers.test.ts`).

### Export searchArticlesAnswer doesn't exist in target module

- **Date:** 2026-11-05
- **Symptom:** `next build` of `apps/web` stops on every import of `@mva/shared`:
  « The export … was not found in module libs/shared/src/index.ts. The module
  has no exports at all. »
- **Cause:** `libs/shared` imported its files as `./articles.js`, for the
  `NodeNext` resolution of the functions. Neither Turbopack nor webpack maps
  `./articles.js` to `./articles.ts` outside the application, so the barrel
  exports nothing.
- **Resolution:** `libs/shared` imports its files without extension, and the
  functions, bundled by esbuild, resolve as a bundler
  (`"moduleResolution": "Bundler"` in `apps/functions/tsconfig.json`).

### Error: CVE-2025-55182: Vulnerable Next version ^16.4.5 detected. Deployment blocked.

- **Date:** 2026-11-05
- **Symptom:** `firebase deploy --only apphosting:mva-web-dev` fails in the
  framework build; the log also says « Error parsing version from lock file,
  defaulting to package.json version ».
- **Cause:** the adapter of App Hosting doesn't read the version of Next.js
  from `pnpm-lock.yaml` of the monorepo, so it checks the range of
  `apps/web/package.json` as a version, and `^16.4.5` fails its check.
- **Resolution:** `apps/web/package.json` names the exact version of
  `next` (`16.4.5`), without a range.

### Every page of the deployed site answers 301 to itself

- **Date:** 2026-11-05
- **Symptom:** `curl -I https://dev.ma-voiture-amenagee.fr/articles` answers
  `301` with `location: https://dev.ma-voiture-amenagee.fr/articles`.
- **Cause:** App Hosting forwards the request to the server of Next.js with
  another `Host` header; the public host is in `X-Forwarded-Host`. The
  redirection to the canonical host (SEO-04) compared the wrong header.
- **Resolution:** `src/proxy.ts` reads the host from `X-Forwarded-Host`, and
  from `Host` when it is absent (the workstation).

### Firebase: Error (auth/api-key-expired.-please-renew-the-api-key.).

- **Date:** 2026-11-05
- **Symptom:** the sign-in of the site fails; the browser console shows
  `GET https://identitytoolkit.googleapis.com/v1/projects?key=…` answering
  `400`, `API key expired. Please renew the API key.`
- **Cause:** the browser API key managed by OpenTofu (`web-key-<project>`,
  module `firebase`) was deleted by hand. The Firebase web app still gives
  its string to the site, and a deleted key answers "expired".
- **Resolution:** within 30 days of the deletion, restore the same key:
  `gcloud services api-keys list --show-deleted --project <project>` gives
  its UID, then `gcloud services api-keys undelete <UID> --project <project>`.
  `tofu plan` then shows no change.

### ERROR: gcloud crashed (ValueError): Invalid secret path 'projects/<project>/secrets/ADMIN_KEY_DIGEST' in annotation

- **Date:** 2026-11-06
- **Symptom:** after a new version of `ADMIN_KEY_DIGEST`, the new
  administrator key answers `401`, and
  `gcloud run services update admin --update-secrets=ADMIN_KEY_DIGEST=ADMIN_KEY_DIGEST:<version>`
  crashes with this message, without changing the service.
- **Cause:** the deployment pins the version of the secret that was the
  latest at that time; a new version reaches the function only at its next
  deployment. The annotation `run.googleapis.com/secrets` that Firebase
  writes names the project by its ID, which gcloud can't parse.
- **Resolution:** redeploy the function only:
  `pnpm exec firebase deploy --only functions:admin --project <env>`.

### {"error":{"code":403,"message":"Spend cap breached for project: projects/<number> for service: aiplatform.googleapis.com. …","status":"PERMISSION_DENIED"}}

- **Date:** 2026-11-16
- **Symptom:** the chat of the site no longer answers: every question ends
  in a `500` of the function `site` (`Error: Operation failed`), and the
  `error` field of the log entry carries this message. Search and articles
  still work.
- **Cause:** a spend cap set in the Firebase Console ("Generated spend cap
  (Firebase Console)", a budget of the billing account filtered on the
  Vertex AI service) was reached: Google blocks Vertex AI for the project
  until the end of the month. The functions call Vertex AI with their service
  account, not with an API key: a deleted API key is not the cause, and a new
  key does not help. The OpenTofu budget (`billing_budget`) only sends
  alerts; it never blocks. The night reviewer (`night_review.py` of
  `mva-documents`) and the benches spend under the same cap.
- **Resolution:** find the error with
  `gcloud logging read 'jsonPayload.error:"Spend cap"' --project <project> --freshness=1d`,
  list the caps with
  `gcloud billing budgets list --billing-account=<account> --filter="displayName~Generated"`,
  then raise the cap of Vertex AI in the Firebase Console (usage and billing
  of the project): the chat answers again at once. On 2026-11-16, the cap of
  `std-mva-prod` went from 10 to 20 EUR a month.

### Every page that reads the shops answers 500 after a publication of the showrooms

- **Date:** 2026-11-17
- **Symptom:** after `publish-showrooms` with a new field of a shop
  (`selection`, AFF-04), the home page, `/tests-materiel` and the legal notice
  answer 500, while the deployed web is the previous one.
- **Cause:** the schemas of `libs/shared` are strict (`z.strictObject`): the
  web of the previous version refuses the answer of `list-showrooms` that
  carries a field it doesn't know, and every page that reads the shops fails.
- **Resolution:** publish the shops again without the new field, deploy the
  web, then publish with it. A new field of a published state is published
  only once the web that knows it is deployed: functions, then web, then the
  corpus.

### An answer of the chat shows « �t� » or « Pr voyez-vous » instead of its accents

- **Date:** 2026-11-26
- **Symptom:** an answer of the chat, its title, and its closing question
  show « � » or a space in place of the accented letters; in the journal
  (`ChatAnsweredEvent`), the letters are control characters: « à » U+0000,
  « è » U+0008, « é » U+0009.
- **Cause:** the chat model (`gemini-3.5-flash`) wrote its draft so, now and
  then: the accented letters lost their high bits. The draft was conforming,
  without a correction of the verifier nor an earlier answer in the prompt, so
  the check of a mangled correction (CONF-12, DEC-202, both withdrawn since by
  DEC-288) couldn't see it.
- **Resolution:** CHAT-36 (DEC-267) asks a mangled draft once more, then
  refuses it. A warning of the logs, « The chat model wrote a mangled draft »,
  counts them: many warnings mean the model itself is at fault, to switch with
  `CHAT_MODEL`.

### The answer of the chat fails on a page without an article, though `ask-question` answers 200

- **Symptom:** on `/creer-mon-amenagement`, a question
  waits, then fails in the browser, while the logs show the POST of the page
  and `ask-question` with `200`, and the journal holds its `ChatAnsweredEvent`.
- **Cause:** the answer is rendered by a Server Action, which may only use the
  client components in the manifest of the page that calls it
  (`.next/server/app/<route>/page_client-reference-manifest.js`). A page that
  holds only the thread lacked `DetailsWindow` (« Sécurité (n) ») and
  `PartnerLink`, which an article page has through its own content.
- **Resolution:** DEC-280: such a page imports
  `components/chat/answer-client-components.ts`, which imports the
  whole answer (a list of its parts missed `OpenInNew`, 2026-12-14).
  The layout imports it for every page since DEC-333. Check the manifest of
  the page after `next build`.

### Error: Unexpected error occurred while testing for IAM service account permissions

- **Symptom:** the workflow `Deploy to production` fails at its step « apps/web
  on App Hosting », a second after `deploying apphosting`, while the rules,
  the functions, and the deployment of the commit before succeeded.
- **Cause:** a passing failure of `firebase-tools` when it tests the
  permissions of the service account of the CI, met on 2026-12-08 right after
  another deployment; nothing had changed in IAM.
- **Resolution:** run the failed job again on the same commit
  (`gh run rerun <run id> --failed`). If it fails again, check the roles of the
  service account of `infra/modules/ci` before anything else.

### An Nx command never returns (`pnpm nx run web:lint`, `pnpm nx run web:build`)

- **Symptom:** an Nx command run by an agent stays silent for ten minutes or
  more, though the same target usually takes under a minute; for a build,
  `apps/web/.next/BUILD_ID` is already written and the output ends on
  « Successfully ran target build » only when the command is finally killed.
- **Cause:** the Nx daemon hangs after the task, on Windows, and keeps the
  command waiting; met on 2026-12-08 on a lint and a build in a fresh
  worktree, though `pnpm nx daemon` had answered at once before.
- **Resolution:** Nx runs without its daemon since that day
  (`"useDaemonProcess": false` in `nx.json`, rule 12 of `AGENTS.md`); if it
  happens again (the setting removed, `NX_DAEMON=true`), for a command
  frozen, read its output,
  stop the daemon with `pnpm nx daemon --stop`, and run the tool directly
  (`npx eslint <files>`, `npx vitest run` in `apps/web`).

### A server event sent with `after` never reaches PostHog

- **Symptom:** a route handler of `apps/web` sends an event to PostHog with
  `after` of Next.js (`crawler_file_read`, since then `crawler_read`, ANA-15): production answers
  200, no error is logged, and PostHog receives no event (2026-12-20).
- **Cause:** on Cloud Run (App Hosting), the processor is allocated only
  while a request is answered; the work that `after` starts once the answer
  is sent is stopped, or never finishes.
- **Resolution:** send the event before the answer, with a short timeout
  (`AbortSignal.timeout`), and never let its failure change the answer
  (`seo/crawler-files.ts`).

### The instances of `apps/web` run out of memory

- **Symptom:** the logs of `mva-web-prod` show « Memory limit of 2048 MiB
  exceeded »; the memory climbs for hours, then the instance is stopped
  (2026-12-12 to 2026-12-22).
- **Cause:** Next.js wrote its cache of the reads of `site` to the disk, which
  is memory on Cloud Run, and never deleted the files. A deployment starts
  from an empty disk and hides the climb.
- **Resolution:** `experimental.isrFlushToDisk: false` (PAGE-09, DEC-368). To
  check, read `run.googleapis.com/container/memory/utilizations` over 12
  hours without a deployment: it stays level.
