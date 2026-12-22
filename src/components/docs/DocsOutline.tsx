import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";

export type DocSection = { id: string; text: string };

export function DocsOutline({ sections, slug }: { sections: DocSection[]; slug: string }) {
  const [active, setActive] = useState(sections[0]?.id ?? "");
  useEffect(() => {
    const update = () => {
      let current = sections[0]?.id ?? "";
      for (const section of sections) {
        const element = document.getElementById(section.id);
        if (element && element.getBoundingClientRect().top <= 140) current = section.id;
      }
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [sections, slug]);
  if (!sections.length) return null;
  const links = sections.map((section) => (
    <Link
      key={section.id}
      to="/$slug"
      params={{ slug }}
      hash={section.id}
      aria-current={active === section.id ? "location" : undefined}
      className={`block border-l-2 py-2 pl-3 text-xs leading-5 transition-colors ${active === section.id ? "border-primary text-primary" : "border-border text-muted-foreground hover:text-foreground"}`}
    >
      {section.text}
    </Link>
  ));
  return (
    <nav
      aria-label="On this page"
      className="mb-8 border-b border-border pb-4 xl:sticky xl:top-24 xl:mb-0 xl:w-44 xl:shrink-0 xl:self-start xl:border-0 xl:pb-0"
    >
      <div className="hidden xl:block">
        <p className="mb-3 font-display text-xs font-bold tracking-[0.02em]">On this page</p>
        {links}
      </div>
      <details className="xl:hidden">
        <summary className="cursor-pointer text-sm font-semibold">On this page</summary>
        <div className="mt-3">{links}</div>
      </details>
    </nav>
  );
}
