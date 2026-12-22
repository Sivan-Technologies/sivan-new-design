import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import {
  buildStagingUrl,
  isUuidV4,
  validateCredential,
  validateJsonBody,
  type AuthMode,
} from "@/lib/docs-tester";

const requestSchema = z.object({
  method: z.enum(["GET", "POST", "PUT", "PATCH", "DELETE"]),
  path: z.string().min(1).max(2_048),
  body: z.string().max(100_000).optional(),
  auth: z.enum(["api-key", "bearer-key", "bearer-token", "identity-secret", "none"]),
  credential: z.string().max(4_096).optional(),
  idempotencyKey: z.string().max(100).optional(),
});

function errorResponse(message: string, status: number): Response {
  return Response.json(
    { error: message },
    { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } },
  );
}

export const Route = createFileRoute("/api/docs-tester")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const origin = request.headers.get("origin");
        if (origin && origin !== new URL(request.url).origin) {
          return errorResponse("Cross-site requests are not allowed.", 403);
        }
        const contentLength = Number(request.headers.get("content-length") ?? 0);
        if (contentLength > 110_000) {
          return errorResponse("The request is too large for the documentation tester.", 413);
        }

        let input: unknown;
        try {
          input = await request.json();
        } catch {
          return errorResponse("Send a valid JSON request.", 400);
        }
        const parsed = requestSchema.safeParse(input);
        if (!parsed.success) {
          return errorResponse("Check the method, path, body and credential.", 400);
        }

        const data = parsed.data;
        const auth = data.auth as AuthMode;
        const credential = data.credential?.trim() ?? "";
        const credentialError = validateCredential(auth, credential);
        if (credentialError) return errorResponse(credentialError, 400);
        if (data.method === "GET" && data.body) {
          return errorResponse("GET requests cannot include a body.", 400);
        }
        const bodyError = validateJsonBody(data.body ?? "");
        if (bodyError) return errorResponse(bodyError, 400);
        if (data.idempotencyKey && !isUuidV4(data.idempotencyKey)) {
          return errorResponse("The idempotency key must be a UUID v4.", 400);
        }

        let url: string;
        try {
          url = buildStagingUrl(data.path);
        } catch (error) {
          return errorResponse(error instanceof Error ? error.message : "Invalid API path.", 400);
        }

        const headers = new Headers({ Accept: "application/json" });
        if (data.body && data.method !== "GET") headers.set("Content-Type", "application/json");
        if (auth === "api-key") headers.set("X-Sivan-Api-Key", credential);
        if (auth === "bearer-key" || auth === "bearer-token") {
          headers.set("Authorization", `Bearer ${credential}`);
        }
        if (auth === "identity-secret") {
          headers.set("x-sivan-identity-link-secret", credential);
        }
        if (data.idempotencyKey) {
          headers.set("X-Idempotency-Key", data.idempotencyKey);
          headers.set("Idempotency-Key", data.idempotencyKey);
        }

        try {
          const upstream = await fetch(url, {
            method: data.method,
            headers,
            ...(data.body && data.method !== "GET" ? { body: data.body } : {}),
            redirect: "manual",
            signal: AbortSignal.timeout(30_000),
          });
          const responseHeaders = new Headers({
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
          });
          const contentType = upstream.headers.get("content-type");
          if (upstream.status === 503) {
            const suspendedHeader = upstream.headers.get("x-render-routing") === "suspend";
            if (suspendedHeader || contentType?.includes("text/html")) {
              const rawText = await upstream.text().catch(() => "");
              if (suspendedHeader || rawText.includes("This service has been suspended")) {
                return Response.json(
                  {
                    error: "STAGING_SUSPENDED",
                    message:
                      "Staging API (https://api-staging.sivantech.online) is currently suspended or offline (HTTP 503). Switch to Simulate mode to inspect documented responses.",
                  },
                  { status: 503, headers: responseHeaders },
                );
              }
              if (contentType) responseHeaders.set("Content-Type", contentType);
              return new Response(rawText, { status: upstream.status, headers: responseHeaders });
            }
          }
          if (contentType) responseHeaders.set("Content-Type", contentType);
          return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
        } catch (error) {
          const timedOut = error instanceof Error && error.name === "TimeoutError";
          console.error(
            "Documentation tester staging request failed",
            error instanceof Error ? error.name : "Unknown error",
          );
          return errorResponse(
            timedOut
              ? "The staging API did not respond within 30 seconds."
              : "The staging API could not be reached. Try again shortly.",
            timedOut ? 504 : 502,
          );
        }
      },
    },
  },
});
