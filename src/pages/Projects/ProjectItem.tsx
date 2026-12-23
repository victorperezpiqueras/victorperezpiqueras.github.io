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
 * On wide screens a hovered card grows to the left, up and down, over its
 * neighbours and into the page margin, so that its preview is larger while its
 * text stays in place. The zoom is limited by the margin available at each
 * width. `--grown-inset` is the area of the grown card: its media panel (26rem
 * wide, as tall as the card) scaled from the middle of its right edge.
 */
const CARD_GROWTH = cx(
  "[--preview-zoom:1] xl:hover:[--preview-zoom:1.15] min-[90rem]:hover:[--preview-zoom:1.35]",
  "[--grown-inset:calc(50%*(1-var(--preview-zoom)))_0_calc(50%*(1-var(--preview-zoom)))_calc(26rem*(1-var(--preview-zoom)))]",
);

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
  const [demo, setDemo] = useState<"off" | "loading" | "playing">("off");
  const isTouch = useIsTouch();

  // Hover previews wherever hovering is a real gesture — a hybrid laptop can
  // report `hover: none` and still have a mouse attached, so the pointer type
  // decides, not the media query.
  const onHover = (next: boolean) => (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    setDemo(next ? "loading" : "off");
  };

  return (
    <Card
      interactive
      // `group` drives the media zoom below; the card's own lift + zoom comes
      // from Card's `interactive` variant, except on wide screens, where it
      // would move the text.
      className={cx(
        "group isolate overflow-hidden xl:overflow-visible",
        "xl:transition-[z-index] xl:duration-slow xl:focus-within:translate-y-0 xl:focus-within:scale-100 xl:hover:z-10 xl:hover:translate-y-0 xl:hover:scale-100",
        CARD_GROWTH,
        project.featured && "max-xl:ring-1 max-xl:ring-accent-500/40",
      )}
      onPointerEnter={onHover(true)}
      onPointerLeave={onHover(false)}
    >
      {/* The surface that grows, over the card's own. */}
      <span
        aria-hidden="true"
        className={cx(
          "absolute inset-(--grown-inset) -z-10 -m-px hidden rounded-lg border border-edge-subtle bg-surface-1 shadow-card transition-[inset,border-color,box-shadow] duration-slow ease-out group-focus-within:border-accent-500/60 group-hover:border-accent-500/60 group-hover:shadow-raised xl:block",
          project.featured && "ring-1 ring-accent-500/40",
        )}
      />

      <div className="flex flex-col lg:flex-row">
        {/*
          The captures range from tall phone screenshots to wide architecture
          diagrams, so they are contained on a neutral panel rather than cropped
          to fill: `object-cover` in a column this narrow cut the diagrams in half.
          From `md` up the panel follows the height of its capture; the minimum
          height keeps its place while it loads.
        */}
        <div className="relative aspect-video w-full shrink-0 md:aspect-auto lg:w-[26rem] lg:self-stretch">
          <div className="relative h-full w-full origin-right bg-surface-2 p-2 transition-[scale] duration-slow ease-out md:min-h-80 lg:min-h-0 xl:rounded-l-lg xl:group-hover:scale-(--preview-zoom)">
            {stillLoading ? (
              <MediaSkeleton className="absolute inset-0" />
            ) : null}

            <img
              src={projectStillUrl(project.demoFile)}
              alt={`${project.title} screenshot`}
              loading="lazy"
              decoding="async"
              onLoad={() => setStillLoading(false)}
              onError={() => setStillLoading(false)}
              className={cx(
                "h-full w-full rounded-sm object-contain transition-opacity duration-slow ease-out",
                stillLoading ? "opacity-0" : "opacity-100",
                // Its shape can differ from the video's, so it would show
                // around it.
                demo === "playing" && "invisible",
              )}
            />

            {project.hasDemo && demo !== "off" ? (
              <video
                src={projectVideoUrl(project.demoFile)}
                aria-label={`${project.title} demo animation`}
                autoPlay
                muted
                loop
                playsInline
                // The still stays in view until the video has a frame to show.
                onLoadedData={() => setDemo("playing")}
                // A video that fails to load leaves the still in view.
                onError={() => setDemo("off")}
                className={cx(
                  "absolute inset-2 h-[calc(100%-1rem)] w-[calc(100%-1rem)] rounded-sm object-contain",
                  demo === "loading" && "invisible",
                )}
              />
            ) : null}
          </div>

          {project.hasDemo && isTouch ? (
            <button
              type="button"
              onClick={() => setDemo(demo === "off" ? "loading" : "off")}
              aria-pressed={demo !== "off"}
              className="absolute right-2 bottom-2 z-10 inline-flex min-h-9 items-center gap-1.5 rounded-md bg-surface-0/80 px-2.5 text-xs font-semibold text-content-1 backdrop-blur-xs"
            >
              {demo !== "off" ? (
                <MdOutlinePause aria-hidden="true" />
              ) : (
                <HiPlay aria-hidden="true" />
              )}
              {demo !== "off" ? "Stop" : "Preview"}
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
                className="min-w-0 text-content-1 no-underline after:absolute after:inset-(--grown-inset) after:content-[''] hover:text-accent-300"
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
