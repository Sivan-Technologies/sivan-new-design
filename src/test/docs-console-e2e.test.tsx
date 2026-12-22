import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiTester } from "@/components/docs/ApiTester";
import { filterConsoleEndpoints } from "@/lib/docs-console";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("API Tester interactive flow", () => {
  it("simulates success and error previews without network requests", () => {
    const endpoint = filterConsoleEndpoints("POST /api/utilities/crypto/quotes")[0];
    expect(endpoint).toBeDefined();
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    render(<ApiTester request={endpoint!.request} sample={endpoint!.sample} variant="console" />);

    fireEvent.click(screen.getByRole("button", { name: /run simulation/i }));
    expect(screen.getByTestId("tester-status")).toHaveTextContent("200 SIMULATED");
    expect(screen.getByText(/cu_ff2e98e9/)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Scenario"), { target: { value: "unauthorized" } });
    fireEvent.click(screen.getByRole("button", { name: /run simulation/i }));
    expect(screen.getByTestId("tester-status")).toHaveTextContent("401 UNAUTHORIZED");
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("rejects live production keys in client validation and posts valid staging requests", async () => {
    const endpoint = filterConsoleEndpoints("POST /api/v1/partner/ramp/orders")[0];
    expect(endpoint).toBeDefined();

    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ ok: true, id: "pro_test_1" }), { status: 201 }),
    );

    render(<ApiTester request={endpoint!.request} sample={endpoint!.sample} variant="console" />);
    fireEvent.click(screen.getByRole("radio", { name: /live staging/i }));

    fireEvent.change(screen.getByLabelText(/Test API key/i), {
      target: { value: "sk_live_secret" },
    });
    fireEvent.click(screen.getByRole("button", { name: /send request/i }));
    expect(screen.getByRole("alert")).toHaveTextContent("Live keys are not accepted.");
    expect(fetchMock).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/Test API key/i), {
      target: { value: "sk_test_demo_123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /send request/i }));

    await waitFor(() => {
      expect(screen.getByTestId("tester-status")).toHaveTextContent("201 OK");
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, init] = fetchMock.mock.calls[0]!;
    const sent = JSON.parse(String(init?.body));
    expect(sent.method).toBe("POST");
    expect(sent.path).toBe("/api/v1/partner/ramp/orders");
    expect(sent.idempotencyKey).toMatch(/^[0-9a-f-]{36}$/i);
  });
});
