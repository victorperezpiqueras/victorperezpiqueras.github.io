import { FaCopy } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import { BsCheckSquareFill } from "react-icons/bs";
import type { ContactInfoData } from "../../../models/AboutMeData";
import { useCopyToClipboard } from "../../../shared/hooks/useCopyToClipboard";
import { Card, CardBody, CardHeader } from "../../../shared/ui/Card";
import { IconButton } from "../../../shared/ui/Button";
import { Toast } from "../../../shared/ui/Toast";

export function ContactCard({ contactInfo }: { contactInfo: ContactInfoData }) {
  const { copied, copy } = useCopyToClipboard();

  return (
    <Card>
      <CardHeader title="Contact" icon="📍" />
      <CardBody>
        <div className="flex items-center gap-2">
          <MdEmail
            aria-hidden="true"
            size={18}
            className="shrink-0 text-accent-400"
          />
          <a
            href={`mailto:${contactInfo.email}`}
            className="min-w-0 flex-1 truncate text-sm text-accent-300 no-underline hover:underline"
          >
            {contactInfo.email}
          </a>
          <IconButton
            label={copied ? "Email copied" : "Copy email address"}
            onClick={() => void copy(contactInfo.email)}
            className="h-9! w-9! shrink-0"
          >
            {copied ? (
              <BsCheckSquareFill className="text-accent-400" />
            ) : (
              <FaCopy />
            )}
          </IconButton>
        </div>
      </CardBody>
      <Toast open={copied} message="Email copied to clipboard" />
    </Card>
  );
}
