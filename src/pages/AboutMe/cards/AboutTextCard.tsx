import { useState } from "react";
import { HiOutlineChevronDown } from "react-icons/hi";
import { Card, CardBody, CardHeader } from "../../../shared/ui/Card";
import { cx } from "../../../shared/lib/cx";

/**
 * Collapsible intro.
 *
 * The toggle is a real `<button aria-expanded>` inside the header — previously
 * the whole card `div` carried the `onClick`, so it was unreachable by keyboard
 * and invisible to assistive tech.
 */
export function AboutTextCard({
  title,
  paragraphs,
}: {
  title: string;
  paragraphs: string[];
}) {
  const [expanded, setExpanded] = useState(true);
  const bodyId = "about-me-text";

  return (
    <Card>
      <CardHeader
        title={title}
        icon="🎯"
        onToggle={() => setExpanded((v) => !v)}
        expanded={expanded}
        controls={bodyId}
        action={
          <HiOutlineChevronDown
            aria-hidden="true"
            size={22}
            className={cx(
              "text-accent-400 transition-transform duration-base ease-out",
              expanded && "rotate-180",
            )}
          />
        }
      />
      {expanded ? (
        <CardBody>
          <div id={bodyId} className="flex flex-col gap-3">
            {paragraphs.map((text) => (
              <p key={text} className="m-0 text-sm text-content-2">
                {text}
              </p>
            ))}
          </div>
        </CardBody>
      ) : null}
    </Card>
  );
}
