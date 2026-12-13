import { ArrowUpRight } from "lucide-react";
import { projects } from "@/data/projects";
import { useLang } from "@/lib/lang";

type ProjectsProps = {
  limit?: number;
  headingLevel?: "h2" | "h3";
};

export function Projects({ limit, headingLevel = "h2" }: ProjectsProps) {
  const { lang } = useLang();
  const Heading = headingLevel;
  return (
    <div className="project-list">
      {projects.slice(0, limit).map(({ name, live, repo, text, icon: Icon }) => (
        <article className="project-item" key={name}>
          <Heading className="project-title">
            <Icon strokeWidth={1.4} />
            {name}
          </Heading>
          <p>{text[lang]}</p>
          <div className="project-links">
            {live && (
              <a className="project-live" href={live}>
                {new URL(live).hostname} <ArrowUpRight size={17} />
              </a>
            )}
            <a className="project-repo" href={repo}>
              GitHub <ArrowUpRight size={17} />
            </a>
          </div>
        </article>
      ))}
    </div>
  );
}
