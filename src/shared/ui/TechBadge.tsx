import { useState } from "react";
import { Chip } from "./Chip";

/** Full-colour icons: https://devicon.dev/ */
const devicon = (path: string) =>
  `https://cdn.jsdelivr.net/npm/devicon@2.18.0/icons/${path}.svg`;

/**
 * Single-colour icons, in the brand's colour unless the path adds another
 * (`<slug>/<colour>`): https://simpleicons.org/. This CDN has no versioned URLs.
 */
const simpleIcon = (path: string) => `https://cdn.simpleicons.org/${path}`;

/**
 * Keys are the tags used in data.json. Simple Icons covers what Devicon lacks,
 * or only has in black, which can't be seen on the dark chip.
 */
const TECHNOLOGIES: Record<string, { label: string; icon: string }> = {
  angular: { label: "Angular", icon: devicon("angular/angular-original") },
  aws: {
    label: "AWS",
    icon: devicon("amazonwebservices/amazonwebservices-plain"),
  },
  bootstrap: {
    label: "Bootstrap",
    icon: devicon("bootstrap/bootstrap-original"),
  },
  cardboard: { label: "Google Cardboard", icon: simpleIcon("googlecardboard") },
  css: { label: "CSS3", icon: devicon("css3/css3-original") },
  flask: { label: "Flask", icon: simpleIcon("flask") },
  flutter: { label: "Flutter", icon: devicon("flutter/flutter-original") },
  html: { label: "HTML5", icon: devicon("html5/html5-original") },
  javascript: {
    label: "JavaScript",
    icon: devicon("javascript/javascript-original"),
  },
  kubernetes: {
    label: "Kubernetes",
    icon: devicon("kubernetes/kubernetes-original"),
  },
  mongodb: { label: "MongoDB", icon: devicon("mongodb/mongodb-original") },
  mysql: { label: "MySQL", icon: devicon("mysql/mysql-original") },
  nextjs: { label: "Next.js", icon: devicon("nextjs/nextjs-original") },
  nodejs: { label: "Node.js", icon: devicon("nodejs/nodejs-original") },
  python: { label: "Python", icon: devicon("python/python-original") },
  raspberrypi3: {
    label: "Raspberry Pi 3",
    icon: devicon("raspberrypi/raspberrypi-original"),
  },
  react: { label: "React", icon: devicon("react/react-original") },
  serverless: { label: "Serverless", icon: simpleIcon("serverless") },
  supabase: { label: "Supabase", icon: devicon("supabase/supabase-original") },
  svelte: { label: "Svelte", icon: devicon("svelte/svelte-original") },
  tailwind: {
    label: "Tailwind CSS",
    icon: devicon("tailwindcss/tailwindcss-original"),
  },
  terraform: {
    label: "Terraform",
    icon: devicon("terraform/terraform-original"),
  },
  typescript: {
    label: "TypeScript",
    icon: devicon("typescript/typescript-original"),
  },
  ue4: { label: "Unreal Engine 4", icon: simpleIcon("unrealengine/white") },
  vive: { label: "HTC VIVE", icon: simpleIcon("htcvive") },
};

/**
 * A single neutral chip carries every tech tag now — the brand colour comes from
 * the icon. The previous 19 pastel backgrounds fought each other and several
 * failed contrast on their own labels.
 */
export function TechBadge({ tech }: { tech: string }) {
  const technology = TECHNOLOGIES[tech];
  const [iconFailed, setIconFailed] = useState(false);

  return (
    <Chip
      icon={
        technology && !iconFailed ? (
          <img
            src={technology.icon}
            alt=""
            width={16}
            height={16}
            loading="lazy"
            decoding="async"
            onError={() => setIconFailed(true)}
            className="h-4 w-4 object-contain"
          />
        ) : undefined
      }
    >
      {technology?.label ?? tech}
    </Chip>
  );
}

/** Consistent wrapper so tag rows wrap with even gaps instead of per-item margins. */
export function TechBadgeList({ tags }: { tags: string[] }) {
  if (!tags.length) return null;
  return (
    <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
      {tags.map((tech) => (
        <li key={tech} className="min-w-0">
          <TechBadge tech={tech} />
        </li>
      ))}
    </ul>
  );
}
