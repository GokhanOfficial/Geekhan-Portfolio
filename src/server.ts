import "./lib/error-capture";

import { canonicalRouteSet } from "./data/site";
import { AGENT_DISCOVERY_LINK_HEADER, handleAgentReadyRequest } from "./lib/agent-ready";
import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

const SECURITY_HEADERS: ReadonlyArray<readonly [string, string]> = [
  ["x-content-type-options", "nosniff"],
  ["referrer-policy", "strict-origin-when-cross-origin"],
  ["x-frame-options", "DENY"],
  ["permissions-policy", "camera=(), microphone=(), geolocation=()"],
];

function appendVary(headers: Headers, value: string) {
  const existing = headers.get("vary");
  if (!existing) {
    headers.set("vary", value);
    return;
  }
  const parts = existing.split(",").map((p) => p.trim().toLowerCase());
  if (!parts.includes(value.toLowerCase())) {
    headers.set("vary", `${existing}, ${value}`);
  }
}

function withHardenedHeaders(response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [name, value] of SECURITY_HEADERS) {
    if (!headers.has(name)) headers.set(name, value);
  }
  if (response.status >= 400 && !headers.has("x-robots-tag")) {
    headers.set("x-robots-tag", "noindex, nofollow");
  }
  const contentType = headers.get("content-type") ?? "";
  if (response.status === 200 && contentType.includes("text/html")) {
    if (!headers.has("cache-control")) {
      headers.set("cache-control", "public, max-age=0, must-revalidate");
    }
    appendVary(headers, "Accept");
    if (!headers.has("link")) {
      headers.set("link", AGENT_DISCOVERY_LINK_HEADER);
    }
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

function resolveCanonicalRedirect(pathname: string): string | null {
  const collapsed = pathname.replace(/^\/+/, "/");
  const stripped = collapsed.length > 1 ? collapsed.replace(/\/+$/, "") || "/" : collapsed;
  const candidate = stripped.toLowerCase();
  if (canonicalRouteSet.has(candidate) && pathname !== candidate) {
    return candidate;
  }
  return null;
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    const url = new URL(request.url);
    // One canonical URL per known page: normalize case, repeated leading slashes,
    // and trailing slashes in a single permanent redirect without redirecting unknown 404 paths
    // or ever emitting protocol-relative Location headers.
    const canonical = resolveCanonicalRedirect(url.pathname);
    if (canonical) {
      return withHardenedHeaders(
        new Response(null, { status: 308, headers: { location: canonical + url.search } }),
      );
    }

    // Handle agent discovery manifests, read-only JSON API, stateless Streamable HTTP MCP,
    // and Markdown content negotiation (Accept: text/markdown) before TanStack Start's HTML-only handler.
    const agentResponse = await handleAgentReadyRequest(request, url);
    if (agentResponse) {
      return withHardenedHeaders(agentResponse);
    }

    try {
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      const normalized = await normalizeCatastrophicSsrResponse(response);
      return withHardenedHeaders(normalized);
    } catch (error) {
      console.error(error);
      return withHardenedHeaders(
        new Response(renderErrorPage(), {
          status: 500,
          headers: { "content-type": "text/html; charset=utf-8" },
        }),
      );
    }
  },
};
