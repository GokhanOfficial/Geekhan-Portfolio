import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Projects } from "@/components/Projects";
import { drive, github, pageHead } from "@/data/site";
import { useLang } from "@/lib/lang";

export const Route = createFileRoute("/projeler")({
  head: () => pageHead("/projeler"),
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
