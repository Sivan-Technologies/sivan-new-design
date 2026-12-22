import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { DocsShell } from "@/components/docs/DocsShell";
import { DocBody } from "@/components/docs/DocBody";
import { docPages, findDoc } from "@/lib/docs-content";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/$slug")({
  loader: ({ params }) => {
    const page = findDoc(params.slug);
    if (!page) throw notFound();
    return page;
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.title} . Sivan Ai Docs` : "Sivan Ai Docs";
    const desc = loaderData?.summary ?? "Sivan Ai developer documentation.";
    const url = loaderData ? `https://docs.sivantech.online/${loaderData.slug}` : "https://docs.sivantech.online/";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:url", content: url },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "article" },
        { property: "og:image", content: "https://docs.sivantech.online/og-image.png" },
        { property: "og:image:secure_url", content: "https://docs.sivantech.online/og-image.png" },
        { property: "og:image:type", content: "image/png" },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:image", content: "https://docs.sivantech.online/og-image.png" },
        ...(loaderData ? [] : [{ name: "robots", content: "noindex" }]),
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: DocPageView,
  notFoundComponent: () => (
    <DocsShell>
      <h1 className="font-display text-3xl font-semibold">Page not found</h1>
      <Link to="/" className="mt-4 inline-block text-primary">
        Back to overview
      </Link>
    </DocsShell>
  ),
  errorComponent: () => (
    <DocsShell>
      <p>This page didn't load.</p>
    </DocsShell>
  ),
});

function DocPageView() {
  const page = Route.useLoaderData();
  const idx = docPages.findIndex((p) => p.slug === page.slug);
  const next = docPages[idx + 1];
  const previous = docPages[idx - 1];
  const sections = page.blocks.flatMap((block) =>
    block.type === "h2" ? [{ id: block.id, text: block.text }] : [],
  );
  return (
    <DocsShell sections={sections}>
      <div className="dark rounded-[26px] bg-[#05202a] p-7 text-white sm:p-10">
      <span className="inline-block rounded-full border-[1.5px] border-[#00eaff66] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#00eaff]">
        {page.group}
      </span>
      <h1 className="mt-4 font-display text-[clamp(1.9rem,3.2vw,2.75rem)] font-bold leading-[1.06] tracking-[-0.02em]">
        {page.title}
      </h1>
      <p className="mt-3 max-w-2xl text-lg leading-7 text-[#b9d3da]">{page.summary}</p>
      {page.custodyModel && (
        <div className="mt-5 flex flex-wrap items-center gap-2 rounded-[14px] border border-white/10 bg-white/5 px-3 py-2 text-xs">
          <span
            className={
              page.custodyModel === "non-custodial"
                ? "rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase bg-emerald-400/10 text-emerald-300 border border-emerald-400/30"
                : page.custodyModel === "hybrid"
                  ? "rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase bg-amber-400/10 text-amber-300 border border-amber-400/30"
                  : "rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase bg-[#00eaff1a] text-[#00eaff] border border-[#00eaff4d]"
            }
          >
            {page.custodyModel === "non-custodial"
              ? "Non-Custodial . BYOW"
              : page.custodyModel === "hybrid"
                ? "Hybrid . BYOW + Embedded"
                : "Embedded Sivan Wallet"}
          </span>
          {page.custodyNote && (
            <span className="text-[#b9d3da]">{page.custodyNote}</span>
          )}
        </div>
      )}
      </div>
      <div className="mt-6 rounded-[22px] bg-card p-6 shadow-[0_2px_24px_rgba(5,32,42,.07)] sm:p-10">
      <DocBody blocks={page.blocks} slug={page.slug} />
      <nav
        aria-label="Page navigation"
        className="mt-12 grid gap-4 border-t border-border pt-6 sm:grid-cols-2"
      >
        <Button asChild variant="ghost" className="h-auto justify-start whitespace-normal py-3">
          {previous ? (
            <Link to="/$slug" params={{ slug: previous.slug }}>
              <ArrowLeft className="shrink-0" />
              <span>
                <span className="block text-xs text-muted-foreground">Previous</span>
                <span className="mt-1 block text-primary">{previous.title}</span>
              </span>
            </Link>
          ) : (
            <Link to="/">
              <ArrowLeft />
              <span>
                <span className="block text-xs text-muted-foreground">Previous</span>
                <span className="mt-1 block text-primary">Overview</span>
              </span>
            </Link>
          )}
        </Button>
        {next && (
          <Button
            asChild
            variant="ghost"
            className="h-auto justify-end whitespace-normal py-3 text-right"
          >
            <Link to="/$slug" params={{ slug: next.slug }}>
              <span>
                <span className="block text-xs text-muted-foreground">Next</span>
                <span className="mt-1 block text-primary">{next.title}</span>
              </span>
              <ArrowRight className="shrink-0" />
            </Link>
          </Button>
        )}
      </nav>
      </div>
    </DocsShell>
  );
}
