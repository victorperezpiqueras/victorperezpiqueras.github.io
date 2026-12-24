import { AiFillGithub } from "react-icons/ai";
import { FiExternalLink } from "react-icons/fi";
import type { BookshelfRepoData } from "../../models/BookData";
import { Card } from "../../shared/ui/Card";
import { ExternalLink } from "../../shared/ui/ExternalLink";

/** Tells visitors that the bookshelf is open source. The whole card is the link. */
function RepoCard({ repo }: { repo: BookshelfRepoData }) {
  return (
    <Card interactive className="mx-auto mt-10 w-full max-w-md">
      <div className="flex items-center gap-3 px-4 py-3">
        <AiFillGithub
          aria-hidden="true"
          className="shrink-0 text-2xl text-content-2"
        />
        <div className="min-w-0 flex-1 text-sm">
          <ExternalLink
            href={repo.url}
            track="bookshelf"
            className="font-semibold text-content-1 after:absolute after:inset-0 after:content-[''] hover:text-accent-300"
          >
            {repo.title}
          </ExternalLink>
          <p className="m-0 text-content-3">{repo.description}</p>
        </div>
        <FiExternalLink
          aria-hidden="true"
          className="shrink-0 text-accent-400"
        />
      </div>
    </Card>
  );
}

export default RepoCard;
