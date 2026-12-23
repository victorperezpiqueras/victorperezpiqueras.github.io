import { useState } from "react";
import { FiExternalLink } from "react-icons/fi";
import type { AchievementData } from "../../models/AchievementsData";
import { achievementUrl } from "../../shared/lib/assets";
import { cx } from "../../shared/lib/cx";
import { Card } from "../../shared/ui/Card";
import { ExternalLink } from "../../shared/ui/ExternalLink";
import { MediaSkeleton } from "../../shared/ui/Spinner";

function AchievementItem({ achievement }: { achievement: AchievementData }) {
  const [loading, setLoading] = useState(true);
  // Certificates are portrait/square and should be shown whole; photos are
  // landscape and look better cropped to fill.
  const [containImage, setContainImage] = useState(false);

  return (
    <Card
      interactive={Boolean(achievement.url)}
      className="isolate flex h-full w-full flex-col overflow-hidden"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-2">
        {loading ? <MediaSkeleton className="absolute inset-0" /> : null}
        <img
          src={achievementUrl(achievement.image)}
          alt={achievement.title}
          loading="lazy"
          decoding="async"
          onLoad={(event) => {
            const { naturalWidth, naturalHeight } = event.currentTarget;
            // Measured from the intrinsic size, not the rendered size — the old
            // check read `srcElement.width`, which changes with the layout.
            setContainImage(naturalWidth / naturalHeight <= 1);
            setLoading(false);
          }}
          onError={() => setLoading(false)}
          className={cx(
            "h-full w-full transition-opacity duration-base",
            containImage ? "object-contain p-2" : "object-cover",
            loading ? "opacity-0" : "opacity-100",
            achievement.url && "hover:brightness-110",
          )}
        />
      </div>

      <div
        aria-hidden="true"
        className="h-px w-full bg-linear-to-r/srgb from-accent-500/70 to-transparent"
      />

      <div className="flex flex-1 items-start gap-2 p-4">
        <p className="m-0 flex-1 text-sm text-content-2">
          {achievement.url ? (
            <ExternalLink
              href={achievement.url}
              track="achievements"
              fallbackAs="span"
              className="text-content-2 after:absolute after:inset-0 after:content-[''] hover:text-content-1"
            >
              {achievement.title}
            </ExternalLink>
          ) : (
            achievement.title
          )}
        </p>
        {achievement.url ? (
          <FiExternalLink
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-accent-400"
          />
        ) : null}
      </div>
    </Card>
  );
}

export default AchievementItem;
