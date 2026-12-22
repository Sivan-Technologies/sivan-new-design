import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { docGroups, docPages } from "@/lib/docs-content";
import { DocsAssistant } from "./DocsAssistant";
import { DocsSearch } from "./DocsSearch";
import { DocsOutline, type DocSection } from "./DocsOutline";
import { Button } from "@/components/ui/button";

function Nav({ onNavigate }: { onNavigate?: () => void }) {
  const linkCls =
    "block rounded-full px-3.5 py-1.5 text-sm font-semibold text-[#3d5a63] hover:bg-white hover:text-[#05202a]";
  const active = "!bg-[#05202a] !text-[#00eaff]";
  return (
    <nav aria-label="Documentation" className="space-y-6">
      <div>
        <Link
          to="/"
          onClick={onNavigate}
          className={linkCls}
          activeProps={{ className: active }}
          activeOptions={{ exact: true }}
        >
          Overview
        </Link>
        <Link
          to="/console"
          onClick={onNavigate}
          className={linkCls}
          activeProps={{ className: active }}
          activeOptions={{ exact: true }}
        >
          API Console
        </Link>
      </div>
      {docGroups.map((g) => (
        <div key={g}>
          <p className="mb-2 px-3 font-mono text-[10px] uppercase text-muted-foreground">{g}</p>
          {docPages
            .filter((p) => p.group === g)
            .map((p) => (
              <Link
                key={p.slug}
                to="/$slug"
                params={{ slug: p.slug }}
                onClick={onNavigate}
                className={linkCls}
                activeProps={{ className: active }}
              >
                {p.title}
              </Link>
            ))}
        </div>
      ))}
    </nav>
  );
}

export function DocsShell({
  children,
  sections = [],
  wide = false,
}: {
  children: ReactNode;
  sections?: DocSection[];
  wide?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const currentSlug = pathname === "/" || pathname === "/console" ? undefined : pathname.slice(1);
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="dark fixed inset-x-0 top-0 z-40 h-16 bg-[#05202a]">
        <div className="mx-auto flex h-full max-w-[1440px] items-center gap-4 px-5 lg:px-10">
          <Button
            variant="ghost"
            size="icon-sm"
            type="button"
            aria-label="Open menu"
            className="lg:hidden"
            onClick={() => setOpen(!open)}
            className="lg:hidden text-[#b9d3da] hover:text-white"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </Button>
          <Link to="/" className="flex items-center gap-2.5">
            <img
              src="/sivan-logo.svg"
              alt="Sivan Ai logo"
              width={34}
              height={34}
              className="h-8.5 w-8.5 rounded-[9px] bg-white object-contain"
            />
            <span className="font-display text-[21px] font-bold tracking-[-0.02em] text-white">
              Sivan Ai
            </span>
            <span className="ml-0.5 rounded-full border-[1.5px] border-[#00eaff66] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#00eaff]">
              Docs
            </span>
          </Link>
          <div className="ml-auto flex items-center gap-5 text-xs font-semibold text-[#b9d3da]">
            <DocsSearch />
            <Link
              to="/console"
              className="hidden hover:text-[#00eaff] sm:inline"
              activeProps={{ className: "hidden text-[#00eaff] sm:inline" }}
            >
              API Console
            </Link>
            <a
              className="hidden hover:text-[#00eaff] sm:inline"
              href="https://app.sivantech.online"
            >
              Web app
            </a>
            <a
              className="hidden hover:text-[#00eaff] lg:inline"
              href="https://partners.sivantech.online"
            >
              Partners
            </a>
            <a
              className="hidden hover:text-[#00eaff] md:inline"
              href="https://agent.sivantech.online"
            >
              Agent hub
            </a>
            <a
              className="hidden hover:text-[#00eaff] md:inline"
              href="https://github.com/Sivan-Technologies"
            >
              GitHub
            </a>
            <a
              className="rounded-[10px] border-[1.5px] border-[#b9d3da59] px-3.5 py-2 text-[13px] font-bold text-[#b9d3da] hover:border-[#00eaff] hover:text-[#00eaff]"
              href="https://sivantech.online"
            >
              Back to site
            </a>
          </div>
        </div>
      </header>
      <div className="mx-auto flex max-w-[1440px] px-5 pt-16 lg:px-10">
        <aside
          className={`${open ? "block" : "hidden"} fixed inset-x-0 top-16 bottom-0 z-30 overflow-y-auto bg-background p-5 lg:static lg:block lg:w-64 lg:shrink-0 lg:border-r lg:border-border lg:px-0 lg:py-10 lg:pr-6`}
        >
          <Nav onNavigate={() => setOpen(false)} />
        </aside>
        <main className="min-w-0 flex-1 py-10 lg:pl-8">
          <div className="flex flex-col gap-0 xl:flex-row xl:gap-8">
            {currentSlug && sections.length > 0 && (
              <div className="order-first xl:order-last xl:w-44 xl:shrink-0">
                <div className="xl:sticky xl:top-24">
                  <DocsOutline sections={sections} slug={currentSlug} />
                </div>
              </div>
            )}
            <div className={`min-w-0 flex-1 ${wide ? "max-w-none" : "max-w-3xl"}`}>{children}</div>
          </div>
        </main>
      </div>
      <footer className="dark mt-16 bg-[#05202a] py-12 text-[#b9d3da]">
        <div className="mx-auto max-w-[1440px] px-5 lg:px-10">
          <div className="flex flex-wrap items-start justify-between gap-7">
            <div>
              <Link
                to="/"
                className="inline-flex items-center gap-2.5 font-display text-[21px] font-bold tracking-[-0.02em] text-white"
              >
                <img
                  src="/sivan-logo.svg"
                  alt=""
                  width={34}
                  height={34}
                  className="h-8.5 w-8.5 rounded-[9px] bg-white object-contain"
                />
                Sivan Ai
              </Link>
              <p className="mt-3 max-w-[46ch] text-sm">
                Payment and settlement infrastructure for people and AI agents moving money across
                borders.
              </p>
            </div>
            <ul className="m-0 flex max-w-105 list-none flex-wrap gap-x-5 gap-y-2 p-0 text-sm font-semibold">
              <li><a className="hover:text-[#00eaff]" href="https://sivantech.online">Website</a></li>
              <li><a className="hover:text-[#00eaff]" href="https://app.sivantech.online">Web app</a></li>
              <li><a className="hover:text-[#00eaff]" href="https://t.me/SivanAi_bot">Telegram bot</a></li>
              <li><a className="hover:text-[#00eaff]" href="https://t.me/Sivan_Ai">Community</a></li>
              <li><a className="hover:text-[#00eaff]" href="https://x.com/sivan_Tech">X, @sivan_Tech</a></li>
              <li><a className="hover:text-[#00eaff]" href="https://github.com/Sivan-Technologies">GitHub</a></li>
              <li><a className="hover:text-[#00eaff]" href="mailto:support@sivantech.online">Email support</a></li>
            </ul>
          </div>
          <div className="mt-9 border-t border-[#2b5562] pt-6 text-[13px] leading-6">
            <b className="text-white">Sivan is a software settlement layer, not a bank.</b> Local
            payouts run through licensed banking and payment partners. Digital assets involve risk.
            {" "}&middot;{" "}
            <a className="font-bold hover:text-[#00eaff]" href="mailto:support@sivantech.online">
              support@sivantech.online
            </a>
            {" "}&middot; &copy; 2026 Sivan Technology. All rights reserved.
          </div>
        </div>
      </footer>
      <DocsAssistant currentSlug={currentSlug} />
    </div>
  );
}
