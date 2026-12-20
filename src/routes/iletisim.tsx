import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, Copy, Check } from "lucide-react";
import {
  breadcrumbList,
  email,
  github,
  githubHandle,
  orcid,
  orcidId,
  pageGraph,
  pageHead,
  pagePaths,
  personId,
  routeMeta,
  siteUrl,
  telegram,
  telegramHandle,
  websiteId,
} from "@/data/site";
import { useLang, type Lang } from "@/lib/lang";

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

export const Route = createFileRoute("/iletisim")({
  head: () => contactHead("tr"),
  component: Contact,
});

export function Contact() {
  const tr = useLang().lang === "tr";
  const [result, setResult] = useState<"idle" | "done" | "error">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  function showStatus(next: "done" | "error") {
    if (timer.current) clearTimeout(timer.current);
    setResult(next);
    timer.current = setTimeout(() => setResult("idle"), 3000);
  }

  async function copy() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        const input = document.createElement("textarea");
        input.value = email;
        input.setAttribute("readonly", "");
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.appendChild(input);
        input.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(input);
        if (!ok) throw new Error("Copy command rejected");
      }
      showStatus("done");
    } catch {
      showStatus("error");
    }
  }

  return (
    <section className="wrap inside contact">
      <h1>
        {tr ? "İletişim" : "Contact"}
        <span>.</span>
      </h1>
      <p>
        {tr
          ? "Projelerim ya da araştırmam hakkında konuşmak istersen bana e‑posta gönderebilirsin."
          : "If you’d like to talk about my projects or research, you can reach me by email."}
      </p>
      <div className="address">
        <a href={"mailto:" + email}>{email}</a>
        <button
          type="button"
          className="round"
          onClick={copy}
          aria-label={tr ? "Adresi kopyala" : "Copy address"}
        >
          {result === "done" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        </button>
        <small role="status" data-state={result}>
          {result === "done"
            ? tr
              ? "Kopyalandı"
              : "Copied"
            : result === "error"
              ? tr
                ? "Kopyalanamadı"
                : "Copy failed"
              : ""}
        </small>
      </div>
      <div className="social">
        {[
          [github, "GitHub", githubHandle],
          [telegram, "Telegram", telegramHandle],
          [orcid, "ORCID", orcidId],
        ].map(([href, name, handle]) => (
          <a key={name} href={href} rel="me">
            <span>{name}</span>
            {handle}
            <ArrowUpRight aria-hidden="true" />
          </a>
        ))}
      </div>
    </section>
  );
}
