import { createFileRoute } from "@tanstack/react-router";
import { Contact } from "@/components/pages/ContactPage";
import { contactHead } from "@/data/heads";

export const Route = createFileRoute("/iletisim")({
  head: () => contactHead("tr"),
  component: Contact,
});
