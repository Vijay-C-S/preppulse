import { expectTypeOf, test } from "vitest";
import { TOPICS, type SourceIssue, type SourceResult } from "../src/lib/types";

test("TOPICS has 14 entries", () => {
  expectTypeOf(TOPICS.length).toEqualTypeOf<14>();
});

type Payload = { count: number };

test.each<SourceResult<Payload>>([
  {
    status: "ok",
    data: { count: 0 },
    fetchedAt: "2026-12-04T00:00:00Z",
  },
  {
    status: "partial",
    data: {},
    fetchedAt: "2026-12-04T00:00:00Z",
    issues: [{ scope: "topicCounts", code: "hiddenOrMissing" }],
  },
  {
    status: "unavailable",
    data: null,
    issues: [{ scope: "profile", code: "unknownHandle" }],
  },
])("narrows SourceResult when status is $status", (result) => {
  switch (result.status) {
    case "ok":
      expectTypeOf(result).toEqualTypeOf<{
        status: "ok";
        data: Payload;
        fetchedAt: string;
      }>();
      break;
    case "partial":
      expectTypeOf(result).toEqualTypeOf<{
        status: "partial";
        data: Partial<Payload>;
        fetchedAt: string;
        issues: SourceIssue[];
      }>();
      break;
    case "unavailable":
      expectTypeOf(result).toEqualTypeOf<{
        status: "unavailable";
        data: null;
        issues: SourceIssue[];
      }>();
      break;
  }
});
