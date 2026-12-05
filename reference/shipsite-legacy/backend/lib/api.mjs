// Shared HTTP plumbing for the site's own API routes (the /api/* contract
// endpoints the plan's backend requires). Every helper here answers a
// Response or a plain result instead of throwing: the platform records an
// unhandled Worker exception as `500 handler_error`, and a refused body or
// a failed upstream must reach the caller as JSON with a stable error code.

const HEX = "0123456789abcdef";

// A JSON answer with a stable content type and no caching: an analytics,
// contact or plan answer must never be memoized by an intermediary.
export function jsonResponse(status, body, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...headers,
    },
  });
}

// Contract refusals share one shape: { error: { code, message } } with a
// stable machine-readable code (invalid_name, rate_limited, db_unavailable,
// ...) so callers and QA can branch on the code instead of prose.
export function errorResponse(status, code, message, headers = {}) {
  return jsonResponse(status, { error: { code, message } }, headers);
}

// A random id as the D1 schema wants it: the given prefix plus 16 lowercase
// hex characters (8 random bytes), e.g. evt_… or msg_….
export function prefixedId(prefix) {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let id = prefix;
  for (const byte of bytes) {
    id += HEX[(byte >> 4) & 15];
    id += HEX[byte & 15];
  }
  return id;
}

// Reads the request body into a plain object without ever throwing.
// JSON is the primary encoding. A native form posting urlencoded or
// multipart data is folded into the same object shape, so the route's
// contract does not depend on which encoding the page's form uses, and
// every field the form sends survives into the stored payload. A body that
// cannot be parsed refuses with a stable code instead of raising.
export async function readBodyObject(request, maxChars = 64 * 1024) {
  const contentType = (request.headers.get("content-type") ?? "").toLowerCase();
  if (contentType.includes("application/x-www-form-urlencoded") || contentType.includes("multipart/form-data")) {
    let form;
    try {
      form = await request.formData();
    } catch {
      return { ok: false, code: "body_unreadable", message: "the form body could not be parsed" };
    }
    const object = {};
    for (const [key, value] of form.entries()) {
      if (typeof value === "string" && !(key in object)) object[key] = value;
    }
    if (Object.keys(object).length === 0) {
      return { ok: false, code: "empty_body", message: "the request body carried no fields" };
    }
    return { ok: true, object };
  }
  let text = "";
  try {
    text = await request.text();
  } catch {
    return { ok: false, code: "body_unreadable", message: "the request body could not be read" };
  }
  if (text.length > maxChars) {
    return { ok: false, code: "body_too_large", message: `the request body is longer than ${maxChars} characters` };
  }
  if (text.trim() === "") {
    return { ok: false, code: "empty_body", message: "the request body is empty" };
  }
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, code: "invalid_json", message: "the request body is not valid JSON" };
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { ok: false, code: "invalid_json", message: "the request body must be a JSON object" };
  }
  return { ok: true, object: parsed };
}

// The rate-limit visitor key: a salted SHA-256 of the visitor identity,
// never the raw values. The product is privacy-first (the tools run
// in-browser), so the contact table must not become a store of personal
// network data; 16 hex characters are enough to count repeats.
//
// The identity is never the connecting address alone:
//   - On a preview (SHIPSITE_ENVIRONMENT=preview) a request that carries
//     x-shipsite-qa-visit is keyed on that label, salted. The QA harness
//     tags every synthetic visit, so a QA run gets its own rate-limit
//     bucket instead of spending a real visitor's or tripping over its own
//     earlier runs through one shared address.
//   - Everywhere else — and for preview traffic without the header — the
//     key is the connecting IP and user agent together, salted. Off a
//     preview the header is ignored entirely, so a production caller
//     cannot mint a fresh bucket by coining a new label.
export async function visitorKey(request, env) {
  const salt = String(env?.CONTACT_SALT ?? "shipsite-contact-ratelimit");
  const qaVisit =
    String(env?.SHIPSITE_ENVIRONMENT ?? "").toLowerCase() === "preview"
      ? (request.headers.get("x-shipsite-qa-visit") ?? "").trim()
      : "";
  const identity =
    qaVisit !== ""
      ? `qa-visit:${qaVisit}`
      : `${request.headers.get("cf-connecting-ip") ?? ""}\n${request.headers.get("user-agent") ?? ""}`;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${identity}\n${salt}`));
  const bytes = new Uint8Array(digest.slice(0, 8));
  let key = "";
  for (const byte of bytes) {
    key += HEX[(byte >> 4) & 15];
    key += HEX[byte & 15];
  }
  return key;
}
