import { projects } from "@/data/projects";
import {
  email,
  github,
  githubHandle,
  localizedPath,
  orcid,
  orcidId,
  siteUrl,
  telegram,
  telegramHandle,
  topics,
  type PageKey,
} from "@/data/site";
import type { Lang } from "@/lib/lang";

type JsonSchema = Record<string, unknown>;

type WebMcpToolAnnotations = {
  readOnlyHint?: boolean;
  idempotentHint?: boolean;
  openWorldHint?: boolean;
};

type WebMcpToolDef = {
  name: string;
  title: string;
  description: string;
  inputSchema: JsonSchema;
  outputSchema: JsonSchema;
  annotations: WebMcpToolAnnotations;
  execute: (args?: Record<string, unknown>) => Promise<unknown>;
};

type SpecToolManager = {
  registerTool: (
    tool: {
      name: string;
      naturalLanguageProperties: {
        title?: string;
        description: string;
        inputSchema: JsonSchema;
        outputSchema?: JsonSchema;
        annotations: WebMcpToolAnnotations;
      };
      execute: (args?: Record<string, unknown>) => Promise<unknown>;
    },
    options?: { signal?: AbortSignal },
  ) => Promise<unknown> | void;
};

type LegacyModelContext = {
  registerTool: (
    tool: {
      name: string;
      title?: string;
      description: string;
      inputSchema: JsonSchema;
      annotations: WebMcpToolAnnotations;
      execute: (args?: Record<string, unknown>) => Promise<unknown>;
    },
    options?: { signal?: AbortSignal },
  ) => Promise<unknown> | void;
};

declare global {
  interface Window {
    toolManager?: SpecToolManager;
  }
  interface Document {
    modelContext?: LegacyModelContext;
  }
}

function normalizeLang(value: unknown, fallback: Lang): Lang {
  if (typeof value !== "string") return fallback;
  return value.toLowerCase().startsWith("en") ? "en" : "tr";
}

function isPageKey(value: unknown): value is PageKey {
  return value === "home" || value === "about" || value === "projects" || value === "contact";
}

export function registerWebMcpTools(options: {
  getLang: () => Lang;
  navigate: (to: string) => Promise<void> | void;
}): () => void {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return () => {};
  }

  const specManager = window.toolManager;
  const legacyContext = document.modelContext;
  if (!specManager?.registerTool && !legacyContext?.registerTool) {
    return () => {};
  }

  const controller = new AbortController();
  const { signal } = controller;

  const tools: WebMcpToolDef[] = [
    {
      name: "get_profile",
      title: "Get Gökhan Tekyıldırım profile",
      description:
        "Retrieve Gökhan Tekyıldırım's biography, medical training at Sivas Cumhuriyet University, neurosurgery research notes, and focus areas.",
      inputSchema: {
        type: "object",
        properties: {
          lang: { type: "string", enum: ["tr", "en"], description: "Preferred language" },
        },
        additionalProperties: false,
      },
      outputSchema: {
        type: "object",
        properties: {
          name: { type: "string" },
          role: { type: "string" },
          affiliation: { type: "string" },
          topics: { type: "array", items: { type: "string" } },
          orcid: { type: "string" },
        },
      },
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
      execute: async (args) => {
        const lang = normalizeLang(args?.["lang"], options.getLang());
        const tr = lang === "tr";
        return {
          name: "Gökhan Tekyıldırım",
          handle: "geekhan",
          role: tr
            ? "İntörn doktor ve yazılım geliştirici"
            : "Medical intern and software developer",
          affiliation: tr
            ? "Sivas Cumhuriyet Üniversitesi Tıp Fakültesi"
            : "Sivas Cumhuriyet University Faculty of Medicine",
          topics: topics[lang],
          orcid,
          github,
          url: siteUrl + localizedPath("about", lang),
        };
      },
    },
    {
      name: "list_projects",
      title: "List software projects",
      description:
        "List Gökhan Tekyıldırım's software projects with descriptions, live URLs, and public GitHub repositories.",
      inputSchema: {
        type: "object",
        properties: {
          lang: { type: "string", enum: ["tr", "en"], description: "Preferred language" },
          query: { type: "string", description: "Optional search term to filter projects" },
        },
        additionalProperties: false,
      },
      outputSchema: {
        type: "object",
        properties: {
          projects: { type: "array", items: { type: "object" } },
        },
      },
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
      execute: async (args) => {
        const lang = normalizeLang(args?.["lang"], options.getLang());
        const query = typeof args?.["query"] === "string" ? args["query"].trim().toLowerCase() : "";
        const items = projects
          .map((p) => ({
            name: p.name,
            description: p.text[lang],
            ...(p.live ? { live: p.live } : {}),
            ...(p.repo ? { repo: p.repo } : {}),
            ...(p.programmingLanguage ? { programmingLanguage: p.programmingLanguage } : {}),
          }))
          .filter(
            (p) =>
              !query ||
              p.name.toLowerCase().includes(query) ||
              p.description.toLowerCase().includes(query),
          );
        return { projects: items };
      },
    },
    {
      name: "get_contact",
      title: "Get contact details",
      description:
        "Return public contact channels (email, GitHub, Telegram, and ORCID) for Gökhan Tekyıldırım.",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      outputSchema: {
        type: "object",
        properties: {
          email: { type: "string" },
          github: { type: "string" },
          telegram: { type: "string" },
          orcid: { type: "string" },
        },
      },
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
      execute: async () => ({
        email,
        github: { handle: githubHandle, url: github },
        telegram: { handle: telegramHandle, url: telegram },
        orcid: { id: orcidId, url: orcid },
      }),
    },
    {
      name: "navigate_page",
      title: "Navigate portfolio page",
      description:
        "Navigate the browser to one of the portfolio pages (home, about, projects, or contact) in Turkish or English.",
      inputSchema: {
        type: "object",
        properties: {
          page: {
            type: "string",
            enum: ["home", "about", "projects", "contact"],
            description: "Target section to open",
          },
          lang: {
            type: "string",
            enum: ["tr", "en"],
            description: "Target page language",
          },
        },
        required: ["page"],
        additionalProperties: false,
      },
      outputSchema: {
        type: "object",
        properties: {
          navigatedTo: { type: "string" },
        },
      },
      annotations: { readOnlyHint: false, idempotentHint: true, openWorldHint: false },
      execute: async (args) => {
        const page = isPageKey(args?.["page"]) ? args["page"] : "home";
        const lang = normalizeLang(args?.["lang"], options.getLang());
        const target = localizedPath(page, lang);
        await options.navigate(target);
        return { navigatedTo: target };
      },
    },
  ];

  for (const tool of tools) {
    try {
      if (specManager?.registerTool) {
        void Promise.resolve(
          specManager.registerTool(
            {
              name: tool.name,
              naturalLanguageProperties: {
                title: tool.title,
                description: tool.description,
                inputSchema: tool.inputSchema,
                outputSchema: tool.outputSchema,
                annotations: tool.annotations,
              },
              execute: tool.execute,
            },
            { signal },
          ),
        ).catch(() => {});
      } else if (legacyContext?.registerTool) {
        void Promise.resolve(
          legacyContext.registerTool(
            {
              name: tool.name,
              title: tool.title,
              description: tool.description,
              inputSchema: tool.inputSchema,
              annotations: tool.annotations,
              execute: tool.execute,
            },
            { signal },
          ),
        ).catch(() => {});
      }
    } catch {
      /* Ignore browsers with partial experimental WebMCP implementations. */
    }
  }

  return () => controller.abort();
}
