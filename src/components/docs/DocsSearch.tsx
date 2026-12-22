import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { FileText, Hash, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandItem,
} from "@/components/ui/command";
import { searchDocs } from "@/lib/docs-search";

export function DocsSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);
  const results = searchDocs(query);
  return (
    <>
      <Button
        variant="outline"
        size="sm"
        aria-label="Search documentation"
        onClick={() => {
          setQuery("");
          setOpen(true);
        }}
        className="rounded-[10px] border-[1.5px] border-[#b9d3da59] bg-transparent font-bold text-[#b9d3da] hover:border-[#00eaff] hover:bg-transparent hover:text-[#00eaff] sm:w-48 sm:justify-start"
      >
        <Search />
        <span className="hidden sm:inline">Search docs</span>
        <kbd className="ml-auto hidden font-mono text-[10px] text-muted-foreground sm:inline">
          ⌘ / Ctrl K
        </kbd>
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-xl gap-0 overflow-hidden rounded-[18px] p-0 sm:rounded-[18px]">
          <DialogTitle className="sr-only">Search documentation</DialogTitle>
          <DialogDescription className="sr-only">
            Search Sivan API pages, sections and parameters.
          </DialogDescription>
          <Command shouldFilter={false}>
            <CommandInput
              aria-label="Search documentation"
              placeholder="Search pages, endpoints, parameters…"
              value={query}
              onValueChange={setQuery}
              className="pr-12"
            />
            <CommandList className="max-h-[min(60vh,420px)] p-2">
              <CommandEmpty>No documentation found for “{query}”.</CommandEmpty>
              {results.map((result) => (
                <CommandItem
                  key={`${result.slug}#${result.id}`}
                  value={`${result.slug}#${result.id}`}
                  onSelect={() => {
                    setOpen(false);
                    void navigate({
                      to: "/$slug",
                      params: { slug: result.slug },
                      ...(result.id ? { hash: result.id } : {}),
                    });
                  }}
                  className="items-start py-3"
                >
                  {result.id ? (
                    <Hash className="mt-1 text-primary" />
                  ) : (
                    <FileText className="mt-1 text-primary" />
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold">{result.title}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {result.group}
                      {result.id ? ` / ${result.pageTitle}` : ""}
                    </p>
                  </div>
                </CommandItem>
              ))}
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>
    </>
  );
}
