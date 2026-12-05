// POST /api/_site/contact — the intake behind the /contact/ page's form
// (owner-accounts.md 155-158, PRD page matrix). The handler keeps the
// contract the form already posts to: it reads the submitted fields
// whether the form encoded them as JSON or as form data, validates email
// and message, rate-limits per visitor, and stores one D1 row in
// shipsite_contact_messages (id msg_+16 hex, path, the payload with
// name/email/message and any other field the form sent, created_at ISO).
// Accept answers 2xx, a refusal is 4xx JSON with a stable error code, and
// this route never answers 404.

import { errorResponse, jsonResponse, prefixedId, readBodyObject, visitorKey } from "../lib/api.mjs";
import { countRecentContactMessages, ensureSchema, httpStatusForDbCode, insertContactMessage } from "../lib/db.mjs";
import { validateEmail, validateMessage, validateOptionalName, validatePagePath } from "../lib/validate.mjs";

const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;
const RATE_LIMIT_MAX_MESSAGES = 5;

export async function handleContactRequest(request, env) {
  if (request.method !== "POST") {
    return errorResponse(405, "method_not_allowed", "POST /api/_site/contact accepts POST only", { Allow: "POST" });
  }
  const body = await readBodyObject(request);
  if (!body.ok) return errorResponse(400, body.code, body.message);
  const email = validateEmail(body.object.email);
  if (!email.ok) return errorResponse(400, email.code, email.message);
  const message = validateMessage(body.object.message);
  if (!message.ok) return errorResponse(400, message.code, message.message);
  const name = validateOptionalName(body.object.name);
  if (!name.ok) return errorResponse(400, name.code, name.message);
  // path is the page the form was submitted from: the form's own field
  // wins; /contact/ is the route the form lives behind.
  let path = "/contact/";
  if (body.object.path !== undefined) {
    const submitted = validatePagePath(body.object.path);
    if (!submitted.ok) return errorResponse(400, submitted.code, submitted.message);
    path = submitted.value;
  }
  const schema = await ensureSchema(env);
  if (!schema.ok) return errorResponse(httpStatusForDbCode(schema.code), schema.code, schema.message);
  const visitor = await visitorKey(request, env);
  const now = Date.now();
  const recent = await countRecentContactMessages(env, visitor, new Date(now - RATE_LIMIT_WINDOW_MS).toISOString());
  // A failed limiter read fails open: an infra hiccup must not cost a real
  // visitor their message. The insert below still reports its own failure.
  if (recent.ok && recent.count >= RATE_LIMIT_MAX_MESSAGES) {
    return errorResponse(429, "rate_limited", "too many messages from this visitor; try again later", {
      "Retry-After": String(Math.ceil(RATE_LIMIT_WINDOW_MS / 1000)),
    });
  }
  const record = {
    id: prefixedId("msg_"),
    path,
    payloadJson: JSON.stringify(body.object),
    visitorHash: visitor,
    createdAt: new Date(now).toISOString(),
  };
  const insert = await insertContactMessage(env, record);
  if (!insert.ok) return errorResponse(httpStatusForDbCode(insert.code), insert.code, insert.message);
  return jsonResponse(200, { ok: true, id: record.id });
}
