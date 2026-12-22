import { useId, useState } from "react";
import { AlertTriangle, LoaderCircle, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DocumentedResponse, RequestExample } from "@/lib/docs-code";
import {
  formatResponseBody,
  buildStagingUrl,
  getAuthMode,
  getDocumentedPath,
  simulateApiResponse,
  STAGING_API_BASE,
  isUuidV4,
  validateCredential,
  validateJsonBody,
  type SimulationScenario,
  type TesterResult,
  type AuthMode,
} from "@/lib/docs-tester";

const credentialLabels = {
  "api-key": "Test API key (X-Sivan-Api-Key)",
  "bearer-key": "Test API key (Bearer)",
  "bearer-token": "Staging user token (Bearer)",
  "identity-secret": "Staging identity link secret",
  none: "",
} as const;

export function ApiTester({
  request,
  sample,
  variant = "inline",
}: {
  request: RequestExample;
  sample?: DocumentedResponse | undefined;
  variant?: "inline" | "console";
}) {
  const id = useId();
  const documentedAuth = getAuthMode(request);
  const [auth, setAuth] = useState<AuthMode>(documentedAuth);
  const [mode, setMode] = useState<"simulate" | "live">("simulate");
  const [scenario, setScenario] = useState<SimulationScenario>("success");
  const [path, setPath] = useState(getDocumentedPath(request.url));
  const [body, setBody] = useState(request.body ? formatResponseBody(request.body) : "");
  const [credential, setCredential] = useState("");
  const [inputError, setInputError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<TesterResult>();
  const [idempotencyKey, setIdempotencyKey] = useState("");
  const hasBody = request.method !== "GET";

  async function run() {
    setInputError(undefined);
    if (mode === "simulate") {
      setResult(simulateApiResponse(sample, scenario));
      return;
    }
    const error =
      (hasBody ? validateJsonBody(body) : undefined) ?? validateCredential(auth, credential);
    if (error) {
      setInputError(error);
      return;
    }
    try {
      buildStagingUrl(path);
    } catch (error) {
      setInputError(error instanceof Error ? error.message : "Check the staging path.");
      return;
    }
    const key = hasBody ? idempotencyKey || crypto.randomUUID() : "";
    if (key && !isUuidV4(key)) {
      setInputError("The idempotency key must be a UUID v4.");
      return;
    }
    if (hasBody) setIdempotencyKey(key);
    setBusy(true);
    const started = performance.now();
    try {
      const response = await fetch("/api/docs-tester", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method: request.method,
          path,
          auth,
          ...(hasBody && body.trim() ? { body } : {}),
          ...(credential ? { credential } : {}),
          ...(key ? { idempotencyKey: key } : {}),
        }),
      });
      const text = await response.text();
      setResult({
        source: "live",
        status: response.status,
        statusText: response.ok ? "OK" : "ERROR",
        body: formatResponseBody(text),
        durationMs: Math.round(performance.now() - started),
        note: `Live staging test. HTTP ${response.status}. Your credential was not saved.`,
      });
    } catch {
      setResult({
        source: "live",
        status: null,
        statusText: "NETWORK ERROR",
        body: "",
        durationMs: Math.round(performance.now() - started),
        note: "The tester could not reach the docs server. Check your connection.",
      });
    } finally {
      setBusy(false);
    }
  }

  const isError = result && (result.status === null || result.status >= 400);
  const field =
    "w-full rounded-[10px] border border-input bg-background px-3 py-2 font-mono text-[13px] focus-visible:outline-2 focus-visible:outline-ring";

  return (
    <div className={`space-y-4 ${variant === "console" ? "p-5" : "p-4"}`}>
      <div role="radiogroup" aria-label="Tester mode" className="flex flex-wrap gap-2">
        {(["simulate", "live"] as const).map((m) => (
          <Button
            key={m}
            type="button"
            role="radio"
            aria-checked={mode === m}
            size="sm"
            variant={mode === m ? "secondary" : "ghost"}
            disabled={busy}
            onClick={() => {
              setMode(m);
              setResult(undefined);
              setInputError(undefined);
            }}
          >
            {m === "simulate" ? "Simulate" : "Live staging"}
          </Button>
        ))}
      </div>

      {mode === "simulate" ? (
        <div className="space-y-1">
          <label htmlFor={`${id}-scenario`} className="text-xs font-semibold">
            Scenario
          </label>
          <select
            id={`${id}-scenario`}
            value={scenario}
            onChange={(e) => setScenario(e.target.value as SimulationScenario)}
            className={field}
          >
            <option value="success">Documented success response</option>
            <option value="unauthorized">Error preview: 401</option>
            <option value="validation">Error preview: 422</option>
          </select>
        </div>
      ) : (
        <>
          <p className="flex gap-2 rounded-[12px] border border-warning/40 bg-warning/10 px-3 py-2 text-xs leading-5">
            <AlertTriangle size={14} className="mt-0.5 shrink-0 text-warning" />
            Real request to {STAGING_API_BASE}. Production and sk_live_ keys are blocked. Use
            staging credentials and test users only. Credentials are sent through this docs server
            to Sivan staging, never saved. Replace placeholders like :userId first.
          </p>
          <div className="space-y-1">
            <label htmlFor={`${id}-path`} className="text-xs font-semibold">
              {request.method} path
            </label>
            <input
              id={`${id}-path`}
              value={path}
              onChange={(e) => setPath(e.target.value)}
              className={field}
              spellCheck={false}
            />
          </div>
          {documentedAuth === "none" && (
            <div className="space-y-1">
              <label htmlFor={`${id}-auth`} className="text-xs font-semibold">
                Authentication
              </label>
              <select
                id={`${id}-auth`}
                value={auth}
                onChange={(e) => setAuth(e.target.value as AuthMode)}
                className={field}
              >
                <option value="none">None</option>
                <option value="api-key">Test API key (X-Sivan-Api-Key)</option>
                <option value="bearer-key">Test API key (Bearer)</option>
                <option value="bearer-token">Staging user token (Bearer)</option>
              </select>
              <p className="text-xs text-muted-foreground">
                This example omits authentication. Select the credential required by your endpoint.
              </p>
            </div>
          )}
          {auth !== "none" && (
            <div className="space-y-1">
              <label htmlFor={`${id}-cred`} className="text-xs font-semibold">
                {credentialLabels[auth]}
              </label>
              <input
                id={`${id}-cred`}
                type="password"
                autoComplete="off"
                value={credential}
                onChange={(e) => setCredential(e.target.value)}
                placeholder={auth === "api-key" || auth === "bearer-key" ? "sk_test_..." : ""}
                className={field}
              />
            </div>
          )}
          {hasBody && (
            <div className="space-y-4">
              <div className="space-y-1">
                <label htmlFor={`${id}-body`} className="text-xs font-semibold">
                  Request body (JSON)
                </label>
                <textarea
                  id={`${id}-body`}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  rows={Math.min(12, Math.max(4, body.split("\n").length))}
                  className={field}
                  spellCheck={false}
                />
              </div>
              <div className="space-y-1">
                <label htmlFor={`${id}-idem`} className="text-xs font-semibold">
                  Idempotency key
                </label>
                <input
                  id={`${id}-idem`}
                  value={idempotencyKey}
                  onChange={(e) => setIdempotencyKey(e.target.value)}
                  placeholder="Generated on first send"
                  className={field}
                />
                <p className="text-xs text-muted-foreground">
                  Retained for retries. Use a new UUID v4 for a new operation.
                </p>
              </div>
            </div>
          )}
        </>
      )}

      {inputError && (
        <p role="alert" className="text-xs text-destructive">
          {inputError}
        </p>
      )}

      <Button type="button" size="sm" onClick={run} disabled={busy}>
        {busy ? <LoaderCircle className="animate-spin" /> : <Play />}
        {mode === "simulate" ? "Run simulation" : "Send request"}
      </Button>

      {result && (
        <div
          aria-live="polite"
          className={`overflow-hidden rounded-[14px] border ${isError ? "border-destructive/60" : "border-success/50"}`}
        >
          <div
            className={`flex flex-wrap items-center gap-3 px-3 py-2 font-mono text-xs ${isError ? "bg-destructive/10 text-destructive" : "bg-success/10 text-success"}`}
          >
            <span data-testid="tester-status">
              {result.status ?? "-"} {result.statusText}
            </span>
            {result.source === "live" && <span>{result.durationMs} ms</span>}
          </div>
          <p className="px-3 pt-2 text-xs text-muted-foreground">{result.note}</p>
          {result.body && (
            <pre className="max-h-80 overflow-auto p-3 font-mono text-[13px] leading-6">
              <code>{result.body}</code>
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
