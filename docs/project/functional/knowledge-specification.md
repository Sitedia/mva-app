# MVA App knowledge specification

- **Status:** Accepted
- **Version:** 2.0.0
- **Date:** 2026-11-05

## 1. Purpose and scope

The chat, the search of the site, and the agent of the author answer from
the knowledge of the corpus: a graph of nodes and edges, the community
reports of that graph, and the chapters of the published articles. This
specification states how the corpus sends the graph and the reports, and how
the backend retrieves the knowledge of a question.

The knowledge is written in the corpus repository `mva-documents` only. Its
ontology (`ontology.yaml`) is the single source of the types, the
categories, the fields, and the relations: **the backend hard-codes none of
them**. A node is what the corpus sends, and a new type or relation of the
ontology needs no change of the backend.

### 1.1 In scope

- The commands `ingest-graph`, `delete-knowledge`, and `ingest-communities`.
- The embeddings of the nodes.
- The retrieval of the knowledge of a question, shared by the chat, the
  search, and the MCP tool `retrieve`.

### 1.2 Out of scope

- **The rules of the corpus**: the validation against the ontology, the
  empty entities (an entity without text), the detection of the
  communities. The scripts of `mva-documents` apply them before they send
  anything; an empty entity never reaches the backend.
- **Writing the knowledge from the site or with a model.** No model of the
  backend writes a node, an edge, or a report.
- **The global search of GraphRAG**, a map-reduce over the reports, which
  the agent of the author runs with `list-communities`
  ([MCP specification](mcp-specification.md)).

## 2. Overview

```mermaid
flowchart LR
    subgraph Ingestion
        N[ingest-graph] --> E[Embedding of the node]
        E --> W[(nodes)]
        C[ingest-communities] --> R[(communities)]
    end
    subgraph Retrieval
        Q[Question] --> QE[Embedding of the question]
        QE --> V[30 nearest nodes]
        V --> RK[Reranking: anchor nodes]
        RK --> ED[Edges of the anchors]
        RK --> CO[Communities of the anchors]
        RK --> CH[Chapters of their articles, reranked]
    end
```

## 3. Graph ingestion

### 3.1 Command `ingest-graph`

`POST /commands/ingest-graph` on the function `admin`, one node per call,
as `python scripts/sync_rag.py` sends it:

```json
{
  "code": "installer-occultants",
  "type": "concept",
  "name": "Installer des occultants dans sa voiture",
  "description": "Points clés : …\nRetours d'expérience : …",
  "tags": ["occultants", "pare-soleil"],
  "edges": [{ "relation": "UTILISE", "target": "occultants-duster-3", "description": "…" }],
  "chunks": [],
  "properties": {},
  "questions": ["comment occulter les vitres de sa voiture pour dormir ?"],
  "excluded": ["fabriquer ses occultants en tissu"]
}
```

Answer: `{ "code": "installer-occultants", "type": "concept", "edgesPersistedCount": 1, "chunksRegisteredCount": 0 }`.

| ID     | Requirement                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ING-01 | The command requires the administrator key (SEC-01).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ING-02 | The node is validated before anything is done (`VALIDATION_FAILED`): `code` in kebab case, 2 to 120 characters; `type` and `name`, 2 to 255 characters; `description` 20,000 characters at most; at most 50 `tags` and 5 `questions` of 300 characters each; at most 100 `edges`, each with a `relation` of 1 to 64 characters, a `target` code, and a `description` of 1,000 characters at most; a property is a string, a number, a boolean, or a list of strings. `chunks` is accepted and ignored: the chapters come from the articles (RET-08). |
| ING-03 | The node replaces the document `nodes/<code>` whole (upsert): its edges are the ones of the request, and `edgeTargets` lists their targets. An edge whose target isn't a node yet is kept: it resolves once the target is ingested.                                                                                                                                                                                                                                                                                                                  |
| ING-04 | The text embedded is the `name`, the `tags`, the `description`, and the `questions` of the node, with the task type `RETRIEVAL_DOCUMENT`. The embedding is computed before the write, outside any transaction (CODE-05), and stored with the name of its model (`embeddingModel`).                                                                                                                                                                                                                                                                   |
| ING-05 | The command answers within the 10 seconds that the script waits.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ING-06 | `KnowledgeIngestedEvent` is appended, with the node as received.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ING-07 | `excluded` (optional, at most 20 texts of 300 characters) lists what the node doesn't cover, from the field `out-of-scope` of the corpus. It is stored with the node, never embedded (ING-04) nor answered by the retrieval: it only removes an anchor (RET-13).                                                                                                                                                                                                                                                                                     |
| ING-08 | DEC-344: `sources` (optional, texts of 2,000 characters at most, as many as the facts ask for: DEC-403), where the facts of the node come from, and `url` (optional), the page of a testimony. They are stored with the node and never embedded nor ranked: the order of the results doesn't depend on them. The MCP tool `retrieve` answers them (MCPA-20), and an answer of the chat those of the entities that it used (CHAT-38); the prompt of the chat doesn't hold them.                                                                       |

### 3.2 Command `delete-knowledge`

`POST /commands/delete-knowledge`, with `{ "codes": ["ancien-guide"] }` (1 to
100 codes). The administrator key is required. The nodes are deleted; the
edges of other nodes that target them stay, and resolve to nothing until
the corpus sends them again. The answer lists the codes that existed.
`KnowledgeDeletedEvent` is appended with these codes. The command is run by
the author, by hand or with the tool `delete-knowledge`, when an entity leaves the corpus.

### 3.2 bis Command `record-amazon-earnings`

`POST /commands/record-amazon-earnings`, with `stores` (each its `store`, `FR/<tracking id>`, and its `days`) and
`alreadySent`. The administrator key is required. Amazon has no interface to read these figures: the author's agent reads
them on the page of the programme, and this command alone tells them to PostHog.

| ID      | Requirement                                                                                                                                                                                                                                                                                                 |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| EARN-01 | A day holds the sums that Amazon shows (clicks, items, amounts, earnings), never an order nor a person.                                                                                                                                                                                                     |
| EARN-02 | Amazon corrects its figures for some days: the command keeps in `earnings` what PostHog already holds, and sends as `amazon_earnings` only the difference, negative after a return, so that the sum of the events is the last figure of Amazon. A batch that failed leaves again with the same identifiers. |
| EARN-03 | The event is dated of the day of the earnings, under the emitter `amazon-partenaires`, without a person; the days older than three days leave apart, as historical.                                                                                                                                         |
| EARN-04 | Without `POSTHOG_KEY` (DEV), nothing is sent nor kept. `alreadySent` keeps the days as sent without sending them, for those that PostHog held before the command.                                                                                                                                           |

### 3.3 Command `ingest-communities`

`POST /commands/ingest-communities` with `{ "communities": [ … ] }`, as
`python scripts/sync_rag.py --communities` sends it: each report with `id`,
`level`, `parentId`, `title`, `summary`, `rating`, `ratingExplanation`,
`nodeCodes`, and `findings` (`summary`, `explanation`, `nodeCodes`).

| ID     | Requirement                                                                                                                                                                                                                                                       |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| COM-01 | The command requires the administrator key. The request replaces the whole set: a report absent from it is deleted.                                                                                                                                               |
| COM-02 | Each report is validated (`VALIDATION_FAILED`): an `id` unique in the request; `level` 0 to 10; a `parentId` that is another report of the request, of the level above, or `null` at level 0; `rating` 0 to 10; at most 1,000 reports and 30 findings per report. |
| COM-03 | The answer holds `ingestedCount` and `deletedCount`. `CommunitiesIngestedEvent` is appended with the IDs of the reports.                                                                                                                                          |

## 4. Retrieval

One function of `knowledge/` computes the knowledge of a question. The chat,
the search, and the MCP tool `retrieve` call it with their own limits.

### 4.1 Input

| Field                | Rule                                                   |
| -------------------- | ------------------------------------------------------ |
| `queryText`          | 3 to 2,000 characters, plain text.                     |
| `topK`               | Maximum number of anchor nodes: 1 to 20, 5 by default. |
| `maxReferences`      | Maximum number of chapters: 1 to 20, 10 by default.    |
| `nodeCutoffRatio`    | 0 to 1, 0.2 by default.                                |
| `chapterCutoffRatio` | 0 to 1, 0.3 by default.                                |

### 4.2 Steps

| ID     | Requirement                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| RET-01 | The question is embedded once, with the task type `RETRIEVAL_QUERY` and the model of the nodes.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| RET-02 | The 30 nodes nearest to the question are found with the vector search of Firestore (`findNearest`, cosine distance). A node whose `embeddingModel` isn't the configured model is ignored (LLM-10).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| RET-03 | The 30 nodes are reranked with the Ranking API of Vertex AI, on their name and description. A node becomes an anchor when its score reaches `nodeCutoffRatio` of the best score; the first `topK` anchors are kept, best first.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| RET-04 | The edges of the anchors are their outbound edges, and the inbound edges whose source is a candidate of RET-03 that RET-13 kept and isn't itself an anchor: one step, without a walk. An edge to a node that doesn't exist is left out.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| RET-05 | The communities are the reports whose `nodeCodes` hold an anchor, ordered by the number of anchors that they hold, then by `rating`; at most 4 are kept.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| RET-06 | The chapters are the chapters of the articles of the anchors. The article of a node is the article whose `entities` list its code, the main entity first: the article of which it is the main entity, otherwise the article that lists it earliest, then by code; the slug of an article isn't the code of its entity. They are reranked with the Ranking API against the question; a chapter is kept when its score reaches `chapterCutoffRatio` of the best score, up to `maxReferences`, best first.                                                                                                                                                                                                                                                                                                      |
| RET-07 | The retrieval calls no Gemini model, and writes nothing. The caller appends the event that it needs (EVT-07).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| RET-08 | The chapters come from the collection `articles` only: no endpoint and no tool accepts a chunk, a chapter, or a vector (LLM-11).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| RET-13 | After RET-03's reranking, the question is also ranked against each text of `excluded` of the candidates, apart from their description, because the ranking model doesn't understand a negation. A candidate whose best exclusion score is greater than its own score is no anchor, and its chapters aren't searched. A candidate without exclusions costs no call.                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| RET-14 | The inbound edges are ordered by the score of their source, best first. An anchor keeps `MAX_INBOUND_EDGES_PER_ANCHOR` (5) of them at most, and the answer keeps `MAX_EDGES` (40) edges at most, all the outbound ones first. The outbound edges are always kept: they describe the anchor itself. Without this bound, a central node (a concept that many vehicles or products target) brought hundreds of edges unrelated to the question (DEC-234).                                                                                                                                                                                                                                                                                                                                                       |
| RET-15 | The products (`UTILISE`) of the nodes that an anchor names as its alternative (`ALTERNATIVE_A`) come after the inbound edges, within `MAX_EDGES`, each edge naming its source and its target: the other way to meet the need brings its gear (a power station, the alternative of a converter), so that the chat may put it forward (CHAT-07, DEC-354). Neither the parents nor the children of an anchor: tried on a month of answers, their products were mostly unrelated to the question.                                                                                                                                                                                                                                                                                                                |
| RET-15 | DEC-344: each retrieval is judged, without any model call: `strong` when the best score of a node or of a chapter is 0.3 or more; `none` when the best node is below 0.15, the best chapter below 0.025, and the question says no name nor keyword of a candidate other than a testimony; `weak` otherwise. The cutoffs of RET-03 are relative, so that a question off the subject still finds its least distant nodes: this judgement tells an agent that the base has no answer. The MCP tools empty the knowledge of a `none` (MCPA-20, MCPP-05); the chat doesn't read it, its model has its own judgement (CHAT-12). The thresholds were measured on 180 questions of readers and 40 off the subject; `python scripts/relevance_bench.py --prod` of `mva-documents` measures them again after a change. |

### 4.3 Output

The output has the shape of `RetrieveKnowledgeDto` of `std-graph-rag`, which
the agent of the author already reads. Lists come best first; no score, no
vector, and no internal field is returned.

```json
{
  "anchorNodes": [
    {
      "code": "installer-occultants",
      "type": "concept",
      "name": "Installer des occultants dans sa voiture",
      "description": "…",
      "properties": {}
    }
  ],
  "traversedEdges": [
    {
      "sourceCode": "installer-occultants",
      "relation": "UTILISE",
      "targetCode": "occultants-duster-3",
      "targetName": "Occultants Dacia Duster 3",
      "description": "…"
    }
  ],
  "communitySummaries": [
    {
      "id": "c0-camping-sauvage",
      "name": "…",
      "summary": "…",
      "rating": 8,
      "findings": [{ "summary": "…" }]
    }
  ],
  "rerankedChapters": [
    {
      "document": "installer-occultants",
      "chunk": "les-poser-a-l-arrivee",
      "chapter": "Les poser à l'arrivée",
      "content": "…"
    }
  ],
  "cutoffs": {
    "nodeCutoffRatio": 0.2,
    "chapterCutoffRatio": 0.3,
    "droppedChapterCount": 4,
    "droppedEdgeCount": 12
  }
}
```

| ID     | Requirement                                                                                                                                                                                                                                                                                         |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RET-09 | In `traversedEdges`, `targetName` or `sourceName` names the end that isn't an anchor. In `communitySummaries`, `name` is the `title` of the report, and a finding keeps its `summary` only. In `rerankedChapters`, `document` is the article code, `chunk` the chapter ID, and `chapter` its title. |
| RET-10 | `cutoffs` gives the ratios applied, `droppedChapterCount`, the chapters of the anchors that the chapter cutoff left out, and `droppedEdgeCount`, the inbound edges that RET-04 and RET-14 left out.                                                                                                 |

### 4.4 Quality

| ID     | Requirement                                                                                                                                                                                                                          |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| RET-11 | The models and the limits of the retrieval are settings ([standards profile](../standards-profile.md), section 4). A change of the embedding model is followed by `python scripts/sync_rag.py --all`, which embeds every node again. |
| RET-12 | A change of the retrieval, of a model, or of a limit is measured before and after with `python scripts/user_questions_model.py --bench` of `mva-documents`: the rank of the expected entity must not get worse.                      |

### 4.5 The sheet of situation (DEC-290)

The path by facets of `mva-documents` (spec `docs/specs/2026-12-04-parcours-par-facettes-design.md`): the situation of
the reader (season, persons, budget, duration, place…), the advice of each solution for it (`CONVIENT_A`,
`DECONSEILLE_POUR`, with its reason), its levels on the grids (warmth, places, budget, each with its proof), and the
decisions of a question (`quel sac de couchage ?`), with their options, criteria and ceilings. `facet_model.py` of the
corpus is the reference; `apps/functions/src/knowledge/facet-*.ts` computes the same sheet.

| ID     | Requirement                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| FAC-01 | `ingest-facets` (administrator, MCP tool) replaces the whole index of the facets, built by `python scripts/sync_rag.py --facets`, in the document `facets/index` (one JSON string), and appends `FacetsIngestedEvent` with its `fingerprint` and its number of entities. An option of a decision absent from the index is refused (`VALIDATION_FAILED`). The retrieval reads the index with a cache of 5 minutes; without an index, `situation` is `null`.                                                                                                                                                                                                   |
| FAC-02 | The situation is read in the words of the question: the triggers of each value of a facet, after its excluded senses (« plage arrière »); the temperatures (« -5 », « moins 12 degrés ») and the longest duration (« deux semaines », a single day or night ignored) against the bounds of the values (`temperatureMax`, `temperatureMin`, `daysMin`, `daysMax`); then the values that a named place among the anchors gives. A more precise value replaces the value that it makes precise (`grand-froid` replaces `hiver`).                                                                                                                                |
| FAC-03 | `situation` of the output is the sheet: `situation`, `lieu`, `retenus` (the solutions that suit at least one value, with the reason of each), `ecartes` (the solutions advised against, with the value, the reason and the path of inheritance), `procedure` (when the question asks how to make something), `decisions` and `a_demander`. The solutions are the anchors and their narrower concepts that hold or inherit an advice. A solution inherits the advice of its broader concepts, and a product that of the concepts that cite it in `product-refs`; its own advice comes first, and an inherited advice against wins over an inherited good one. |
| FAC-04 | A decision is in the sheet when an anchor is the decision or one of its options (two at most). Each option is left aside for an advice against a value, a proven limit under the level asked, a floor, a ceiling of the grid, or another value of a property (its body); the options kept are ranked by their good advice, a level not proven, the gap of level, then the confidence of their provenance (the author's own experience, testimonies, a source). `a_demander` names the facet whose answer would part the options kept, when its grid is filled enough.                                                                                        |
| FAC-05 | DEC-290: when the words read no situation, the chat (`ask-question`, `ask-chat`) asks the chat model for the values of the facets that the reader can be asked, beside the retrieval, within 4 seconds; only codes of these values are kept, and the sheet is computed again with them. A late, failing or empty reading gives no situation, never an error. `retrieve` itself calls no model (RET-07).                                                                                                                                                                                                                                                      |
| FAC-06 | The chat receives the sheet in its context (`situation`, the first 8 items of each list): it never recommends a solution or an option left aside, and tells in a sentence why it does not suit when the reader names it; in a conversation, `nextQuestion` asks the precision `a_demander`, on the project or the equipment, never on the personal life of the reader (CONV-08).                                                                                                                                                                                                                                                                             |
| FAC-07 | DEC-292: in the chat, the sheet lists `a_preciser`, every criterion of its decisions that the reader can be asked (`ask`) and hasn't told, in the order of the criteria. In a conversation, the situation is read in every message of the reader, and the decisions of the earlier turns (kept with each answer, `decisions`) stay in the sheet. While `a_preciser` isn't empty, the answer advises no option and shows no card: it says in two or three sentences what the choice depends on, and `nextQuestion` asks the first precision; a precision already asked is never asked again. The sheet of `retrieve` has no `a_preciser`.                     |

## 5. Logs

| ID      | Requirement                                                                                                                                                                                                                                                                            |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| LOGK-01 | Each retrieval is logged once at `INFO`, with numbers only: the duration of the embedding, the number of candidates and of anchors, of edges kept and dropped, of communities, and of chapters kept and dropped, and the total duration.                                               |
| LOGK-02 | No log holds the question, a name, a description, or the text of a chapter.                                                                                                                                                                                                            |
| LOGK-03 | DEC-254: each answer of the chat is logged once at `INFO`, « Answer composed », with numbers only: the milliseconds of the generation (no model checks the answer since DEC-288), the length of the draft, the number of rules in play, and whether it is a message of a conversation. |

## 6. Verification

| Requirements                           | Test                                                                                                                                                                                                                                                                 |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ING-02, ING-03, ING-07, COM-01, COM-02 | Each violation; an upsert that replaces the edges; a set of reports that replaces the previous one.                                                                                                                                                                  |
| ING-04, RET-01 to RET-06, RET-13       | With the Firestore emulator and fake embedding and ranking clients: the nearest nodes, the cutoffs, the inbound and outbound edges, the communities, the chapters.                                                                                                   |
| RET-02                                 | A node of another embedding model is ignored.                                                                                                                                                                                                                        |
| RET-04, RET-14                         | An inbound edge whose source is not a candidate is left out; the best sources first; the bound by anchor and the bound in all.                                                                                                                                       |
| RET-15                                 | The products that an alternative of an anchor uses come with it, named.                                                                                                                                                                                              |
| RET-09, RET-10                         | The shape of the output, without a score or a vector.                                                                                                                                                                                                                |
| ING-08, RET-15                         | `test/judge-relevance.test.ts`: the three levels and their thresholds, a word of the subject, the lists emptied; `test/mcp.test.ts`: the sources and the scores.                                                                                                     |
| LOGK-01, LOGK-02                       | The captured logs of a retrieval hold no question and no text.                                                                                                                                                                                                       |
| FAC-01 to FAC-05                       | `facets.test.ts`: the sheet equals that of `facet_model.py` on its 67 questions (`fixtures/facets-index.json`, `facets-sheets.json`, written by `--index` and `--fixture`); the ingestion and its refusal; the reading by the model, its codes kept and its failure. |
| RET-12                                 | Run by the author, after a change.                                                                                                                                                                                                                                   |

## References

- [Publication specification](publication-specification.md)
- [MCP specification](mcp-specification.md)
- [Conversation specification](conversation-specification.md)
- [Firestore vector search](https://firebase.google.com/docs/firestore/vector-search)
- [Vertex AI text embeddings](https://cloud.google.com/vertex-ai/generative-ai/docs/embeddings/get-text-embeddings)
- [Vertex AI ranking API](https://cloud.google.com/generative-ai-app-builder/docs/ranking)
