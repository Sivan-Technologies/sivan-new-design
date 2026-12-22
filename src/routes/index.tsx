import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { DocsShell } from "@/components/docs/DocsShell";
import { CodeBlock } from "@/components/docs/CodeBlock";
import { docPages } from "@/lib/docs-content";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sivan Ai Developer Documentation" },
      {
        name: "description",
        content:
          "Build with Sivan Ai. Multi-chain stablecoin rails, Cross-Chain USDC via CCTP V2, Naira and cNGN bank payouts, crypto utilities, Partner Ramp API, Service Agreements, embedded wallets and MCP tools.",
      },
      { property: "og:url", content: "https://docs.sivantech.online/" },
      { property: "og:title", content: "Sivan Ai Developer Documentation" },
      {
        property: "og:description",
        content:
          "Multi-chain stablecoin transfers, CCTP V2, Naira payouts, crypto utilities, Partner Ramp API, Service Agreements and MCP tools.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "https://docs.sivantech.online/og-image.png" },
      { property: "og:image:secure_url", content: "https://docs.sivantech.online/og-image.png" },
      { property: "og:image:type", content: "image/png" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "https://docs.sivantech.online/og-image.png" },
    ],
    links: [{ rel: "canonical", href: "https://docs.sivantech.online/" }],
  }),
  component: Index,
});

function Index() {
  return (
    <DocsShell>
      <div className="dark rounded-[26px] bg-[#05202a] p-7 text-white sm:p-12">
        <span className="inline-block rounded-full border-[1.5px] border-[#00eaff66] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#00eaff]">
          Developer documentation
        </span>
        <h1 className="mt-5 font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.04] tracking-[-0.03em]">
          Build payments with{" "}
          <span className="bg-linear-to-r from-[#00eaff] to-[#04f086] bg-clip-text text-transparent">
            Sivan Ai
          </span>
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-7 text-[#b9d3da]">
          Multi-chain USDC and stablecoin transfers, Cross-Chain USDC via Circle CCTP V2, Naira and
          cNGN bank payouts, crypto-to-utilities, Partner Ramp APIs, Service Agreements, embedded
          wallets, and MCP tools for AI agents.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/$slug"
            params={{ slug: "quickstart" }}
            className="inline-flex h-12 items-center gap-2 rounded-[14px] bg-[#00eaff] px-6 text-base font-bold text-[#05202a] transition-colors hover:bg-white"
          >
            Quickstart <ArrowRight size={17} />
          </Link>
          <Link
            to="/$slug"
            params={{ slug: "partner-ramp-api" }}
            className="inline-flex h-12 items-center rounded-[14px] border-2 border-[#b9d3da59] px-6 text-base font-bold text-white transition-colors hover:border-[#00eaff] hover:text-[#00eaff]"
          >
            Partner Ramp API
          </Link>
          <a
            href="mailto:support@sivantech.online?subject=API%20access"
            className="inline-flex h-12 items-center rounded-[14px] border-2 border-[#b9d3da59] px-6 text-base font-bold text-white transition-colors hover:border-[#00eaff] hover:text-[#00eaff]"
          >
            Request API access
          </a>
        </div>
      </div>
      <CodeBlock
        lang="bash"
        code={`curl https://api.sivantech.online/api/v1/cngn/payout-intents \\\n  -H "Authorization: Bearer sk_test_..." \\\n  -H "Content-Type: application/json" \\\n  -d '{"cngnAmount":2000,"accountNumber":"7061547699","bankCode":"100004"}'`}
      />
      <div className="mt-10 grid gap-3.5 sm:grid-cols-2">
        {docPages.map((p) => (
          <Link
            key={p.slug}
            to="/$slug"
            params={{ slug: p.slug }}
            className="group rounded-[18px] border-[1.5px] border-transparent bg-card p-6 shadow-[0_2px_24px_rgba(5,32,42,.07)] transition-colors hover:border-[#00eaff]"
          >
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#3d5a63]">
              {p.group}
            </p>
            <p className="mt-2 font-display text-lg font-bold tracking-[-0.01em] group-hover:text-[#067a8c]">
              {p.title}
            </p>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">{p.summary}</p>
          </Link>
        ))}
      </div>
      <div className="mt-10 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        {[
          ["150ms", "NUBAN deposit credit"],
          ["1 to 2 min", "Bank payout"],
          ["#10089", "ERC-8004 Celo Agent"],
        ].map(([v, l]) => (
          <div
            key={l}
            className="rounded-[18px] bg-card p-5 shadow-[0_2px_24px_rgba(5,32,42,.07)]"
          >
            <p className="amount font-display text-2xl font-bold">{v}</p>
            <p className="mt-1 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#3d5a63]">
              {l}
            </p>
          </div>
        ))}
      </div>
    </DocsShell>
  );
}
