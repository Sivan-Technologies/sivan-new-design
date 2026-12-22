import type { DocumentedResponse, RequestExample } from "./docs-code";

export const STAGING_API_BASE = "https://api-staging.sivantech.online";

export type AuthMode = "api-key" | "bearer-key" | "bearer-token" | "identity-secret" | "none";
export type SimulationScenario = "success" | "unauthorized" | "validation";

export type TesterResult = {
  source: "simulation" | "live";
  status: number | null;
  statusText: string;
  body: string;
  durationMs: number;
  note: string;
};

function headerValue(request: RequestExample, name: string): string | undefined {
  const key = Object.keys(request.headers).find((header) => header.toLowerCase() === name);
  return key ? request.headers[key] : undefined;
}

export function getAuthMode(request: RequestExample): AuthMode {
  if (headerValue(request, "x-sivan-api-key") !== undefined) return "api-key";
  const authorization = headerValue(request, "authorization");
  if (authorization !== undefined) {
    return /<TOKEN>|<USER_JWT>/i.test(authorization) ? "bearer-token" : "bearer-key";
  }
  if (headerValue(request, "x-sivan-identity-link-secret") !== undefined) {
    return "identity-secret";
  }
  return "none";
}

export function usesIdempotencyKey(request: RequestExample): boolean {
  return headerValue(request, "x-idempotency-key") !== undefined;
}

export function getDocumentedPath(url: string): string {
  const parsed = new URL(url);
  return `${decodeURIComponent(parsed.pathname)}${parsed.search}`;
}

export function buildStagingUrl(path: string): string {
  let decoded: string;
  try {
    decoded = decodeURIComponent(path);
  } catch {
    throw new Error("Enter a valid API path.");
  }
  if (
    !path.startsWith("/api/") ||
    path.length > 2_048 ||
    decoded.includes("..") ||
    decoded.includes("\\") ||
    /[\u0000-\u0020<>]/.test(decoded) ||
    /\{[^}]*\}|:[a-zA-Z]/.test(decoded)
  ) {
    throw new Error("Use a path starting with /api/ on the Sivan staging API.");
  }
  const url = new URL(path, STAGING_API_BASE);
  if (url.origin !== STAGING_API_BASE || !url.pathname.startsWith("/api/")) {
    throw new Error("Live tests can only use the Sivan staging API.");
  }
  return url.toString();
}

export function validateCredential(mode: AuthMode, credential: string): string | undefined {
  const value = credential.trim();
  if (mode === "none") return undefined;
  if (value.startsWith("sk_live_")) {
    return "Use a staging credential. Live keys are not accepted.";
  }
  if (!value) {
    if (mode === "bearer-token") return "Enter a staging user token.";
    if (mode === "identity-secret") return "Enter your staging identity link secret.";
    return "Enter a test API key.";
  }
  if ((mode === "api-key" || mode === "bearer-key") && !value.startsWith("sk_test_")) {
    return "Use a test key starting with sk_test_. Live keys are not accepted.";
  }
  return undefined;
}

export function validateJsonBody(body: string): string | undefined {
  if (!body.trim()) return undefined;
  try {
    JSON.parse(body);
    return undefined;
  } catch {
    return "The request body must be valid JSON.";
  }
}

export function isUuidV4(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export function simulateApiResponse(
  sample: DocumentedResponse | undefined,
  scenario: SimulationScenario,
): TesterResult {
  if (scenario === "success") {
    if (!sample) {
      return {
        source: "simulation",
        status: null,
        statusText: "NO DOCUMENTED SAMPLE",
        body: "",
        durationMs: 0,
        note: "This request has no success response example in the documentation. No request was sent.",
      };
    }
    return {
      source: "simulation",
      status: sample.status,
      statusText: "SIMULATED",
      body: sample.body,
      durationMs: 0,
      note: "Documented sample response. No request was sent.",
    };
  }

  const unauthorized = scenario === "unauthorized";
  return {
    source: "simulation",
    status: unauthorized ? 401 : 422,
    statusText: unauthorized ? "UNAUTHORIZED" : "VALIDATION ERROR",
    body: JSON.stringify(
      {
        simulation: true,
        error: {
          code: unauthorized ? "UNAUTHORIZED" : "VALIDATION_ERROR",
          message: unauthorized
            ? "Check the staging credential."
            : "Check the request fields and values.",
        },
      },
      null,
      2,
    ),
    durationMs: 0,
    note: "Docs-only error preview. It demonstrates the tester state, not the API's error schema. No request was sent.",
  };
}

export function formatResponseBody(text: string): string {
  if (!text) return "(The response body is empty.)";
  try {
    return JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    return text;
  }
}
