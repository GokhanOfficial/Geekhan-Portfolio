import {
  pageGraph,
  pageHead,
  pagePaths,
  personId,
  routeMeta,
  siteUrl,
  websiteId,
  breadcrumbList,
} from "@/data/site";
import type { Lang } from "@/lib/lang";
import { projects } from "@/data/projects";

export function homeHead(lang: Lang) {
  const path = pagePaths.home[lang];
  const url = siteUrl + path;
  const { title, description } = routeMeta.home[lang];
  return {
    ...pageHead("home", lang),
    scripts: [
      pageGraph(lang, [
        {
          "@type": "WebPage",
          "@id": url + "#webpage",
          url,
          name: title,
          description,
          inLanguage: lang === "tr" ? "tr-TR" : "en-US",
          isPartOf: { "@id": websiteId },
          about: { "@id": personId },
          mainEntity: { "@id": personId },
        },
      ]),
    ],
  };
}

export function aboutHead(lang: Lang) {
  const path = pagePaths.about[lang];
  const url = siteUrl + path;
  const { title, description } = routeMeta.about[lang];
  return {
    ...pageHead("about", lang),
    scripts: [
      pageGraph(lang, [
        {
          "@type": "ProfilePage",
          "@id": url + "#profilepage",
          url,
          name: title,
          description,
          inLanguage: lang === "tr" ? "tr-TR" : "en-US",
          isPartOf: { "@id": websiteId },
          breadcrumb: { "@id": url + "#breadcrumb" },
          mainEntity: { "@id": personId },
        },
        breadcrumbList("about", lang),
      ]),
    ],
  };
}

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

export function contactHead(lang: Lang) {
  const path = pagePaths.contact[lang];
  const url = siteUrl + path;
  const { title, description } = routeMeta.contact[lang];
  return {
    ...pageHead("contact", lang),
    scripts: [
      pageGraph(lang, [
        {
          "@type": "ContactPage",
          "@id": url + "#contactpage",
          url,
          name: title,
          description,
          inLanguage: lang === "tr" ? "tr-TR" : "en-US",
          isPartOf: { "@id": websiteId },
          breadcrumb: { "@id": url + "#breadcrumb" },
          mainEntity: { "@id": personId },
        },
        breadcrumbList("contact", lang),
      ]),
    ],
  };
}
