import {
  MdOutlineStar,
  MdOutlineStarHalf,
  MdOutlineStarOutline,
} from "react-icons/md";

/**
 * Half-star aware rating.
 *
 * The whole row carries one accessible name; the individual stars are
 * decorative, so a screen reader announces "3.5 out of 5" rather than a run of
 * unlabelled icons.
 */
export function StarRating({
  value,
  max = 5,
}: {
  value: number;
  max?: number;
}) {
  const full = Math.floor(value);
  const hasHalf = value % 1 !== 0;

  return (
    <span
      role="img"
      aria-label={`${value} out of ${max}`}
      className="inline-flex items-center text-accent-400"
    >
      {Array.from({ length: max }, (_, index) => {
        if (index < full)
          return <MdOutlineStar key={index} aria-hidden="true" size={18} />;
        if (index === full && hasHalf)
          return <MdOutlineStarHalf key={index} aria-hidden="true" size={18} />;
        return (
          <MdOutlineStarOutline
            key={index}
            aria-hidden="true"
            size={18}
            className="text-content-3"
          />
        );
      })}
    </span>
  );
}
