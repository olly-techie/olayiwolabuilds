import { useEffect, useRef, useState } from "react";
import {
  MdArrowOutward,
  MdContentCopy,
  MdCopyright,
} from "react-icons/md";
import { site } from "../data/site";
import { copyText } from "../utils/clipboard";
import ContactForm from "./ContactForm";
import { openCv } from "./CvModal";
import { openShortcuts } from "./Shortcuts";
import "./styles/Contact.css";

const Contact = () => {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copyEmail = async () => {
    if (!(await copyText(site.email))) return;
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="contact-section section-container" id="contact">
      <div className="contact-container">
        <h3>Contact</h3>
        <div className="contact-flex">
          <div className="contact-box">
            <h4>Connect</h4>
            <p className="contact-email-row">
              <a href={`mailto:${site.email}`} data-cursor="disable">
                {site.email}
              </a>
              <button
                type="button"
                className="copy-email"
                onClick={copyEmail}
                aria-label="Copy email address"
              >
                {copied ? "Copied" : <MdContentCopy aria-hidden="true" />}
              </button>
            </p>
            <p>
              <a
                href={site.whatsapp}
                target="_blank"
                rel="noreferrer"
                data-cursor="disable"
              >
                WhatsApp: {site.phoneLabel}
              </a>
            </p>
          </div>
          <div className="contact-box">
            <h4>Social</h4>
            <a
              href={site.github}
              target="_blank"
              rel="noreferrer"
              data-cursor="disable"
              className="contact-social"
            >
              GitHub <MdArrowOutward aria-hidden="true" />
            </a>
            <a
              href={site.x}
              target="_blank"
              rel="noreferrer"
              data-cursor="disable"
              className="contact-social"
            >
              X <MdArrowOutward aria-hidden="true" />
            </a>
            <a
              href={site.facebook}
              target="_blank"
              rel="noreferrer"
              data-cursor="disable"
              className="contact-social"
            >
              Facebook <MdArrowOutward aria-hidden="true" />
            </a>
            <a
              href={site.whatsapp}
              target="_blank"
              rel="noreferrer"
              data-cursor="disable"
              className="contact-social"
            >
              WhatsApp <MdArrowOutward aria-hidden="true" />
            </a>
          </div>
          <div className="contact-box">
            <h2>
              Designed and Developed <br /> by <span>Olly</span>
            </h2>
            <h5>
              <MdCopyright aria-hidden="true" /> {new Date().getFullYear()}
            </h5>
            <div className="contact-utility">
              <button type="button" onClick={openCv}>
                Preview CV
              </button>
              <span aria-hidden="true">·</span>
              <button type="button" onClick={openShortcuts}>
                Shortcuts <kbd>?</kbd>
              </button>
            </div>
            <p className="contact-location">
              {site.location} · {site.timeZoneLabel}
            </p>
          </div>
        </div>

        <ContactForm />
      </div>
    </div>
  );
};

export default Contact;
