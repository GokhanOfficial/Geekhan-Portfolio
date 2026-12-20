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
  expect(response.headers.get("x-content-type-options")).toBe("nosniff");
});

it("canonicalizes uppercase and trailing-slash variants in a single 308 hop", async () => {
  const response = await server.fetch(
    new Request("https://geekhan.com/EN/ABOUT/?utm_source=test"),
    undefined,
    undefined,
  );
  expect(response.status).toBe(308);
  expect(response.headers.get("location")).toBe("/en/about?utm_source=test");
});

it("canonicalizes /en/ to /en", async () => {
  const response = await server.fetch(new Request("https://geekhan.com/en/"), undefined, undefined);
  expect(response.status).toBe(308);
  expect(response.headers.get("location")).toBe("/en");
});

it("never emits a protocol-relative or cross-origin redirect for leading double slashes", async () => {
  const response = await server.fetch(
    new Request("https://geekhan.com//evil.example/"),
    undefined,
    undefined,
  );
  const location = response.headers.get("location");
  if (location !== null) {
    expect(location.startsWith("//")).toBe(false);
    expect(new URL(location, "https://geekhan.com").origin).toBe("https://geekhan.com");
  }
});

it("collapses repeated leading slashes for known routes into a single canonical 308", async () => {
  const response = await server.fetch(
    new Request("https://geekhan.com///hakkimda/"),
    undefined,
    undefined,
  );
  expect(response.status).toBe(308);
  expect(response.headers.get("location")).toBe("/hakkimda");
});
