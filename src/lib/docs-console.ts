import { docPages } from "./docs-content";
import {
  findDocumentedResponse,
  getDocumentedRequest,
  type DocumentedResponse,
  type RequestExample,
} from "./docs-code";
import { getDocumentedPath } from "./docs-tester";

export type ConsoleEndpoint = {
  id: string;
  method: string;
  path: string;
  title: string;
  group: string;
  pageSlug: string;
  pageTitle: string;
  sectionId?: string;
  request: RequestExample;
  sample?: DocumentedResponse;
};

function shortHash(value: string): string {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index++) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

export function consoleEndpointId(request: RequestExample): string {
  const method = request.method.toUpperCase();
  const path = getDocumentedPath(request.url);
  const slug = path
    .replace(/^\/api\/?/, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 64);
  return `${method.toLowerCase()}-${slug || "root"}-${shortHash(`${method} ${path}`)}`;
}

function buildConsoleCatalog(): ConsoleEndpoint[] {
  const endpoints: ConsoleEndpoint[] = [];
  const seen = new Set<string>();

  for (const page of docPages) {
    let section: { id: string; text: string } | undefined;
    for (let index = 0; index < page.blocks.length; index++) {
      const block = page.blocks[index];
      if (!block) continue;
      if (block.type === "h2") {
        section = { id: block.id, text: block.text };
        continue;
      }
      if (block.type !== "code") continue;
      const request = getDocumentedRequest(page.blocks, index);
      if (!request) continue;
      const id = consoleEndpointId(request);
      if (seen.has(id)) continue;
      seen.add(id);
      const sample = findDocumentedResponse(page.blocks, index, request.body !== undefined);
      endpoints.push({
        id,
        method: request.method.toUpperCase(),
        path: getDocumentedPath(request.url),
        title: section?.text ?? page.title,
        group: page.group,
        pageSlug: page.slug,
        pageTitle: page.title,
        ...(section ? { sectionId: section.id } : {}),
        request,
        ...(sample ? { sample } : {}),
      });
    }
  }
  return endpoints;
}

export const consoleEndpoints = buildConsoleCatalog();

export function filterConsoleEndpoints(query: string): ConsoleEndpoint[] {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return consoleEndpoints;
  return consoleEndpoints.filter((endpoint) => {
    const searchable = [
      endpoint.method,
      endpoint.path,
      endpoint.title,
      endpoint.group,
      endpoint.pageTitle,
      endpoint.request.body ?? "",
    ]
      .join(" ")
      .toLowerCase();
    return terms.every((term) => searchable.includes(term));
  });
}
