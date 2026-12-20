import { createFileRoute } from "@tanstack/react-router";
import { Home, homeHead } from "../index";

export const Route = createFileRoute("/en/")({
  head: () => homeHead("en"),
  component: Home,
});
