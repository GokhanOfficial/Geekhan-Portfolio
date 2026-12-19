import { expect, it } from "vitest";
import server from "@/server";

it("redirects trailing slashes permanently and keeps the query", async () => {
  const response = await server.fetch(
    new Request("https://geekhan.com/hakkimda/?ref=x"),
    undefined,
    undefined,
  );
  expect(response.status).toBe(308);
  expect(response.headers.get("location")).toBe("/hakkimda?ref=x");
});
