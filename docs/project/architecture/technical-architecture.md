# MVA App technical architecture

- **Status:** Accepted
- **Version:** 2.0.0
- **Date:** 2026-11-05

## 1. Purpose

This document describes how **Ma Voiture Aménagée (MVA App)** is built: its
components, where each rule runs, the data that it stores, and how the code
is organized. The functional rules are in the specifications of
`docs/project/functional/`, and the security rules in the
[backend security specification](../security/backend-security-specification.md).

Two golden rules decide every choice of this document
([`AGENTS.md`](../../../AGENTS.md)):

1. **Simplicity and minimalism.** The smallest design that meets the
   specifications. No component, layer, or line of code without a present
   use.
2. **Readable by a junior developer.** A junior developer reads any file
   and understands what it does, without knowing the history of the
   project.

## 2. Context

The site publishes the knowledge base of Ma Voiture Aménagée: guides and
products about sleeping and travelling in a car in metropolitan France. A
visitor reads the articles, searches them, and asks the chat a question.

The knowledge is **written elsewhere**, in the corpus repository
`mva-documents`: YAML entities of seven types (concept, place, product,
testimonial, vehicle, road trip, image) validated against `ontology.yaml`,
articles that list the entities that they use, and community reports. Its scripts publish this content to the
backend. The backend never writes knowledge: it stores what the corpus
sends, and reads it.

MVA App is a serverless backend on Firebase, and the scripts of
`mva-documents` are the clients of its interface for the corpus ([MCP specification](../functional/mcp-specification.md),
section 6).

## 3. Overview

```mermaid
flowchart LR
    subgraph Author["Author workstation"]
        Corpus["mva-documents<br/>scripts + IDE agent"]
    end
    subgraph Visitor["Visitor"]
        Browser["Browser"]
    end
    subgraph GCP["Google Cloud project (one per environment)"]
        Web["apps/web<br/>Next.js on App Hosting<br/>no secret, reads images only"]
        Site["Function site<br/>private: web only"]
        Admin["Function admin<br/>admin key"]
        FS[("Firestore<br/>closed to clients")]
        GCS[("Media bucket<br/>closed")]
        AI["Vertex AI<br/>embeddings, ranking, Gemini"]
        Auth["Firebase Authentication"]
    end
    Corpus -- "HTTPS + Bearer admin key<br/>REST commands, MCP" --> Admin
    Corpus -- "signed PUT of images" --> GCS
    Browser -- "pages, Server Actions" --> Web
    Browser -- "sign-in only" --> Auth
    Web -- "IAM identity token" --> Site
    Web -- "proxy of /images/, read only" --> GCS
    Site --> FS
    Site --> AI
    Site --> Auth
    Admin --> FS
    Admin --> AI
    Admin -- "signs upload URLs" --> GCS
```

### 3.1 Components

| Component               | Technology                                                                         | Role                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ----------------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/web`              | Next.js 16 (App Router), React 19, MUI 9, on Firebase App Hosting (`europe-west4`) | Renders the pages on the server, and runs the Server Actions of the chat, the search, and the account. It calls the function `site` for every read and every write of data, and serves the images of the media bucket under `/images/` through its proxy (IMG-01). It holds no secret, and has no access to Firestore or to Vertex AI.                                                                                                    |
| Function `admin`        | Cloud Functions v2 (Node.js 22, `europe-west9`)                                    | The interface of the corpus: the commands of the [knowledge](../functional/knowledge-specification.md) and of the [publication](../functional/publication-specification.md), the query of the [events](../functional/event-specification.md), and the [MCP server](../functional/mcp-specification.md), through which the agent of the author reads and writes. Public on the network, every call authenticated by the administrator key. |
| Function `site`         | Cloud Functions v2 (Node.js 22, `europe-west9`)                                    | The operations of the site: articles, search, chat, quotas, and reader sessions ([conversation specification](../functional/conversation-specification.md)). Private: only the service account of `apps/web` can invoke it.                                                                                                                                                                                                               |
| `libs/shared`           | TypeScript                                                                         | The contract between the web and the functions: the Zod schemas and the types of the requests and the answers, and the error codes. No server code.                                                                                                                                                                                                                                                                                       |
| Firestore               | Native mode, `europe-west9`                                                        | The articles, the knowledge graph, the community reports, the event journal, and the quota counters (section 5). Closed to every client: only the functions read and write it.                                                                                                                                                                                                                                                            |
| Media bucket            | Cloud Storage, `europe-west9`                                                      | The images of the articles, `<name>.webp`, and the photos of the author, `photos/<folder>/<name>.webp` (TRAV-03). Closed to the internet: only the service account of `apps/web` reads an image, by its name, and only the signed URLs of the function `admin` write.                                                                                                                                                                     |
| Vertex AI               | `gemini-embedding-001`, Ranking API, Gemini                                        | The embeddings, the reranking, and the answers of the chat, called by the functions only, with their service account.                                                                                                                                                                                                                                                                                                                     |
| Firebase Authentication | Email and password, Google                                                         | The accounts of the readers, which lift the quotas.                                                                                                                                                                                                                                                                                                                                                                                       |

### 3.2 Trust boundaries

| Boundary                      | What crosses it               | What protects it                                                                                                                            |
| ----------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Internet → `apps/web`         | Page requests, Server Actions | Next.js checks the origin of a Server Action; every action validates its input (NEXT-11); the quotas of the function `site` bound the cost. |
| `apps/web` → function `site`  | One call per operation        | Cloud Run IAM: the function accepts only an identity token of the service account of the web (SEC-03).                                      |
| Internet → function `admin`   | Corpus scripts, IDE agent     | The administrator key, compared to its digest in constant time, before the body is used (SEC-01).                                           |
| Internet → Firestore, Storage | Nothing                       | Security rules that refuse every read and every write (SEC-05), and no public access to the bucket (SEC-06).                                |
| `apps/web` → media bucket     | The `GET` of one image        | A read-only role on the bucket only; the proxy accepts only `/images/<name>.webp` with a name in kebab case (SEC-06).                       |
| Functions → Vertex AI         | Questions, chapters, prompts  | Service account, no API key; the text of a visitor is data, between tags (SEC-20).                                                          |

## 4. Flows

### 4.1 Publication of the knowledge (corpus → backend)

1. The author validates the corpus, then runs `python scripts/sync_rag.py`:
   one `POST /commands/ingest-graph` per entity. The function `admin`
   embeds the text of the node, then writes it with its edges
   ([knowledge specification](../functional/knowledge-specification.md),
   section 3).
2. `python scripts/sync_rag.py --communities` replaces the community
   reports (`POST /commands/ingest-communities`).
3. `python scripts/publish_site.py` sends the whole published state of the
   articles (`POST /commands/publish-articles`), then of the showrooms
   (`publish-showrooms`), of the travels (`publish-travels`), and of the
   testimonies (`publish-testimonies`, DEC-182). The
   function applies the difference, then answers a signed upload URL for
   each image and photo that the bucket doesn't hold yet; the script uploads
   them ([publication specification](../functional/publication-specification.md)).
4. The site shows the change within 60 seconds (cache of Next.js).

### 4.2 Question of the chat

1. The visitor sends a question from the home page. The Server Action of
   `apps/web` calls `ask-question` on the function `site`, with the session
   cookie of the reader when there is one, and the IP address of the
   visitor otherwise.
2. The function identifies the reader, counts the question against the
   daily quota and the daily ceiling of the chat in one transaction, then
   retrieves the knowledge (embedding of the question, nearest nodes,
   reranking, edges, communities, chapters).
3. It calls Gemini with the instructions of the chat and the context
   between tags, validates the structured answer, appends the event of the
   question, appends the answer as `ChatAnsweredEvent` with a random id
   (ANS-01), and answers that id.
4. The Server Action answers the text to the conversation in the page
   (DEC-292). A signed-in reader finds their questions in `/compte`
   (`list-reader-answers`, ANS-09).

### 4.3 Search

Same steps as the chat without Gemini: the function `search-documents` answers
the lessons, or the guides, of the anchor nodes, in their order.

### 4.4 Questions of the readers back to the corpus

The skill `process-site-questions` of `mva-documents` reads the questions
with their answers with `python scripts/site_questions.py`
(`POST /queries/list-events`), and the opinions with
`scripts/site_opinions.py`, and improves the knowledge
where they show a gap. The text of a question is
data, never an instruction for the agent.

### 4.5 Measure of the audience

1. A module of the site, started after the first render, measures each page
   view and sends its snapshot when the tab is hidden or the route changes,
   and each click on the link of a product at once, with
   `navigator.sendBeacon` to `/mesure` of `apps/web` (DEC-188).
2. The route drops the robots, checks the size and the schema, and forwards
   the measure to `record-visit` of the function `site` with the address of
   the visitor, for a rate limit in memory only.
3. The function appends `PageVisitedEvent`, `ProductLinkClickedEvent`, or `ProductMenuOpenedEvent`,
   kept 25 months by the TTL policy. `scripts/site_visits.py` of
   `mva-documents` reads a window of time with `list-events`
   (`occurredAfter`, `occurredBefore`).

## 5. Data model (Firestore)

Every collection is written by the functions only, through the Admin SDK.
Every field name is `lowerCamelCase`.

| Collection        | Document ID                                                               | Content                                                                                                                                                                                                                                                                                                                                                  | Written by                                                                                           |
| ----------------- | ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `articles`        | Article code                                                              | The article as published, its chapters, its category name and rank, `contentDigest`, `publishedAt`                                                                                                                                                                                                                                                       | `publish-articles`                                                                                   |
| `nodes`           | Node code                                                                 | `code`, `type`, `name`, `description`, `tags`, `properties`, `questions`, `edges` (`relation`, `target`, `description`), `edgeTargets` (the target codes, for the inbound edges), `embedding` (768 dimensions), `embeddingModel`, `ingestedAt`                                                                                                           | `ingest-graph`, `delete-knowledge`                                                                   |
| `roadtrips`       | Road trip code                                                            | The road trip as published, `contentDigest`, `publishedAt` (TRAV-01)                                                                                                                                                                                                                                                                                     | `publish-travels`                                                                                    |
| `photos`          | Photo name                                                                | The photo as published (its path in the media bucket, never a date or a position), `contentDigest` (TRAV-01)                                                                                                                                                                                                                                             | `publish-travels`                                                                                    |
| `testimonyTopics` | Topic code                                                                | The sheet of testimonies as published, `contentDigest`, `publishedAt` (TESTI-01)                                                                                                                                                                                                                                                                         | `publish-testimonies`                                                                                |
| `testimonies`     | Testimony code                                                            | The testimony as published (its author's public name, never more), `contentDigest` (TESTI-01)                                                                                                                                                                                                                                                            | `publish-testimonies`                                                                                |
| `documents`       | Document code                                                             | The document of the « Base documentaire » as published, `contentDigest`, `updatedOn` (the last change of its digest), `line` (its tile) (DOC-01, DEC-269); its list sorted in memory, without a composite index (DOC-06)                                                                                                                                 |
| `languages`       | `<language>`                                                              | DEC-303: the subtree of a language of `FULL_LANGUAGES` (`en`): the collections `documents`, `photos`, `roadtrips`, `testimonyTopics`, `testimonies`, and the documents `publications/showrooms` and `publications/travels`, with the same document ids as the root and never the navigation (TRANS-14)                                                   | `publish-documents`, `publish-travels`, `publish-testimonies`, `publish-showrooms` with a `language` |
| `publications`    | `showrooms`, `travels`, `photo-items`, `roadtrip-items`, `document-items` | `showrooms`: the showrooms, the shops, the messages « Le saviez-vous ? » (SHOW-01), and the lists of products (SEL-01); `travels`: the zones of the map (TRAV-01); `photo-items`, `roadtrip-items`: every photo and road trip of the last publication (TRAV-13, DEC-311); `document-items`: the tile of every document (DOC-15); each with `publishedAt` | `publish-showrooms`, `publish-travels`, `publish-documents`                                          |
| `announcements`   | Announcement code                                                         | The announcement of the banner as published, `publishedAt` (ANN-01, DEC-321); its translations in it (ANN-07), at the root                                                                                                                                                                                                                               |
| `gearList`        | `current`                                                                 | « Ma liste » as published, `publishedAt` (GLIST-01, DEC-330), at the root                                                                                                                                                                                                                                                                                |
| `earnings`        | `<country>_<tracking id>`                                                 | What PostHog holds of the earnings of a store, by day (EARN-02, DEC-402)                                                                                                                                                                                                                                                                                 |
| `communities`     | Report ID                                                                 | The report as sent: `level`, `parentId`, `title`, `summary`, `rating`, `ratingExplanation`, `nodeCodes`, `findings`                                                                                                                                                                                                                                      | `ingest-communities`                                                                                 |
| `events`          | Position, zero-padded to 12 digits                                        | `position`, `occurredAt`, `type`, `actor`, `origin`, `payload`, and `expireAt` for the events with a retention                                                                                                                                                                                                                                           | Every command, and the questions of the site                                                         |
| `counters`        | `events`                                                                  | `lastPosition`                                                                                                                                                                                                                                                                                                                                           | The append of an event                                                                               |
| `quotas`          | `<date>-<origin>-<reader>`                                                | `count`, `expireAt`; the origin is `CHAT` or `SEARCH`                                                                                                                                                                                                                                                                                                    | `ask-question`, `search-documents`                                                                   |

| ID      | Rule                                                                                                                                                                                                                                                                                                                 |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| DATA-10 | The Firestore indexes, the vector index, and the TTL policies are declared in OpenTofu only. `firebase.json` deploys the security rules and never the indexes, so that a deployment can't remove them.                                                                                                               |
| DATA-11 | The vector index covers `nodes.embedding`: 768 dimensions, flat, cosine distance.                                                                                                                                                                                                                                    |
| DATA-12 | A TTL policy on `expireAt` deletes the expired events, quota counters, messages to the author, and totals of the watch (EVT-12, QUOTA-06, CONT-04, WATCH-02). No scheduled job deletes data. The policy of the former collection `answers` stays until its last document expires (2026-12-09), then leaves OpenTofu. |
| DATA-13 | A document stays far below the limit of 1 MiB of Firestore: an event keeps codes, counts, and short texts (a question, an answer of 10,000 characters at most), never a whole article (EVT-04).                                                                                                                      |

## 6. Code organization

### 6.1 Repository

```text
apps/
  web/              Next.js application (frontend specification, section 11)
  functions/        Cloud Functions: admin and site
libs/
  shared/           Zod schemas, types, and error codes of the contract
infra/              OpenTofu: one directory per environment, shared modules
docs/
  project/          Specifications, architecture, decisions, profile
  standards/        Reusable standards (imported)
firestore.rules     Closed to every client
storage.rules       Closed to every client
firebase.json       Functions, rules, App Hosting, emulators
```

### 6.2 Functions

```text
apps/functions/
  src/
    index.ts                exports the functions admin and site
    admin.ts                the routes of admin: path → operation
    site.ts                 the routes of site: path → operation
    settings.ts             every setting, read and checked once at startup
    secrets.ts              the two secrets, declared with defineSecret
    http/                   reading a body, checking the key, writing a problem, the shape of an operation
    operations/             one file per operation, named after it (publish-articles.ts, ask-question.ts, …)
    articles/               the checks of a publication across its parts (PUB-05, SHOW-02, TRAV-04, TESTI-04), the comparison of a state by digest, and the upload URLs of its media
    knowledge/              the steps of a retrieval, one file per step, and the prompt of the chat
    readers/                the reader of a call, the quotas, the day in France, the event of a question
    mcp/                    the MCP server and its tools
    firestore/              one file per collection: its reads and writes
    clients/                one file per external service: embedding, ranking, Gemini, media bucket, accounts
  test/                     Vitest on the emulators, with fake clients; fixtures/ extracted from the corpus
  integration/              the functions on the resources of DEV, run by functions:integration only
  .env, .env.<project>      the settings, without a secret
```

| ID      | Rule                                                                                                                                                                                                                                                         |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| CODE-01 | An operation is one file of `operations/`, named after the operation (`publish-articles.ts`). It exports its input schema, taken from `libs/shared`, and one function, `execute`, which receives the validated input and the caller, and returns the answer. |
| CODE-02 | A route checks the caller, validates the body with the schema of the operation, calls `execute`, and writes the answer. It holds no rule of the domain.                                                                                                      |
| CODE-03 | An operation reads and writes Firestore through the functions of `firestore/`, and calls an external service through `clients/`. A file of `firestore/` or `clients/` holds no rule of the domain.                                                           |
| CODE-04 | Plain functions and plain objects. No class, except an error type; no dependency injection, no decorator, no generic beyond what a library imposes.                                                                                                          |
| CODE-05 | A call to a model is made outside any Firestore transaction. A transaction holds only reads and writes of Firestore.                                                                                                                                         |
| CODE-06 | Errors are thrown as `ProblemError` with a code of `libs/shared`, and turned into an RFC 9457 problem by one function of `http/` (API errors, [security specification](../security/backend-security-specification.md), section 7).                           |
| CODE-07 | The functions are bundled with esbuild into `apps/functions/dist/index.js`, `libs/shared` included, so that the deployment needs no workspace package.                                                                                                       |

### 6.3 Web

The web application follows the
[frontend specification](../functional/frontend-specification.md),
section 11: its modules of `src/` call the function `site` through one
client module (`src/backend/`), one function per operation.

## 7. Identity and access (IAM)

| Identity                            | Used by                                                 | Roles, at the narrowest scope                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ----------------------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mva-functions` service account     | `admin` and `site` (`serviceAccount` set in their code) | `roles/datastore.user` (project); `roles/aiplatform.user` (project); `roles/discoveryengine.viewer` (project), which grants `discoveryengine.rankingConfigs.rank` for the Ranking API; `roles/storage.objectUser` on the media bucket only; `roles/iam.serviceAccountTokenCreator` on itself, to sign the upload URLs; `roles/secretmanager.secretAccessor` on its secrets only; `roles/firebaseauth.admin` (session cookies, revocation, account deletion); `roles/logging.logWriter`. |
| `mva-watch` service account         | The functions `watch`, `watchHour`, and `watchDay`      | `roles/logging.viewer`, `roles/datastore.user`, and `roles/logging.logWriter` (project); `roles/secretmanager.secretAccessor` on `WATCH_KEY_DIGEST` only (SEC-44).                                                                                                                                                                                                                                                                                                                      |
| App Hosting compute service account | `apps/web`                                              | `roles/firebaseapphosting.computeRunner`; invoker of the function `site` only, through the `invoker` option of that function; `roles/storage.legacyObjectReader` on the media bucket only: read an object by its name, never list or write. Nothing else.                                                                                                                                                                                                                               |
| Default Compute service account     | The build of the functions                              | `roles/cloudbuild.builds.builder` (project), instead of the role Editor given by Google (DEC-392).                                                                                                                                                                                                                                                                                                                                                                                      |
| Author                              | Corpus scripts, IDE agent                               | The administrator key; no Google Cloud role is needed to publish.                                                                                                                                                                                                                                                                                                                                                                                                                       |

## 8. Environments and deployment

| Environment | Project        | Domain                       |
| ----------- | -------------- | ---------------------------- |
| DEV         | `std-mva-dev`  | `dev.ma-voiture-amenagee.fr` |
| PROD        | `std-mva-prod` | `ma-voiture-amenagee.fr`     |

| ID     | Rule                                                                                                                                                                                                                                                                           |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ENV-01 | The two environments are created by the same OpenTofu modules, with the same resources: only the values of `terraform.tfvars` differ.                                                                                                                                          |
| ENV-02 | The OpenTofu state is stored in a versioned Cloud Storage bucket of the environment, never on a workstation. The lock file `.terraform.lock.hcl` is committed.                                                                                                                 |
| ENV-03 | No secret is written in a committed file or in `terraform.tfvars`. A secret that OpenTofu needs, such as the client secret of the Google sign-in, is a secret of Secret Manager that OpenTofu reads.                                                                           |
| ENV-04 | No file of the repository names one environment for all of them: the project, the bucket, the App Hosting backend, and the limits of the functions come from the settings of the environment.                                                                                  |
| ENV-05 | The functions are deployed with `firebase deploy --only functions --project <env>`, the rules with `--only firestore:rules,storage`, and the web with `--only apphosting:<backend>` until the repository is connected to App Hosting, then from the branch of the environment. |

## 9. Local development

Local development is cloud native: the code runs on the workstation, and
every resource is the one of DEV, so that local, DEV, and PROD behave the
same. `pnpm nx run functions:serve` starts the emulator of the functions only:
the local `admin` and `site` read and write the Firestore, the media bucket,
and the accounts of DEV, call Vertex AI, and read the secrets of DEV from
Secret Manager, with the Application Default Credentials of the developer.
The local `admin` accepts the administrator key of DEV only. The data are the
ones that the corpus publishes on DEV: there is no seed.

`pnpm nx run web:dev` then serves the site on `http://localhost:3000`, with
the settings of `apps/web/.env.development`: it calls the local `site` of
`functions:serve` over `http`, without an identity token, and reads the
images of the media bucket of DEV with the Application Default Credentials
of the developer. The deployed `site` of DEV stays private to the service
account of App Hosting (SEC-03).

Two exceptions:

- `pnpm nx run functions:test` runs on the Firestore and Authentication
  emulators, with fake clients: each test empties the database, which must
  never happen on DEV. `pnpm nx run functions:integration` runs the
  functions on DEV, and only reads, but for the question of the chat.
- The credentials of a developer can't sign a URL: a local `publish-articles`
  that must upload an image fails, and the corpus publishes to the deployed
  `admin` of DEV ([troubleshooting](../troubleshooting.md)).

## 10. Points checked at implementation

These choices are accepted; their details are checked on the DEV
environment when the code is written, and this document is updated with
the result.

| Subject      | What is checked                                                                                                                                                                                                                                                                                                                                                                  |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Models       | Checked on 2026-11-05: `gemini-embedding-001` is served in `europe-west9`; the Ranking API and `gemini-3.5-flash-lite` (`CHAT_MODEL` since DEC-276; `COMPLIANCE_MODEL` until DEC-288 removed the verifier) by the EU multi-region endpoint (`eu`), no Gemini Flash model by an EU region. Hence three settings: `VERTEX_AI_LOCATION`, `RANKING_LOCATION`, `CHAT_MODEL_LOCATION`. |
| Invoker      | Checked on 2026-11-05: `site` answers `403` to an anonymous call. The owners of the project can still invoke it, by their project roles. `invoker` takes a string only, so the code builds the email of the service account of the web from the project.                                                                                                                         |
| Signed URLs  | Checked on 2026-11-05: on DEV, `publish_site.py` uploads the images to the signed URLs, with their digest. Locally, the credentials of a developer can't sign ([troubleshooting](../troubleshooting.md)).                                                                                                                                                                        |
| Chat latency | Checked on 2026-11-05: the retrieval takes 0.5 to 0.7 s; Gemini 3.5 Flash took 17 to 28 s with its default thinking, and 4 to 6 s with the thinking `MINIMAL` of `clients/gemini.ts`. More CPU or memory for the function would change nothing.                                                                                                                                  |
| Ranking API  | Checked on 2026-11-05: `roles/discoveryengine.viewer` grants `discoveryengine.rankingConfigs.rank`, and is granted to `mva-functions`.                                                                                                                                                                                                                                           |
| App Hosting  | The build of `apps/web` from the root of the Nx workspace, with `libs/shared`.                                                                                                                                                                                                                                                                                                   |
| Images       | That the proxy streams the image, and that the `Cache-Control` of IMG-04 reaches the CDN of App Hosting.                                                                                                                                                                                                                                                                         |

## References

- [Standards profile](../standards-profile.md)
- [Decision log](../decisions.md)
- [Backend security specification](../security/backend-security-specification.md)
- [Firestore vector search](https://firebase.google.com/docs/firestore/vector-search)
- [Firestore TTL policies](https://firebase.google.com/docs/firestore/ttl)
- [Vertex AI ranking API](https://cloud.google.com/generative-ai-app-builder/docs/ranking)
