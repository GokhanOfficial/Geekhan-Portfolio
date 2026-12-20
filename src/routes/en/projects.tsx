import { createFileRoute } from "@tanstack/react-router";
import { Portfolio, projectsHead } from "../projeler";

export const Route = createFileRoute("/en/projects")({
  head: () => projectsHead("en"),
  component: Portfolio,
});
