import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useLang, type Lang } from "@/lib/lang";
import {
  breadcrumbList,
  localizedPath,
  orcid,
  orcidId,
  pageGraph,
  pageHead,
  pagePaths,
  personId,
  routeMeta,
  siteUrl,
  websiteId,
} from "@/data/site";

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

export const Route = createFileRoute("/hakkimda")({
  head: () => aboutHead("tr"),
  component: About,
});

export function About() {
  const { lang } = useLang();
  const tr = lang === "tr";
  return (
    <article className="wrap inside about">
      <div>
        <h1>
          {tr ? "Hakkımda" : "About me"}
          <span>.</span>
        </h1>
        <img
          src="/images/profile-cartoon-360.webp"
          srcSet="/images/profile-cartoon-360.webp 360w, /images/profile-cartoon.webp 800w"
          sizes="(max-width: 800px) 180px, 360px"
          width="360"
          height="360"
          fetchPriority="high"
          decoding="async"
          alt="Gökhan Tekyıldırım"
        />
      </div>
      <div className="story">
        <p className="lead">
          {tr
            ? "Ben Gökhan. Sivas Cumhuriyet Üniversitesi Tıp Fakültesi’nde son sınıf öğrencisiyim."
            : "I’m Gökhan, a final-year medical student at Sivas Cumhuriyet University."}
        </p>
        <p>
          {tr
            ? "Tomarza Fen Lisesi’nde okurken, 2018’de kod yazmaya başladım. 2021’de tıp fakültesine girdim. Şimdi intörn doktor olarak hastanede çalışıyorum. Uzmanlıkta en çok istediğim alan beyin ve sinir cerrahisi."
            : "I started programming in 2018, while I was at Tomarza Science High School. I entered medical school in 2021 and I’m now doing my internship at the hospital. I hope to go into neurosurgery."}
        </p>
        <p>
          {tr
            ? "Tıp okurken yazdığım programların bir kısmı kendi derslerimle ilgili. Son zamanlarda nöroanatomi için açık kaynaklı araçlar geliştiriyor, büyük dil modellerinin tıp eğitiminde nasıl kullanılabileceğini araştırıyorum."
            : "Some of the software I’ve written in medical school grew out of my own study habits. Lately I’ve been building open-source tools for neuroanatomy and exploring how large language models fit into medical education."}
        </p>
        <Link to={localizedPath("projects", lang)} className="under">
          {tr ? "Projelerim" : "My projects"}
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
        <h2>{tr ? "İlk araştırmam" : "My first research project"}</h2>
        <p>
          {tr
            ? "İlk araştırmamda C6 glioma hücreleriyle çalıştım. Bir GABAₐ reseptör agonisti olan TACA’nın, hidrojen peroksitin bu hücrelerde yol açtığı toksisiteyi nasıl etkilediğini inceledim."
            : "My first research project involved C6 glioma cells. I studied how TACA, a GABAₐ receptor agonist, affects hydrogen peroxide-induced toxicity in these cells."}
        </p>
        <a href={orcid} rel="me" className="under">
          ORCID · {orcidId}
          <ArrowUpRight size={17} aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
