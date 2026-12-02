import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import Home from "../src/app/page";

test("the starter page renders the PrepPulse heading and pitch", () => {
  const html = renderToStaticMarkup(createElement(Home));

  expect(html).toMatch(/<h1\b[^>]*>PrepPulse<\/h1>/);
  expect(html).toContain(
    "A coding-practice coach that turns your Codeforces and LeetCode progress into a daily plan for what to solve next.",
  );
});
