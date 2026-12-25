import { createFileRoute } from "@tanstack/react-router";
import { About } from "@/components/pages/AboutPage";
import { aboutHead } from "@/data/heads";

export const Route = createFileRoute("/en/about")({
  head: () => aboutHead("en"),
  component: About,
});
