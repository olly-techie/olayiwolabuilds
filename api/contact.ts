/**
 * POST /api/contact
 *
 * Runs as a Vercel Node function and sends mail through Senviok's REST API
 * (https://www.senviok.live/docs → Send Email). No SMTP and no third-party
 * form/email platform in the path.
 *
 * Required environment variables:
 *
 *   SENVIOK_API_KEY    svk_live_... (Settings → API Keys)
 *   CONTACT_TO         where messages land (defaults to ollyphel@gmail.com)
 *   CONTACT_FROM       sender address on a verified Senviok domain
 *                      (defaults to portfolio@mail.aqinode.com.ng)
 *   CONTACT_FROM_NAME  display name for the sender (optional)
 *
 * `CONTACT_FROM` also accepts the `Name <address>` form.
 */

const SENVIOK_URL = "https://api.senviok.live/v1/emails";
const DEFAULT_TO = "ollyphel@gmail.com";
const DEFAULT_FROM = "portfolio@mail.aqinode.com.ng";
const DEFAULT_FROM_NAME = "Olayiwola Abdullah";

type ApiRequest = {
  method?: string;
  body?: unknown;
  headers: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
};

type ApiResponse = {
  setHeader(name: string, value: string): void;
  status(code: number): ApiResponse;
  json(payload: unknown): void;
  end(): void;
};

type Payload = {
  name: string;
  email: string;
  message: string;
  company?: string;
};

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const MAX_BODY_BYTES = 16 * 1024;
const hits = new Map<string, number[]>();

const header = (req: ApiRequest, name: string) => {
  const value = req.headers[name];
  return Array.isArray(value) ? value[0] : value;
};

function clientIp(req: ApiRequest) {
  // Vercel sets x-real-ip itself; x-forwarded-for is the fallback for other
  // hosts. Never trust a client-supplied value in production.
  const real = header(req, "x-real-ip")?.trim();
  if (real) return real;
  const forwarded = header(req, "x-forwarded-for");
  return (
    forwarded?.split(",")[0]?.trim() || req.socket?.remoteAddress || "unknown"
  );
}

/** Rejects cross-site browser posts; native/curl clients send no Origin. */
function sameOrigin(req: ApiRequest) {
  const origin = header(req, "origin");
  if (!origin) return true;
  const host = header(req, "host") ?? header(req, "x-forwarded-host");
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function pruneHits(now: number) {
  if (hits.size < 1000) return;
  for (const [ip, times] of hits) {
    const recent = times.filter((at) => now - at < WINDOW_MS);
    if (recent.length === 0) hits.delete(ip);
    else hits.set(ip, recent);
  }
}

function rateLimited(ip: string) {
  const now = Date.now();
  pruneHits(now);
  const recent = (hits.get(ip) ?? []).filter((at) => now - at < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

function parseBody(body: unknown): Payload | null {
  if (body && typeof body === "object") return body as Payload;
  if (typeof body !== "string") return null;
  try {
    return JSON.parse(body) as Payload;
  } catch {
    return null;
  }
}

const clean = (value: unknown) => (typeof value === "string" ? value.trim() : "");
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/**
 * Removes control characters, bidi overrides and angle brackets before the
 * name reaches mail headers. A newline would allow header injection, while
 * bidi controls can visually disguise a name in the inbox.
 */
const BIDI_AND_CONTROL = new Set([
  0x061c, 0x200e, 0x200f, 0x202a, 0x202b, 0x202c, 0x202d, 0x202e, 0x2066,
  0x2067, 0x2068, 0x2069,
]);

const cleanName = (value: string) =>
  Array.from(value)
    .map((char) => {
      const code = char.codePointAt(0) ?? 0;
      if (code < 0x20 || code === 0x7f || BIDI_AND_CONTROL.has(code)) {
        return " ";
      }
      return char === "<" || char === ">" ? "" : char;
    })
    .join("")
    .replace(/\s+/g, " ")
    .trim();

/** Splits `Name <address>` into its parts; a bare address gets no name. */
function parseFrom(value: string) {
  const match = value.match(/^\s*(.*?)\s*<([^>]+)>\s*$/);
  if (match) {
    return { name: match[1] || undefined, email: match[2].trim() };
  }
  return { name: undefined, email: value.trim() };
}

type ContactConfig = {
  apiKey: string;
  to: string;
  from: string;
  fromName: string;
};

function readConfig(): ContactConfig | null {
  const apiKey = process.env.SENVIOK_API_KEY?.trim();
  if (!apiKey) return null;

  const parsed = parseFrom(process.env.CONTACT_FROM || DEFAULT_FROM);
  const to = (process.env.CONTACT_TO || DEFAULT_TO).trim();
  const fromName = (
    process.env.CONTACT_FROM_NAME ||
    parsed.name ||
    DEFAULT_FROM_NAME
  ).trim();

  // A malformed From/To would be silently rejected by the provider; treat it as
  // unconfigured instead so the UI falls back to the email links.
  if (!EMAIL.test(parsed.email) || !EMAIL.test(to)) return null;
  if (parsed.email.length > 160 || to.length > 160) return null;

  return { apiKey, to, from: parsed.email, fromName };
}

async function sendWithSenviok(
  config: ContactConfig,
  input: { name: string; email: string; message: string }
) {
  const response = await fetch(SENVIOK_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: config.from,
      fromName: config.fromName,
      to: config.to,
      subject: `Portfolio enquiry from ${input.name}`,
      replyTo: `${input.name} <${input.email}>`,
      text: [
        `Name: ${input.name}`,
        `Email: ${input.email}`,
        "",
        input.message,
        "",
        "— sent from the portfolio contact form",
      ].join("\n"),
      html: `
        <div style="font-family:system-ui,sans-serif;line-height:1.6;color:#111">
          <p style="margin:0 0 4px"><strong>${escapeHtml(input.name)}</strong></p>
          <p style="margin:0 0 18px">
            <a href="mailto:${escapeHtml(input.email)}">${escapeHtml(
        input.email
      )}</a>
          </p>
          <p style="white-space:pre-wrap;margin:0">${escapeHtml(
            input.message
          )}</p>
          <hr style="border:0;border-top:1px solid #ddd;margin:22px 0" />
          <p style="margin:0;font-size:12px;color:#777">
            Sent from the portfolio contact form
          </p>
        </div>
      `,
      // Transactional reply to a form submission: no unsubscribe footer.
      addUnsubscribeFooter: false,
    }),
    signal: AbortSignal.timeout(15_000),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `Senviok answered ${response.status}: ${detail.slice(0, 300)}`
    );
  }

  return (await response.json().catch(() => ({}))) as { id?: string };
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.status(405).json({ error: "Method not allowed." });
    return;
  }

  if (!sameOrigin(req)) {
    res.status(403).json({ error: "Cross-origin requests are not allowed." });
    return;
  }

  const contentType = header(req, "content-type");
  if (contentType && !contentType.toLowerCase().startsWith("application/json")) {
    res.status(415).json({ error: "Send the form as JSON." });
    return;
  }

  const declaredLength = Number(header(req, "content-length") ?? 0);
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    res.status(413).json({ error: "That message is too large." });
    return;
  }

  const body = parseBody(req.body);
  if (!body) {
    res.status(400).json({ error: "Invalid request body." });
    return;
  }

  // Honeypot: a bot fills every input. Answer 200 so it does not retry.
  if (clean(body.company).length > 0) {
    res.status(200).json({ ok: true });
    return;
  }

  const name = cleanName(clean(body.name));
  const email = clean(body.email);
  const message = clean(body.message);

  if (name.length < 2 || name.length > 80) {
    res.status(400).json({ error: "Add a name between 2 and 80 characters." });
    return;
  }
  if (!EMAIL.test(email) || email.length > 160) {
    res.status(400).json({ error: "Add a valid email address." });
    return;
  }
  if (message.length < 20 || message.length > 2000) {
    res.status(400).json({ error: "The message should be 20–2000 characters." });
    return;
  }

  if (rateLimited(clientIp(req))) {
    res.setHeader("Retry-After", "600");
    res.status(429).json({ error: "Too many messages. Try again in ten minutes." });
    return;
  }

  const config = readConfig();
  if (!config) {
    res.status(503).json({
      error: "The contact form is not configured yet. Please use email instead.",
    });
    return;
  }

  try {
    await sendWithSenviok(config, { name, email, message });
    res.status(200).json({ ok: true });
  } catch (error) {
    console.error(
      "contact form send failed",
      error instanceof Error ? error.message : error
    );
    res.status(502).json({
      error: "The mail service did not accept the message. Please use email instead.",
    });
  }
}
