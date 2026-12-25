import { createFileRoute } from "@tanstack/react-router";
import { Contact } from "@/components/pages/ContactPage";
import { contactHead } from "@/data/heads";

export const Route = createFileRoute("/en/contact")({
  head: () => contactHead("en"),
  component: Contact,
});
