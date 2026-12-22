import { describe, expect, it } from "vitest";
import { parseHttp } from "@/lib/docs-code";
import {
  buildStagingUrl,
  formatResponseBody,
  getAuthMode,
  simulateApiResponse,
  validateCredential,
  validateJsonBody,
} from "@/lib/docs-tester";

describe("documentation API tester", () => {
  it("returns the exact documented success sample without making a request", () => {
    const sample = { status: 201, body: '{"id":"agr_123","status":"pending_payment"}' };
    const result = simulateApiResponse(sample, "success");
    expect(result.status).toBe(201);
    expect(result.body).toBe(sample.body);
    expect(result.note).toContain("No request was sent");
  });

  it("labels simulated errors as docs-only previews", () => {
    const result = simulateApiResponse(undefined, "unauthorized");
    expect(result.status).toBe(401);
    expect(result.note).toContain("not the API's error schema");
    expect(JSON.parse(result.body)).toMatchObject({ simulation: true });
  });

  it("explains when an endpoint has no documented success sample", () => {
    const result = simulateApiResponse(undefined, "success");
    expect(result.status).toBeNull();
    expect(result.note).toContain("no success response example");
  });

  it("accepts test keys and rejects live keys", () => {
    expect(validateCredential("api-key", "sk_test_docs")).toBeUndefined();
    expect(validateCredential("bearer-key", "sk_live_docs")).toContain(
      "Live keys are not accepted",
    );
    expect(validateCredential("bearer-token", "sk_live_docs")).toContain(
      "Live keys are not accepted",
    );
  });

  it("detects user-token authentication from the documented header", () => {
    const request = parseHttp("GET /api/balances/unified\nAuthorization: Bearer <TOKEN>");
    expect(request ? getAuthMode(request) : undefined).toBe("bearer-token");
  });

  it("locks live requests to the staging origin", () => {
    expect(buildStagingUrl("/api/v1/cngn/payout-intents?id=123")).toBe(
      "https://api-staging.sivantech.online/api/v1/cngn/payout-intents?id=123",
    );
    expect(() => buildStagingUrl("https://api.sivantech.online/api/balances")).toThrow();
    expect(() => buildStagingUrl("/api/%2e%2e/internal")).toThrow();
  });

  it("validates JSON before sending and formats JSON responses", () => {
    expect(validateJsonBody('{"amount":20}')).toBeUndefined();
    expect(validateJsonBody("{amount}")).toContain("valid JSON");
    expect(formatResponseBody('{"ok":true}')).toBe('{\n  "ok": true\n}');
  });
});

import { findDocumentedResponse } from "@/lib/docs-code";
describe("documented response lookup", () => {
  it("skips the request body and reads the stated status", () => {
    const blocks = [
      { type: "code", lang: "http", code: "POST /api/agreements" },
      { type: "code", lang: "json", code: '{"req":1}' },
      { type: "p", text: "Response 201 Created." },
      { type: "code", lang: "json", code: '{"res":1}' },
    ];
    expect(findDocumentedResponse(blocks, 0, true)).toEqual({ status: 201, body: '{"res":1}' });
  });
});

describe("tester input safety", () => {
  it("rejects unresolved path parameters", () => {
    expect(() => buildStagingUrl("/api/users/:userId/wallets")).toThrow();
    expect(() => buildStagingUrl("/api/v1/cngn/payout-intents/{id}")).toThrow();
  });
  it("does not mistake alternative utility inputs for a success response", () => {
    const blocks = [
      { type: "code", lang: "http", code: "POST /api/v1/cngn/utility-intents" },
      {
        type: "code",
        lang: "json",
        code: '{"serviceType":"airtime","amountNgn":100,"targetPayload":{}}',
      },
      {
        type: "code",
        lang: "json",
        code: '{"serviceType":"data","amountNgn":483,"targetPayload":{}}',
      },
    ];
    expect(findDocumentedResponse(blocks, 0, true)).toBeUndefined();
  });
});
