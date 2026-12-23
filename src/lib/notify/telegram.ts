import type { AnalysisResult } from "../analyze";

const maxDigestLength = 4095;

function shorten(text: string, limit: number): string {
  if (limit <= 0) return "";
  if (text.length <= limit) return text;
  // Don't leave half of a surrogate pair immediately before the ellipsis.
  return text.slice(0, limit - 1).replace(/[\uD800-\uDBFF]$/, "") + "…";
}

export function formatDigest(result: AnalysisResult): string {
  const header = `PrepPulse daily plan · ${result.planDay}`;
  const sourceLines = (["cf", "lc"] as const).flatMap(key => {
    const { status, issues } = result.sources[key];
    if (status === "notConfigured") return [];
    const label = key === "cf" ? "Codeforces" : "LeetCode";
    const codes = [...new Set(issues.map(issue => issue.code))].join(", ");
    return [`${label}: ${status}${status !== "ok" && codes ? ` (${codes})` : ""}`];
  });
  const bodyBudget = maxDigestLength - [header, "", ...sourceLines].join("\n").length;

  let body: string;
  if (result.status === "ready" || result.status === "short") {
    const explanation = result.status === "short"
      ? shorten(result.explanation, result.items.length ? Math.floor(bodyBudget / 2) : bodyBudget)
      : "";
    const itemsBudget = bodyBudget - (explanation ? explanation.length + 1 : 0);
    const lineBudget = Math.floor((itemsBudget - result.items.length + 1) / Math.max(1, result.items.length));
    const items = result.items.map(({ problem, reason }, index) => {
      const prefix = `${index + 1}. `;
      const rating = ` (${problem.rating}) `;
      const separator = " — ";
      const textBudget = lineBudget - prefix.length - rating.length - separator.length - problem.url.length;
      const name = shorten(problem.name.replace(/\s+/g, " ").trim(), Math.floor(textBudget / 2));
      const detail = shorten(reason.replace(/\s+/g, " ").trim(), textBudget - name.length);
      return `${prefix}${name}${rating}${problem.url}${separator}${detail}`;
    }).join("\n");
    body = [explanation, shorten(items, itemsBudget)].filter(Boolean).join("\n");
  } else {
    body = shorten(result.explanation, bodyBudget);
  }
  return [header, body, ...sourceLines].filter(Boolean).join("\n");
}

type TelegramMessage = { token: string; chatId: string; text: string };

export async function sendTelegram(
  { token, chatId, text }: TelegramMessage,
  fetchImpl = fetch,
): Promise<"accepted" | "rejected" | "unconfirmed"> {
  try {
    const response = await fetchImpl(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text }),
      signal: AbortSignal.timeout(10_000),
      redirect: "manual",
    });
    if (response.status >= 400 && response.status < 500) return "rejected";

    const body: unknown = await response.json();
    if (typeof body === "object" && body !== null && "ok" in body) {
      if (body.ok === false) return "rejected";
      if (response.status === 200 && body.ok === true) return "accepted";
    }
    return "unconfirmed";
  } catch {
    return "unconfirmed";
  }
}
