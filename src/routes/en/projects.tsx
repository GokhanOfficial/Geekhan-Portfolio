import { createFileRoute } from "@tanstack/react-router";
import { Portfolio } from "@/components/pages/ProjectsPage";
import { projectsHead } from "@/data/heads";

export const Route = createFileRoute("/en/projects")({
  head: () => projectsHead("en"),
  component: Portfolio,
});
