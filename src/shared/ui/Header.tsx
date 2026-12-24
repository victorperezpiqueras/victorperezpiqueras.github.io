import type { ReactNode } from "react";
import { AiFillGithub } from "react-icons/ai";
import { FaLinkedinIn, FaOrcid } from "react-icons/fa";
import type { HeaderData } from "../../models/PortfolioData";
import { portraitUrl } from "../lib/assets";
import { HeaderActions } from "./HeaderActions";
import { SocialIcon } from "./SocialIcon";
import { StackedBadges } from "./StackedBadges";

const SOCIALS: {
  label: string;
  profile: keyof HeaderData["profiles"];
  icon: ReactNode;
}[] = [
  {
    label: "LinkedIn profile",
    profile: "linkedin",
    icon: <FaLinkedinIn />,
  },
  {
    label: "GitHub profile",
    profile: "github",
    icon: <AiFillGithub />,
  },
  {
    label: "ORCID record",
    profile: "orcid",
    icon: <FaOrcid />,
  },
];

type HeaderProps = {
  header: HeaderData;
  cv: string;
  email: string;
  /** Leaves out the social links and badges, so the content starts higher. */
  compact: boolean;
};

/**
 * Mobile-first hero.
 *
 * Height is content-driven — the old header pinned itself to `xs:h-72 md:h-52`,
 * so the title clipped on narrow screens and left dead space on wide ones.
 * Everything stacks and centres below `sm` and turns into a row from `sm` up.
 */
export function Header({ header, cv, email, compact }: HeaderProps) {
  if (compact) {
    return (
      <header className="mx-auto w-full max-w-page px-4 pt-3 sm:pt-4">
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-edge-subtle bg-surface-1 p-3 shadow-card sm:px-4">
          <img
            src={portraitUrl(header.portrait)}
            alt={header.name}
            width={176}
            height={176}
            className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-accent-500/40"
          />
          <div className="min-w-0 grow basis-40">
            <h1 className="m-0 text-xl font-bold tracking-tight text-content-1">
              {header.name}
            </h1>
            <p className="m-0 text-sm font-medium text-accent-300">
              {header.title}
            </p>
          </div>
          <HeaderActions cv={cv} email={email} />
        </div>
      </header>
    );
  }

  return (
    <header className="mx-auto w-full max-w-page px-4 pt-6 sm:pt-10">
      <div className="relative overflow-hidden rounded-xl border border-edge-subtle bg-surface-1 shadow-card">
        {/* Accent wash instead of the old solid green block. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-linear-to-b/srgb from-accent-500/25 via-accent-500/5 to-transparent"
        />

        <div className="relative flex flex-col items-center gap-5 p-5 text-center sm:flex-row sm:items-center sm:gap-6 sm:p-7 sm:text-left">
          <img
            src={portraitUrl(header.portrait)}
            alt={header.name}
            width={176}
            height={176}
            className="h-24 w-24 shrink-0 rounded-full object-cover ring-4 ring-accent-500/40 sm:h-28 sm:w-28 lg:h-36 lg:w-36"
          />

          <div className="flex min-w-0 flex-col items-center gap-3 sm:items-start">
            <div className="min-w-0">
              <h1 className="m-0 text-4xl font-bold tracking-tight text-content-1">
                {header.name}
              </h1>
              <p className="m-0 mt-1 text-base font-medium text-accent-300 sm:text-lg">
                {header.title}
              </p>
            </div>

            <HeaderActions cv={cv} email={email} />

            <div className="flex flex-col items-center gap-4 sm:flex-row sm:flex-wrap sm:items-end">
              <nav aria-label="Profiles" className="flex items-center gap-2.5">
                {SOCIALS.map(({ profile, ...social }) => (
                  <SocialIcon
                    key={profile}
                    href={header.profiles[profile]}
                    {...social}
                  />
                ))}
              </nav>

              <div
                aria-hidden="true"
                className="hidden h-8 w-px bg-edge-subtle sm:block"
              />

              <div className="flex flex-wrap items-end justify-center gap-4">
                {header.badgeStacks.map((stack) => (
                  <StackedBadges
                    key={stack.label}
                    badges={stack.badges}
                    groupLabel={stack.label}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
