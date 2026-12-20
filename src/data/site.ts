import type { Lang } from "@/lib/lang";

export const github = "https://github.com/GokhanOfficial";
export const githubHandle = "@GokhanOfficial";
export const orcidId = "0009-0001-3485-9599";
export const orcid = "https://orcid.org/" + orcidId;
export const email = "gokhantekyildirim03@gmail.com";
export const telegram = "https://t.me/LanceBishop";
export const telegramHandle = "@LanceBishop";
export const drive = "https://drive.geekhan.com";

export const siteUrl = "https://geekhan.com";
export const ogImage = siteUrl + "/images/og.jpg";
export const personId = siteUrl + "/#person";
export const websiteId = siteUrl + "/#website";

export type PageKey = "home" | "about" | "projects" | "contact";

export const pagePaths: Record<PageKey, Record<Lang, string>> = {
  home: { tr: "/", en: "/en" },
  about: { tr: "/hakkimda", en: "/en/about" },
  projects: { tr: "/projeler", en: "/en/projects" },
  contact: { tr: "/iletisim", en: "/en/contact" },
};

export const canonicalRoutes: readonly string[] = (Object.keys(pagePaths) as PageKey[]).flatMap(
  (page) => [pagePaths[page].tr, pagePaths[page].en],
);

export const canonicalRouteSet = new Set<string>(canonicalRoutes);

export function localizedPath(page: PageKey, lang: Lang): string {
  return pagePaths[page][lang];
}

export function langFromPathname(pathname: string): Lang {
  return pathname === "/en" || pathname.startsWith("/en/") ? "en" : "tr";
}

export function pageKeyFromPathname(pathname: string): PageKey | null {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, "") : "/";
  for (const page of Object.keys(pagePaths) as PageKey[]) {
    if (pagePaths[page].tr === normalized || pagePaths[page].en === normalized) {
      return page;
    }
  }
  return null;
}

export const topics: Record<Lang, string[]> = {
  tr: [
    "Nöroşirürji",
    "Yazılım",
    "Nöroanatomi",
    "Yapay zekâ",
    "Tıp eğitimi",
    "Büyük dil modelleri",
    "Glioma araştırmaları",
  ],
  en: [
    "Neurosurgery",
    "Software",
    "Neuroanatomy",
    "Artificial intelligence",
    "Medical education",
    "Large language models",
    "Glioma research",
  ],
};

export const ogImageAlt: Record<Lang, string> = {
  tr: "Gökhan Tekyıldırım — İntörn doktor ve yazılım geliştirici",
  en: "Gökhan Tekyıldırım — Medical intern and software developer",
};

export const routeMeta: Record<PageKey, Record<Lang, { title: string; description: string }>> = {
  home: {
    tr: {
      title: "Gökhan Tekyıldırım — İntörn doktor ve yazılım geliştirici",
      description:
        "Sivas Cumhuriyet Üniversitesi’nde intörn doktorum. Nöroşirürji, nöroanatomi ve açık kaynak yazılım projelerim burada.",
    },
    en: {
      title: "Gökhan Tekyıldırım — Medical intern and software developer",
      description:
        "Medical intern at Sivas Cumhuriyet University focused on neurosurgery, neuroanatomy, and open-source software projects.",
    },
  },
  about: {
    tr: {
      title: "Hakkımda — Gökhan Tekyıldırım",
      description:
        "Sivas Cumhuriyet Üniversitesi Tıp Fakültesi’ndeki eğitimim, beyin ve sinir cerrahisi ilgim, yazılım geçmişim ve C6 glioma araştırmam.",
    },
    en: {
      title: "About — Gökhan Tekyıldırım",
      description:
        "My medical training at Sivas Cumhuriyet University, interest in neurosurgery, software engineering background, and C6 glioma research.",
    },
  },
  projects: {
    tr: {
      title: "Projeler — Gökhan Tekyıldırım",
      description:
        "Nöroanatomi ve günlük kullanım için geliştirdiğim açık kaynak ve web projeleri: BeyinMaketi, TelegramDrive, Distilla, SivasYemek, CaloriX ve DropFile.",
    },
    en: {
      title: "Projects — Gökhan Tekyıldırım",
      description:
        "Open-source and web projects across neuroanatomy and everyday tools: BeyinMaketi, TelegramDrive, Distilla, SivasYemek, CaloriX, and DropFile.",
    },
  },
  contact: {
    tr: {
      title: "İletişim — Gökhan Tekyıldırım",
      description:
        "Projelerim veya araştırmalarım hakkında konuşmak için e-posta adresim, GitHub, Telegram ve ORCID bağlantılarım.",
    },
    en: {
      title: "Contact — Gökhan Tekyıldırım",
      description:
        "Reach Gökhan Tekyıldırım by email or connect via GitHub, Telegram, and ORCID to talk about projects and research.",
    },
  },
};

export const pageLabels: Record<PageKey, Record<Lang, string>> = {
  home: { tr: "Ana sayfa", en: "Home" },
  about: { tr: "Hakkımda", en: "About" },
  projects: { tr: "Projeler", en: "Projects" },
  contact: { tr: "İletişim", en: "Contact" },
};

export function pageHead(page: PageKey, lang: Lang = "tr") {
  const { title, description } = routeMeta[page][lang];
  const path = pagePaths[page][lang];
  const url = siteUrl + path;
  const trUrl = siteUrl + pagePaths[page].tr;
  const enUrl = siteUrl + pagePaths[page].en;

  const meta: Array<Record<string, string>> = [
    { title },
    { name: "description", content: description },
    { name: "robots", content: "index, follow, max-image-preview:large" },
    { property: "og:type", content: page === "about" ? "profile" : "website" },
    { property: "og:locale", content: lang === "tr" ? "tr_TR" : "en_US" },
    { property: "og:locale:alternate", content: lang === "tr" ? "en_US" : "tr_TR" },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:image", content: ogImage },
    { property: "og:image:type", content: "image/jpeg" },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: ogImageAlt[lang] },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: ogImage },
    { name: "twitter:image:alt", content: ogImageAlt[lang] },
  ];

  if (page === "about") {
    meta.push(
      { property: "profile:first_name", content: "Gökhan" },
      { property: "profile:last_name", content: "Tekyıldırım" },
      { property: "profile:username", content: "geekhan" },
    );
  }

  return {
    meta,
    links: [
      { rel: "canonical", href: url },
      { rel: "alternate", hrefLang: "tr", href: trUrl },
      { rel: "alternate", hrefLang: "en", href: enUrl },
      { rel: "alternate", hrefLang: "x-default", href: trUrl },
    ],
  };
}

/** JSON-LD `<script>` entry for a route's head(). */
export function jsonLd(data: Record<string, unknown>) {
  return {
    type: "application/ld+json",
    children: JSON.stringify({ "@context": "https://schema.org", ...data }),
  };
}

export function websiteNode() {
  return {
    "@type": "WebSite",
    "@id": websiteId,
    url: siteUrl + "/",
    name: "geekhan",
    alternateName: ["geekhan.com", "Gökhan Tekyıldırım"],
    inLanguage: ["tr-TR", "en-US"],
    publisher: { "@id": personId },
  };
}

export function personNode(lang: Lang = "tr") {
  const tr = lang === "tr";
  return {
    "@type": "Person",
    "@id": personId,
    name: "Gökhan Tekyıldırım",
    givenName: "Gökhan",
    familyName: "Tekyıldırım",
    alternateName: ["geekhan", "Gokhan Tekyildirim"],
    url: siteUrl + "/",
    image: siteUrl + "/images/profile-cartoon.webp",
    jobTitle: tr ? "İntörn doktor ve yazılım geliştirici" : "Medical intern and software developer",
    description: tr
      ? "Sivas Cumhuriyet Üniversitesi Tıp Fakültesi’nde intörn doktor; nöroşirürji, nöroanatomi ve açık kaynak yazılımla ilgileniyor."
      : "Medical intern at Sivas Cumhuriyet University focused on neurosurgery, neuroanatomy, and open-source software.",
    affiliation: {
      "@type": "EducationalOrganization",
      name: tr
        ? "Sivas Cumhuriyet Üniversitesi Tıp Fakültesi"
        : "Sivas Cumhuriyet University Faculty of Medicine",
      parentOrganization: {
        "@type": "CollegeOrUniversity",
        name: tr ? "Sivas Cumhuriyet Üniversitesi" : "Sivas Cumhuriyet University",
        url: "https://www.cumhuriyet.edu.tr",
      },
    },
    alumniOf: {
      "@type": "HighSchool",
      name: tr ? "Tomarza Fen Lisesi" : "Tomarza Science High School",
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Sivas",
      addressCountry: "TR",
    },
    email: "mailto:" + email,
    identifier: { "@type": "PropertyValue", propertyID: "ORCID", value: orcidId },
    sameAs: [github, telegram, orcid],
    knowsAbout: topics[lang],
  };
}

export function breadcrumbList(page: Exclude<PageKey, "home">, lang: Lang = "tr") {
  const homeUrl = siteUrl + pagePaths.home[lang];
  const pageUrl = siteUrl + pagePaths[page][lang];
  return {
    "@type": "BreadcrumbList",
    "@id": pageUrl + "#breadcrumb",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: pageLabels.home[lang],
        item: homeUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: pageLabels[page][lang],
        item: pageUrl,
      },
    ],
  };
}

export function pageGraph(lang: Lang, extraNodes: Record<string, unknown>[]) {
  return jsonLd({
    "@graph": [websiteNode(), personNode(lang), ...extraNodes],
  });
}
