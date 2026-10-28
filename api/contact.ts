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
const hits = new Map<string, number[]>();

function clientIp(req: ApiRequest) {
  const forwarded = req.headers["x-forwarded-for"];
  const first = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  return first?.split(",")[0]?.trim() || req.socket?.remoteAddress || "unknown";
}

function rateLimited(ip: string) {
  const now = Date.now();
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

/** Splits `Name <address>` into its parts; a bare address gets no name. */
function parseFrom(value: string) {
  const match = value.match(/^\s*(.*?)\s*<([^>]+)>\s*$/);
  if (match) {
    return { name: match[1] || undefined, email: match[2].trim() };
  }
  return { name: undefined, email: value.trim() };
}

async function sendWithSenviok(input: {
  apiKey: string;
  name: string;
  email: string;
  message: string;
}) {
  const configuredFrom = process.env.CONTACT_FROM || DEFAULT_FROM;
  const from = parseFrom(configuredFrom);
  const fromName =
    process.env.CONTACT_FROM_NAME || from.name || DEFAULT_FROM_NAME;
  const to = process.env.CONTACT_TO || DEFAULT_TO;

  const response = await fetch(SENVIOK_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${input.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: from.email,
      fromName,
      to,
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
    signal: AbortSignal.timeout(10_000),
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

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.status(405).json({ error: "Method not allowed." });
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

  const name = clean(body.name).replace(/[\r\n]+/g, " ");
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
    res.status(429).json({ error: "Too many messages. Try again in ten minutes." });
    return;
  }

  const apiKey = process.env.SENVIOK_API_KEY;
  if (!apiKey) {
    res.status(503).json({
      error: "The contact form is not configured yet. Please use email instead.",
    });
    return;
  }

  try {
    await sendWithSenviok({ apiKey, name, email, message });
    res.status(200).json({ ok: true });
  } catch (error) {
    console.error("contact form send failed", error);
    res.status(502).json({
      error: "The mail service did not accept the message. Please use email instead.",
    });
  }
}
