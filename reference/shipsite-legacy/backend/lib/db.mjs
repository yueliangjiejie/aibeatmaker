// D1 access for the site's own routes (binding DB). Every helper answers a
// plain result instead of throwing: an upstream D1 failure must reach the
// caller as a JSON refusal with a stable error code (db_unavailable,
// db_error, db_read_failed, db_write_failed), because the platform records
// a thrown exception as `500 handler_error` and the contract forbids that
// on these routes.

// The schema the routes need, kept in step with
// backend/migrations/0001_init.sql. `wrangler d1 migrations apply` is the
// normal path; this idempotent bootstrap (run once per isolate) keeps a
// fresh deployment answering while its migration is still in flight, so a
// missing migration degrades to a working route rather than a 500.
const SCHEMA_STATEMENTS = [
  "CREATE TABLE IF NOT EXISTS shipsite_events (id TEXT PRIMARY KEY, name TEXT NOT NULL, path TEXT NOT NULL, props TEXT NOT NULL, occurred_at TEXT NOT NULL)",
  "CREATE INDEX IF NOT EXISTS shipsite_events_name_occurred_at_idx ON shipsite_events (name, occurred_at)",
  "CREATE TABLE IF NOT EXISTS shipsite_contact_messages (id TEXT PRIMARY KEY, path TEXT NOT NULL, payload TEXT NOT NULL, visitor_hash TEXT, created_at TEXT NOT NULL)",
];

// The contact index and the rate-limit read both name visitor_hash. A
// database provisioned from a stale 0001 (drawn up before the column
// existed) does not have it, and on such a database the index, the
// rate-limit count and every contact insert die with "no such column" —
// the upstream failure behind the 502 db_write_failed/db_read_failed
// answers QA measured. The bootstrap heals that in place (one idempotent
// ALTER) and creates the index last, best-effort: a database the probe
// cannot read keeps answering through the honest JSON refusals below
// instead of failing a bootstrap that already created what it could.
const CONTACT_INDEX_STATEMENT =
  "CREATE INDEX IF NOT EXISTS shipsite_contact_messages_visitor_created_at_idx ON shipsite_contact_messages (visitor_hash, created_at)";
const VISITOR_HASH_PROBE =
  "SELECT COUNT(*) AS n FROM pragma_table_info('shipsite_contact_messages') WHERE name = 'visitor_hash'";
const VISITOR_HASH_REPAIR = "ALTER TABLE shipsite_contact_messages ADD COLUMN visitor_hash TEXT";

// The platform provisions the D1 binding; when a deployment reaches the
// worker without it, the honest answer is 503 db_unavailable, not a silent
// drop that pretends the event or message was kept.
export function database(env) {
  return env && env.DB ? env.DB : null;
}

export function httpStatusForDbCode(code) {
  return code === "db_unavailable" ? 503 : 502;
}

let schemaPromise = null;

export async function ensureSchema(env) {
  const db = database(env);
  if (!db) return { ok: false, code: "db_unavailable", message: "the D1 binding DB is not configured for this deployment" };
  if (!schemaPromise) {
    const run = (async () => {
      for (const statement of SCHEMA_STATEMENTS) {
        await db.exec(statement);
      }
      try {
        // Repair, never rebuild: the column is added only when the probe
        // positively reports it missing, so a current-schema database —
        // including a fresh one, whose CREATE TABLE above already carries
        // visitor_hash — is left untouched.
        const column = await db.prepare(VISITOR_HASH_PROBE).first();
        if (typeof column?.n === "number" && column.n === 0) {
          await db.exec(VISITOR_HASH_REPAIR);
        }
        await db.exec(CONTACT_INDEX_STATEMENT);
      } catch {
        // Healed best-effort; a statement that still fails reports its own
        // stable code through the reads and inserts below.
      }
    })();
    schemaPromise = run.catch((error) => {
      // Let the next request retry a bootstrap that failed mid-startup.
      schemaPromise = null;
      throw error;
    });
  }
  try {
    await schemaPromise;
  } catch (error) {
    return { ok: false, code: "db_error", message: `schema bootstrap failed: ${error?.message ?? "unknown error"}` };
  }
  return { ok: true };
}

export async function insertEvent(env, event) {
  const db = database(env);
  if (!db) return { ok: false, code: "db_unavailable", message: "the D1 binding DB is not configured for this deployment" };
  try {
    await db
      .prepare("INSERT INTO shipsite_events (id, name, path, props, occurred_at) VALUES (?1, ?2, ?3, ?4, ?5)")
      .bind(event.id, event.name, event.path, event.propsJson, event.occurredAt)
      .run();
    return { ok: true };
  } catch (error) {
    return { ok: false, code: "db_write_failed", message: `the event insert failed: ${error?.message ?? "unknown error"}` };
  }
}

export async function countRecentContactMessages(env, visitorHash, sinceIso) {
  const db = database(env);
  if (!db) return { ok: false, code: "db_unavailable", message: "the D1 binding DB is not configured for this deployment" };
  try {
    const row = await db
      .prepare("SELECT COUNT(*) AS n FROM shipsite_contact_messages WHERE visitor_hash = ?1 AND created_at >= ?2")
      .bind(visitorHash, sinceIso)
      .first();
    return { ok: true, count: typeof row?.n === "number" ? row.n : 0 };
  } catch (error) {
    return { ok: false, code: "db_read_failed", message: `the rate-limit count failed: ${error?.message ?? "unknown error"}` };
  }
}

export async function insertContactMessage(env, message) {
  const db = database(env);
  if (!db) return { ok: false, code: "db_unavailable", message: "the D1 binding DB is not configured for this deployment" };
  try {
    await db
      .prepare("INSERT INTO shipsite_contact_messages (id, path, payload, visitor_hash, created_at) VALUES (?1, ?2, ?3, ?4, ?5)")
      .bind(message.id, message.path, message.payloadJson, message.visitorHash, message.createdAt)
      .run();
    return { ok: true };
  } catch (error) {
    return { ok: false, code: "db_write_failed", message: `the contact insert failed: ${error?.message ?? "unknown error"}` };
  }
}
