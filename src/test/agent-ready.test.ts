import { createHash } from "node:crypto";
import { afterEach, expect, it, vi } from "vitest";
import server from "@/server";
import { wantsMarkdown } from "@/lib/agent-ready";
import { registerWebMcpTools } from "@/lib/webmcp";

afterEach(() => {
  vi.restoreAllMocks();
  delete window.toolManager;
  delete document.modelContext;
});

it("negotiates text/markdown only when markdown is requested over HTML", () => {
  expect(wantsMarkdown("text/markdown")).toBe(true);
  expect(wantsMarkdown("text/markdown, text/html;q=0.8")).toBe(true);
  expect(wantsMarkdown("text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8")).toBe(
    false,
  );
  expect(wantsMarkdown("text/html;q=1.0, text/markdown;q=0.5")).toBe(false);
  expect(wantsMarkdown(null)).toBe(false);
});

it("returns clean markdown with Vary: Accept and Link headers for Accept: text/markdown", async () => {
  const res = await server.fetch(
    new Request("https://geekhan.com/en/projects", {
      headers: { accept: "text/markdown" },
    }),
    undefined,
    undefined,
  );
  expect(res.status).toBe(200);
  expect(res.headers.get("content-type")).toBe("text/markdown; charset=utf-8");
  expect(res.headers.get("vary")).toContain("Accept");
  expect(res.headers.get("link")).toContain('rel="api-catalog"');
  expect(res.headers.get("link")).toContain('rel="ai-catalog"');
  const text = await res.text();
  expect(text).toContain("# Projects — Gökhan Tekyıldırım");
  expect(text).toContain("BeyinMaketi");
  expect(text).toContain("https://calorix.geekhan.com");
  expect(text).not.toContain("github.com/GokhanOfficial/CaloriX");
});

it("serves RFC 9727 API Catalog at /.well-known/api-catalog", async () => {
  const res = await server.fetch(
    new Request("https://geekhan.com/.well-known/api-catalog", {
      headers: { accept: "application/linkset+json" },
    }),
    undefined,
    undefined,
  );
  expect(res.status).toBe(200);
  expect(res.headers.get("content-type")).toBe("application/linkset+json");
  const body = (await res.json()) as { linkset: Array<Record<string, unknown>> };
  expect(body.linkset).toHaveLength(1);
  expect(body.linkset[0]?.["anchor"]).toBe("https://geekhan.com/api");
  expect(body.linkset[0]?.["service-desc"]).toBeTruthy();
  expect(body.linkset[0]?.["service-doc"]).toBeTruthy();
  expect(body.linkset[0]?.["status"]).toBeTruthy();
});

it("serves ARD AI Catalog at /.well-known/ai-catalog.json", async () => {
  const res = await server.fetch(
    new Request("https://geekhan.com/.well-known/ai-catalog.json"),
    undefined,
    undefined,
  );
  expect(res.status).toBe(200);
  expect(res.headers.get("content-type")).toBe("application/ai-catalog+json");
  expect(res.headers.get("access-control-allow-origin")).toBe("*");
  const body = (await res.json()) as {
    specVersion: string;
    host: { identifier: string };
    entries: Array<Record<string, unknown>>;
  };
  expect(body.specVersion).toBe("0.9");
  expect(body.host.identifier).toBe("did:web:geekhan.com");
  expect(body.entries.length).toBeGreaterThanOrEqual(2);
  for (const entry of body.entries) {
    expect(String(entry["identifier"])).toMatch(/^urn:air:geekhan\.com:[a-z0-9/-]+(:[a-z0-9-]+)?$/);
    expect(Boolean(entry["url"]) !== Boolean(entry["data"])).toBe(true);
  }
  const mcpEntry = body.entries.find((e) => e["type"] === "application/mcp-server-card+json");
  expect(mcpEntry?.["url"]).toBe("https://geekhan.com/mcp/server-card");
});

it("serves SEP-2127 MCP Server Card at /mcp/server-card and legacy path", async () => {
  for (const path of ["/mcp/server-card", "/.well-known/mcp/server-card.json"]) {
    const res = await server.fetch(new Request(`https://geekhan.com${path}`), undefined, undefined);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("application/mcp-server-card+json");
    expect(res.headers.get("access-control-allow-origin")).toBe("*");
    expect(res.headers.get("cache-control")).toBe("public, max-age=3600");
    const card = (await res.json()) as {
      $schema: string;
      name: string;
      version: string;
      description: string;
      remotes: Array<{ type: string; url: string }>;
    };
    expect(card.$schema).toBe(
      "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",
    );
    expect(card.name).toBe("com.geekhan/portfolio");
    expect(card.description.length).toBeLessThanOrEqual(100);
    expect(card.remotes).toEqual([{ type: "streamable-http", url: "https://geekhan.com/mcp" }]);
  }
});

it("handles stateless Streamable HTTP MCP initialize, tools/list, and tools/call", async () => {
  const rpc = async (payload: unknown) =>
    server.fetch(
      new Request("https://geekhan.com/mcp", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify(payload),
      }),
      undefined,
      undefined,
    );

  const initRes = await rpc({
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: { protocolVersion: "2025-03-26" },
  });
  expect(initRes.status).toBe(200);
  const initBody = (await initRes.json()) as {
    result: { serverInfo: { name: string }; protocolVersion: string };
  };
  expect(initBody.result.serverInfo.name).toBe("com.geekhan/portfolio");

  const listRes = await rpc({ jsonrpc: "2.0", id: 2, method: "tools/list" });
  const listBody = (await listRes.json()) as { result: { tools: Array<{ name: string }> } };
  expect(listBody.result.tools.map((t) => t.name)).toEqual([
    "get_profile",
    "list_projects",
    "get_contact",
  ]);

  const callRes = await rpc({
    jsonrpc: "2.0",
    id: 3,
    method: "tools/call",
    params: { name: "list_projects", arguments: { lang: "en", query: "calorix" } },
  });
  const callBody = (await callRes.json()) as {
    result: {
      structuredContent: { projects: Array<{ name: string; live?: string; repo?: string }> };
    };
  };
  expect(callBody.result.structuredContent.projects).toHaveLength(1);
  expect(callBody.result.structuredContent.projects[0]?.name).toBe("CaloriX");
  expect(callBody.result.structuredContent.projects[0]?.live).toBe("https://calorix.geekhan.com");
  expect(callBody.result.structuredContent.projects[0]?.repo).toBeUndefined();
});

it("serves Agent Skills Discovery Index with matching SHA-256 digest", async () => {
  const indexRes = await server.fetch(
    new Request("https://geekhan.com/.well-known/agent-skills/index.json"),
    undefined,
    undefined,
  );
  expect(indexRes.status).toBe(200);
  const index = (await indexRes.json()) as {
    $schema: string;
    skills: Array<{ name: string; type: string; url: string; digest: string }>;
  };
  expect(index.$schema).toBe("https://schemas.agentskills.io/discovery/0.2.0/schema.json");
  expect(index.skills).toHaveLength(1);
  const skill = index.skills[0]!;
  expect(skill.name).toBe("geekhan-portfolio");
  expect(skill.type).toBe("skill-md");

  const skillRes = await server.fetch(new Request(skill.url), undefined, undefined);
  expect(skillRes.status).toBe(200);
  const skillText = await skillRes.text();
  const actualDigest = `sha256:${createHash("sha256").update(skillText, "utf8").digest("hex")}`;
  expect(skill.digest).toBe(actualDigest);
});

it("registers WebMCP tools via window.toolManager and falls back to document.modelContext", async () => {
  const specRegister = vi.fn().mockResolvedValue(undefined);
  window.toolManager = { registerTool: specRegister };
  const cleanupSpec = registerWebMcpTools({
    getLang: () => "en",
    navigate: vi.fn(),
  });
  expect(specRegister).toHaveBeenCalledTimes(4);
  expect(specRegister.mock.calls[0]?.[0]).toMatchObject({
    name: "get_profile",
    naturalLanguageProperties: {
      inputSchema: expect.any(Object),
      outputSchema: expect.any(Object),
    },
  });
  const signal = specRegister.mock.calls[0]?.[1]?.signal as AbortSignal;
  expect(signal.aborted).toBe(false);
  cleanupSpec();
  expect(signal.aborted).toBe(true);

  delete window.toolManager;
  const legacyRegister = vi.fn().mockResolvedValue(undefined);
  document.modelContext = { registerTool: legacyRegister };
  const cleanupLegacy = registerWebMcpTools({
    getLang: () => "tr",
    navigate: vi.fn(),
  });
  expect(legacyRegister).toHaveBeenCalledTimes(4);
  expect(legacyRegister.mock.calls[0]?.[0]).toMatchObject({
    name: "get_profile",
    description: expect.any(String),
    inputSchema: expect.any(Object),
  });
  cleanupLegacy();
});
