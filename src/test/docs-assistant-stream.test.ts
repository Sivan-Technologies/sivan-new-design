import { describe, expect, it } from "vitest";

import { parseGatewayEvent } from "@/lib/docs-assistant-stream";

describe("documentation assistant stream parsing", () => {
  it("reads a response text delta", () => {
    expect(
      parseGatewayEvent('data: {"type":"response.output_text.delta","delta":"Use POST"}'),
    ).toEqual({ kind: "delta", text: "Use POST" });
  });

  it("uses the SSE event name when the data has no type", () => {
    expect(parseGatewayEvent('event: response.output_text.delta\ndata: {"delta":"cNGN"}')).toEqual({
      kind: "delta",
      text: "cNGN",
    });
  });

  it("recognizes a terminal stream failure", () => {
    expect(parseGatewayEvent('event: error\ndata: {"error":{"message":"failed"}}')).toEqual({
      kind: "error",
    });
  });

  it("recognizes a completed response", () => {
    expect(parseGatewayEvent('data: {"type":"response.completed"}')).toEqual({ kind: "done" });
  });
});
