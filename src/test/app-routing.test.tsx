import { expect, it } from "vitest";
import { getRouter } from "@/router";

it.each([
  ["/", "/"],
  ["/hakkimda", "/hakkimda"],
  ["/projeler", "/projeler"],
  ["/iletisim", "/iletisim"],
  ["/en", "/en/"],
  ["/en/about", "/en/about"],
  ["/en/projects", "/en/projects"],
  ["/en/contact", "/en/contact"],
])("matches canonical route %s", (path, expectedId) => {
  const router = getRouter();
  expect(router.matchRoutes(path).at(-1)?.routeId).toBe(expectedId);
});
