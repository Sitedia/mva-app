# MVA App

The code of [Ma Voiture Aménagée](https://ma-voiture-amenagee.fr), a French site about sleeping and travelling in an
ordinary car: practical guides, vehicle sheets, road trips, and **Léo**, an assistant that answers from a knowledge graph
rather than from what a model remembers. The site is read in eight languages.

It is designed and run by one person, with AI agents for most of the code. The repository is public so that the way it is
built can be read: the specifications, the decisions and their reasons, the infrastructure, and the security rules.

## How it is built

```mermaid
flowchart LR
    Corpus["Knowledge base<br/>(private repository)"] -- "commands, MCP" --> Admin
    Reader["Reader"] --> Web
    Assistant["AI assistant"] -- "public MCP server" --> Web
    subgraph GCP["Google Cloud"]
        Web["apps/web<br/>Next.js on Firebase App Hosting"] -- "identity token" --> Site["Function site<br/>private"]
        Admin["Function admin<br/>key required"] --> Firestore[("Firestore<br/>graph, articles, events")]
        Site --> Firestore
        Site --> Vertex["Vertex AI<br/>embeddings, ranking, Gemini"]
        Admin --> Vertex
    end
```

| Path             | Content                                                                                   |
| ---------------- | ----------------------------------------------------------------------------------------- |
| `apps/web`       | The site: Next.js, React, MUI. No secret, and no access to the database.                  |
| `apps/functions` | Two Cloud Functions: `site` for the readers, `admin` for the publication of the knowledge |
| `libs/shared`    | The contract between them: Zod schemas, types, error codes                                |
| `infra`          | Every resource of Google Cloud, in OpenTofu, with the same modules for each environment   |
| `docs`           | Specifications, architecture, decision log, security, standards of the code               |

The [technical architecture](docs/project/architecture/technical-architecture.md) goes into the details.

## Where the AI is

**In the product.** A question to Léo goes through a retrieval on the graph (GraphRAG):

1. The question is embedded, and the vector search of Firestore finds the nearest nodes.
2. A ranking model sorts them again. The best ones become anchors, except those whose own text says that they don't cover
   the question.
3. The anchors bring their relations, the reports of their communities, and the chapters of the articles about them.
4. The code finds the rules of safety and law that the question puts in play. Gemini writes the answer from this context,
   under these rules, and the warnings shown below it are computed without a model.
5. The scores say whether the knowledge covers the question. A question that it doesn't cover is noted, and the knowledge is
   completed from sources that were read.

The same knowledge is open to other assistants through a public [MCP](https://modelcontextprotocol.io) server, which also tells
them when it has nothing on a question.

**In the development.** Coding agents write most of the code, within limits that are written down:

- [`AGENTS.md`](AGENTS.md) holds the rules of every change, for the agents and for people. Simplicity comes first.
- Each requirement has an identifier in the [specifications](docs/project/functional), which the code and
  the tests cite.
- Each choice is explained in the [decision log](docs/project/decisions.md), including those that were reversed.
- The developer approves every merge and every version, and answers for them.

## From a change to the production

Each pull request runs the format, the lint, the tests on the Firebase emulators, the builds, the checks of the
infrastructure and of the workflows, a search for secrets and vulnerable dependencies, and SonarQube with its threshold of
80 % of coverage on the new code. A merge deploys the development environment, and a tag deploys the production, without any
key stored on GitHub. The [changelog](CHANGELOG.md) says what each version brings.

## Run the checks

With Node.js 22, pnpm, and Java for the emulators. They need no account on Google Cloud.

```bash
pnpm install
pnpm nx run-many -t lint
pnpm nx run-many -t test
pnpm nx run-many -t build
```

## Contributing, security, licence

- This is the code of one site, not a framework: pull requests from outside aren't expected.
- To report a vulnerability, follow [`SECURITY.md`](SECURITY.md).
- **All rights reserved.** The code is published to be read, not reused: see [`LICENSE`](LICENSE).

The author presents this work on the page [Architecte IA](https://ma-voiture-amenagee.fr/architecte-ia) of the site.
