import type { ProjectData } from "../../models/ProjectData";
import ProjectItem from "./ProjectItem";

function Projects({ projects }: { projects: ProjectData[] }) {
  // Newest first, without reversing the array from data.json in place.
  const ordered = [...projects].reverse();

  return (
    <ul className="m-0 flex list-none flex-col gap-5 p-0">
      {ordered.map((project) => (
        <li key={project.title}>
          <ProjectItem project={project} />
        </li>
      ))}
    </ul>
  );
}

export default Projects;
