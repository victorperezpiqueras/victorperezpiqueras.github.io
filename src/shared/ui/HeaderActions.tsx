import { FiExternalLink } from "react-icons/fi";
import { MdEmail, MdFileDownload } from "react-icons/md";
import { trackEvent } from "../lib/analytics";
import { cvUrl } from "../lib/assets";
import { buttonClasses } from "./buttonStyles";

/** Below 360px the labels need the room, so their icons are left out and the gap
 * is smaller. Buttons that still don't fit, as with enlarged text, wrap. */
const LABEL_ICON = "shrink-0 max-[359px]:hidden";

export function HeaderActions({ cv, email }: { cv: string; email: string }) {
  const href = cvUrl(cv);

  return (
    <div className="flex w-full flex-wrap gap-2 max-[359px]:gap-1 sm:w-auto">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() =>
          trackEvent({
            category: "button",
            action: "open cv in new tab",
            label: "header",
          })
        }
        className={buttonClasses("primary", "flex-1 whitespace-nowrap")}
      >
        <FiExternalLink aria-hidden="true" size={16} className={LABEL_ICON} />
        View CV
      </a>
      <a
        href={href}
        download
        aria-label="Download CV"
        title="Download CV"
        onClick={() =>
          trackEvent({
            category: "button",
            action: "download cv",
            label: "header",
          })
        }
        className={buttonClasses("secondary")}
      >
        <MdFileDownload aria-hidden="true" size={18} />
      </a>
      <a
        href={`mailto:${email}`}
        className={buttonClasses("secondary", "flex-1 whitespace-nowrap")}
      >
        <MdEmail aria-hidden="true" size={18} className={LABEL_ICON} />
        Contact
      </a>
    </div>
  );
}
