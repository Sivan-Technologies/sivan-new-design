export type AssistantStreamEvent =
  { kind: "delta"; text: string } | { kind: "done" } | { kind: "error" } | { kind: "ignore" };

export function parseGatewayEvent(block: string): AssistantStreamEvent {
  let eventName = "";
  const data: string[] = [];

  for (const line of block.split(/\r?\n/)) {
    if (line.startsWith("event:")) eventName = line.slice(6).trim();
    if (line.startsWith("data:")) data.push(line.slice(5).trimStart());
  }

  const payload = data.join("\n");
  if (!payload) return { kind: "ignore" };
  if (payload === "[DONE]") return { kind: "done" };

  let record: unknown;
  try {
    record = JSON.parse(payload);
  } catch {
    return { kind: "error" };
  }

  if (!record || typeof record !== "object") return { kind: "ignore" };
  const event = record as {
    type?: unknown;
    delta?: unknown;
    error?: unknown;
  };
  const type = typeof event.type === "string" ? event.type : eventName;

  if (
    eventName === "error" ||
    type === "error" ||
    type === "response.failed" ||
    type === "response.error" ||
    event.error != null
  ) {
    return { kind: "error" };
  }
  if (type === "response.output_text.delta" && typeof event.delta === "string") {
    return { kind: "delta", text: event.delta };
  }
  if (type === "response.completed") return { kind: "done" };
  return { kind: "ignore" };
}
