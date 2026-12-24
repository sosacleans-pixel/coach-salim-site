// Supabase Edge Function: coach-site-contact
// Receives the coachsalimheyaime.com contact form (free intro call request) and the lead pop-up (form: "popup"), stores it in
// public.coach_site_contacts (insert-only RLS, anon key) and emails a notification via Resend
// from no-reply@coachsalimheyaime.com to the coach inbox.
// Same pattern as personal-site-contact (salimheyaime.com).
// Secrets used: RESEND_API_KEY, SUPABASE_URL, SUPABASE_ANON_KEY.
// Deploy with verify_jwt = false (public form endpoint).

const TO = "coachsalimheyaime@gmail.com"; // public business address already shown on the site
const FROM = "Coach Salim Heyaime website <no-reply@coachsalimheyaime.com>";
const ALLOWED = [
  "https://coachsalimheyaime.com",
  "https://www.coachsalimheyaime.com",
  "https://preview.coach-site-preview.pages.dev",
  "https://sosacleans-pixel.github.io",
  "http://localhost:8080",
  "http://127.0.0.1:8080",
];
const previewHost = (o: string) => /^https:\/\/[a-z0-9-]+\.coach-site-preview\.pages\.dev$/.test(o);
const allowed = (o: string | null) => !o || ALLOWED.includes(o) || previewHost(o);

const env = (k: string) => Deno.env.get(k) ?? "";
const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

function cors(origin: string | null) {
  const o = origin && allowed(origin) ? origin : ALLOWED[0];
  return {
    "Access-Control-Allow-Origin": o,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type",
    "Vary": "Origin",
  };
}

// Best-effort isolate memory limits. Shared across requests on the same isolate.
// 8 submissions per IP per 15 minutes, 4 per email per hour.
const ipHits = new Map<string, number[]>();
const emailHits = new Map<string, number[]>();
const IP_LIMIT = 8, IP_WINDOW_MS = 15 * 60 * 1000;
const EMAIL_LIMIT = 4, EMAIL_WINDOW_MS = 60 * 60 * 1000;

function clientIp(req: Request) {
  const forwarded = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
  return forwarded || (req.headers.get("cf-connecting-ip") ?? "").trim() || "unknown";
}

function tooMany(store: Map<string, number[]>, key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const recent = (store.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    store.set(key, recent);
    return true;
  }
  recent.push(now);
  store.set(key, recent);
  return false;
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  const h = { ...cors(origin), "Content-Type": "application/json" };
  const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: h });

  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
  if (req.method !== "POST") return reply(405, { ok: false, error: "Method not allowed" });
  if (!allowed(origin)) return reply(403, { ok: false, error: "Origin not allowed" });

  const ip = clientIp(req);
  if (tooMany(ipHits, ip, IP_LIMIT, IP_WINDOW_MS)) {
    return new Response(JSON.stringify({ ok: false, error: "Please wait a few minutes and try again." }), {
      status: 429,
      headers: { ...h, "Retry-After": "900" },
    });
  }

  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return reply(400, { ok: false, error: "Invalid request" }); }

  const s = (k: string, max: number) => String(b[k] ?? "").trim().slice(0, max);
  // Honeypot: real visitors never fill "company". Pretend success so bots learn nothing.
  if (s("company", 200) || s("_honey", 200)) return reply(200, { ok: true });
  // Submitted implausibly fast after page load -> treat as bot.
  const elapsed = Number(b["elapsed_ms"] ?? 0);
  if (Number.isFinite(elapsed) && elapsed > 0 && elapsed < 2500) return reply(200, { ok: true });

  const name = s("name", 120), email = s("email", 200), phone = s("phone", 40),
    service = s("service", 120), message = s("message", 5000);
  // form: "popup" for the "Can I help you find something?" pop-up, otherwise the main contact form.
  const isPopup = s("form", 20) === "popup";
  if (name.length < 2 || !message) return reply(400, { ok: false, error: "Please add your name and a message." });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return reply(400, { ok: false, error: "Please enter a valid email address." });
  if (tooMany(emailHits, email.toLowerCase(), EMAIL_LIMIT, EMAIL_WINDOW_MS)) {
    return new Response(JSON.stringify({ ok: false, error: "Please wait a few minutes and try again." }), {
      status: 429,
      headers: { ...h, "Retry-After": "3600" },
    });
  }
  const ua = (req.headers.get("user-agent") ?? "").slice(0, 400);
  let host = "";
  try { host = origin ? new URL(origin).hostname : ""; } catch { host = ""; }
  const source = ((isPopup ? "coachsalimheyaime.com popup" : "coachsalimheyaime.com") + (host && host !== "coachsalimheyaime.com" ? " (" + host + ")" : "")).slice(0, 100);

  const ins = await fetch(`${env("SUPABASE_URL")}/rest/v1/coach_site_contacts`, {
    method: "POST",
    headers: {
      apikey: env("SUPABASE_ANON_KEY"),
      Authorization: `Bearer ${env("SUPABASE_ANON_KEY")}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify({ name, email, phone: phone || null, service: service || null, message, source, user_agent: ua || null }),
  });
  if (!ins.ok) {
    console.error("insert failed", ins.status, await ins.text());
    return reply(500, { ok: false, error: "Something went wrong. Please try again later." });
  }

  const subject = `${isPopup ? "Website question" : "Intro call request"}: ${name}`.replace(/[\r\n]+/g, " ").slice(0, 150);
  const heading = isPopup ? "New question from the coachsalimheyaime.com pop-up" : "New intro call request from coachsalimheyaime.com";
  const html = `<h2 style="font-family:Georgia,serif">${heading}</h2>
<p><strong>Name:</strong> ${esc(name)}<br><strong>Email:</strong> ${esc(email)}${phone ? `<br><strong>Phone:</strong> ${esc(phone)}` : ""}${service ? `<br><strong>Service:</strong> ${esc(service)}` : ""}</p>
<p style="white-space:pre-wrap">${esc(message)}</p>`;
  const text = `${heading}\n\nName: ${name}\nEmail: ${email}${phone ? `\nPhone: ${phone}` : ""}${service ? `\nService: ${service}` : ""}\n\n${message}`;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env("RESEND_API_KEY")}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [TO], reply_to: email, subject, html, text }),
  });
  if (!r.ok) {
    // Message is already saved in the table; log and still tell the visitor it was received.
    console.error("resend failed", r.status, await r.text());
  }
  return reply(200, { ok: true });
});
