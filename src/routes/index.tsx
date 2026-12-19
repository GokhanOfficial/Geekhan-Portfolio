import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { Anatomy } from "@/components/Anatomy";
import { Projects } from "@/components/Projects";
import {
  topics,
  email,
  github,
  telegram,
  orcid,
  orcidId,
  pageHead,
  jsonLd,
  personId,
  siteUrl,
  websiteNode,
} from "@/data/site";
import { useLang } from "@/lib/lang";

export const Route = createFileRoute("/")({
  head: () => ({
    ...pageHead("/"),
    scripts: [
      jsonLd({
        "@graph": [
          websiteNode,
          {
            "@type": "Person",
            "@id": personId,
            name: "Gökhan Tekyıldırım",
            alternateName: "geekhan",
            url: siteUrl,
            image: siteUrl + "/images/profile-cartoon.webp",
            jobTitle: "İntörn doktor ve yazılım geliştirici",
            affiliation: {
              "@type": "EducationalOrganization",
              name: "Sivas Cumhuriyet Üniversitesi Tıp Fakültesi",
              sameAs: "https://www.cumhuriyet.edu.tr",
            },
            address: {
              "@type": "PostalAddress",
              addressLocality: "Sivas",
              addressCountry: "TR",
            },
            email: "mailto:" + email,
            identifier: { "@type": "PropertyValue", propertyID: "ORCID", value: orcidId },
            sameAs: [github, telegram, orcid],
            knowsAbout: topics.tr,
          },
        ],
      }),
    ],
  }),
  component: Home,
});

function Home() {
  const { lang } = useLang();
  const tr = lang === "tr";
  const ribbonRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ribbonRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        el.toggleAttribute("data-offscreen", !entry?.isIntersecting);
      },
      { rootMargin: "80px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="home">
      <section className="hero wrap">
        <div className="intro">
          <div className="greeting">
            <img
              width="50"
              height="50"
              decoding="async"
              src="/images/profile-cartoon.webp"
              alt=""
            />
            {tr ? "Merhaba, ben" : "Hi, I’m"}
          </div>
          <h1>
            Gökhan
            <br />
            <em>
              Tekyıldırım<span>.</span>
            </em>
          </h1>
          <p>
            {tr
              ? "Sivas’ta intörn doktorum. Beyin ve sinir cerrahisine ilgi duyuyorum. 2018’den beri de yazılım geliştiriyorum."
              : "I’m a medical intern in Sivas, Türkiye, with a special interest in neurosurgery. I’ve been writing software since 2018."}
          </p>
          <div className="actions">
            <Link className="pill" to="/hakkimda">
              {tr ? "Hakkımda" : "About me"}
              <ArrowRight size={18} />
            </Link>
            <Link className="under" to="/projeler">
              {tr ? "Projelerim" : "My projects"}
              <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
        <Anatomy />
      </section>
      <div className="wrap lower-page">
        <div ref={ribbonRef} className="ribbon" aria-hidden="true">
          {[0, 1].map((n) => (
            <div key={n}>
              {topics[lang].map((t) => (
                <span key={t}>
                  {t}
                  <i />
                </span>
              ))}
            </div>
          ))}
        </div>
        <section className="selection">
          <div className="section-head">
            <h2>{tr ? "Projelerim" : "My projects"}</h2>
            <Link className="under" to="/projeler">
              {tr ? "Tüm projeler" : "All projects"}
              <ArrowRight size={18} />
            </Link>
          </div>
          <Projects limit={2} headingLevel="h3" />
        </section>
        <section className="invitation">
          <h2>
            <em>{tr ? "Yazışalım" : "Get in touch"}</em>
            <span>.</span>
          </h2>
          <a className="under" href={"mailto:" + email}>
            {email}
            <ArrowUpRight size={18} />
          </a>
          <Link className="under" to="/iletisim">
            {tr ? "Diğer iletişim kanalları" : "Other ways to reach me"}
            <ArrowRight size={17} />
          </Link>
        </section>
      </div>
    </div>
  );
}
