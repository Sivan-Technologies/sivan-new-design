import { docPages, type Block } from "./docs-content";

function blockText(block: Block): string {
  switch (block.type) {
    case "code":
      return block.code;
    case "list":
      return block.items.join(" ");
    case "table":
      return [...block.head, ...block.rows.flat()].join(" ");
    default:
      return block.text;
  }
}

export const searchEntries = docPages.flatMap((page) => {
  const entries = [
    {
      slug: page.slug,
      id: "",
      title: page.title,
      pageTitle: page.title,
      group: page.group,
      text: page.summary,
    },
  ];
  for (const block of page.blocks) {
    if (block.type === "h2") {
      entries.push({
        slug: page.slug,
        id: block.id,
        title: block.text,
        pageTitle: page.title,
        group: page.group,
        text: "",
      });
    } else {
      const entry = entries.at(-1);
      if (entry) entry.text += ` ${blockText(block)}`;
    }
  }
  return entries;
});

export function searchDocs(query: string) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return searchEntries.filter((entry) => !entry.id);
  return searchEntries
    .map((entry) => {
      const title = `${entry.title} ${entry.pageTitle}`.toLowerCase();
      const text = `${title} ${entry.text}`.toLowerCase();
      const score = terms.every((term) => text.includes(term))
        ? terms.reduce((sum, term) => sum + (title.includes(term) ? 10 : 1), 0)
        : 0;
      return { entry, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ entry }) => entry);
}
