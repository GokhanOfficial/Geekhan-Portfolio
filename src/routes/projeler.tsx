import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Projects } from "@/components/Projects";
import { projects } from "@/data/projects";
import {
  breadcrumbList,
  drive,
  github,
  pageGraph,
  pageHead,
  pagePaths,
  personId,
  routeMeta,
  siteUrl,
  websiteId,
} from "@/data/site";
import { useLang, type Lang } from "@/lib/lang";

export function projectsHead(lang: Lang) {
  const path = pagePaths.projects[lang];
  const url = siteUrl + path;
  const { title, description } = routeMeta.projects[lang];
  return {
    ...pageHead("projects", lang),
    scripts: [
      pageGraph(lang, [
        {
          "@type": "CollectionPage",
          "@id": url + "#collectionpage",
          url,
          name: title,
          description,
          inLanguage: lang === "tr" ? "tr-TR" : "en-US",
          isPartOf: { "@id": websiteId },
          breadcrumb: { "@id": url + "#breadcrumb" },
          author: { "@id": personId },
          mainEntity: {
            "@type": "ItemList",
            itemListElement: projects.map((project, index) => {
              const itemUrl = project.live ?? project.repo;
              const baseItem: Record<string, unknown> = {
                "@type": project.repo ? "SoftwareSourceCode" : "SoftwareApplication",
                name: project.name,
                description: project.text[lang],
                url: itemUrl,
                author: { "@id": personId },
              };
              if (project.repo) {
                baseItem["codeRepository"] = project.repo;
              }
              if (project.programmingLanguage) {
                baseItem["programmingLanguage"] = project.programmingLanguage;
              }
              return {
                "@type": "ListItem",
                position: index + 1,
                item: baseItem,
              };
            }),
          },
        },
        breadcrumbList("projects", lang),
      ]),
    ],
  };
}

export const Route = createFileRoute("/projeler")({
  head: () => projectsHead("tr"),
  component: Portfolio,
});

export function Portfolio() {
  const tr = useLang().lang === "tr";
  return (
    <section className="wrap inside">
      <div className="section-head">
        <h1>
          {tr ? "Projeler" : "Projects"}
          <span>.</span>
        </h1>
        <div className="head-links">
          <a className="under" href={drive}>
            drive.geekhan.com <ArrowUpRight size={18} aria-hidden="true" />
          </a>
          <a className="under" href={github} rel="me">
            GitHub <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        </div>
      </div>
      <Projects />
    </section>
  );
}
