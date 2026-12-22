import { useState, type PointerEvent } from "react";
import { AiFillGithub } from "react-icons/ai";
import { FiExternalLink } from "react-icons/fi";
import { HiPlay, HiStar } from "react-icons/hi";
import { MdOutlinePause } from "react-icons/md";

import type { ProjectData } from "../../models/ProjectData";
import { useIsTouch } from "../../shared/hooks/useMediaQuery";
import { trackLink } from "../../shared/lib/analytics";
import { projectStillUrl, projectVideoUrl } from "../../shared/lib/assets";
import { cx } from "../../shared/lib/cx";
import { Card } from "../../shared/ui/Card";
import { Chip } from "../../shared/ui/Chip";
import { MediaSkeleton } from "../../shared/ui/Spinner";
import { TechBadgeList } from "../../shared/ui/TechBadge";

/**
 * Enlarges the preview over the card's text on hover. It grows to the right, so
 * it stays within the page, and only where there is room for it. Clicks go
 * through to the card's link.
 */
const PREVIEW_ZOOM =
  "pointer-events-none origin-left xl:group-hover:z-10 xl:group-hover:scale-135";

/**
 * Project card.
 *
 * Two things changed structurally:
 *
 * 1. The card is a `div` with a stretched link on the title instead of one big
 *    `<a>`. That lets the preview control live inside the card without nesting a
 *    button in an anchor, and it keeps the link's native behaviour (middle-click,
 *    long-press, "open in new tab") which the old double-tap-to-open handler
 *    broke on touch devices.
 * 2. The animated capture is opt-in. These videos run from 80 KB to 4 MB, so
 *    hover starts them on pointer devices and an explicit play control starts
 *    them on touch — nothing autoplays just because the card scrolled into view.
 */
function ProjectItem({ project }: { project: ProjectData }) {
  const [stillLoading, setStillLoading] = useState(true);
  const [playing, setPlaying] = useState(false);
  const isTouch = useIsTouch();

  // Hover previews wherever hovering is a real gesture — a hybrid laptop can
  // report `hover: none` and still have a mouse attached, so the pointer type
  // decides, not the media query.
  const onHover = (next: boolean) => (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    setPlaying(next);
  };

  return (
    <Card
      interactive
      // `group` drives the media zoom below; the card's own lift + zoom comes
      // from Card's `interactive` variant.
      className={cx(
        // On wide screens the hovered preview grows past the card, over its
        // neighbours.
        "group isolate overflow-hidden xl:overflow-visible xl:hover:z-10",
        project.featured && "ring-1 ring-accent-500/40",
      )}
      onPointerEnter={onHover(true)}
      onPointerLeave={onHover(false)}
    >
      <div className="flex flex-col lg:flex-row">
        {/*
          The captures range from tall phone screenshots to wide architecture
          diagrams, so they are contained on a neutral panel rather than cropped
          to fill: `object-cover` in a column this narrow cut the diagrams in half.
          From `md` up the panel follows the height of its capture; the minimum
          height keeps its place while it loads.
        */}
        <div className="relative aspect-video w-full shrink-0 bg-surface-2 p-2 md:aspect-auto md:min-h-80 lg:min-h-0 lg:w-[26rem] lg:self-stretch xl:rounded-l-lg">
          {stillLoading ? <MediaSkeleton className="absolute inset-0" /> : null}

          <img
            src={projectStillUrl(project.demoFile)}
            alt={`${project.title} screenshot`}
            loading="lazy"
            decoding="async"
            onLoad={() => setStillLoading(false)}
            onError={() => setStillLoading(false)}
            className={cx(
              "h-full w-full rounded-sm object-contain transition-[opacity,scale] duration-slow ease-out",
              PREVIEW_ZOOM,
              stillLoading ? "opacity-0" : "opacity-100",
            )}
          />

          {project.hasDemo && playing ? (
            <video
              src={projectVideoUrl(project.demoFile)}
              aria-label={`${project.title} demo animation`}
              autoPlay
              muted
              loop
              playsInline
              // A video that fails to load leaves the still in view.
              onError={() => setPlaying(false)}
              className={cx(
                "absolute inset-2 h-[calc(100%-1rem)] w-[calc(100%-1rem)] animate-fade-in rounded-sm object-contain transition-[scale] duration-slow ease-out",
                PREVIEW_ZOOM,
              )}
            />
          ) : null}

          {project.hasDemo && isTouch ? (
            <button
              type="button"
              onClick={() => setPlaying((v) => !v)}
              aria-pressed={playing}
              className="absolute right-2 bottom-2 z-10 inline-flex min-h-9 items-center gap-1.5 rounded-md bg-surface-0/80 px-2.5 text-xs font-semibold text-content-1 backdrop-blur-xs"
            >
              {playing ? (
                <MdOutlinePause aria-hidden="true" />
              ) : (
                <HiPlay aria-hidden="true" />
              )}
              {playing ? "Stop" : "Preview"}
            </button>
          ) : null}
        </div>

        <div className="flex min-w-0 flex-col gap-2.5 p-4 sm:p-5">
          {project.featured ? (
            <Chip tone="accent" icon={<HiStar />} className="self-start">
              Featured
            </Chip>
          ) : null}

          <h3 className="m-0 flex items-start gap-2 text-xl font-semibold text-content-1">
            {project.link ? (
              <span
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-accent-400"
              >
                {project.isNotRepo ? (
                  <FiExternalLink size={18} />
                ) : (
                  <AiFillGithub size={20} />
                )}
              </span>
            ) : null}

            {project.link ? (
              // `after:` turns the whole card into the link's hit area.
              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackLink(project.link, "projects")}
                className="min-w-0 text-content-1 no-underline after:absolute after:inset-0 after:content-[''] hover:text-accent-300"
              >
                {project.title}
              </a>
            ) : (
              <span className="min-w-0">{project.title}</span>
            )}
          </h3>

          <p className="m-0 text-sm text-content-2">{project.description}</p>

          <TechBadgeList tags={project.tags} />
        </div>
      </div>
    </Card>
  );
}

export default ProjectItem;
