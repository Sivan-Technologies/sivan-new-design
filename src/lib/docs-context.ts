import { docPages, type Block, type DocPage } from "@/lib/docs-content";

function blockToText(block: Block): string {
  switch (block.type) {
    case "p":
    case "note":
      return block.text;
    case "h2":
      return `## ${block.text}`;
    case "code":
      return `\`\`\`${block.lang}\n${block.code}\n\`\`\``;
    case "list":
      return block.items.map((item) => `- ${item}`).join("\n");
    case "table":
      return [
        `| ${block.head.join(" | ")} |`,
        `| ${block.head.map(() => "---").join(" | ")} |`,
        ...block.rows.map((row) => `| ${row.join(" | ")} |`),
      ].join("\n");
  }
}

export function docPageToMarkdown(page: DocPage): string {
  return [
    `# ${page.title}`,
    `Page path: /${page.slug}`,
    `Group: ${page.group}`,
    page.summary,
    ...page.blocks.map(blockToText),
  ].join("\n\n");
}

export const DOCUMENTATION_CONTEXT = docPages.map(docPageToMarkdown).join("\n\n---\n\n");

export const DOCUMENTATION_PAGE_LINKS = docPages
  .map((page) => `- [${page.title}](/${page.slug})`)
  .join("\n");
