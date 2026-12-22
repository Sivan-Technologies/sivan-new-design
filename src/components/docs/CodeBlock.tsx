import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, Copy, SquareTerminal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  parseCurl,
  requestExamples,
  type CodeExample,
  type DocumentedResponse,
  type RequestExample,
} from "@/lib/docs-code";
import { consoleEndpointId } from "@/lib/docs-console";
import { ApiTester } from "./ApiTester";

export function CodeBlock({
  code,
  lang,
  examples,
  request: documentedRequest,
  sample,
}: {
  code: string;
  lang: string;
  examples?: CodeExample[];
  request?: RequestExample;
  sample?: DocumentedResponse;
}) {
  const [copied, setCopied] = useState(false);
  const [selected, setSelected] = useState("cURL");
  const [copyError, setCopyError] = useState(false);
  const request = lang === "bash" ? parseCurl(code) : undefined;
  const variants =
    examples ??
    (request ? [{ label: "cURL", lang, code }, ...requestExamples(request).slice(1)] : []);
  const current = variants.find((variant) => variant.label === selected) ?? variants[0];
  const visibleCode = current?.code ?? code;
  const testRequest = documentedRequest ?? request;
  const trying = selected === "Try it" && testRequest;
  return (
    <div className="dark my-6 overflow-hidden rounded-[16px] bg-[#05202a] text-[#e8f7fa]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2">
        {variants.length > 0 ? (
          <Tabs
            value={trying ? "Try it" : (current?.label ?? selected)}
            onValueChange={(value) => {
              setSelected(value);
              setCopied(false);
            }}
          >
            <TabsList className="h-8">
              <TabsTrigger value="cURL" className="px-2 text-xs">
                cURL
              </TabsTrigger>
              <TabsTrigger value="TypeScript" className="px-2 text-xs">
                TypeScript
              </TabsTrigger>
              <TabsTrigger value="Python" className="px-2 text-xs">
                Python
              </TabsTrigger>
              {testRequest && (
                <TabsTrigger value="Try it" className="px-2 text-xs">
                  Try it
                </TabsTrigger>
              )}
            </TabsList>
          </Tabs>
        ) : (
          <span className="font-mono text-[10px] uppercase text-muted-foreground">{lang}</span>
        )}
        <div className="flex items-center gap-1">
          {testRequest && (
            <Button asChild variant="ghost" size="sm" className="h-7 px-2 text-xs text-muted-foreground">
              <Link
                to="/console"
                search={{ endpoint: consoleEndpointId(testRequest) }}
                title="Open in API Console"
              >
                <SquareTerminal size={13} />
                <span className="hidden sm:inline">Open in Console</span>
              </Link>
            </Button>
          )}
          {!trying && (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={copied ? "Copied code" : "Copy code"}
              title={copied ? "Copied" : "Copy code"}
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(visibleCode);
                  setCopyError(false);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                } catch {
                  setCopyError(true);
                }
              }}
              className={copied ? "text-success" : "text-muted-foreground"}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
            </Button>
          )}
        </div>
      </div>
      {copyError && (
        <p role="alert" className="px-4 pt-3 text-xs text-destructive">
          Clipboard unavailable. Select and copy the code below.
        </p>
      )}
      {trying ? (
        <ApiTester request={testRequest} sample={sample} />
      ) : (
        <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-6 text-card-foreground">
          <code>{visibleCode}</code>
        </pre>
      )}
    </div>
  );
}
