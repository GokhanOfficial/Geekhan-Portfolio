import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useLang } from "@/lib/lang";
import { jsonLd, orcid, orcidId, pageHead, personId, siteUrl, websiteId } from "@/data/site";

export const Route = createFileRoute("/hakkimda")({
  head: () => ({
    ...pageHead("/hakkimda"),
    scripts: [
      jsonLd({
        "@type": "ProfilePage",
        url: siteUrl + "/hakkimda",
        isPartOf: { "@id": websiteId },
        mainEntity: { "@id": personId },
      }),
    ],
  }),
  component: About,
});

function About() {
  const tr = useLang().lang === "tr";
  return (
    <article className="wrap inside about">
      <div>
        <h1>
          {tr ? "Hakkımda" : "About me"}
          <span>.</span>
        </h1>
        <img
          src="/images/profile-cartoon.webp"
          width="360"
          height="360"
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
        <Link to="/projeler" className="under">
          {tr ? "Projelerim" : "My projects"}
          <ArrowRight size={17} />
        </Link>
        <h2>{tr ? "İlk araştırmam" : "My first research project"}</h2>
        <p>
          {tr
            ? "İlk araştırmamda C6 glioma hücreleriyle çalıştım. Bir GABAₐ reseptör agonisti olan TACA’nın, hidrojen peroksitin bu hücrelerde yol açtığı toksisiteyi nasıl etkilediğini inceledim."
            : "My first research project involved C6 glioma cells. I studied how TACA, a GABAₐ receptor agonist, affects hydrogen peroxide-induced toxicity in these cells."}
        </p>
        <a href={orcid} rel="me" className="under">
          ORCID · {orcidId}
          <ArrowUpRight size={17} />
        </a>
      </div>
    </article>
  );
}
