import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, it } from "vitest";
import { canonicalRoutes, siteUrl } from "@/data/site";
import { homeHead } from "@/routes/index";
import { aboutHead } from "@/routes/hakkimda";
import { projectsHead } from "@/routes/projeler";
import { contactHead } from "@/routes/iletisim";

const routeHeads = [
  { path: "/", head: homeHead("tr"), expectedType: "WebPage", ogType: "website", locale: "tr_TR" },
  {
    path: "/hakkimda",
    head: aboutHead("tr"),
    expectedType: "ProfilePage",
    ogType: "profile",
    locale: "tr_TR",
  },
  {
    path: "/projeler",
    head: projectsHead("tr"),
    expectedType: "CollectionPage",
    ogType: "website",
    locale: "tr_TR",
  },
  {
    path: "/iletisim",
    head: contactHead("tr"),
    expectedType: "ContactPage",
    ogType: "website",
    locale: "tr_TR",
  },
  {
    path: "/en",
    head: homeHead("en"),
    expectedType: "WebPage",
    ogType: "website",
    locale: "en_US",
  },
  {
    path: "/en/about",
    head: aboutHead("en"),
    expectedType: "ProfilePage",
    ogType: "profile",
    locale: "en_US",
  },
  {
    path: "/en/projects",
    head: projectsHead("en"),
    expectedType: "CollectionPage",
    ogType: "website",
    locale: "en_US",
  },
  {
    path: "/en/contact",
    head: contactHead("en"),
    expectedType: "ContactPage",
    ogType: "website",
    locale: "en_US",
  },
];

function collectDanglingIds(graph: unknown[]): string[] {
  const definedIds = new Set<string>();
  for (const node of graph) {
    if (node && typeof node === "object" && "@id" in node && typeof node["@id"] === "string") {
      definedIds.add(node["@id"]);
    }
  }
  const dangling: string[] = [];
  function walk(value: unknown) {
    if (Array.isArray(value)) {
      for (const item of value) walk(item);
      return;
    }
    if (!value || typeof value !== "object") return;
    const keys = Object.keys(value);
    if (keys.length === 1 && keys[0] === "@id") {
      const id = (value as { "@id": string })["@id"];
      if (!definedIds.has(id)) dangling.push(id);
      return;
    }
    for (const v of Object.values(value)) walk(v);
  }
  walk(graph);
  return dangling;
}

it("produces complete, unique SEO metadata and self-contained JSON-LD graphs on every route", () => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();

  for (const { path, head, expectedType, ogType, locale } of routeHeads) {
    const title = head.meta.find((m) => "title" in m)?.["title"];
    const description = head.meta.find((m) => m["name"] === "description")?.["content"];
    const robots = head.meta.find((m) => m["name"] === "robots")?.["content"];
    const actualOgType = head.meta.find((m) => m["property"] === "og:type")?.["content"];
    const actualLocale = head.meta.find((m) => m["property"] === "og:locale")?.["content"];
    const twitterAlt = head.meta.find((m) => m["name"] === "twitter:image:alt")?.["content"];
    const canonical = head.links.find((l) => l.rel === "canonical")?.href;
    const alternates = head.links.filter((l) => l.rel === "alternate");

    expect(title).toBeTruthy();
    expect(description).toBeTruthy();
    titles.add(title!);
    descriptions.add(description!);

    expect(robots).toBe("index, follow, max-image-preview:large");
    expect(actualOgType).toBe(ogType);
    expect(actualLocale).toBe(locale);
    expect(twitterAlt).toBeTruthy();
    expect(canonical).toBe(siteUrl + path);
    expect(alternates.map((a) => a.hrefLang).sort()).toEqual(["en", "tr", "x-default"]);

    expect(head.scripts).toHaveLength(1);
    const parsed = JSON.parse(head.scripts[0]!.children) as { "@graph": Record<string, unknown>[] };
    expect(Array.isArray(parsed["@graph"])).toBe(true);
    const types = parsed["@graph"].map((n) => n["@type"]);
    expect(types).toContain("WebSite");
    expect(types).toContain("Person");
    expect(types).toContain(expectedType);
    expect(collectDanglingIds(parsed["@graph"])).toEqual([]);
  }

  expect(titles.size).toBe(routeHeads.length);
  expect(descriptions.size).toBe(routeHeads.length);
});

it("keeps sitemap.xml aligned with all canonical TR and EN routes", () => {
  const xml = readFileSync(resolve(process.cwd(), "public/sitemap.xml"), "utf-8");
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(locs).toEqual(canonicalRoutes.map((p) => siteUrl + p));
  for (const route of canonicalRoutes) {
    expect(xml).toContain(`href="${siteUrl + route}"`);
  }
});
