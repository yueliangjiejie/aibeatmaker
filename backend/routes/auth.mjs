// GET /api/auth/config and GET /api/auth/google/start (backend contract,
// owner-accounts.md). The site launches free-first: until the owner adds the
// site's own Google client, /api/auth/config answers sign_in_ready false and
// the start route answers the not-ready result the QA probe reads — a 409
// JSON to a script, a 302 to a page of the site to a browser — so no visitor
// ever meets raw JSON at the address.
import { errorResponse, jsonResponse } from "../lib/api.mjs";

function googlePair(env) {
  const id = String(env?.GOOGLE_CLIENT_ID ?? "").trim();
  const secret = String(env?.GOOGLE_CLIENT_SECRET ?? "").trim();
  return id !== "" && secret !== "" ? { id, secret } : null;
}

export function signInReady(env) {
  return googlePair(env) !== null;
}

export async function handleAuthConfigRequest(request, env) {
  if (request.method !== "GET") {
    return errorResponse(405, "method_not_allowed", "this route answers GET", { Allow: "GET" });
  }
  return jsonResponse(200, { sign_in_ready: signInReady(env) }, { "Cache-Control": "no-store" });
}

export async function handleGoogleStartRequest(request, env) {
  if (request.method !== "GET") {
    return errorResponse(405, "method_not_allowed", "this route answers GET", { Allow: "GET" });
  }

  const pair = googlePair(env);
  if (!pair) {
    const acceptsHtml = String(request.headers.get("accept") ?? "").includes("text/html");
    if (acceptsHtml) {
      const headers = {
        Location: new URL("/", new URL(request.url).origin).toString(),
        "Cache-Control": "no-store",
      };
      if (env.SHIPSITE_ENVIRONMENT !== "production") headers["X-Robots-Tag"] = "noindex, nofollow";
      return new Response(null, { status: 302, headers });
    }
    // A script's call gets exactly {"error":"google_auth_not_configured"}
    // (owner-accounts.md: the not-ready answer agrees with /api/auth/config's
    // sign_in_ready:false). The site is free to use without an account.
    return new Response(JSON.stringify({ error: "google_auth_not_configured" }), {
      status: 409,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        ...(env.SHIPSITE_ENVIRONMENT !== "production" ? { "X-Robots-Tag": "noindex, nofollow" } : {}),
      },
    });
  }

  const origin = new URL(request.url).origin;
  const state = crypto.randomUUID();
  const target = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  target.searchParams.set("client_id", pair.id);
  target.searchParams.set("redirect_uri", `${origin}/api/auth/google/callback`);
  target.searchParams.set("response_type", "code");
  target.searchParams.set("scope", "openid email profile");
  target.searchParams.set("state", state);
  target.searchParams.set("prompt", "select_account");
  return new Response(null, {
    status: 302,
    headers: {
      Location: target.toString(),
      "Cache-Control": "no-store",
      "Set-Cookie": `shipsite_oauth_state=${state}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
    },
  });
}
