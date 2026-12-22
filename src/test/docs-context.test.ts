import { describe, expect, it } from "vitest";

import { DOCUMENTATION_CONTEXT, DOCUMENTATION_PAGE_LINKS } from "@/lib/docs-context";

describe("documentation assistant context", () => {
  it("includes the real cNGN payout endpoint and its page link", () => {
    expect(DOCUMENTATION_CONTEXT).toContain("POST /api/v1/cngn/payout-intents");
    expect(DOCUMENTATION_PAGE_LINKS).toContain("[Bank payouts](/cngn-payouts)");
  });

  it("includes the MCP endpoint and its page link", () => {
    expect(DOCUMENTATION_CONTEXT).toContain("https://api.sivantech.online/mcp");
    expect(DOCUMENTATION_PAGE_LINKS).toContain("[MCP server](/mcp)");
  });

  it("uses the documented bank payout timing", () => {
    expect(DOCUMENTATION_CONTEXT).toContain("under 1 to 2 minutes");
  });
});
