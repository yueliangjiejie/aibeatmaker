// Field validation for the site's own API routes. Every validator answers a
// plain result: { ok: true, value } or { ok: false, code, message }, where
// code is the stable error code the route refuses with. Validation never
// throws — a refused body must reach the caller as 400/422 JSON.

// owner-accounts.md: an analytics event name matches ^[a-z][a-z0-9_]{1,39}$
// (2-40 characters, a lowercase lead, digits and underscores after).
export const EVENT_NAME_PATTERN = /^[a-z][a-z0-9_]{1,39}$/;

export function validateEventName(name) {
  if (typeof name !== "string") return { ok: false, code: "invalid_name", message: "name must be a string" };
  if (!EVENT_NAME_PATTERN.test(name)) return { ok: false, code: "invalid_name", message: "name must match ^[a-z][a-z0-9_]{1,39}$" };
  return { ok: true, value: name };
}

// A page path: root-relative, free of control characters, bounded length.
export function validatePagePath(path) {
  if (typeof path !== "string") return { ok: false, code: "invalid_path", message: "path must be a string" };
  if (!path.startsWith("/")) return { ok: false, code: "invalid_path", message: 'path must start with "/"' };
  if (path.length > 2048) return { ok: false, code: "invalid_path", message: "path is longer than 2048 characters" };
  if (/[\u0000-\u001f\u007f]/.test(path)) return { ok: false, code: "invalid_path", message: "path contains control characters" };
  return { ok: true, value: path };
}

// props must be a JSON object (not an array or a scalar) and must stay
// small enough to store as one D1 cell.
const PROPS_MAX_CHARS = 8192;

export function validatePropsObject(props) {
  if (props === null || typeof props !== "object" || Array.isArray(props)) {
    return { ok: false, code: "invalid_props", message: "props must be a JSON object" };
  }
  let serialized;
  try {
    serialized = JSON.stringify(props);
  } catch {
    return { ok: false, code: "invalid_props", message: "props cannot be serialized to JSON" };
  }
  if (serialized.length > PROPS_MAX_CHARS) {
    return { ok: false, code: "props_too_large", message: `props is longer than ${PROPS_MAX_CHARS} characters as JSON` };
  }
  return { ok: true, value: props, serialized };
}

// A primitive but honest email check: one @, no whitespace, a
// dot-separated host. The contact form is the only sender, so this exists
// to refuse obvious garbage, not to police deliverability.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email) {
  if (typeof email !== "string" || email.trim() === "") return { ok: false, code: "invalid_email", message: "email is required" };
  const value = email.trim();
  if (value.length > 320) return { ok: false, code: "invalid_email", message: "email is longer than 320 characters" };
  if (!EMAIL_PATTERN.test(value)) return { ok: false, code: "invalid_email", message: "email is not a valid address" };
  return { ok: true, value };
}

export function validateMessage(message) {
  if (typeof message !== "string") return { ok: false, code: "invalid_message", message: "message is required" };
  const value = message.trim();
  if (value === "") return { ok: false, code: "invalid_message", message: "message must not be empty" };
  if (value.length > 10000) return { ok: false, code: "invalid_message", message: "message is longer than 10000 characters" };
  return { ok: true, value };
}

// The display name is optional on the contact form; when it is sent it must
// still be a bounded string.
export function validateOptionalName(name) {
  if (name === undefined || name === null) return { ok: true, value: "" };
  if (typeof name !== "string") return { ok: false, code: "invalid_name", message: "name must be a string" };
  const value = name.trim();
  if (value.length > 200) return { ok: false, code: "invalid_name", message: "name is longer than 200 characters" };
  return { ok: true, value };
}
