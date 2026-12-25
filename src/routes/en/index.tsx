import { createFileRoute } from "@tanstack/react-router";
import { Home } from "@/components/pages/HomePage";
import { homeHead } from "@/data/heads";

export const Route = createFileRoute("/en/")({
  head: () => homeHead("en"),
  component: Home,
});
