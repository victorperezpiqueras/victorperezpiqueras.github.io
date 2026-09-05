import type { AchievementData } from "../../models/AchievementsData";
import AchievementItem from "./AchievementItem";

/**
 * Even grid instead of `flex flex-wrap justify-center` with per-item margins,
 * which left ragged gutters and a centred, orphaned last row.
 */
function Achievements({ achievements }: { achievements: AchievementData[] }) {
  const ordered = [...achievements].reverse();

  return (
    <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 xl:grid-cols-3">
      {ordered.map((achievement) => (
        <li key={achievement.image} className="flex">
          <AchievementItem achievement={achievement} />
        </li>
      ))}
    </ul>
  );
}

export default Achievements;
