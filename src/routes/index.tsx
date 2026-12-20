import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Anatomy } from "@/components/Anatomy";
import { Projects } from "@/components/Projects";
import {
  email,
  localizedPath,
  pageGraph,
  pageHead,
  pagePaths,
  personId,
  routeMeta,
  siteUrl,
  topics,
  websiteId,
} from "@/data/site";
import { useLang, type Lang } from "@/lib/lang";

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

export const Route = createFileRoute("/")({
  head: () => homeHead("tr"),
  component: Home,
});

export function Home() {
  const { lang } = useLang();
  const tr = lang === "tr";
  const ribbonRef = useRef<HTMLDivElement>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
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
              src="/images/profile-cartoon-100.webp"
              srcSet="/images/profile-cartoon-100.webp 100w, /images/profile-cartoon-360.webp 360w"
              sizes="50px"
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
            <Link className="pill" to={localizedPath("about", lang)}>
              {tr ? "Hakkımda" : "About me"}
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link className="under" to={localizedPath("projects", lang)}>
              {tr ? "Projelerim" : "My projects"}
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <Anatomy />
      </section>
      <div className="wrap lower-page">
        <div ref={ribbonRef} className="ribbon" aria-hidden="true">
          {(hydrated ? [0, 1] : [0]).map((n) => (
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
            <Link className="under" to={localizedPath("projects", lang)}>
              {tr ? "Tüm projeler" : "All projects"}
              <ArrowRight size={18} aria-hidden="true" />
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
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
          <Link className="under" to={localizedPath("contact", lang)}>
            {tr ? "Diğer iletişim kanalları" : "Other ways to reach me"}
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </section>
      </div>
    </div>
  );
}
