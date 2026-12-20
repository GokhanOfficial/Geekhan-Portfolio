import { createFileRoute } from "@tanstack/react-router";
import { Contact, contactHead } from "../iletisim";

export const Route = createFileRoute("/en/contact")({
  head: () => contactHead("en"),
  component: Contact,
});
