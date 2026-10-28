import { useState, type FormEvent, type MouseEvent } from "react";
import { MdArrowOutward, MdContentCopy, MdOpenInNew } from "react-icons/md";
import { site } from "../data/site";
import { copyText } from "../utils/clipboard";

type Status = "idle" | "opened" | "error";

// The form has never actually sent anything itself: it composes the message
// and asks the visitor's email client to do the sending, so there is no
// provider, no API key and no deliverability gamble — the visitor sees the
// email being written to my address before anything leaves their device.
// (mailto: URLs have a practical length limit of roughly 2000 characters,
// so long messages fall back to copy + a plain email link.)
const SUBJECT_PREFIX = "Portfolio enquiry from";
const MAX_MAILTO = 1900;

const ContactForm = () => {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    // Honeypot: a bot fills every field. Pretend it worked.
    if (String(data.get("company") ?? "").length > 0) {
      setStatus("opened");
      return;
    }

    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    // The native required/minlength/maxLength attributes cover most of this;
    // an explicit line replaces the old server-side copies in the UI copy.
    if (name.length < 2 || message.length < 20) {
      setError("Add a name and a message of at least 20 characters.");
      setStatus("error");
      return;
    }

    const body = [
      message,
      "",
      `— ${name}`,
      email,
    ].join("\n");

    const url = `mailto:${site.email}?subject=${encodeURIComponent(
      `${SUBJECT_PREFIX} ${name}`
    )}&body=${encodeURIComponent(body)}`;

    if (url.length > MAX_MAILTO) {
      setError(
        "That message is too long for an email link — trim it a little or paste it after opening the app."
      );
      setStatus("error");
      return;
    }

    setStatus("opened");
    setError("");
    // Navigating is the standard way to hand the mailto to the OS.
    window.location.href = url;
  };

  const copyMessage = async (event: MouseEvent<HTMLButtonElement>) => {
    const form = event.currentTarget.closest("form");
    if (!form) return;
    const data = new FormData(form);
    const text = [
      String(data.get("message") ?? "").trim(),
      "",
      `— ${String(data.get("name") ?? "").trim()}`,
      String(data.get("email") ?? "").trim(),
    ].join("\n");
    if (await copyText(text)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="contact-form-block">
      <div className="contact-form-head">
        <h4>Send a message</h4>
        <p>
          Opens your email app with everything filled in — nothing goes through
          a third-party platform.
        </p>
      </div>

      <form className="contact-form" onSubmit={submit}>
        <div className="contact-field">
          <label htmlFor="cf-name">Name</label>
          <input
            id="cf-name"
            name="name"
            type="text"
            required
            maxLength={80}
            autoComplete="name"
          />
        </div>
        <div className="contact-field">
          <label htmlFor="cf-email">Email</label>
          <input
            id="cf-email"
            name="email"
            type="email"
            required
            maxLength={160}
            autoComplete="email"
          />
        </div>
        <div className="contact-field contact-field--wide">
          <label htmlFor="cf-message">Message</label>
          <textarea
            id="cf-message"
            name="message"
            rows={5}
            required
            minLength={20}
            maxLength={2000}
            placeholder="What are you building, and where do I fit in?"
          />
        </div>

        <div className="contact-honey" aria-hidden="true">
          <label htmlFor="cf-company">Company</label>
          <input
            id="cf-company"
            name="company"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <div className="contact-form-foot">
          <button type="submit" className="contact-submit">
            Open email app <MdOpenInNew aria-hidden="true" />
          </button>
          <button
            type="button"
            className="contact-submit contact-submit--ghost"
            onClick={copyMessage}
          >
            {copied ? "Copied" : "Copy message"}{" "}
            <MdContentCopy aria-hidden="true" />
          </button>
          <p className="contact-form-status" role="status" aria-live="polite">
            {status === "opened" &&
              "Your email app is opening with the message filled in — just press send. I usually reply within a day. No app? Use the copy button and paste it into "}
            {status === "opened" && (
              <a href={`mailto:${site.email}`}>webmail</a>
            )}
            {status === "error" && (
              <>
                {error} Use{" "}
                <a href={`mailto:${site.email}`}>email</a> or{" "}
                <a href={site.whatsapp} target="_blank" rel="noreferrer">
                  WhatsApp <MdArrowOutward aria-hidden="true" />
                </a>{" "}
                instead.
              </>
            )}
          </p>
        </div>
      </form>
    </div>
  );
};

export default ContactForm;