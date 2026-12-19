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

export const routeMeta: Record<string, Record<Lang, { title: string; description: string }>> = {
  "/": {
    tr: {
      title: "Gökhan Tekyıldırım — İntörn doktor ve yazılım geliştirici",
      description:
        "Sivas Cumhuriyet Üniversitesi’nde intörn doktorum. Nöroşirürjiyle ilgileniyor, yazılım geliştiriyorum.",
    },
    en: {
      title: "Gökhan Tekyıldırım — Medical intern and software developer",
      description:
        "Medical intern at Sivas Cumhuriyet University with a focus on neurosurgery and software development.",
    },
  },
  "/hakkimda": {
    tr: {
      title: "Hakkımda — Gökhan Tekyıldırım",
      description:
        "Sivas Cumhuriyet Üniversitesi’ndeki tıp eğitimim, nöroşirürji ilgim ve C6 glioma araştırmam.",
    },
    en: {
      title: "About — Gökhan Tekyıldırım",
      description:
        "My medical education at Sivas Cumhuriyet University, interest in neurosurgery and C6 glioma research.",
    },
  },
  "/projeler": {
    tr: {
      title: "Projeler — Gökhan Tekyıldırım",
      description:
        "BeyinMaketi, SivasYemek, TelegramDrive, GeekGameLibrary, CaloriX, DropFile ve Distilla.",
    },
    en: {
      title: "Projects — Gökhan Tekyıldırım",
      description:
        "BeyinMaketi, SivasYemek, TelegramDrive, GeekGameLibrary, CaloriX, DropFile and Distilla.",
    },
  },
  "/iletisim": {
    tr: {
      title: "İletişim — Gökhan Tekyıldırım",
      description: "Gökhan Tekyıldırım’ın e-posta adresi, GitHub, Telegram ve ORCID profilleri.",
    },
    en: {
      title: "Contact — Gökhan Tekyıldırım",
      description: "Gökhan Tekyıldırım’s email address, GitHub, Telegram and ORCID profiles.",
    },
  },
};

export function pageHead(path: string) {
  const { title, description } = routeMeta[path]!.tr;
  const url = siteUrl + path;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}

/** JSON-LD `<script>` entry for a route's head(). */
export function jsonLd(data: Record<string, unknown>) {
  return {
    type: "application/ld+json",
    children: JSON.stringify({ "@context": "https://schema.org", ...data }),
  };
}

export const websiteNode = {
  "@type": "WebSite",
  "@id": websiteId,
  url: siteUrl,
  name: "geekhan",
  inLanguage: "tr-TR",
  publisher: { "@id": personId },
};
