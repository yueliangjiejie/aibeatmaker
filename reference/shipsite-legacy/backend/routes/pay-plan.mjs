// GET /api/pay/plan — the read-only entitlements answer (done-criteria
// D04's platform check probes it). Free-first: the site's core is
// unmetered and runs in the visitor's browser, so this route answers every
// caller directly, with no session and no upstream call. A deployment that
// needs a different entitlements document freezes it in the PAY_PLAN_JSON
// var; the var is served verbatim, so the monetization contract can change
// without another code round. A var that does not parse is reported as
// JSON with a stable code, never thrown — a configuration mistake must not
// read as an outage of the route.

import { errorResponse, jsonResponse } from "../lib/api.mjs";

// The built-in free-first answer, in step with prd.md (the tools are
// execution:client, privacy:in-browser; the free core is unmetered).
const DEFAULT_PLAN = Object.freeze({
  plan: "free",
  session: null,
  entitlements: Object.freeze({
    core: true,
    unmetered: true,
    execution: "client",
    privacy: "in-browser",
  }),
});

export function planDocument(env) {
  const raw = env?.PAY_PLAN_JSON;
  if (raw === undefined || String(raw).trim() === "") return { ok: true, document: DEFAULT_PLAN };
  let parsed;
  try {
    parsed = JSON.parse(String(raw));
  } catch {
    return { ok: false, code: "plan_config_invalid", message: "the PAY_PLAN_JSON var is not valid JSON" };
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { ok: false, code: "plan_config_invalid", message: "the PAY_PLAN_JSON var must be a JSON object" };
  }
  return { ok: true, document: parsed };
}

export async function handlePayPlanRequest(request, env) {
  if (request.method !== "GET") {
    return errorResponse(405, "method_not_allowed", "GET /api/pay/plan accepts GET only", { Allow: "GET" });
  }
  const plan = planDocument(env);
  if (!plan.ok) return errorResponse(500, plan.code, plan.message);
  return jsonResponse(200, plan.document);
}
