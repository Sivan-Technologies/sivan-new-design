import { getRouteApi, Link } from "@tanstack/react-router";
import { ArrowUpRight, BookOpen, Search, SquareTerminal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ApiTester } from "./ApiTester";
import { consoleEndpoints, filterConsoleEndpoints } from "@/lib/docs-console";

const consoleRoute = getRouteApi("/console");

const methodStyles: Record<string, string> = {
  GET: "border-success/40 bg-success/10 text-success",
  POST: "border-primary/40 bg-primary/10 text-primary",
  PUT: "border-warning/40 bg-warning/10 text-warning",
  PATCH: "border-warning/40 bg-warning/10 text-warning",
  DELETE: "border-destructive/40 bg-destructive/10 text-destructive",
};

export function MethodBadge({ method }: { method: string }) {
  return (
    <span
      className={`inline-flex shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold ${methodStyles[method] ?? "border-border bg-muted text-muted-foreground"}`}
    >
      {method}
    </span>
  );
}

export function ApiConsole() {
  const { endpoint, q } = consoleRoute.useSearch();
  const navigate = consoleRoute.useNavigate();
  const query = q ?? "";
  const filtered = filterConsoleEndpoints(query);
  const selected =
    (endpoint ? consoleEndpoints.find((item) => item.id === endpoint) : undefined) ??
    filtered[0] ??
    consoleEndpoints[0];

  if (!selected) {
    return <p>No documented API requests are available.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="dark flex flex-col gap-4 rounded-[26px] bg-[#05202a] p-7 text-white sm:flex-row sm:items-end sm:justify-between sm:p-10">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-[#00eaff66] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#00eaff]">
            <SquareTerminal size={14} /> Developer tools
          </p>
          <h1 className="mt-4 font-display text-[clamp(1.9rem,3.2vw,2.75rem)] font-bold leading-[1.06] tracking-[-0.02em]">
            API Console
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-[#b9d3da]">
            Explore documented requests, inspect sample responses, or test Sivan staging with your
            own credentials.
          </p>
        </div>
        <p className="shrink-0 rounded-full border-[1.5px] border-white/15 px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#b9d3da]">
          {consoleEndpoints.length} documented requests
        </p>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[270px_minmax(0,1fr)]">
        <aside className="min-w-0 overflow-hidden rounded-[18px] bg-card shadow-[0_2px_24px_rgba(5,32,42,.07)]">
          <div className="border-b border-[#dcebef] p-3">
            <label htmlFor="endpoint-filter" className="sr-only">
              Filter endpoints
            </label>
            <div className="relative">
              <Search
                size={15}
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
              />
              <input
                id="endpoint-filter"
                value={query}
                onChange={(event) => {
                  const value = event.target.value;
                  void navigate({
                    to: ".",
                    replace: true,
                    search: (previous) => ({ ...previous, q: value || undefined }),
                  });
                }}
                placeholder="Filter by path or feature"
                className="h-9 w-full rounded-[10px] border border-[#cfe4e9] bg-[#f4fbfd] pr-3 pl-9 text-xs focus-visible:outline-2 focus-visible:outline-ring"
              />
            </div>
            <p className="mt-2 px-1 text-[11px] text-muted-foreground">
              {filtered.length} of {consoleEndpoints.length} requests
            </p>
          </div>
          <nav
            aria-label="API endpoints"
            className="max-h-[420px] space-y-1 overflow-y-auto p-2 lg:max-h-[calc(100vh-19rem)]"
          >
            {filtered.length === 0 ? (
              <p className="px-3 py-6 text-center text-xs leading-5 text-muted-foreground">
                No documented requests match "{query}".
              </p>
            ) : (
              filtered.map((item) => (
                <Link
                  key={item.id}
                  to="/console"
                  search={{ endpoint: item.id, ...(query ? { q: query } : {}) }}
                  aria-current={selected.id === item.id ? "page" : undefined}
                  className={`block rounded-[12px] border-[1.5px] px-3 py-2.5 ${
                    selected.id === item.id
                      ? "border-[#00eaff] bg-[#f4fbfd]"
                      : "border-transparent hover:bg-accent"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <MethodBadge method={item.method} />
                    <span className="truncate text-xs font-semibold">{item.title}</span>
                  </span>
                  <span className="mt-1.5 block truncate font-mono text-[10px] text-muted-foreground">
                    {item.path}
                  </span>
                  <span className="mt-1 block truncate text-[10px] text-muted-foreground">
                    {item.pageTitle}
                  </span>
                </Link>
              ))
            )}
          </nav>
        </aside>

        <section
          aria-label="Request workspace"
          className="min-w-0 overflow-hidden rounded-[18px] bg-card shadow-[0_2px_24px_rgba(5,32,42,.07)]"
        >
          <div className="border-b border-[#dcebef] p-5">
            <div className="flex flex-wrap items-center gap-2">
              <MethodBadge method={selected.method} />
              <span className="font-mono text-[10px] uppercase text-muted-foreground">
                {selected.group} / {selected.pageTitle}
              </span>
            </div>
            <h2 className="mt-3 font-display text-xl font-bold tracking-[-0.01em]">{selected.title}</h2>
            <p className="mt-2 overflow-x-auto font-mono text-xs leading-5 text-primary">
              {selected.path}
            </p>
            <Button asChild variant="ghost" size="sm" className="mt-3 -ml-3 text-xs">
              <Link
                to="/$slug"
                params={{ slug: selected.pageSlug }}
                {...(selected.sectionId ? { hash: selected.sectionId } : {})}
              >
                <BookOpen /> Read the guide <ArrowUpRight />
              </Link>
            </Button>
          </div>
          <ApiTester
            key={selected.id}
            request={selected.request}
            sample={selected.sample}
            variant="console"
          />
        </section>
      </div>
    </div>
  );
}
