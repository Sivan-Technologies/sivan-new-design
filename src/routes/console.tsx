import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { ApiConsole } from "@/components/docs/ApiConsole";
import { DocsShell } from "@/components/docs/DocsShell";

const consoleSearchSchema = z.object({
  endpoint: z.string().optional(),
  q: z.string().optional(),
});

export const Route = createFileRoute("/console")({
  validateSearch: consoleSearchSchema,
  head: () => ({
    meta: [
      { title: "API Console . Sivan Ai Docs" },
      {
        name: "description",
        content:
          "Explore Sivan API requests, simulate documented responses, and test staging endpoints from one developer console.",
      },
      { property: "og:url", content: "https://docs.sivantech.online/console" },
      { property: "og:title", content: "API Console . Sivan Ai Docs" },
      {
        property: "og:description",
        content: "A unified workspace for documented Sivan API requests and staging tests.",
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
    links: [{ rel: "canonical", href: "https://docs.sivantech.online/console" }],
  }),
  component: ConsolePage,
  errorComponent: () => (
    <DocsShell wide>
      <p>The API Console could not load. Return to the documentation and try again.</p>
    </DocsShell>
  ),
});

function ConsolePage() {
  return (
    <DocsShell wide>
      <ApiConsole />
    </DocsShell>
  );
}
