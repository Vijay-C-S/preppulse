# PrepPulse data source feasibility

Codeforces provides the submission history and problem metadata needed for topic scoring and practice recommendations. LeetCode adds public solved counts by topic and a short window of recent accepted activity. The v1 plan and Telegram digest can run on Codeforces alone when LeetCode data is unavailable.

## Codeforces official API

Use anonymous GET requests under `https://codeforces.com/api/`. Successful calls return `{"status":"OK","result":...}`. See the [method reference](https://codeforces.com/apiHelp/methods) and [object reference](https://codeforces.com/apiHelp/objects).

| Method | Parameters and fields | PrepPulse use |
| --- | --- | --- |
| `user.info` | `handles=<handle>`; `result[].handle`, optional `result[].rating` | Validate the handle and size recommendations around the user's contest rating when available. |
| `user.status` | `handle=<handle>&from=1&count=1000`; `result[].id`, `creationTimeSeconds`, optional `verdict`, and `problem.{contestId,problemsetName,index,name,tags,rating}` | `OK` means accepted. Use `creationTimeSeconds` (Unix seconds) for recency. Use final unsuccessful verdicts as a struggle signal and leave pending or missing verdicts unclassified. |
| `problemset.problems` | Optional `tags` (semicolon-separated) or `problemsetName`; `result.problems[]` and `result.problemStatistics[]` | Select unsolved catalog problems by tags and optional problem rating. `problemStatistics[].solvedCount` is sitewide and is unnecessary for per-user counts. |

The user and problem ratings are distinct fields. Problem rating can be absent, and a problem can have multiple tags. Count each accepted problem once per tag using contest ID and index for regular problems, or named problemset and index for custom problems. `user.status` is newest-first by submission ID. Use its 1-based `from` offset to page when older history is needed. The probe fetches one page of up to 1,000 submissions, so its counts are windowed. Contest variants can carry separate problem IDs even when they share a title.

### Trimmed response shapes

```json
{"status":"OK","result":[{"handle":"tourist","rating":3900}]}
```

```json
{"status":"OK","result":[{"id":123456,"creationTimeSeconds":1795320440,"verdict":"OK","problem":{"contestId":4,"index":"A","name":"Watermelon","rating":800,"tags":["brute force","math"]}}]}
```

```json
{"status":"OK","result":{"problems":[{"contestId":4,"index":"A","name":"Watermelon","rating":800,"tags":["brute force","math"]}],"problemStatistics":[{"contestId":4,"index":"A","solvedCount":1000000}]}}
```

### Rate limits and failures

- The official limit is one request every two seconds. Excess calls return `{"status":"FAILED","comment":"Call limit exceeded"}`. Read the JSON envelope even when HTTP reports an error. [Codeforces API introduction](https://codeforces.com/apiHelp)
- An unknown handle returns a `FAILED` envelope with a handle-specific comment, for example `{"status":"FAILED","comment":"handles: User with handle PrepPulseNoSuchUser987421 not found"}` (HTTP 400 observed on `user.info`). Invalid parameters also return a failure comment. Surface these as input errors.
- For throttling, timeouts, upstream outages, or invalid JSON, retain the last successful snapshot with its age. Serialize requests at least two seconds apart, cache per-user snapshots and the shared catalog separately, and back off before retrying. When no catalog is available, show progress and leave catalog-based recommendations unavailable.

## LeetCode unofficial GraphQL

Send a JSON POST with `query` and `variables` to `https://leetcode.com/graphql`. These are first-party website queries exposed without login, with no published third-party schema or documented request quota. The [public profile](https://leetcode.com/u/lee215/) displays the Skills breakdown.

- `matchedUser(username: $username).tagProblemCounts` (often queried as `skillStats`) returns `advanced`, `intermediate`, and `fundamental` arrays. Use `tagSlug` as the tag key, `tagName` for display, and `problemsSolved` as the aggregate count. A problem may contribute to more than one tag. These aggregates carry no timestamps.
- `recentAcSubmissionList(username: $username, limit: $limit)` returns `title`, `titleSlug`, and `timestamp` (Unix seconds encoded as a string). The query exposes a recent window with no paging cursor or offset. The probe requests 20 entries and prints up to five distinct problems. The response has no topic tags or failed verdicts. If recent solves need topic attribution, look up and cache `question(titleSlug: ...).topicTags` separately. Neither profile query can establish a full per-topic attempt history.

Trimmed success response, with one row from each requested field:

```json
{"data":{"matchedUser":{"tagProblemCounts":{"advanced":[],"intermediate":[],"fundamental":[{"tagName":"Array","tagSlug":"array","problemsSolved":388}]}},"recentAcSubmissionList":[{"title":"Count Dominant Elements","titleSlug":"count-dominant-elements","timestamp":"1795320440"}]}}
```

An unknown username returned HTTP 200 with a field error and an empty recent list:

```json
{"errors":[{"message":"That user does not exist.","path":["matchedUser"]}],"data":{"matchedUser":null,"recentAcSubmissionList":[]}}
```

Private, hidden, or otherwise restricted fields may be absent, null, empty, or accompanied by an error. Exact private-profile behavior was unverified, and an empty list alone cannot distinguish no visible activity from restricted activity. Preserve usable partial data and mark unavailable fields as unknown. No session cookies or login are required for the public probe.

Run the integration server-side. Cache successful responses, use bounded timeouts, and back off on throttling or transient failures. Handle HTTP 429, access blocks or non-JSON responses, and GraphQL errors inside HTTP 200. The schema, visibility rules, or available window can change. If LeetCode fails, show the source as unavailable and continue with Codeforces. Use available LeetCode counts and recent solves as supplemental signals and leave unobserved attempts and recency unknown.

## Probe

```sh
npx tsx scripts/explore-apis.ts tourist lee215
```

Both handles are optional and default to the values above. Each fetch has a 10-second timeout. The probe prints elapsed time for each attempted request, the counts available from each source, and up to five distinct recent accepted problems per platform. It waits two seconds between Codeforces calls and runs LeetCode independently.

In a live run on 2026-12-02, both handles produced tag counts and five recent accepted problems. Observed timings were 479 ms for `user.info`, 440 ms for `user.status`, 474 ms for `problemset.problems`, and 505 ms for LeetCode GraphQL. These are single-run measurements and exclude the pauses between Codeforces requests.
