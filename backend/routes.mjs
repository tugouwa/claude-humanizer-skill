// The site's own API surface, mounted from worker.mjs before the static asset
// layer. The launch shape (owner-accounts.md:26-27) is free-first: the tool on
// the home page is client-side and never calls this Worker, there is no
// sign-in UI anywhere, and the owner's payment platform is not connected for
// production yet. So every paid route answers honestly that checkout is
// unavailable, and no product, price, store or webhook is created until the
// owner turns selling on. /api/rewrite serves the metered cloud rewrite for
// signed-in paid users with the contract's error ladder (401 auth_required,
// 403 plan_required, 413 text_too_large, 429 quota_exhausted, 503
// api_key_missing, burst 5/min, input cap 20000 bytes).

import { recordTrialTask } from "./trial-task.mjs";
import { verifyWebhook } from "@waffo/pancake-ts";

const TEXT_MAX_BYTES = 20000; // rewrite contract: input cap
const REWRITE_BURST_PER_MIN = 5; // rewrite contract: burst
const CONTACT_PER_HOUR = 5; // contact form flood guard
const MONTHLY_UNITS = { free: 0, pro: 60, "pro-annual": 60, studio: 200, "studio-annual": 200 };

// Tiers and entitlements from the pricing contract, as /api/pay/plan reports
// them (the free tier's 0 monthly allowance included). Checkout is disabled at
// this launch; these are the numbers selling charges when the owner turns it
// on (Pro $9.90/mo, intro $1 first month; Studio $19.90/mo; yearly = monthly ×
// 10, save 17%).
const TIERS = [
  {
    id: "free",
    name: "Free",
    billing_period: "none",
    price_usd: 0,
    limits: { metered_units_per_month: 0 },
    entitlements: [
      "Detect AI writing patterns instantly, in your browser — no sign-up",
      "Line-by-line rewrite suggestions for every pattern found",
      "Run it as often as you like; your text never leaves your device",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    billing_period: "month",
    price_usd: 9.9,
    intro: { first_period_price_usd: 1, terms: "First month for new customers, then $9.90/mo" },
    limits: { metered_units_per_month: 60 },
    entitlements: [
      "Full-passage cloud rewrites: paste the draft, get the whole text back rewritten in one piece",
      "60 cloud rewrites a month from a stronger cloud model",
      "Voice matching against your own writing style sample",
    ],
  },
  {
    id: "pro-annual",
    name: "Pro yearly",
    billing_period: "year",
    price_usd: 99,
    monthly_equivalent_usd: 8.25,
    limits: { metered_units_per_month: 60 },
    entitlements: [
      "Same 60 cloud rewrites a month from a stronger cloud model",
      "Full-passage rewriting and voice matching, as on Pro monthly",
      "Billed $99 a year — save 17% against the monthly price",
    ],
  },
  {
    id: "studio",
    name: "Studio",
    billing_period: "month",
    price_usd: 19.9,
    limits: { metered_units_per_month: 200 },
    entitlements: [
      "200 cloud rewrites a month from a stronger cloud model",
      "Same full-passage rewriting and voice matching as Pro",
      "Built for daily long-form work: reports, books, client drafts",
    ],
  },
  {
    id: "studio-annual",
    name: "Studio yearly",
    billing_period: "year",
    price_usd: 199,
    monthly_equivalent_usd: 16.58,
    limits: { metered_units_per_month: 200 },
    entitlements: [
      "Same 200 cloud rewrites a month from a stronger cloud model",
      "Same full-passage rewriting and voice matching as Pro",
      "Billed $199 a year — save 17% against the monthly price",
    ],
  },
];

const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extra,
    },
  });

const sha256Hex = async (value) => {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (n) => n.toString(16).padStart(2, "0")).join("");
};

const isProbe = (request) =>
  request.headers.has("x-shipsite-probe") || request.headers.has("x-shipsite-qa-visit");

// --- session + tier (mirrors lib/shipsite-auth.mjs: token sha256, session row
// id as the shipsite_plans client_ref, active plan within current_period_end)

async function readSession(env, request) {
  if (!env.DB) return null;
  const match = (request.headers.get("Cookie") ?? "").match(/(?:^|;\s*)shipsite_session=([^;]+)/);
  if (!match) return null;
  try {
    const tokenHash = await sha256Hex(match[1]);
    const row = await env.DB.prepare(
      "SELECT id, user_sub, user_email, expires_at FROM shipsite_sessions WHERE token_hash=? LIMIT 1",
    ).bind(tokenHash).first();
    if (!row || Date.parse(row.expires_at) <= Date.now()) return null;
    return row;
  } catch {
    return null;
  }
}

async function accountTier(env, sessionRow) {
  if (!env.DB) return null;
  try {
    const plan = await env.DB.prepare(
      "SELECT tier, current_period_end FROM shipsite_plans WHERE client_ref=? AND status='active' ORDER BY current_period_end DESC LIMIT 1",
    ).bind(sessionRow.id).first();
    if (plan && plan.tier !== "free") {
      const until = Date.parse(plan.current_period_end);
      if (Number.isFinite(until) && until > Date.now()) return plan.tier;
    }
  } catch {
    // shipsite_plans does not exist yet: nobody has bought anything.
  }
  return null;
}

// --- burst limiting, per isolate (the contract's burst caps; the monthly
// quota itself lives in D1)

const rateBuckets = new Map();
let lastSweep = 0;
function allowBurst(key, limit, windowMs) {
  const now = Date.now();
  if (now - lastSweep > 300000) {
    lastSweep = now;
    if (rateBuckets.size > 20000) rateBuckets.clear();
    for (const [k, times] of rateBuckets) {
      if (times.every((t) => now - t >= windowMs)) rateBuckets.delete(k);
    }
  }
  const times = (rateBuckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (times.length >= limit) {
    rateBuckets.set(key, times);
    return false;
  }
  times.push(now);
  rateBuckets.set(key, times);
  return true;
}

// --- payment facts (keys by environment, never by which var happens to exist)

function paymentState(env) {
  const production = env.SHIPSITE_ENVIRONMENT === "production";
  const bound = production
    ? Boolean(env.PAYMENT_MERCHANT_ID && env.PAYMENT_PRIVATE_KEY)
    : Boolean(env.PAYMENT_TEST_MERCHANT_ID && env.PAYMENT_TEST_PRIVATE_KEY);
  return { production, bound };
}

export async function handlePayPlan(request, env) {
  const { production, bound } = paymentState(env);
  return json({
    project: env.SHIPSITE_PROJECT_ID ?? null,
    provider: env.PAYMENT_PROVIDER ?? "waffo",
    mode: bound ? (production ? "live" : "test") : "setup",
    selling: false, // free-first launch: no checkout control anywhere
    currency: "USD",
    tiers: TIERS,
  });
}

export async function handlePayStatus(request, env) {
  const { production, bound } = paymentState(env);
  return json({
    keysBound: bound,
    mode: bound ? (production ? "live" : "test") : "setup",
    ready: false, // selling is closed at this launch
    project: env.SHIPSITE_PROJECT_ID ?? null,
    products: [],
  });
}

export async function handlePayCheckout(request, env) {
  const url = new URL(request.url);
  const plan = url.searchParams.get("plan") ?? "";
  if (!TIERS.some((tier) => tier.id === plan && tier.id !== "free")) {
    // No plan named (or an unknown one): the page that explains the plans.
    return Response.redirect(new URL("/pricing/", url).toString(), 302);
  }
  return json({ error: "checkout_unavailable" }, 503); // free-first: nothing to buy today
}

export async function handlePayReturn(request, env) {
  // No provider checkout exists at this launch; a return lands on the plans.
  return Response.redirect(new URL("/pricing/", new URL(request.url)).toString(), 302);
}

export async function handlePayWebhook(request, env) {
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const raw = await request.text();
  const { production } = paymentState(env);
  let event = null;
  try {
    event = verifyWebhook(raw, request.headers.get("X-Waffo-Signature"), {
      environment: production ? "prod" : "test",
    });
  } catch {
    event = null;
  }
  if (!event) return json({ error: "invalid_signature" }, 400); // before any write
  // Selling is off at this launch: acknowledge verified notifications without
  // side effects (no orders exist to grant).
  return json({ received: true, handled: 0 });
}

export async function handlePayPortal(request, env) {
  const session = await readSession(env, request);
  if (!session) return json({ error: "auth_required" }, 401);
  // Billing management opens when the owner turns selling on.
  return json({ error: "portal_unavailable" }, 503);
}

// --- the metered cloud rewrite (contract route; dormant until a paid account
// exists, because sign-in is not wired at this free-first launch)

function nextResetIso() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)).toISOString();
}

async function consumeQuota(env, accountId, month, limit) {
  const nowIso = new Date().toISOString();
  const result = await env.DB.prepare(
    `INSERT INTO usage_counts (account_id, month, rewrite_count, updated_at)
     VALUES (?1, ?2, 1, ?3)
     ON CONFLICT(account_id, month) DO UPDATE
       SET rewrite_count = rewrite_count + 1, updated_at = ?3
       WHERE rewrite_count < ?4
     RETURNING rewrite_count`,
  ).bind(accountId, month, nowIso, limit).all();
  const row = result.results?.[0];
  return row ? row.rewrite_count : null;
}

async function refundQuota(env, accountId, month) {
  await env.DB.prepare(
    "UPDATE usage_counts SET rewrite_count = rewrite_count - 1, updated_at = ? WHERE account_id = ? AND month = ? AND rewrite_count > 0",
  ).bind(new Date().toISOString(), accountId, month).run();
}

async function callGemini(env, text, style) {
  const model = env.LLM_MODEL || "gemini-2.0-flash";
  const styleLine =
    style === "casual"
      ? "Write in a casual register."
      : style === "professional"
        ? "Write in a professional register."
        : "Match a neutral, natural register.";
  const prompt =
    "Rewrite the passage below so it reads like a competent human wrote it. " +
    "Remove the tell-tale signs of AI writing: uniform sentence rhythm and length, hedged filler, " +
    '"not only ... but also" scaffolding, "delve into", "landscape", "tapestry", rule-of-three ' +
    "explanations, and machine transitions. Keep every fact, the language, the approximate length " +
    "and the formatting (headings, lists, code) intact. Do not add commentary. " +
    `${styleLine}\n\nPassage:\n${text}`;
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": env.LLM_API_KEY },
      body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }] }),
    },
  );
  if (!response.ok) throw new Error(`gemini_${response.status}`);
  const data = await response.json();
  const out = (data?.candidates?.[0]?.content?.parts ?? [])
    .map((part) => part.text ?? "")
    .join("")
    .trim();
  if (!out) throw new Error("gemini_empty");
  return out;
}

function trialTaskFor(env, request, jobId, outcome) {
  const { production } = paymentState(env);
  return {
    projectId: env.SHIPSITE_PROJECT_ID,
    jobId,
    completedAt: new Date().toISOString(),
    outcome,
    access: "paid",
    allowance: null,
    hit: null,
    costMicros: null,
    coveredFrom: null,
    production,
    realVisitor: !isProbe(request),
    analyticsAllowed: env.SHIPSITE_ANALYTICS !== "off",
  };
}

export async function handleRewrite(request, env, ctx) {
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405, { Allow: "POST" });
  const session = await readSession(env, request);
  if (!session) return json({ error: "auth_required" }, 401);
  if (!allowBurst(`rw:${session.id}`, REWRITE_BURST_PER_MIN, 60000)) {
    return json({ error: "rate_limited" }, 429);
  }
  const tier = await accountTier(env, session);
  if (!tier) return json({ error: "plan_required" }, 403);
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "invalid_input" }, 400);
  }
  const text = typeof body?.text === "string" ? body.text : "";
  if (!text.trim()) return json({ error: "invalid_input" }, 400);
  if (new TextEncoder().encode(text).length > TEXT_MAX_BYTES) {
    return json({ error: "text_too_large" }, 413);
  }
  if (!env.LLM_API_KEY) return json({ error: "api_key_missing" }, 503);
  const limit = MONTHLY_UNITS[tier] ?? 0;
  if (limit <= 0) return json({ error: "plan_required" }, 403);
  const month = new Date().toISOString().slice(0, 7);
  const consumed = await consumeQuota(env, session.user_sub, month, limit);
  if (consumed === null) {
    return json({ error: "quota_exhausted", resets_at: nextResetIso() }, 429);
  }
  const jobId = crypto.randomUUID();
  try {
    const rewrite = await callGemini(env, text, typeof body?.style === "string" ? body.style : "");
    if (ctx) {
      ctx.waitUntil(
        recordTrialTask(env.DB, trialTaskFor(env, request, jobId, "ok")).catch(() => {}),
      );
    }
    return json({ rewrite, remaining: Math.max(0, limit - consumed) });
  } catch {
    await refundQuota(env, session.user_sub, month).catch(() => {});
    if (ctx) {
      ctx.waitUntil(
        recordTrialTask(env.DB, trialTaskFor(env, request, jobId, "error")).catch(() => {}),
      );
    }
    return json({ error: "rewrite_failed" }, 502);
  }
}

// --- contact form (POST /api/_site/contact) and first-party events

export async function handleContact(request, env) {
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405, { Allow: "POST" });
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "invalid_input" }, 400);
  }
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  if (!message || message.length > 10000) return json({ error: "invalid_message" }, 400);
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ error: "invalid_email" }, 400);
  }
  const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
  const visitorKey = await sha256Hex(`contact:${ip}`);
  if (!allowBurst(`ct:${visitorKey}`, CONTACT_PER_HOUR, 3600000)) {
    return json({ error: "rate_limited" }, 429);
  }
  if (!env.DB) return json({ error: "storage_unavailable" }, 503);
  const rawPath = typeof body?.path === "string" ? body.path : "";
  const path = rawPath.startsWith("/") ? rawPath.slice(0, 256) : "/contact/";
  const payload = {
    message,
    email,
    name: typeof body?.name === "string" ? body.name.slice(0, 200) : "",
    user_agent: (request.headers.get("User-Agent") ?? "").slice(0, 300),
    probe: isProbe(request) ? 1 : 0,
  };
  await env.DB.prepare(
    "INSERT INTO shipsite_contact_messages (id, path, payload, visitor_key, created_at) VALUES (?, ?, ?, ?, ?)",
  )
    .bind(crypto.randomUUID(), path, JSON.stringify(payload), visitorKey, new Date().toISOString())
    .run();
  return json({ ok: true, stored: true });
}

export async function handleEvents(request, env) {
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405, { Allow: "POST" });
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "invalid_input" }, 400);
  }
  const name = typeof body?.name === "string" ? body.name : "";
  if (name === "trial_task") return json({ error: "rejected" }, 400); // server-only
  if (!/^[a-z][a-z0-9_.]{0,63}$/i.test(name)) return json({ error: "invalid_input" }, 400);
  const props = body?.props && typeof body.props === "object" && !Array.isArray(body.props) ? { ...body.props } : {};
  if (isProbe(request)) props.probe = 1;
  let propsJson = JSON.stringify(props);
  if (propsJson.length > 8000) propsJson = JSON.stringify({ truncated: true });
  const sid = typeof body?.sid === "string" && /^[0-9a-f]{8,64}$/i.test(body.sid) ? body.sid : "";
  if (!env.DB) return json({ ok: true, stored: false });
  await env.DB.prepare(
    "INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?, ?, ?, ?, ?, ?)",
  )
    .bind(
      crypto.randomUUID(),
      name,
      typeof body?.path === "string" ? body.path.slice(0, 512) : "",
      propsJson,
      new Date().toISOString(),
      sid,
    )
    .run();
  return json({ ok: true, stored: true });
}

// Dispatch lives in worker.mjs: the platform's backend floor reads the Worker
// entry, so the Worker itself claims every /api route; the handlers above are
// exported to it.
export const apiNotFound = () => json({ error: "not_found" }, 404);
