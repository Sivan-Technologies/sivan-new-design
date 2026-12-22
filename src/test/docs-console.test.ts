import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { parseHttp } from "@/lib/docs-code";
import {
  consoleEndpointId,
  consoleEndpoints,
  filterConsoleEndpoints,
} from "@/lib/docs-console";
import { Route as DocsTesterRoute } from "@/routes/api/docs-tester";
import { routeTree } from "@/routeTree.gen";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("API Console catalog", () => {
  it("builds a unique catalog with clean paths and documented responses", () => {
    expect(consoleEndpoints.length).toBeGreaterThanOrEqual(35);
    expect(new Set(consoleEndpoints.map((endpoint) => endpoint.id)).size).toBe(
      consoleEndpoints.length,
    );
    expect(consoleEndpoints.every((endpoint) => endpoint.path.startsWith("/api/"))).toBe(true);
    expect(consoleEndpoints.every((endpoint) => !endpoint.path.includes("%7B"))).toBe(true);
    expect(consoleEndpoints.every((endpoint) => endpoint.sample !== undefined)).toBe(true);
  });

  it("indexes the latest Sivan Partner Ramp, Crypto Utilities, CCTP, and NGN endpoints", () => {
    for (const signature of [
      "GET /api/cctp/routes",
      "POST /api/cctp/quotes",
      "POST /api/v1/partner/ramp/quotes",
      "POST /api/v1/partner/ramp/orders",
      "GET /api/v1/partner/earnings",
      "POST /api/v1/business/flows/dispatch",
      "GET /api/v1/partner/utilities/capabilities",
      "GET /api/v1/partner/utilities/catalogue",
      "POST /api/v1/partner/utilities/quotes",
      "POST /api/v1/partner/utilities/orders/{id}/authorize",
      "GET /api/v1/partner/utilities/orders/{id}",
      "GET /api/utilities/crypto/capabilities",
      "GET /api/utilities/crypto/catalogue",
      "POST /api/utilities/crypto/quotes",
      "POST /api/utilities/crypto/orders/{id}/authorize",
      "GET /api/utilities/crypto/orders/{id}",
      "GET /api/ngn/banks",
      "GET /api/ngn/bank-account/resolve",
      "GET /api/ngn/quote",
      "POST /api/ngn/offramp/orders",
      "POST /api/users/:userId/ngn/bank-transfer",
    ]) {
      const [method, pathPrefix] = signature.split(" ");
      expect(
        consoleEndpoints.some(
          (endpoint) => endpoint.method === method && endpoint.path.startsWith(pathPrefix!),
        ),
        `Expected ${signature} in consoleEndpoints`,
      ).toBe(true);
    }
  });

  it("uses the same prefilled endpoint ID as an inline request", () => {
    const request = parseHttp("POST /api/agreements\nAuthorization: Bearer <TOKEN>", "{}");
    expect(request).toBeDefined();
    if (!request) return;
    const id = consoleEndpointId(request);
    expect(consoleEndpoints.some((endpoint) => endpoint.id === id)).toBe(true);
  });

  it("finds endpoints by path, method and request fields", () => {
    expect(
      filterConsoleEndpoints("cngnAmount").some((endpoint) => endpoint.pageSlug === "cngn-payouts"),
    ).toBe(true);
    expect(filterConsoleEndpoints("GET /api/cctp/routes")).toHaveLength(1);
    expect(filterConsoleEndpoints("not_a_documented_endpoint")).toEqual([]);
  });

  it("matches the /console route in the router tree", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const matches = router.matchRoutes("/console");
    expect(matches.at(-1)?.routeId).toBe("/console");
  });
});

describe("/api/docs-tester server handler", () => {
  it("forwards staging requests with both idempotency headers and maps suspended staging 503 cleanly", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response("This service has been suspended.", {
          status: 503,
          headers: { "content-type": "text/html", "x-render-routing": "suspend" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ enabled: true }), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
      );

    const handlers = DocsTesterRoute.options.server?.handlers as unknown as {
      POST: (ctx: { request: Request }) => Promise<Response>;
    };
    const postHandler = handlers.POST;

    const suspendedRes = await postHandler({
      request: new Request("https://docs.sivantech.online/api/docs-tester", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          origin: "https://docs.sivantech.online",
        },
        body: JSON.stringify({
          method: "GET",
          path: "/api/cctp/routes",
          auth: "none",
        }),
      }),
    });

    expect(suspendedRes.status).toBe(503);
    const suspendedBody = (await suspendedRes.json()) as { error: string; message: string };
    expect(suspendedBody.error).toBe("STAGING_SUSPENDED");
    expect(suspendedBody.message).toContain("Simulate mode");

    const okRes = await postHandler({
      request: new Request("https://docs.sivantech.online/api/docs-tester", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          origin: "https://docs.sivantech.online",
        },
        body: JSON.stringify({
          method: "POST",
          path: "/api/v1/partner/ramp/orders",
          auth: "api-key",
          credential: "sk_test_demo",
          body: '{"quoteId":"prq_1","customerId":"cust_1"}',
          idempotencyKey: "9b2c1a40-1122-4455-8899-aabbccddeeff",
        }),
      }),
    });

    expect(okRes.status).toBe(200);
    const [, upstreamInit] = fetchMock.mock.calls[1]!;
    const upstreamHeaders = upstreamInit?.headers as Headers;
    expect(upstreamHeaders.get("X-Sivan-Api-Key")).toBe("sk_test_demo");
    expect(upstreamHeaders.get("X-Idempotency-Key")).toBe("9b2c1a40-1122-4455-8899-aabbccddeeff");
    expect(upstreamHeaders.get("Idempotency-Key")).toBe("9b2c1a40-1122-4455-8899-aabbccddeeff");
  });
});
