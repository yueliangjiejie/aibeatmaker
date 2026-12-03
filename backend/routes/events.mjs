// POST /api/_site/events — the site's analytics intake (owner-accounts.md
// 94-97, measured by run_qa_checks). Body { name, path, props }: name
// matches ^[a-z][a-z0-9_]{1,39}$, path is the page path the event happened
// on, props a JSON object. An accepted event is one D1 row in
// shipsite_events (id evt_+16 hex, occurred_at ISO). Accept answers 2xx, a
// refused body answers 4xx JSON with a stable error code, and this route
// never answers 404.

import { errorResponse, jsonResponse, prefixedId, readBodyObject } from "../lib/api.mjs";
import { ensureSchema, httpStatusForDbCode, insertEvent } from "../lib/db.mjs";
import { validateEventName, validatePagePath, validatePropsObject } from "../lib/validate.mjs";

export async function handleEventsRequest(request, env) {
  if (request.method !== "POST") {
    return errorResponse(405, "method_not_allowed", "POST /api/_site/events accepts POST only", { Allow: "POST" });
  }
  const body = await readBodyObject(request);
  if (!body.ok) return errorResponse(400, body.code, body.message);
  const name = validateEventName(body.object.name);
  if (!name.ok) return errorResponse(400, name.code, name.message);
  const path = validatePagePath(body.object.path);
  if (!path.ok) return errorResponse(400, path.code, path.message);
  const props = validatePropsObject(body.object.props);
  if (!props.ok) return errorResponse(400, props.code, props.message);
  const schema = await ensureSchema(env);
  if (!schema.ok) return errorResponse(httpStatusForDbCode(schema.code), schema.code, schema.message);
  const event = {
    id: prefixedId("evt_"),
    name: name.value,
    path: path.value,
    propsJson: props.serialized,
    occurredAt: new Date().toISOString(),
  };
  const insert = await insertEvent(env, event);
  if (!insert.ok) return errorResponse(httpStatusForDbCode(insert.code), insert.code, insert.message);
  return jsonResponse(200, { ok: true, id: event.id });
}
