import type { ProjectData } from "../../models/ProjectData";
import ProjectItem from "./ProjectItem";

function Projects({ projects }: { projects: ProjectData[] }) {
  // Newest first, without reversing the array from data.json in place.
  const newestFirst = [...projects].reverse();
  const ordered = [
    ...newestFirst.filter((project) => project.featured),
    ...newestFirst.filter((project) => !project.featured),
  ];

  return (
    // The top padding keeps the first card's enlarged preview clear of the
    // section tabs, at the width where previews grow the most.
    <ul className="m-0 flex list-none flex-col gap-5 p-0 min-[90rem]:pt-6">
      {ordered.map((project) => (
        <li key={project.title}>
          <ProjectItem project={project} />
        </li>
      ))}
    </ul>
  );
}

export default Projects;
