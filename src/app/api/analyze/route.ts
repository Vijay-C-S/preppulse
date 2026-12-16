import { analyze } from "../../../lib/analyze";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Body must be valid JSON." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return Response.json({ error: "Body must be a JSON object." }, { status: 400 });
  }

  const input = body as Record<string, unknown>;
  const handles: { cfHandle?: string; lcHandle?: string } = {};
  for (const key of ["cfHandle", "lcHandle"] as const) {
    if (!Object.hasOwn(input, key)) continue;
    const value = input[key];
    if (typeof value !== "string") {
      return Response.json({ error: `${key} must be a string.` }, { status: 400 });
    }

    const handle = value.trim();
    if (!handle) continue;
    if (!/^[A-Za-z0-9_.-]{1,64}$/.test(handle)) {
      return Response.json({ error: `${key} must match [A-Za-z0-9_.-] and be at most 64 characters.` }, { status: 400 });
    }
    handles[key] = handle;
  }

  if (!handles.cfHandle && !handles.lcHandle) {
    return Response.json({ error: "Provide at least one Codeforces or LeetCode handle." }, { status: 400 });
  }

  try {
    const asOf = new Date().toISOString();
    const result = await analyze({ ...handles, asOf });
    return Response.json(result);
  } catch {
    return Response.json({ error: "Analysis failed. Please try again." }, { status: 502 });
  }
}
