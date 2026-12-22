import type { Block } from "@/lib/docs-content";
import { CodeBlock } from "./CodeBlock";
import { findDocumentedResponse, parseHttp, requestExamples } from "@/lib/docs-code";
import { Link } from "@tanstack/react-router";
import { Link as LinkIcon } from "lucide-react";

export function DocBody({ blocks, slug }: { blocks: Block[]; slug?: string }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.type) {
          case "p":
            return (
              <p key={i} className="my-4 leading-7 text-foreground/90">
                {b.text}
              </p>
            );
          case "h2":
            return (
              <h2
                key={i}
                id={b.id}
                className="doc-h2 group mt-12 mb-3 flex scroll-mt-24 items-start gap-2 font-display text-xl font-bold tracking-[-0.01em] first:mt-0"
              >
                {b.text}
                {slug && (
                  <Link
                    to="/$slug"
                    params={{ slug }}
                    hash={b.id}
                    aria-label={`Link to ${b.text}`}
                    title={`Link to ${b.text}`}
                    className="mt-1 shrink-0 text-muted-foreground opacity-50 hover:text-primary group-hover:opacity-100"
                  >
                    <LinkIcon size={16} />
                  </Link>
                )}
              </h2>
            );
          case "code": {
            const next = blocks[i + 1];
            const request =
              b.lang === "http"
                ? parseHttp(
                    b.code,
                    next?.type === "code" && next.lang === "json" ? next.code : undefined,
                  )
                : undefined;
            const sample = request
              ? findDocumentedResponse(blocks, i, request.body !== undefined)
              : undefined;
            return (
              <CodeBlock
                key={i}
                code={b.code}
                lang={b.lang}
                {...(request ? { examples: requestExamples(request), request } : {})}
                {...(sample ? { sample } : {})}
              />
            );
          }
          case "list":
            return (
              <ul key={i} className="my-4 space-y-2">
                {b.items.map((t) => (
                  <li key={t} className="flex gap-3 text-sm leading-6">
                    <span className="mt-[7px] h-2 w-2 shrink-0 rounded-[3px] bg-linear-to-br from-[#00eaff] to-[#04f086]" />
                    {t}
                  </li>
                ))}
              </ul>
            );
          case "note":
            return (
              <div
                key={i}
                className="my-5 rounded-[14px] border border-[#cfe4e9] bg-[#f4fbfd] px-4 py-3 text-sm leading-6"
              >
                {b.text}
              </div>
            );
          case "table":
            return (
              <div key={i} className="my-5 overflow-x-auto rounded-[12px] border border-[#d7e8ec]">
                <table className="w-full text-sm">
                  <thead>
                    <tr>
                      {b.head.map((h) => (
                        <th
                          key={h}
                          className="bg-[#05202a] px-4 py-3 text-left font-display text-[12px] font-bold text-white"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r, ri) => (
                      <tr key={ri} className="border-b border-[#d7e8ec] even:bg-[#f4fbfd] last:border-0">
                        {r.map((c, ci) => (
                          <td
                            key={ci}
                            className={`px-4 py-3 ${ci === 0 ? "font-mono text-[13px]" : ""}`}
                          >
                            {c}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
        }
      })}
    </>
  );
}
