import {
  useCallback,
  useEffect,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { BsAward, BsFillBookmarkFill } from "react-icons/bs";
import { FaFlask, FaLaptopCode, FaUser } from "react-icons/fa";

import rawData from "./assets/data.json";
import type { PortfolioData } from "./models/PortfolioData";
import { trackEvent } from "./shared/lib/analytics";
import { Header } from "./shared/ui/Header";
import { ScrollToTopButton } from "./shared/ui/ScrollToTopButton";
import {
  SectionNav,
  SectionPanel,
  type SectionMeta,
} from "./shared/ui/SectionNav";

import AboutMe from "./pages/AboutMe/AboutMe";
import Achievements from "./pages/Achievements/Achievements";
import Bookshelf from "./pages/Bookshelf/Bookshelf";
import Projects from "./pages/Projects/Projects";
import Research from "./pages/Research/Research";

const data = rawData as PortfolioData;

type Section = SectionMeta & { render: () => ReactNode };

/**
 * Single source of truth for the sections.
 *
 * Both the nav and the panels are derived from this list and keyed by `id`, so
 * ordering is no longer load-bearing — the previous numeric tab indices meant
 * hiding one tab silently desynchronised it from its panel.
 */
const SECTIONS: Section[] = [
  {
    id: "about",
    label: "About me",
    shortLabel: "About",
    icon: <FaUser />,
    render: () => <AboutMe aboutData={data.aboutMe} />,
  },
  {
    id: "projects",
    label: "Projects",
    icon: <FaLaptopCode />,
    render: () => <Projects projects={data.projects} />,
  },
  {
    id: "achievements",
    label: "Achievements",
    shortLabel: "Awards",
    icon: <BsAward />,
    render: () => <Achievements achievements={data.achievements} />,
  },
  {
    id: "research",
    label: "Research",
    icon: <FaFlask />,
    render: () => <Research researches={data.researches} />,
  },
  {
    id: "bookshelf",
    label: "Bookshelf",
    shortLabel: "Books",
    icon: <BsFillBookmarkFill />,
    render: () => <Bookshelf books={data.library} repo={data.bookshelfRepo} />,
  },
];

const isSectionId = (value: string): boolean =>
  SECTIONS.some((section) => section.id === value);

/** The hash makes sections linkable and survives a reload. */
const sectionFromHash = (): string => {
  const hash = window.location.hash.replace("#", "");
  return isSectionId(hash) ? hash : SECTIONS[0].id;
};

function App() {
  const [activeId, setActiveId] = useState(sectionFromHash);

  // Back/forward and pasted links should both land on the right section.
  useEffect(() => {
    const onHashChange = () => setActiveId(sectionFromHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const selectSection = useCallback(
    (id: string) => {
      setActiveId(id);
      if (id !== activeId) {
        // "instant" overrides the smooth scrolling set in the styles.
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      if (window.location.hash !== `#${id}`) {
        window.history.replaceState(null, "", `#${id}`);
      }
      trackEvent({ category: "link", action: "open from menu", label: id });
    },
    [activeId],
  );

  // The hash names the active section, so following the link's own hash would
  // select an unknown section. Only the focus moves.
  const skipToContent = useCallback((event: MouseEvent) => {
    event.preventDefault();
    document.getElementById("section-content")?.focus();
  }, []);

  const compactHeader = activeId !== "about";

  return (
    <>
      <a
        href="#section-content"
        onClick={skipToContent}
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-surface-2 focus:px-4 focus:py-2 focus:text-content-1"
      >
        Skip to content
      </a>

      <Header
        header={data.header}
        cv={data.resume}
        email={data.aboutMe.contactInfo.email}
        compact={compactHeader}
      />

      <div className={compactHeader ? "mt-3 sm:mt-4" : "mt-6 sm:mt-8"}>
        <SectionNav
          sections={SECTIONS}
          activeId={activeId}
          onChange={selectSection}
        />

        <main
          id="section-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-page scroll-mt-16 px-4 pt-6 pb-20 focus:outline-hidden sm:pt-8"
        >
          {SECTIONS.map((section) => (
            <SectionPanel
              key={section.id}
              id={section.id}
              active={section.id === activeId}
            >
              {section.render()}
            </SectionPanel>
          ))}
        </main>
      </div>

      <ScrollToTopButton />
    </>
  );
}

export default App;
