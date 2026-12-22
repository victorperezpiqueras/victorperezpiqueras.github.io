import { techIconUrl } from "../lib/assets";
import { Chip } from "./Chip";

/** Icons come from https://techicons.dev/ — keys must match a file in assets/techIcons. */
const TECH_LABELS: Record<string, string> = {
  angular: "Angular",
  aws: "AWS",
  bootstrap: "Bootstrap",
  cardboard: "Google Cardboard",
  css: "CSS3",
  flask: "Flask",
  flutter: "Flutter",
  html: "HTML5",
  javascript: "JavaScript",
  mongodb: "MongoDB",
  mysql: "MySQL",
  nextjs: "Next.js",
  nodejs: "Node.js",
  python: "Python",
  raspberrypi3: "Raspberry Pi 3",
  react: "React",
  serverless: "Serverless",
  supabase: "Supabase",
  svelte: "Svelte",
  tailwind: "Tailwind CSS",
  typescript: "TypeScript",
  ue4: "Unreal Engine 4",
  vive: "HTC VIVE",
};

/**
 * A single neutral chip carries every tech tag now — the brand colour comes from
 * the icon. The previous 19 pastel backgrounds fought each other and several
 * failed contrast on their own labels.
 */
export function TechBadge({ tech }: { tech: string }) {
  const label = TECH_LABELS[tech];

  return (
    <Chip
      icon={
        label ? (
          <img
            src={techIconUrl(tech)}
            alt=""
            width={16}
            height={16}
            loading="lazy"
            decoding="async"
            className="h-4 w-4 object-contain"
          />
        ) : undefined
      }
    >
      {label ?? tech}
    </Chip>
  );
}

/** Consistent wrapper so tag rows wrap with even gaps instead of per-item margins. */
export function TechBadgeList({ tags }: { tags: string[] }) {
  if (!tags.length) return null;
  return (
    <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
      {tags.map((tech) => (
        <li key={tech}>
          <TechBadge tech={tech} />
        </li>
      ))}
    </ul>
  );
}
