import { useState, type FormEvent } from "react";
import { MdArrowOutward, MdSend } from "react-icons/md";
import { site } from "../data/site";

type Status = "idle" | "sending" | "sent" | "error";

const ContactForm = () => {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    // Honeypot: a bot fills every field. Pretend it worked.
    if (String(data.get("company") ?? "").length > 0) {
      setStatus("sent");
      return;
    }

    setStatus("sending");
    setError("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(data.get("name") ?? "").trim(),
          email: String(data.get("email") ?? "").trim(),
          message: String(data.get("message") ?? "").trim(),
        }),
      });
      const body = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!response.ok) {
        throw new Error(body.error ?? "The message could not be sent.");
      }
      form.reset();
      setStatus("sent");
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : "The message could not be sent."
      );
      setStatus("error");
    }
  };

  return (
    <div className="contact-form-block">
      <div className="contact-form-head">
        <h4>Send a message</h4>
        <p>
          No forms platform in the middle — it lands straight in my inbox.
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
          <button
            type="submit"
            className="contact-submit"
            disabled={status === "sending"}
          >
            {status === "sending" ? "Sending…" : "Send message"}{" "}
            <MdSend aria-hidden="true" />
          </button>
          <p className="contact-form-status" role="status" aria-live="polite">
            {status === "sent" &&
              "Sent. I usually reply within a day."}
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
