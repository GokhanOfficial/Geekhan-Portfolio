import { createHash } from "node:crypto";
import { projects } from "@/data/projects";
import {
  drive,
  email,
  github,
  githubHandle,
  orcid,
  orcidId,
  pageKeyFromPathname,
  pagePaths,
  routeMeta,
  siteUrl,
  telegram,
  telegramHandle,
  topics,
  langFromPathname,
  type PageKey,
} from "@/data/site";
import type { Lang } from "@/lib/lang";

export const AGENT_DISCOVERY_LINK_HEADER = [
  `</.well-known/api-catalog>; rel="api-catalog"`,
  `</.well-known/ai-catalog.json>; rel="ai-catalog"`,
  `</api/openapi.json>; rel="service-desc"`,
  `</llms.txt>; rel="describedby"`,
].join(", ");

const CORS_JSON_CACHE = {
  "access-control-allow-origin": "*",
  "cache-control": "public, max-age=3600",
};

const SKILL_MD_URL = `${siteUrl}/.well-known/agent-skills/geekhan-portfolio/SKILL.md`;
const MCP_URL = `${siteUrl}/mcp`;
const MCP_CARD_URL = `${siteUrl}/mcp/server-card`;
const OPENAPI_URL = `${siteUrl}/api/openapi.json`;

const PORTFOLIO_SKILL_MD = `---
name: geekhan-portfolio
description: Read Gökhan Tekyıldırım's public profile, neurosurgery research notes, software projects, and contact channels from geekhan.com via Markdown negotiation, JSON API, or MCP.
---

# geekhan.com Public Interface

Use any of the following read-only surfaces on \`${siteUrl}\`:

## 1. Markdown content negotiation

Send \`Accept: text/markdown\` to any canonical page to receive clean Markdown instead of HTML:

- Turkish: \`/\`, \`/hakkimda\`, \`/projeler\`, \`/iletisim\`
- English: \`/en\`, \`/en/about\`, \`/en/projects\`, \`/en/contact\`

## 2. Read-only JSON API

- \`GET ${siteUrl}/api/profile?lang=en\` (or \`lang=tr\`) — biography, medical training, research summary, and interests
- \`GET ${siteUrl}/api/projects?lang=en\` (or \`lang=tr\`) — portfolio projects, live URLs, and public repositories
- \`GET ${siteUrl}/api/contact\` — public email, GitHub, Telegram, and ORCID links
- \`GET ${siteUrl}/api/health\` — service health status
- \`GET ${OPENAPI_URL}\` — OpenAPI 3.1 schema

## 3. Stateless Streamable HTTP MCP

- Endpoint: \`POST ${MCP_URL}\` (JSON-RPC 2.0)
- Server Card: \`GET ${MCP_CARD_URL}\`
- Tools: \`get_profile\`, \`list_projects\`, \`get_contact\`
`;

const PORTFOLIO_SKILL_SHA256 = createHash("sha256")
  .update(PORTFOLIO_SKILL_MD, "utf8")
  .digest("hex");

function normalizeLang(value: string | null | undefined): Lang {
  return value?.toLowerCase().startsWith("en") ? "en" : "tr";
}

export function getProfileData(lang: Lang) {
  const tr = lang === "tr";
  return {
    name: "Gökhan Tekyıldırım",
    handle: "geekhan",
    url: siteUrl + pagePaths.home[lang],
    role: tr ? "İntörn doktor ve yazılım geliştirici" : "Medical intern and software developer",
    location: "Sivas, Türkiye",
    affiliation: tr
      ? "Sivas Cumhuriyet Üniversitesi Tıp Fakültesi"
      : "Sivas Cumhuriyet University Faculty of Medicine",
    highSchool: tr ? "Tomarza Fen Lisesi" : "Tomarza Science High School",
    summary: tr
      ? "Sivas Cumhuriyet Üniversitesi Tıp Fakültesi’nde son sınıf intörn doktorum. Beyin ve sinir cerrahisine ilgi duyuyorum ve 2018’den beri yazılım geliştiriyorum."
      : "Final-year medical intern at Sivas Cumhuriyet University focused on neurosurgery and building software since 2018.",
    research: tr
      ? "İlk araştırmamda C6 glioma hücrelerinde bir GABAₐ reseptör agonisti olan TACA’nın hidrojen peroksit toksisitesi üzerindeki etkisini inceledim."
      : "First research project investigated how TACA, a GABAₐ receptor agonist, affects hydrogen peroxide-induced toxicity in C6 glioma cells.",
    topics: topics[lang],
    links: {
      website: siteUrl + "/",
      github,
      telegram,
      orcid,
      drive,
    },
  };
}

export function getProjectsData(lang: Lang, query?: string) {
  const q = query?.trim().toLowerCase();
  const list = projects.map((project) => ({
    name: project.name,
    description: project.text[lang],
    ...(project.live ? { live: project.live } : {}),
    ...(project.repo ? { repo: project.repo } : {}),
    ...(project.programmingLanguage ? { programmingLanguage: project.programmingLanguage } : {}),
  }));
  if (!q) return list;
  return list.filter(
    (item) => item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q),
  );
}

export function getContactData() {
  return {
    name: "Gökhan Tekyıldırım",
    email,
    github: { handle: githubHandle, url: github },
    telegram: { handle: telegramHandle, url: telegram },
    orcid: { id: orcidId, url: orcid },
    website: siteUrl + "/",
  };
}

function estimateMarkdownTokens(markdown: string): number {
  return Math.max(1, Math.ceil(markdown.length / 4));
}

export function renderPageMarkdown(page: PageKey, lang: Lang): string {
  const meta = routeMeta[page][lang];
  const url = siteUrl + pagePaths[page][lang];
  const altLang: Lang = lang === "tr" ? "en" : "tr";
  const altUrl = siteUrl + pagePaths[page][altLang];

  const header = [
    `# ${meta.title}`,
    "",
    `> ${meta.description}`,
    "",
    `- Canonical: ${url}`,
    `- Alternate (${altLang.toUpperCase()}): ${altUrl}`,
    "",
  ];

  if (page === "home") {
    const profile = getProfileData(lang);
    const featured = getProjectsData(lang).slice(0, 2);
    return [
      ...header,
      lang === "tr" ? "## Hakkında" : "## About",
      "",
      profile.summary,
      "",
      `${lang === "tr" ? "İlgi alanları" : "Topics"}: ${profile.topics.join(", ")}.`,
      "",
      lang === "tr" ? "## Öne Çıkan Projeler" : "## Featured Projects",
      "",
      ...featured.flatMap((p) => {
        const links = [
          p.live ? `[${new URL(p.live).hostname}](${p.live})` : null,
          p.repo ? `[GitHub](${p.repo})` : null,
        ]
          .filter(Boolean)
          .join(" · ");
        return [`### ${p.name}`, "", p.description, "", links, ""];
      }),
      lang === "tr" ? "## Sayfalar" : "## Pages",
      "",
      `- [${lang === "tr" ? "Hakkımda" : "About"}](${siteUrl + pagePaths.about[lang]})`,
      `- [${lang === "tr" ? "Projeler" : "Projects"}](${siteUrl + pagePaths.projects[lang]})`,
      `- [${lang === "tr" ? "İletişim" : "Contact"}](${siteUrl + pagePaths.contact[lang]})`,
      "",
      lang === "tr" ? "## İletişim" : "## Contact",
      "",
      `- Email: ${email}`,
      `- GitHub: ${github}`,
      `- ORCID: ${orcid}`,
      "",
    ].join("\n");
  }

  if (page === "about") {
    const profile = getProfileData(lang);
    return [
      ...header,
      profile.summary,
      "",
      lang === "tr"
        ? "Tomarza Fen Lisesi’nde okurken 2018’de kod yazmaya başladım. 2021’de Sivas Cumhuriyet Üniversitesi Tıp Fakültesi’ne girdim; şu an intörn doktor olarak çalışıyorum. Nöroanatomi için açık kaynaklı araçlar geliştiriyor ve büyük dil modellerinin tıp eğitimindeki kullanımını araştırıyorum."
        : "I started programming in 2018 at Tomarza Science High School and entered Sivas Cumhuriyet University Faculty of Medicine in 2021. Now doing my clinical internship, I build open-source tools for neuroanatomy and explore large language models in medical education.",
      "",
      lang === "tr" ? "## İlk Araştırmam" : "## First Research Project",
      "",
      profile.research,
      "",
      `- ORCID: [${orcidId}](${orcid})`,
      `- ${lang === "tr" ? "Projeler" : "Projects"}: ${siteUrl + pagePaths.projects[lang]}`,
      "",
    ].join("\n");
  }

  if (page === "projects") {
    const all = getProjectsData(lang);
    return [
      ...header,
      ...all.flatMap((p) => {
        const links = [
          p.live ? `- Live: ${p.live}` : null,
          p.repo ? `- GitHub: ${p.repo}` : null,
        ].filter(Boolean) as string[];
        return [`## ${p.name}`, "", p.description, "", ...links, ""];
      }),
    ].join("\n");
  }

  // contact
  return [
    ...header,
    lang === "tr"
      ? "Projelerim ya da araştırmalarım hakkında konuşmak için aşağıdaki kanallardan ulaşabilirsin."
      : "Reach out through any of the channels below to discuss projects or research.",
    "",
    `- Email: mailto:${email}`,
    `- GitHub: ${github} (${githubHandle})`,
    `- Telegram: ${telegram} (${telegramHandle})`,
    `- ORCID: ${orcid} (${orcidId})`,
    "",
  ].join("\n");
}

function renderLlmsTxt(): string {
  return [
    "# geekhan — Gökhan Tekyıldırım",
    "",
    "> Medical intern at Sivas Cumhuriyet University and software developer focused on neurosurgery, neuroanatomy, and open-source tools.",
    "",
    "## Pages (Turkish & English)",
    `- [Home (TR)](${siteUrl}/): Personal overview, featured projects, and contact`,
    `- [Home (EN)](${siteUrl}/en): English personal overview, featured projects, and contact`,
    `- [About (TR)](${siteUrl}/hakkimda): Medical education, software background, and C6 glioma research`,
    `- [About (EN)](${siteUrl}/en/about): English biography and research summary`,
    `- [Projects (TR)](${siteUrl}/projeler): BeyinMaketi, SivasYemek, TelegramDrive, GeekGameLibrary, CaloriX, DropFile, Distilla`,
    `- [Projects (EN)](${siteUrl}/en/projects): English catalog of all seven software projects`,
    `- [Contact (TR)](${siteUrl}/iletisim): Public email, GitHub, Telegram, and ORCID`,
    `- [Contact (EN)](${siteUrl}/en/contact): English contact page`,
    "",
    "## Agent Discovery & APIs",
    `- Markdown negotiation: send \`Accept: text/markdown\` to any page URL above`,
    `- [API Catalog](${siteUrl}/.well-known/api-catalog): RFC 9727 linkset`,
    `- [AI Catalog / ARD](${siteUrl}/.well-known/ai-catalog.json): Capability discovery manifest`,
    `- [OpenAPI Spec](${OPENAPI_URL}): Read-only portfolio JSON API schema`,
    `- [MCP Server Card](${MCP_CARD_URL}): SEP-2127 server card for \`${MCP_URL}\``,
    `- [Agent Skills Index](${siteUrl}/.well-known/agent-skills/index.json): RFC v0.2.0 skill discovery index`,
    "",
  ].join("\n");
}

export function wantsMarkdown(acceptHeader: string | null): boolean {
  if (!acceptHeader) return false;
  let mdQuality = -1;
  let htmlQuality = -1;
  for (const part of acceptHeader.split(",")) {
    const [rawType, ...params] = part.trim().split(";");
    const type = rawType?.trim().toLowerCase();
    if (!type) continue;
    let q = 1;
    for (const p of params) {
      const [k, v] = p.trim().split("=");
      if (k?.toLowerCase() === "q" && v) {
        const parsed = Number.parseFloat(v);
        if (Number.isFinite(parsed)) q = parsed;
      }
    }
    if (type === "text/markdown" || type === "text/x-markdown") {
      mdQuality = Math.max(mdQuality, q);
    } else if (type === "text/html") {
      htmlQuality = Math.max(htmlQuality, q);
    }
  }
  return mdQuality > 0 && mdQuality >= htmlQuality;
}

function buildApiCatalog() {
  return {
    linkset: [
      {
        anchor: `${siteUrl}/api`,
        "service-desc": [
          {
            href: OPENAPI_URL,
            type: "application/openapi+json",
          },
        ],
        "service-doc": [
          {
            href: `${siteUrl}/llms.txt`,
            type: "text/markdown",
          },
        ],
        status: [
          {
            href: `${siteUrl}/api/health`,
            type: "application/json",
          },
        ],
      },
    ],
  };
}

function buildMcpServerCard() {
  return {
    $schema: "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",
    name: "com.geekhan/portfolio",
    version: "1.0.0",
    title: "geekhan Portfolio",
    description: "Public profile, research notes, projects, and contact details for geekhan.com.",
    remotes: [
      {
        type: "streamable-http",
        url: MCP_URL,
      },
    ],
  };
}

function buildAiCatalog() {
  return {
    specVersion: "0.9",
    host: {
      displayName: "geekhan — Gökhan Tekyıldırım",
      identifier: "did:web:geekhan.com",
    },
    entries: [
      {
        identifier: "urn:air:geekhan.com:portfolio:mcp",
        displayName: "geekhan Portfolio MCP Server",
        type: "application/mcp-server-card+json",
        url: MCP_CARD_URL,
        representativeQueries: [
          "Who is Gökhan Tekyıldırım and what is his medical and software background?",
          "List the software projects built by geekhan with live links and repositories",
          "How can I contact Gökhan Tekyıldırım or find his ORCID and GitHub profiles?",
        ],
      },
      {
        identifier: "urn:air:geekhan.com:portfolio:openapi",
        displayName: "geekhan Portfolio Read-Only API",
        type: "application/openapi+json",
        url: OPENAPI_URL,
        representativeQueries: [
          "Fetch structured JSON profile data for Gökhan Tekyıldırım",
          "Retrieve the JSON list of geekhan.com projects and programming languages",
        ],
      },
    ],
  };
}

function buildAgentSkillsIndex() {
  return {
    $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
    skills: [
      {
        name: "geekhan-portfolio",
        type: "skill-md",
        description:
          "Read Gökhan Tekyıldırım's public profile, neurosurgery research notes, software projects, and contact channels via Markdown, JSON API, or MCP.",
        url: SKILL_MD_URL,
        digest: `sha256:${PORTFOLIO_SKILL_SHA256}`,
      },
    ],
  };
}

function buildOpenApiSpec() {
  return {
    openapi: "3.1.0",
    info: {
      title: "geekhan.com Portfolio API",
      version: "1.0.0",
      description:
        "Public read-only JSON API exposing Gökhan Tekyıldırım's profile, software projects, and contact channels.",
      contact: {
        name: "Gökhan Tekyıldırım",
        url: `${siteUrl}/iletisim`,
        email,
      },
    },
    servers: [{ url: siteUrl }],
    paths: {
      "/api/health": {
        get: {
          operationId: "getHealth",
          summary: "Service health status",
          responses: {
            "200": {
              description: "Healthy service status",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      status: { type: "string", example: "ok" },
                      service: { type: "string", example: "geekhan-portfolio" },
                    },
                    required: ["status", "service"],
                  },
                },
              },
            },
          },
        },
      },
      "/api/profile": {
        get: {
          operationId: "getProfile",
          summary: "Get Gökhan Tekyıldırım's public profile",
          parameters: [
            {
              name: "lang",
              in: "query",
              required: false,
              schema: { type: "string", enum: ["tr", "en"], default: "tr" },
            },
          ],
          responses: {
            "200": {
              description: "Structured profile details",
              content: { "application/json": { schema: { type: "object" } } },
            },
          },
        },
      },
      "/api/projects": {
        get: {
          operationId: "listProjects",
          summary: "List portfolio software projects",
          parameters: [
            {
              name: "lang",
              in: "query",
              required: false,
              schema: { type: "string", enum: ["tr", "en"], default: "tr" },
            },
            {
              name: "q",
              in: "query",
              required: false,
              schema: { type: "string" },
            },
          ],
          responses: {
            "200": {
              description: "Array of portfolio projects",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      projects: { type: "array", items: { type: "object" } },
                    },
                    required: ["projects"],
                  },
                },
              },
            },
          },
        },
      },
      "/api/contact": {
        get: {
          operationId: "getContact",
          summary: "Get public contact channels",
          responses: {
            "200": {
              description: "Public contact links",
              content: { "application/json": { schema: { type: "object" } } },
            },
          },
        },
      },
    },
  };
}

const MCP_TOOLS = [
  {
    name: "get_profile",
    description:
      "Return Gökhan Tekyıldırım's public profile, medical training, research notes, and focus areas.",
    inputSchema: {
      type: "object",
      properties: {
        lang: { type: "string", enum: ["tr", "en"], description: "Response language (tr or en)" },
      },
      additionalProperties: false,
    },
    annotations: {
      readOnlyHint: true,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: "list_projects",
    description:
      "List Gökhan Tekyıldırım's software projects with descriptions, live URLs, and public GitHub repositories.",
    inputSchema: {
      type: "object",
      properties: {
        lang: { type: "string", enum: ["tr", "en"], description: "Response language (tr or en)" },
        query: { type: "string", description: "Optional keyword to filter projects" },
      },
      additionalProperties: false,
    },
    annotations: {
      readOnlyHint: true,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: "get_contact",
    description: "Return public contact channels (email, GitHub, Telegram, ORCID) for geekhan.com.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    annotations: {
      readOnlyHint: true,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
] as const;

type JsonRpcRequest = {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: Record<string, unknown>;
};

async function handleMcpRequest(request: Request): Promise<Response> {
  const corsHeaders = {
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "POST, OPTIONS",
    "access-control-allow-headers": "content-type, accept, mcp-protocol-version, mcp-session-id",
  };
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method Not Allowed. Use POST with JSON-RPC 2.0." }),
      {
        status: 405,
        headers: {
          ...corsHeaders,
          allow: "POST, OPTIONS",
          "content-type": "application/json; charset=utf-8",
        },
      },
    );
  }

  let body: JsonRpcRequest;
  try {
    body = (await request.json()) as JsonRpcRequest;
  } catch {
    return new Response(
      JSON.stringify({
        jsonrpc: "2.0",
        id: null,
        error: { code: -32700, message: "Parse error" },
      }),
      {
        status: 400,
        headers: { ...corsHeaders, "content-type": "application/json; charset=utf-8" },
      },
    );
  }

  const id = body.id ?? null;
  const method = body.method;

  if (
    method === "notifications/initialized" ||
    (typeof method === "string" && method.startsWith("notifications/"))
  ) {
    return new Response(null, { status: 202, headers: corsHeaders });
  }

  const ok = (result: unknown) =>
    new Response(JSON.stringify({ jsonrpc: "2.0", id, result }), {
      status: 200,
      headers: {
        ...corsHeaders,
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
      },
    });

  const err = (code: number, message: string) =>
    new Response(JSON.stringify({ jsonrpc: "2.0", id, error: { code, message } }), {
      status: 200,
      headers: {
        ...corsHeaders,
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
      },
    });

  if (method === "initialize") {
    const requestedVersion =
      typeof body.params?.["protocolVersion"] === "string"
        ? body.params["protocolVersion"]
        : "2025-03-26";
    return ok({
      protocolVersion: requestedVersion,
      capabilities: { tools: { listChanged: false } },
      serverInfo: {
        name: "com.geekhan/portfolio",
        version: "1.0.0",
      },
    });
  }

  if (method === "ping") {
    return ok({});
  }

  if (method === "tools/list") {
    return ok({ tools: MCP_TOOLS });
  }

  if (method === "tools/call") {
    const toolName = body.params?.["name"];
    const args = (body.params?.["arguments"] ?? {}) as Record<string, unknown>;
    const lang = normalizeLang(typeof args["lang"] === "string" ? args["lang"] : "en");

    if (toolName === "get_profile") {
      const data = getProfileData(lang);
      return ok({
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
        structuredContent: data,
      });
    }
    if (toolName === "list_projects") {
      const query = typeof args["query"] === "string" ? args["query"] : undefined;
      const data = { projects: getProjectsData(lang, query) };
      return ok({
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
        structuredContent: data,
      });
    }
    if (toolName === "get_contact") {
      const data = getContactData();
      return ok({
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
        structuredContent: data,
      });
    }
    return err(-32602, `Unknown tool: ${String(toolName)}`);
  }

  return err(-32601, `Method not found: ${String(method)}`);
}

function jsonResponse(data: unknown, contentType: string, extraHeaders?: Record<string, string>) {
  return new Response(JSON.stringify(data, null, 2), {
    status: 200,
    headers: {
      "content-type": contentType,
      ...CORS_JSON_CACHE,
      ...extraHeaders,
    },
  });
}

export async function handleAgentReadyRequest(
  request: Request,
  url: URL,
): Promise<Response | null> {
  const { pathname } = url;
  const isReadMethod = request.method === "GET" || request.method === "HEAD";

  // 1. Stateless Streamable HTTP MCP endpoint
  if (pathname === "/mcp") {
    return handleMcpRequest(request);
  }

  if (!isReadMethod) return null;

  // 2. Well-known discovery manifests & MCP Server Card
  if (pathname === "/.well-known/api-catalog") {
    return jsonResponse(buildApiCatalog(), "application/linkset+json");
  }

  if (pathname === "/.well-known/ai-catalog.json" || pathname === "/.well-known/ard.json") {
    return jsonResponse(buildAiCatalog(), "application/ai-catalog+json");
  }

  if (pathname === "/mcp/server-card" || pathname === "/.well-known/mcp/server-card.json") {
    return jsonResponse(buildMcpServerCard(), "application/mcp-server-card+json");
  }

  if (pathname === "/.well-known/agent-skills/index.json") {
    return jsonResponse(buildAgentSkillsIndex(), "application/json; charset=utf-8");
  }

  if (pathname === "/.well-known/agent-skills/geekhan-portfolio/SKILL.md") {
    return new Response(PORTFOLIO_SKILL_MD, {
      status: 200,
      headers: {
        "content-type": "text/markdown; charset=utf-8",
        ...CORS_JSON_CACHE,
      },
    });
  }

  // 3. llms.txt & public read-only JSON API
  if (pathname === "/llms.txt") {
    return new Response(renderLlmsTxt(), {
      status: 200,
      headers: {
        "content-type": "text/markdown; charset=utf-8",
        ...CORS_JSON_CACHE,
      },
    });
  }

  if (pathname === "/api/openapi.json") {
    return jsonResponse(buildOpenApiSpec(), "application/openapi+json");
  }

  if (pathname === "/api/health") {
    return jsonResponse(
      { status: "ok", service: "geekhan-portfolio" },
      "application/json; charset=utf-8",
      { "cache-control": "no-store" },
    );
  }

  if (pathname === "/api/profile") {
    const lang = normalizeLang(url.searchParams.get("lang"));
    return jsonResponse(getProfileData(lang), "application/json; charset=utf-8");
  }

  if (pathname === "/api/projects") {
    const lang = normalizeLang(url.searchParams.get("lang"));
    const query = url.searchParams.get("q") ?? undefined;
    return jsonResponse(
      { projects: getProjectsData(lang, query) },
      "application/json; charset=utf-8",
    );
  }

  if (pathname === "/api/contact") {
    return jsonResponse(getContactData(), "application/json; charset=utf-8");
  }

  // 4. Markdown content negotiation for canonical HTML pages (Accept: text/markdown)
  if (wantsMarkdown(request.headers.get("accept"))) {
    const page = pageKeyFromPathname(pathname);
    if (page) {
      const lang = langFromPathname(pathname);
      const markdown = renderPageMarkdown(page, lang);
      return new Response(markdown, {
        status: 200,
        headers: {
          "content-type": "text/markdown; charset=utf-8",
          vary: "Accept",
          link: AGENT_DISCOVERY_LINK_HEADER,
          "x-markdown-tokens": String(estimateMarkdownTokens(markdown)),
          "cache-control": "public, max-age=0, must-revalidate",
        },
      });
    }
  }

  return null;
}
