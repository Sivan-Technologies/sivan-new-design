import { API_BASE } from "./docs-content";

export type RequestExample = {
  url: string;
  method: string;
  headers: Record<string, string>;
  body?: string;
};
export type CodeExample = { label: string; lang: string; code: string };

export function parseCurl(code: string): RequestExample | undefined {
  const flattened = code.replace(/\\\r?\n/g, " ");
  const url = flattened.match(/^curl\s+(https:\/\/\S+)/)?.[1];
  if (!url) return;
  const headers: Record<string, string> = {};
  for (const match of flattened.matchAll(/(?:-H|--header)\s+["']([^"']+)["']/g)) {
    const header = match[1];
    if (!header) continue;
    const colon = header.indexOf(":");
    if (colon > 0) headers[header.slice(0, colon)] = header.slice(colon + 1).trim();
  }
  const body = flattened.match(/(?:-d|--data)\s+'([^']*)'/)?.[1];
  const method = flattened.match(/(?:-X|--request)\s+(\w+)/)?.[1] ?? (body ? "POST" : "GET");
  return { url, method, headers, ...(body ? { body } : {}) };
}

export function parseHttp(code: string, body?: string): RequestExample | undefined {
  const lines = code.split("\n");
  const first = lines.shift()?.match(/^(GET|POST|PUT|PATCH|DELETE) (\/\S+)$/);
  const method = first?.[1];
  const path = first?.[2];
  if (!method || !path || lines.some((line) => /^(GET|POST|PUT|PATCH|DELETE) /.test(line))) return;
  const headers: Record<string, string> = {};
  for (const line of lines) {
    const colon = line.indexOf(":");
    if (colon > 0) headers[line.slice(0, colon)] = line.slice(colon + 1).trim();
  }
  const requestBody = method === "GET" ? undefined : body;
  if (requestBody) headers["Content-Type"] = "application/json";
  return {
    url: `${API_BASE}${path}`,
    method,
    headers,
    ...(requestBody ? { body: requestBody } : {}),
  };
}

export function requestExamples(request: RequestExample): CodeExample[] {
  const { url, method, headers, body } = request;
  const tsHeaders = JSON.stringify(headers, null, 2);
  const pythonHeaders = JSON.stringify(headers, null, 2);
  const curl = [
    `curl '${url}'`,
    `  -X ${method}`,
    ...Object.entries(headers).map(([key, value]) => `  -H '${key}: ${value}'`),
    ...(body ? [`  --data '${body}'`] : []),
  ].join(" \\\n");
  const ts = `// Node.js 18+. Set credentials and replace path placeholders on your server.\nconst response = await fetch(${JSON.stringify(url)}, {\n  method: ${JSON.stringify(method)},\n  headers: ${tsHeaders.replace(/\n/g, "\n  ")},${body ? `\n  body: ${JSON.stringify(body)},` : ""}\n});\n\nif (!response.ok) {\n  throw new Error(\`Sivan API \${response.status}: \${await response.text()}\`);\n}\nconsole.log(await response.json());`;
  const python = `# pip install requests\n# Set credentials and replace path placeholders on your server.\nimport requests\n\nresponse = requests.request(\n    ${JSON.stringify(method)},\n    ${JSON.stringify(url)},\n    headers=${pythonHeaders.replace(/\n/g, "\n    ")},${body ? `\n    data=${JSON.stringify(body)},` : ""}\n    timeout=30,\n)\nresponse.raise_for_status()\nprint(response.json())`;
  return [
    { label: "cURL", lang: "bash", code: curl },
    { label: "TypeScript", lang: "ts", code: ts },
    { label: "Python", lang: "python", code: python },
  ];
}

export type DocumentedResponse = { status: number; body: string };

type ResponseBlock = { type: string; lang?: string; code?: string; text?: string };

export function getDocumentedRequest(
  blocks: ResponseBlock[],
  index: number,
): RequestExample | undefined {
  const block = blocks[index];
  if (block?.type !== "code" || !block.code) return;
  if (block.lang === "bash") return parseCurl(block.code);
  if (block.lang !== "http") return;
  const next = blocks[index + 1];
  return parseHttp(
    block.code,
    next?.type === "code" && next.lang === "json" ? next.code : undefined,
  );
}

export function findDocumentedResponse(
  blocks: ResponseBlock[],
  index: number,
  hasRequestBody: boolean,
): DocumentedResponse | undefined {
  let status = 200;
  let skippedBody = !hasRequestBody;
  for (let i = index + 1; i < Math.min(blocks.length, index + 8); i++) {
    const block = blocks[i];
    if (!block || block.type === "h2" || (block.type === "code" && block.lang === "http")) return;
    if (block.type === "p") {
      const match = block.text?.match(/Response (\d{3})/);
      if (match?.[1]) status = Number(match[1]);
      continue;
    }
    if (block.type === "code" && block.lang === "json" && block.code) {
      if (!skippedBody) {
        skippedBody = true;
        continue;
      }
      // Consecutive utility examples can be alternative inputs, not a response.
      const input = blocks[index + 1];
      if (hasRequestBody && input?.code) {
        try {
          const inputKeys = Object.keys(JSON.parse(input.code));
          const outputKeys = Object.keys(JSON.parse(block.code));
          if (inputKeys.length && inputKeys.every((key) => outputKeys.includes(key))) continue;
        } catch {
          return;
        }
      }
      return { status, body: block.code };
    }
  }
  return;
}
