import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Projects } from "@/components/Projects";
import { projects } from "@/data/projects";
import { drive, github, jsonLd, pageHead, personId, siteUrl, websiteId } from "@/data/site";
import { useLang } from "@/lib/lang";

export const Route = createFileRoute("/projeler")({
  head: () => ({
    ...pageHead("/projeler"),
    scripts: [
      jsonLd({
        "@type": "CollectionPage",
        url: siteUrl + "/projeler",
        isPartOf: { "@id": websiteId },
        author: { "@id": personId },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: projects.map((project, index) => ({
            "@type": "ListItem",
            position: index + 1,
            item: {
              "@type": "SoftwareSourceCode",
              name: project.name,
              description: project.text.tr,
              url: project.live ?? project.repo,
              codeRepository: project.repo,
              author: { "@id": personId },
            },
          })),
        },
      }),
    ],
  }),
  component: Portfolio,
});

function Portfolio() {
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
            drive.geekhan.com <ArrowUpRight size={18} />
          </a>
          <a className="under" href={github} rel="me">
            GitHub <ArrowUpRight size={18} />
          </a>
        </div>
      </div>
      <Projects />
    </section>
  );
}
