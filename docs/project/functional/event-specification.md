# MVA App event specification

- **Status:** Accepted
- **Version:** 1.0.0
- **Date:** 2026-11-05

## 1. Purpose and scope

The backend keeps a journal of what changed the knowledge and of what the
readers of the site asked. The journal lets the corpus repository read the
questions of the readers, so that its agent improves the knowledge
(`python scripts/site_questions.py` of `mva-documents`), and keeps the
history of every ingestion and publication.

The query `list-events` has the interface of `std-graph-rag`, which the
script already calls.

### 1.1 Out of scope

- **Rebuilding the data from the events.** The collections are written by
  the commands; the corpus is the source of truth, and sends its state again.
- **A journal of every read.** The reads of the articles aren't journaled:
  they would count the regenerations of the cache, not the readers.
- **A profile of a visitor.** The measure of the audience (section 3.1)
  keeps anonymous page views and clicks, never linked to an account nor to
  another source (DEC-188).
- **Listeners, triggers, and buses.** Nothing reacts to an event.

## 2. Event

| Field        | Content                                                                  |
| ------------ | ------------------------------------------------------------------------ |
| `position`   | An integer, unique, that grows with each event.                          |
| `occurredAt` | The time of the append.                                                  |
| `type`       | The name of the event, in the past tense, ending with `Event`.           |
| `actor`      | `ADMINISTRATOR` (the administrator key) or `SITE` (the function `site`). |
| `origin`     | `CHAT` or `SEARCH` for a question of the site; `null` otherwise.         |
| `payload`    | The data of the event (section 3).                                       |
| `expireAt`   | The end of the retention, for the events that have one (EVT-12).         |

| ID     | Requirement                                                                                                                                                                                                    |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| EVT-01 | An event is appended by the operation that it records, never by a client. No operation changes or deletes an event, except `forget-reader` (READ-07) and the retention (EVT-12).                               |
| EVT-02 | The position comes from the counter `counters/events`, incremented in the transaction that writes the event, so that two events never share a position and a reader that resumes after a position misses none. |
| EVT-03 | The actor and the origin come from the function and the operation that run, never from a parameter of the request.                                                                                             |
| EVT-04 | An event never holds an IP address, a cookie, a session, an email address, or a whole article.                                                                                                                 |

## 3. Events

| Operation                          | Event                          | Payload                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ---------------------------------- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ingest-graph`                     | `KnowledgeIngestedEvent`       | The node as received.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `delete-knowledge`                 | `KnowledgeDeletedEvent`        | The deleted codes.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `ingest-communities`               | `CommunitiesIngestedEvent`     | The IDs of the reports, and the counts.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `ingest-compliance-rules`          | `ComplianceRulesIngestedEvent` | `fingerprint`, and the `codes` of the rules (CONF-02).                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `ingest-facets`                    | `FacetsIngestedEvent`          | `fingerprint`, and `entityCount`, the number of entities of the index (FAC-01).                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `publish-showrooms`                | `ShowroomsPublishedEvent`      | The `codes` of the showrooms, the names of the `shops`, and the codes of the `selections` (SHOW-01, SEL-01).                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `publish-testimonies`              | `TestimoniesPublishedEvent`    | `topics` and `testimonies`, each with the codes `added`, `changed`, and `removed`, and `force` (TESTI-02).                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `publish-documents`                | `DocumentsPublishedEvent`      | The codes of the documents `added`, `changed`, and `removed`, and `force` (DOC-03).                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `publish-travels`                  | `TravelsPublishedEvent`        | `roadtrips` and `photos`, each with the codes or names `added`, `changed`, and `removed`, and `force` (TRAV-02).                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `publish-articles`                 | `ArticlesPublishedEvent`       | The codes added, changed, and removed, with their `contentDigest`, and `force`.                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `ask-question`, `search-documents` | `KnowledgeRetrievedEvent`      | `queryText`, `topK`, `maxReferences`, `reader` and `signedIn` (READ-05), `anchors` (the `code` and `score` of each anchor, in order), `communities` (the IDs returned), `durationMs`, `refused` (the error code of a refusal, or `null`), and `followUp` (`true` for a follow-up question that the reader clicked, FUP-03).                                                                                                                                                                                                       |
| `ask-question`, `ask-chat`         | `ChatComplianceRefusedEvent`   | An answer refused for personal data (CONF-08, CONF-09): `question`, `draft` and `draftFollowUps` (the answer written), `rulesInPlay`, `cause` (`personal-data`, the only cause since DEC-288; the older events also name `timeout`, `error`, `refused`, `quota`, or `invalid-output`, and hold `violations`, `complianceModel`, and `compliancePromptVersion`), `chatModel`, `promptVersion`, `rulesFingerprint`, and `chatOrigin` (`SITE`, or `ADMIN` for the bench). The actor is `SITE` or `ADMINISTRATOR`, the origin `CHAT`. |
| `forget-reader`                    | `ReaderForgottenEvent`         | `changedEventCount` and `deletedAnswerCount`, without the reader.                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `record-visit`                     | `PageVisitedEvent`             | A snapshot of a page view (section 3.1).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `record-visit`                     | `ProductLinkClickedEvent`      | A click on the link of a product (section 3.1).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `record-visit`                     | `ProductMenuOpenedEvent`       | The opening of the menu of a product linked in a text (section 3.1, VISIT-08).                                                                                                                                                                                                                                                                                                                                                                                                                                                    |

| ID     | Requirement                                                                                                                                                                                |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| EVT-05 | A question refused by a quota or the ceiling appends its `KnowledgeRetrievedEvent` too, with `refused` and no anchor, so that the corpus sees the questions that the site couldn't answer. |
| EVT-06 | The MCP tools and the queries of the articles append no event.                                                                                                                             |
| EVT-07 | The text of a question and the comment of an opinion are the only texts of a reader that the journal holds. They're untrusted data for every reader of the journal (SEC-24).               |

### 3.1 Measure of the audience

The site measures its audience itself, without consent, within the
exemption of consent of the CNIL (DEC-188): the browser sends its measures
to the web, which forwards them to `POST /commands/record-visit` of the
function `site` ([frontend specification](frontend-specification.md),
ANA-01 to ANA-06). The three events have the actor `SITE`, no origin, and no
date from the browser: the journal dates them (`occurredAt`), and the
durations count from the arrival on the page.

`PageVisitedEvent`, one snapshot of a page view, sent each time the page is
hidden and when the reader leaves it; the last snapshot of a `pageView`
replaces the earlier ones for the reader of the journal:

| Field                                | Content                                                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `visitor`, `visit`, `pageView`       | Random UUIDs: the visitor (13 months, never extended), the visit (30 minutes without activity), the page view.                                                                                                                                                                                                                                                                            |
| `path`, `pageType`, `slug`           | The path of the page, without query; its type (`guide`, `product`, `roadtrip`, `photo`, `testimonies`, `showroom`, `document` (a document of the base documentaire, DEC-269), `selection` from DEC-212 to DEC-213, still accepted from a page opened before, `home`, `list`, `answer`, `other`); the code of the article or of the list, or `null`.                                       |
| `entry`, `previousPath`              | The first page of the visit; the path of the page before it in the visit, or `null`.                                                                                                                                                                                                                                                                                                      |
| `referrer`, `utm`, `campaignCode`    | The domain of the page of origin, or `null`; `source`, `medium`, `campaign`, `content`, and `term` of the UTM parameters of the address, each or `null`; the short code `cf` of a campaign, in lower case, or `null` (absent from an older browser).                                                                                                                                      |
| `device`, `browser`, `viewportWidth` | `mobile`, `tablet`, or `desktop`; the family of the browser (`chrome`, `safari`, `firefox`, `edge`, `samsung`, `opera`, `other`); the step of the width (`<480`, `<768`, `<1280`, `>=1280`).                                                                                                                                                                                              |
| `activeMs`, `maxDepth`, `endOfText`  | The active time; the deepest scroll, 0 to 100; whether the end of the last chapter reached the reading line.                                                                                                                                                                                                                                                                              |
| `sections`                           | `id`, `reachedMs` (the active time when it first reached the reading line, or `null`), and `activeMs` of each section of the page.                                                                                                                                                                                                                                                        |
| `gear`                               | `null` without « Kits pour s'équiper »; else `seen`, `seenMs`, `shown` (`code`, `circle`, `position` of each card seen), and `row` (`length`, `initial`, `furthest`, `scrolled`, `swipes`).                                                                                                                                                                                               |
| `clicks`                             | `continue` (the reasons clicked in « Pour continuer »: `same-topic`, `next-step`, `travel`, `activity`, DEC-209, `wall`, a card of the wall of an article, DEC-226, `lesson`, a lesson of the sheet after its sheets, DEC-358), `ask` and `followUp` (counts), `internalLinks` (the paths of the links of the text clicked), and `social` (the networks of the profiles opened, DEC-398). |
| `interactions`                       | The seconds with a gesture of the reader, to set the robots apart.                                                                                                                                                                                                                                                                                                                        |
| `panels`                             | `safety`, `sources`, and `testimonies`: `none`, `closed`, or `opened` (VISIT-07); absent from an older browser.                                                                                                                                                                                                                                                                           |
| `selections`                         | `shown`: the codes of the lists of the row « Kits pour s'équiper » of the page, 10 at most (VISIT-08); absent without a list and from an older browser.                                                                                                                                                                                                                                   |

`ProductLinkClickedEvent`, sent at the click: `visitor`, `visit`,
`pageView`, `path`, `pageType`, `slug`, and `code` (the product, or `null`
for a list opened from a card), `shop`, `affiliate` (AFF-01), `place`
(`selection-row`, `in-text`, `in-text-selection`, `gear-list`, `wall` and
`wall-selection` (a product and a kit of the wall of an article, DEC-226),
`chat` and `chat-selection` (a product and a kit of a message of the
conversation under an article, DEC-231),
`product-sheet`,
`showroom`; the places of before DEC-206, `gear-row`, `photo`, `roadtrip`,
`testimonies`, `answer`, and `selection`, and `selection-page`, the page of
a list removed by DEC-213, are still accepted from a page opened before the
deployment), `position` (1 for the first card of the row, or `null`), `circle` (`near`, `far`, or `null`), `target` (`product` or
`selection`, `product` by default for an older browser), and `selection`
(the code of the list opened, or `null`; before DEC-213, also the list
whose page held the product).

`ProductMenuOpenedEvent`, sent when the reader opens the menu of a product
linked in the text of an article (SEL-06): `visitor`, `visit`, `pageView`,
`path`, `pageType`, `slug`, and `code`, the product.

| ID       | Requirement                                                                                                                                                                                                                                                                                                                                                           |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| VISIT-01 | `record-visit` takes the event and its `kind` (`page`, `product-click`, or `product-menu`, not stored), and appends `PageVisitedEvent`, `ProductLinkClickedEvent`, or `ProductMenuOpenedEvent` with the payload as received, the defaults of `target` and `selection` filled. It answers `{}`; the web answers `204` without a body to the browser.                   |
| VISIT-02 | Its body is 16 KB at most (`PAYLOAD_TOO_LARGE`).                                                                                                                                                                                                                                                                                                                      |
| VISIT-03 | Its schema is strict (`recordVisitInput` of `libs/shared`): an unknown field, a path that doesn't start with one `/` or that holds a query, a fragment, or more than 300 characters, a referrer that isn't a domain, a text where a code or a closed value is expected are refused (`VALIDATION_FAILED`). No field can hold a text of the visitor.                    |
| VISIT-04 | One address sends 60 measures a minute at most (`VISIT_RATE_LIMITED`, `429`), counted in the memory of the instance from `X-Visitor-Address` (SITE-11); the address is never written. The web drops the known robots by their user agent before forwarding, and forwards neither the user agent nor the session of a reader: a measure is never linked to an account. |
| VISIT-05 | The three events have an `expireAt` 25 months after they occurred at most (`VISIT_RETENTION_DAYS`, 758 days), deleted by the TTL policy (EVT-12).                                                                                                                                                                                                                     |
| VISIT-06 | `campaignCode` is 1 to 8 lower-case letters or digits (`CAMPAIGN_CODE` of `libs/shared`), or `null`, and optional (DEC-201): one code per campaign, never per person.                                                                                                                                                                                                 |
| VISIT-08 | DEC-206: a click carries `target` and `selection`, so that a list is counted by its code, its place, and its rank; `ProductMenuOpenedEvent` counts the interest in a product of the text before any click; a page view carries `selections.shown`, the lists of its row. Each field is a code or a closed value: no text of the visitor.                              |

## 4. Query `list-events`

`POST /queries/list-events` on the function `admin`, and the MCP tool
`list-events`.

```json
{
  "after": 1250,
  "types": ["PageVisitedEvent"],
  "actors": ["SITE"],
  "occurredAfter": "2026-11-15T00:00:00Z",
  "occurredBefore": "2026-11-16T00:00:00Z",
  "limit": 100
}
```

The answer lists the events in the order of their positions, with
`position`, `occurredAt`, `type`, `actor`, `origin`, and `payload`, in
`items`, and gives `next`: the position to send as `after` for the next
page, or `null` at the end.

| ID     | Requirement                                                                                                                                                                                                                                                                                                          |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| EVT-11 | `list-events` requires the administrator key. Every field is optional; `after` absent reads from the start; `limit` is 1 to 200, 100 by default.                                                                                                                                                                     |
| EVT-14 | `occurredAfter` and `occurredBefore` (ISO 8601 date-times with an offset or `Z`) read a window of time: the start included, the end excluded. The function turns them into a window of positions (the first event at or after each time), so that `after`, `next`, and the filters work unchanged inside the window. |

## 5. Retention

| ID     | Requirement                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| EVT-12 | The events of the readers have an `expireAt` 12 months after (`QUESTION_RETENTION_DAYS`) they occurred: `KnowledgeRetrievedEvent`, `ChatAnsweredEvent`, `ChatComplianceRefusedEvent`, and the `ReaderOpinionGivenEvent` and `AnswerHiddenEvent` written before DEC-391; the TTL policy of Firestore deletes them after that time (DATA-12). A deleted event leaves a gap in the positions, which the cursor of `list-events` (`after`) passes over: the chain of the journal holds. `PageVisitedEvent` and `ProductLinkClickedEvent` have an `expireAt` 25 months after at most (VISIT-05). The other events are kept. |
| EVT-13 | The privacy notice of the site states what is kept, why, and for how long (SITE-04 of the [frontend specification](frontend-specification.md)).                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |

## 6. Verification

| Requirements                 | Test                                                                                                                                                                                                                                                                                                                               |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| EVT-01 to EVT-05             | With the Firestore emulator: each command appends its event; two events appended at once get two positions; a refused question appends its event.                                                                                                                                                                                  |
| EVT-04                       | No event holds an IP address, an email, or a body.                                                                                                                                                                                                                                                                                 |
| EVT-11                       | No key answers `401`; the paging by `after` and `next`; the filters.                                                                                                                                                                                                                                                               |
| EVT-14, VISIT-01 to VISIT-06 | `test/visits.test.ts`: a window of a day, its start included and its end excluded, with the paging and the filters; each event of `record-visit`, without `kind`, with its `expireAt`; a field unknown, a path with a host or a query, a body of 17 KB, the 61st measure of an address in a minute, and no address in the journal. |
| EVT-12                       | A question event carries its `expireAt`.                                                                                                                                                                                                                                                                                           |

## References

- [Conversation specification](conversation-specification.md)
- [Knowledge specification](knowledge-specification.md)
- [Firestore TTL policies](https://firebase.google.com/docs/firestore/ttl)
