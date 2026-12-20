import { createFileRoute } from "@tanstack/react-router";
import { About, aboutHead } from "../hakkimda";

export const Route = createFileRoute("/en/about")({
  head: () => aboutHead("en"),
  component: About,
});
