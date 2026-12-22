import { FiExternalLink } from "react-icons/fi";
import { MdFileDownload } from "react-icons/md";
import { useIsSmallScreen } from "../../shared/hooks/useMediaQuery";
import { trackEvent } from "../../shared/lib/analytics";
import { cvUrl } from "../../shared/lib/assets";
import { buttonClasses } from "../../shared/ui/buttonStyles";
import { Card, CardBody, CardHeader } from "../../shared/ui/Card";

function Resume({ cv }: { cv: string }) {
  const href = cvUrl(cv);
  // Mobile browsers largely refuse to render an inline PDF, so small screens get
  // the two explicit actions rather than the blank frame the old code produced.
  const isSmall = useIsSmallScreen();

  return (
    <div className="flex flex-col items-stretch gap-5">
      <Card>
        <CardHeader title="Curriculum vitae" icon="📄" />
        <CardBody>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href={href}
              download
              onClick={() =>
                trackEvent({
                  category: "button",
                  action: "download cv",
                  label: "resume",
                })
              }
              className={buttonClasses("primary")}
            >
              <MdFileDownload aria-hidden="true" size={18} />
              Download PDF
            </a>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackEvent({
                  category: "button",
                  action: "open cv in new tab",
                  label: "resume",
                })
              }
              className={buttonClasses("secondary")}
            >
              <FiExternalLink aria-hidden="true" size={16} />
              Open in new tab
            </a>
          </div>
        </CardBody>
      </Card>

      {isSmall ? null : (
        <div className="flex justify-center">
          {/*
            Sized from the height so the frame keeps A4 proportions instead of
            becoming a very wide box with a small page inside it.
          */}
          <iframe
            title="Curriculum vitae preview"
            src={href}
            className="block h-[80vh] w-full max-w-[calc(80vh/1.414)] rounded-lg border border-edge-subtle bg-surface-1"
          />
        </div>
      )}
    </div>
  );
}

export default Resume;
