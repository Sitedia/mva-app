# MVA App watch specification

- **Status:** Accepted
- **Version:** 1.0.0
- **Date:** 2026-12-26

## 1. Purpose and scope

The author learns what goes wrong on the site without opening five consoles: every hour and every night, the watch
reads the logs, keeps totals, and compares them with thresholds (DEC-407). An agent reads the result through an MCP
server.

Out of scope:

- **The failures that need an answer at once.** They are alerts of Cloud Monitoring, which write to the author
  (DEC-406).
- **Any correction.** The watch tells and never acts: it blocks no crawler and changes no setting.
- **The audience.** The visits come from the journal (VISIT-01); the watch only tells the probable readers from the
  crawlers.
- **A call to a model.**

## 2. Requirements

| ID       | Requirement                                                                                                                                                                                                                            |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| WATCH-01 | `watchHour` reads the last full hour at 20 minutes past each hour; `watchDay` reads yesterday, a day in France, at 6:40. They read the requests of the CDN, and the hour those of the functions too.                                   |
| WATCH-02 | The totals and the anomalies are kept 400 days (`expireAt`, DATA-12), in `watch_hours`, `watch_days`, and `watch_anomalies`. The same period read twice replaces itself.                                                               |
| WATCH-03 | Nothing of a reader is kept: no address, no agent of a browser, no parameter of an address, no question. The addresses serve the checks in memory only. A crawler is kept by the name that it gives, letters, digits, and dashes only. |
| WATCH-04 | A check gives an anomaly when its value goes over its threshold (sections 3 and 4): the check, its severity, its subject, the value, the threshold, the period, and what to do. A: act now; B: look at it today; C: worth knowing.     |
| WATCH-05 | Googlebot is told from its imitations by the addresses that Google publishes. Without that list, only this check is missing.                                                                                                           |
| WATCH-06 | A source that cannot be read gives the anomaly `source-unreadable`: a silence never looks like good news.                                                                                                                              |
| WATCH-07 | The MCP server `POST /mcp/watch` of the function `watch` has three tools, which read only: `list-anomalies` (`days`, `severity`), `get-site-health` (`hours`), and `get-traffic` (`days`). Its key is its own (SEC-44).                |

## 3. The checks of an hour

| Check                       | Severity | Over                                                                                 |
| --------------------------- | -------- | ------------------------------------------------------------------------------------ |
| `requests-cut`              | A        | 30 requests without an answer in 10 minutes                                          |
| `slow-pages-p95-ms`         | A        | 3 s for the readers over 10 minutes, with 20 pages at least                          |
| `slow-pages-p99-ms`         | B        | 8 s for the readers over the hour, with 50 pages at least                            |
| `slow-site-function-p95-ms` | B        | 2 s for the function `site` over 10 minutes                                          |
| `slow-chat-p95-ms`          | B        | 15 s for the answers of the chat, with 3 at least                                    |
| `admin-errors`              | B        | any error of the function `admin`                                                    |
| `crawler-pages-per-minute`  | A        | 100 pages in a minute for one crawler                                                |
| `address-pages-per-minute`  | A        | 60 pages in a minute for one address with the agent of a browser                     |
| `googlebot-errors-share`    | A        | 1 % of the requests of Googlebot in error, with 2 errors at least                    |
| `crawler-absent-hours`      | A, B     | 12 hours without Googlebot; 72 without Bingbot or OAI-SearchBot, once they have come |
| `probe-answered`            | A        | any probe for a flaw that gets a `200`                                               |
| `tools`                     | B        | 200 requests of scripts without a name                                               |
| `big-request-bytes`         | B        | 1 MB sent in one request                                                             |
| `robots-txt-per-minute`     | C        | 300 reads of `robots.txt` in a minute for one crawler                                |

## 4. The checks of a day

| Check                     | Severity | Over                                                                            |
| ------------------------- | -------- | ------------------------------------------------------------------------------- |
| `missing-page`            | B        | 10 requests of an address that does not exist, probes aside                     |
| `chat-conflicts`          | B        | 2 questions refused for a new version (CONV-13)                                 |
| `slowest-page-ms`         | B        | 10 s for the slowest page                                                       |
| `crawler-requests`        | B        | 5,000 requests of one crawler                                                   |
| `fake-googlebot`          | B        | 20 requests with the name of Googlebot from other addresses                     |
| `address-pages`           | B        | 200 pages for one address with the agent of a browser                           |
| `addresses-without-files` | B        | 1,000 addresses that read pages and none of their files                         |
| `bytes-served`            | B        | twice the median of the 7 days before                                           |
| `page-surge`              | B        | 10 times the median of the page over the 7 days before, with 100 reads at least |
| `crawler-same-error`      | C        | 100 times the same refused address for one crawler                              |
| `crawler-unknown`         | C        | 200 requests of a crawler that the list of the code does not know               |
| `addresses-of-a-network`  | C        | 40 addresses of one network                                                     |
| `old-browsers-share`      | C        | 20 % of the pages read by browsers 30 versions behind the median                |
| `probes`                  | C        | 200 probes for flaws                                                            |
| `cache-share-lost`        | C        | a third of the usual share of answers given by the CDN                          |
| `big-page-bytes`          | C        | 800 KB for a page, as a caller without compression receives it                  |
| `big-file-bytes`          | C        | 2 MB for a file                                                                 |
| `share-of-traffic`        | C        | 5 % of the bytes of the day for one file                                        |

A check that names a path gives its five highest values only. The comparisons wait for three days of totals.

The thresholds were set on the logs of December 22, 23, and 26, 2026: they find the 127 requests cut on the 22nd at
18:00, the bursts of PerplexityBot, and the addresses that passed for browsers on the three days.

## 5. Limits

- An address that reads pages without a single file is a crawler that hides, or, rarely, a reader whose browser kept
  the files: the totals say "probable readers".
- `watch` reads what Google Cloud writes: when the logs are late by more than 20 minutes, the end of the hour is
  missing from its totals, not from those of the day.
