import { describe, expect, it } from "vitest";
import { searchDocs } from "@/lib/docs-search";
import { parseCurl, parseHttp, requestExamples } from "@/lib/docs-code";

describe("documentation discovery", () => {
  it("finds a parameter inside its documented section", () => {
    expect(
      searchDocs("cngnAmount").some(
        (entry) => entry.slug === "cngn-payouts" && entry.id === "create",
      ),
    ).toBe(true);
  });
  it("finds wallet provisioning by endpoint", () => {
    expect(
      searchDocs("/api/users/:userId/wallets").some(
        (entry) => entry.slug === "embedded-wallets" && entry.id === "provision",
      ),
    ).toBe(true);
  });
  it("returns no results for an unknown endpoint", () => {
    expect(searchDocs("nonexistent_endpoint_xyz")).toEqual([]);
  });
});

describe("request examples", () => {
  it("preserves the quickstart URL and developer auth header in every language", () => {
    const request = parseCurl(
      'curl https://api.sivantech.online/api/v1/developer/balance/usr_dev_12345 \\\n -H "X-Sivan-Api-Key: sk_test_..."',
    );
    expect(request?.method).toBe("GET");
    if (!request) throw new Error("Missing request");
    for (const example of requestExamples(request)) {
      expect(example.code).toContain(
        "https://api.sivantech.online/api/v1/developer/balance/usr_dev_12345",
      );
      expect(example.code).toContain("X-Sivan-Api-Key");
    }
  });
  it("includes the documented wallet payload in POST examples", () => {
    const request = parseHttp(
      "POST /api/users/:userId/wallets\nAuthorization: Bearer sk_live_...",
      '{"chain":"solana"}',
    );
    expect(request?.body).toBe('{"chain":"solana"}');
    expect(request?.headers["Authorization"]).toBe("Bearer sk_live_...");
    expect(request?.headers["Content-Type"]).toBe("application/json");
  });
  it("never sends a GET response as a request body", () => {
    expect(parseHttp("GET /api/balances/unified", '{"data":{}}')?.body).toBeUndefined();
  });
  it("does not convert ambiguous multi-endpoint blocks", () => {
    expect(
      parseHttp("GET /api/paystack/banks?q=gtbank\nPOST /api/ngn/resolve-account"),
    ).toBeUndefined();
  });
});
