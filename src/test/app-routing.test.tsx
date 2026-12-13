import { expect, it } from "vitest";
import { getRouter } from "@/router";

it.each(["/", "/hakkimda", "/projeler", "/iletisim"])("matches %s", (path) => {
  const router = getRouter();
  expect(router.matchRoutes(path).at(-1)?.routeId).toBe(path);
});
