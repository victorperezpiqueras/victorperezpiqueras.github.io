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
 *
 * Badges are displayed in the order of these entries, grouped by stack layer.
 */
const TECHNOLOGIES: Record<string, { label: string; icon: string }> = {
  // Frontend and mobile
  angular: { label: "Angular", icon: devicon("angular/angular-original") },
  react: { label: "React", icon: devicon("react/react-original") },
  nextjs: { label: "Next.js", icon: devicon("nextjs/nextjs-original") },
  svelte: { label: "Svelte", icon: devicon("svelte/svelte-original") },
  flutter: { label: "Flutter", icon: devicon("flutter/flutter-original") },
  zustand: { label: "Zustand", icon: devicon("zustand/zustand-original") },
  antdesign: {
    label: "Ant Design",
    icon: devicon("antdesign/antdesign-original"),
  },
  typescript: {
    label: "TypeScript",
    icon: devicon("typescript/typescript-original"),
  },
  javascript: {
    label: "JavaScript",
    icon: devicon("javascript/javascript-original"),
  },
  html: { label: "HTML5", icon: devicon("html5/html5-original") },
  css: { label: "CSS3", icon: devicon("css3/css3-original") },
  tailwind: {
    label: "Tailwind CSS",
    icon: devicon("tailwindcss/tailwindcss-original"),
  },
  bootstrap: {
    label: "Bootstrap",
    icon: devicon("bootstrap/bootstrap-original"),
  },

  // Backend
  python: { label: "Python", icon: devicon("python/python-original") },
  fastapi: { label: "FastAPI", icon: devicon("fastapi/fastapi-original") },
  flask: { label: "Flask", icon: simpleIcon("flask") },
  nodejs: { label: "Node.js", icon: devicon("nodejs/nodejs-original") },

  // Data science
  numpy: { label: "NumPy", icon: devicon("numpy/numpy-original") },
  matplotlib: {
    label: "Matplotlib",
    icon: devicon("matplotlib/matplotlib-original"),
  },
  scikitlearn: {
    label: "scikit-learn",
    icon: devicon("scikitlearn/scikitlearn-original"),
  },

  // Infrastructure and databases
  aws: {
    label: "AWS",
    icon: devicon("amazonwebservices/amazonwebservices-plain"),
  },
  serverless: { label: "Serverless", icon: simpleIcon("serverless") },
  kubernetes: {
    label: "Kubernetes",
    icon: devicon("kubernetes/kubernetes-original"),
  },
  terraform: {
    label: "Terraform",
    icon: devicon("terraform/terraform-original"),
  },
  postgresql: {
    label: "PostgreSQL",
    icon: devicon("postgresql/postgresql-original"),
  },
  supabase: { label: "Supabase", icon: devicon("supabase/supabase-original") },
  mongodb: { label: "MongoDB", icon: devicon("mongodb/mongodb-original") },
  mysql: { label: "MySQL", icon: devicon("mysql/mysql-original") },
  dynamodb: { label: "DynamoDB", icon: devicon("dynamodb/dynamodb-original") },

  // Developer tools
  githubactions: {
    label: "GitHub Actions",
    icon: devicon("githubactions/githubactions-original"),
  },
  bitbucket: {
    label: "Bitbucket",
    icon: devicon("bitbucket/bitbucket-original"),
  },
  githubcopilot: {
    label: "GitHub Copilot",
    icon: simpleIcon("githubcopilot/white"),
  },
  claudecode: {
    label: "Claude Code",
    icon: devicon("claudecode/claudecode-original"),
  },

  // Game engines and hardware
  ue4: { label: "Unreal Engine 4", icon: simpleIcon("unrealengine/white") },
  vive: { label: "HTC VIVE", icon: simpleIcon("htcvive") },
  cardboard: { label: "Google Cardboard", icon: simpleIcon("googlecardboard") },
  raspberrypi3: {
    label: "Raspberry Pi 3",
    icon: devicon("raspberrypi/raspberrypi-original"),
  },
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

const DISPLAY_ORDER = Object.keys(TECHNOLOGIES);

/** Tags missing from `TECHNOLOGIES` go last. */
const displayPosition = (tech: string) =>
  tech in TECHNOLOGIES ? DISPLAY_ORDER.indexOf(tech) : DISPLAY_ORDER.length;

const byDisplayOrder = (a: string, b: string) =>
  displayPosition(a) - displayPosition(b);

/** Consistent wrapper so tag rows wrap with even gaps instead of per-item margins. */
export function TechBadgeList({ tags }: { tags: string[] }) {
  if (!tags.length) return null;
  return (
    <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
      {[...tags].sort(byDisplayOrder).map((tech) => (
        <li key={tech} className="min-w-0">
          <TechBadge tech={tech} />
        </li>
      ))}
    </ul>
  );
}
