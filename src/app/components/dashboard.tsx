"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { AnalysisResult } from "../../lib/analyze";
import type { Topic } from "../../lib/types";
import {
  analysisSummary, formatScore, issueText, parseStoredHandles, serializeStoredHandles, snapshotAgeText,
  sortTopicProgress, sourceStatusText, type Handles,
} from "./view";

const storageKey = "preppulse.handles";
const requestError = "Could not load your analysis. Please try again.";
const inputClass = "mt-1 w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2 text-base text-white focus-visible:outline-2 focus-visible:outline-teal-400";

function saveHandles(handles: Handles) {
  try {
    localStorage.setItem(storageKey, serializeStoredHandles(handles));
  } catch {
    // The form still works when browser storage is unavailable.
  }
}

function topicName(topic: Topic): string {
  return topic === "dp" ? "DP" : topic[0].toUpperCase() + topic.slice(1).replaceAll("-", " ");
}

function Analysis({ result }: { result: AnalysisResult }) {
  const scoresByTopic = new Map(result.scores.map(score => [score.topic, score]));
  const platforms = [["Codeforces", result.sources.cf], ["LeetCode", result.sources.lc]] as const;

  return (
    <div className="mt-8 space-y-8">
      <section aria-labelledby="sources-heading" className="rounded-xl border border-slate-800 bg-slate-900 p-4 sm:p-6">
        <h2 id="sources-heading" className="text-lg font-semibold">Sources</h2>
        <ul className="mt-2 space-y-2 text-sm text-slate-300">
          {platforms.map(([name, source]) => (
            <li key={name}>
              <strong className="text-slate-100">{name}</strong>
              {" · "}{sourceStatusText(source.status)}{" · "}{snapshotAgeText(source.fetchedAt, result.asOf)}
              {source.issues.length > 0 && <>{" · "}{source.issues.map(issueText).join(" · ")}</>}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="plan-heading">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4">
          <h2 id="plan-heading" className="text-2xl font-semibold">Daily practice plan</h2>
          <time dateTime={result.planDay} className="text-sm text-slate-300">{result.planDay} UTC</time>
        </div>
        {result.status !== "ready" && (
          <p className="mb-3 rounded-lg border-l-2 border-teal-400 bg-teal-950/60 px-4 py-3 text-teal-100">
            {result.explanation}
          </p>
        )}
        {result.items.length > 0 && (
          <ul className="space-y-3">
            {result.items.map(({ problem, primaryTopic, reason }) => (
              <li key={problem.key} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                <a href={problem.url} target="_blank" rel="noopener noreferrer"
                  className="wrap-anywhere font-semibold text-teal-300 underline underline-offset-4 hover:text-teal-100">
                  {problem.name}
                </a>
                <p className="mt-1 text-sm text-slate-300">
                  Rating {problem.rating} · Primary topic {topicName(primaryTopic)}
                </p>
                <p className="mt-1 text-sm text-slate-300">Topics · {problem.topics.map(topicName).join(", ")}</p>
                <p className="mt-2 text-slate-200">{reason}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="progress-heading">
        <h2 id="progress-heading" className="text-2xl font-semibold">Topic progress</h2>
        <p className="mb-3 mt-1 text-sm text-slate-300">A higher weakness score means the topic needs more practice.</p>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sortTopicProgress(result.stats, scoresByTopic).map(stat => {
            const score = scoresByTopic.get(stat.topic);
            return (
              <li key={stat.topic} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                <h3 className="mb-2 font-semibold">{topicName(stat.topic)}</h3>
                <dl className="space-y-1 text-sm text-slate-300">
                  <div className="flex justify-between gap-3"><dt>CF solved</dt><dd>{stat.cfSolved ?? "—"}</dd></div>
                  <div className="flex justify-between gap-3"><dt>LC solved</dt><dd>{stat.lcSolved ?? "—"}</dd></div>
                  <div className="flex flex-wrap justify-between gap-x-3">
                    <dt>Weakness</dt>
                    <dd>{formatScore(score?.score ?? null)}{score?.confidence === "low" && " (low confidence)"}</dd>
                  </div>
                  {stat.nextReviewDay && (
                    <div className="flex justify-between gap-3">
                      <dt>Next review</dt>
                      <dd><time dateTime={stat.nextReviewDay}>
                        {stat.nextReviewDay <= result.planDay ? "Due now" : stat.nextReviewDay}
                      </time></dd>
                    </div>
                  )}
                </dl>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

export function Dashboard() {
  const cfInput = useRef<HTMLInputElement>(null);
  const lcInput = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);

  useEffect(() => {
    try {
      const handles = parseStoredHandles(localStorage.getItem(storageKey));
      if (handles && cfInput.current && lcInput.current) {
        cfInput.current.value = handles.cfHandle;
        lcInput.current.value = handles.lcHandle;
      }
    } catch {
      // Browser storage may be blocked.
    }
  }, []);

  function currentHandles(): Handles {
    return { cfHandle: cfInput.current?.value ?? "", lcHandle: lcInput.current?.value ?? "" };
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    const handles = currentHandles();
    saveHandles(handles);
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(handles),
      });
      if (response.ok) {
        setResult(await response.json() as AnalysisResult);
      } else if (response.status === 400 || response.status === 502) {
        const body = await response.json() as { error?: unknown } | null;
        setError(typeof body?.error === "string" ? body.error : requestError);
      } else {
        setError(requestError);
      }
    } catch {
      setError(requestError);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <form onSubmit={submit} onChange={() => saveHandles(currentHandles())}
        className="rounded-xl border border-slate-800 bg-slate-900 p-4 sm:p-6">
        <p id="handles-help" className="mb-4 text-sm text-slate-300">Enter at least one public profile handle.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">
            Codeforces handle
            <input className={inputClass} ref={cfInput} name="cfHandle" type="text"
              aria-describedby="handles-help" autoCapitalize="none" spellCheck={false} />
          </label>
          <label className="text-sm font-medium">
            LeetCode handle
            <input className={inputClass} ref={lcInput} name="lcHandle" type="text"
              aria-describedby="handles-help" autoCapitalize="none" spellCheck={false} />
          </label>
        </div>
        <button type="submit" disabled={loading}
          className="mt-4 w-full rounded-lg bg-teal-300 px-5 py-2.5 font-semibold text-slate-950 hover:bg-teal-200 disabled:cursor-wait disabled:opacity-60 sm:w-auto">
          Analyze progress
        </button>
        <div aria-live="polite" aria-atomic="true">
          {loading && <p className="mt-3 text-sm text-slate-300">Analyzing progress…</p>}
          {error && <p className="mt-3 wrap-anywhere text-sm text-rose-300">{error}</p>}
          {result && <p className="sr-only">{analysisSummary(result)}</p>}
        </div>
      </form>
      {result && <Analysis result={result} />}
    </>
  );
}
