import type { ResearchData } from "../../models/ResearchData";
import ResearchItem from "./ResearchItem";

function Research({ researches }: { researches: ResearchData[] }) {
  // Newest first; unpublished entries stay hidden.
  const ordered = researches.filter((item) => item.published).reverse();

  return (
    <ul className="m-0 flex list-none flex-col gap-4 p-0">
      {ordered.map((research) => (
        <li key={research.title}>
          <ResearchItem research={research} />
        </li>
      ))}
    </ul>
  );
}

export default Research;
