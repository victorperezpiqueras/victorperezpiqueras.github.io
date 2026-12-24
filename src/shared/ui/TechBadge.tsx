import { useState } from "react";
import { Chip } from "./Chip";
import { Tooltip } from "./Tooltip";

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
  astro: { label: "Astro", icon: devicon("astro/astro-original") },
  ionic: { label: "Ionic", icon: devicon("ionic/ionic-original") },
  flutter: { label: "Flutter", icon: devicon("flutter/flutter-original") },
  chartjs: { label: "Chart.js", icon: devicon("chartjs/chartjs-original") },
  zustand: { label: "Zustand", icon: devicon("zustand/zustand-original") },
  antdesign: {
    label: "Ant Design",
    icon: devicon("antdesign/antdesign-original"),
  },
  dart: { label: "Dart", icon: devicon("dart/dart-original") },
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
  sqlalchemy: {
    label: "SQLAlchemy",
    icon: simpleIcon("sqlalchemy"),
  },
  nodejs: { label: "Node.js", icon: devicon("nodejs/nodejs-original") },
  express: { label: "Express", icon: simpleIcon("express/white") },
  socketio: { label: "Socket.IO", icon: simpleIcon("socketdotio/white") },
  bun: { label: "Bun", icon: devicon("bun/bun-original") },
  openapi: { label: "OpenAPI", icon: devicon("openapi/openapi-original") },
  selenium: { label: "Selenium", icon: devicon("selenium/selenium-original") },

  // Data science
  pandas: { label: "Pandas", icon: devicon("pandas/pandas-original") },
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
  docker: { label: "Docker", icon: devicon("docker/docker-original") },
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
  redis: { label: "Redis", icon: devicon("redis/redis-original") },

  // Developer tools
  vite: { label: "Vite", icon: devicon("vitejs/vitejs-original") },
  vitest: { label: "Vitest", icon: devicon("vitest/vitest-original") },
  pytest: { label: "pytest", icon: devicon("pytest/pytest-original") },
  playwright: {
    label: "Playwright",
    icon: devicon("playwright/playwright-original"),
  },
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
  linear: { label: "Linear", icon: devicon("linear/linear-original") },
  jira: { label: "Jira", icon: devicon("jira/jira-original") },
  confluence: {
    label: "Confluence",
    icon: devicon("confluence/confluence-original"),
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

/** Badge that shows the technologies left out of the list. */
function ExtraTechBadges({ tags }: { tags: string[] }) {
  const noun = tags.length === 1 ? "technology" : "technologies";

  return (
    <Tooltip
      label={`+${tags.length} more ${noun}`}
      content={<TechBadgeList tags={tags} />}
      // Above the link that covers a whole project card.
      triggerClassName="relative z-10 flex rounded-sm"
    >
      <Chip tone="accent">+{tags.length}</Chip>
    </Tooltip>
  );
}

type TechBadgeListProps = {
  tags: string[];
  /** Shown on request, behind a "+N" badge at the end. */
  extraTags?: string[];
};

/** Consistent wrapper so tag rows wrap with even gaps instead of per-item margins. */
export function TechBadgeList({ tags, extraTags = [] }: TechBadgeListProps) {
  if (!tags.length) return null;
  return (
    <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
      {[...tags].sort(byDisplayOrder).map((tech) => (
        <li key={tech} className="min-w-0">
          <TechBadge tech={tech} />
        </li>
      ))}
      {extraTags.length ? (
        <li>
          <ExtraTechBadges tags={extraTags} />
        </li>
      ) : null}
    </ul>
  );
}
